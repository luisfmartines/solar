import { useCallback, useEffect, useMemo, useState } from 'react'
import { lerJSON, salvarJSON } from '../../lib/storage'
import { supabase } from '../../lib/supabase'
import {
  EVENTO_FILA,
  lerFilaPedidos,
  lerFilaRegistros,
  pendentes,
  sincronizar,
  type Pedido,
  type Registro,
} from './fila'

const INTERVALO_MS = 10_000

// última leitura do servidor, para o início continuar com números reais offline
const chaveCache = (condominioId: string) => `vizinho-cache:${condominioId}`

type Cache = { registros: Registro[]; pedidos: Pedido[] }

export function inicioDeHoje(): number {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function lerCache(condominioId: string): Cache {
  return lerJSON<Cache>(chaveCache(condominioId), { registros: [], pedidos: [] })
}

const COLUNAS_REGISTRO = 'client_id, condominio_id, apartamento, missao_id, status, observacao, criado_em, pedido_id'
const COLUNAS_PEDIDO = 'client_id, condominio_id, apartamento, missao_id, observacao, criado_em'

/** Registros e pedidos do condomínio no Supabase; null se não deu para ler. Atualiza o cache. */
export async function buscarServidor(condominioId: string): Promise<Cache | null> {
  if (!supabase || !navigator.onLine) return null
  try {
    const [registros, pedidos] = await Promise.all([
      supabase
        .from('registros')
        .select(COLUNAS_REGISTRO)
        .eq('condominio_id', condominioId)
        .order('criado_em', { ascending: false })
        .limit(500)
        .abortSignal(AbortSignal.timeout(8000)),
      supabase
        .from('pedidos')
        .select(COLUNAS_PEDIDO)
        .eq('condominio_id', condominioId)
        .order('criado_em', { ascending: false })
        .limit(300)
        .abortSignal(AbortSignal.timeout(8000)),
    ])
    if (registros.error || pedidos.error) throw registros.error ?? pedidos.error
    const dados = { registros: registros.data as Registro[], pedidos: pedidos.data as Pedido[] }
    salvarJSON(chaveCache(condominioId), dados)
    return dados
  } catch (erro) {
    console.warn('Não foi possível ler os dados do condomínio.', erro)
    return null
  }
}

/** Junta listas sem repetir client_id, do mais novo para o mais antigo. */
export function juntar<T extends { client_id: string; criado_em: string }>(...listas: T[][]): T[] {
  const porId = new Map<string, T>()
  for (const lista of listas) for (const item of lista) porId.set(item.client_id, item)
  return [...porId.values()].sort((a, b) => b.criado_em.localeCompare(a.criado_em))
}

/** Dados do condomínio (Supabase + filas locais) e a sincronização da aba Vizinho. */
export function useVizinho(condominioId: string) {
  const [servidor, setServidor] = useState<Cache>(() => lerCache(condominioId))
  const [filaRegistros, setFilaRegistros] = useState(lerFilaRegistros)
  const [filaPedidos, setFilaPedidos] = useState(lerFilaPedidos)

  const atualizar = useCallback(async () => {
    await sincronizar()
    const dados = await buscarServidor(condominioId)
    if (dados) setServidor(dados)
  }, [condominioId])

  useEffect(() => {
    const lerFilas = () => {
      setFilaRegistros(lerFilaRegistros())
      setFilaPedidos(lerFilaPedidos())
    }
    const aoVoltarInternet = () => void atualizar()
    // ao abrir a aba (o oxlint acusa set-state-in-effect, mas o setState só roda depois do await)
    void atualizar()
    window.addEventListener(EVENTO_FILA, lerFilas)
    window.addEventListener('online', aoVoltarInternet)
    const timer = window.setInterval(() => {
      if (navigator.onLine) void atualizar()
    }, INTERVALO_MS)
    return () => {
      window.removeEventListener(EVENTO_FILA, lerFilas)
      window.removeEventListener('online', aoVoltarInternet)
      window.clearInterval(timer)
    }
  }, [atualizar])

  return useMemo(() => {
    const doCondominio = <T extends { condominio_id: string }>(lista: T[]) =>
      lista.filter((item) => item.condominio_id === condominioId)
    const registros = juntar(servidor.registros, doCondominio(filaRegistros))
    const pedidos = juntar(servidor.pedidos, doCondominio(filaPedidos))

    const desde = inicioDeHoje()
    const qtdHoje = registros.filter((r) => new Date(r.criado_em).getTime() >= desde).length

    // missão = pedido de morador que nenhum voluntário atendeu ainda (o mais antigo primeiro)
    const atendidos = new Set(registros.map((r) => r.pedido_id).filter(Boolean))
    const missoes = pedidos.filter((p) => !atendidos.has(p.client_id)).reverse()

    // pedido pendente = o último registro do apartamento é "precisa"
    const ultimoPorApto = new Map<string, Registro>()
    for (const r of registros) if (!ultimoPorApto.has(r.apartamento)) ultimoPorApto.set(r.apartamento, r)
    const urgentes = [...ultimoPorApto.values()].filter((r) => r.status === 'precisa')

    return {
      filaRegistros,
      filaPedidos,
      qtdPendentes: pendentes(doCondominio(filaRegistros)).length + pendentes(doCondominio(filaPedidos)).length,
      qtdHoje,
      missoes,
      urgentes,
    }
  }, [servidor, filaRegistros, filaPedidos, condominioId])
}
