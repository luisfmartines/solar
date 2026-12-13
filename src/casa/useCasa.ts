import { useCallback, useEffect, useMemo, useState } from 'react'
import { lerJSON, salvarJSON } from '../lib/storage'
import { supabase } from '../lib/supabase'
import { inicioDoTurno, POSTO, turnoAtual, type Casa } from './dados'
import {
  adicionarPasso,
  adicionarRonda,
  casaNaFila,
  EVENTO_FILA,
  lerFilaPassos,
  lerFilaRondas,
  naoEnviados,
  novoClientId,
  receberCasa,
  salvarCasaLocal,
  sincronizar,
  type EventoPasso,
  type Ronda,
  type RondaFila,
} from './fila'
import { buscarCasa, lerVinculo } from './vinculo'

const INTERVALO_MS = 10_000

// última leitura do servidor, para o app continuar com dados reais offline
const chaveCache = (casaId: string) => `casa-cache:${casaId}`

type Cache = { rondas: Ronda[]; passos: EventoPasso[] }

const COLUNAS_RONDA = 'client_id, casa_id, quarto, ronda_id, status, observacao, criado_em'
const COLUNAS_PASSO = 'client_id, casa_id, passo_id, feito, criado_em'

/** Lê a casa, as rondas e os passos no Supabase e guarda no aparelho. Nunca lança erro. */
async function buscarServidor(casaId: string): Promise<void> {
  if (!supabase || !navigator.onLine) return
  try {
    const [casa, rondas, passos] = await Promise.all([
      buscarCasa(casaId),
      supabase
        .from('rondas')
        .select(COLUNAS_RONDA)
        .eq('casa_id', casaId)
        .order('criado_em', { ascending: false })
        .limit(500)
        .abortSignal(AbortSignal.timeout(8000)),
      supabase
        .from('passos')
        .select(COLUNAS_PASSO)
        .eq('casa_id', casaId)
        .order('criado_em', { ascending: false })
        .limit(500)
        .abortSignal(AbortSignal.timeout(8000)),
    ])
    if (rondas.error || passos.error) throw rondas.error ?? passos.error
    salvarJSON(chaveCache(casaId), { rondas: rondas.data, passos: passos.data })
    if (casa) receberCasa(casa)
    window.dispatchEvent(new Event(EVENTO_FILA))
  } catch (erro) {
    console.warn('Não foi possível ler os dados da casa.', erro)
  }
}

/** Junta listas sem repetir client_id, do mais novo para o mais antigo. */
function juntar<T extends { client_id: string; criado_em: string }>(...listas: T[][]): T[] {
  const porId = new Map<string, T>()
  for (const lista of listas) for (const item of lista) porId.set(item.client_id, item)
  return [...porId.values()].sort((a, b) => Date.parse(b.criado_em) - Date.parse(a.criado_em))
}

/** Tudo o que está salvo no aparelho neste momento. */
function lerAparelho() {
  const vinculo = lerVinculo()
  const casaId = vinculo?.casa.id ?? ''
  const daCasa = <T extends { casa_id: string }>(lista: T[]) => lista.filter((item) => item.casa_id === casaId)
  return {
    agora: new Date(),
    vinculo,
    filaRondas: daCasa(lerFilaRondas()),
    filaPassos: daCasa(lerFilaPassos()),
    casaPendente: casaNaFila(casaId),
    cache: lerJSON<Cache>(chaveCache(casaId), { rondas: [], passos: [] }),
  }
}

export type StatusQuarto = 'tudo_bem' | 'precisa' | 'sem_ronda'

/** A casa deste aparelho (Supabase + filas locais), as ações e a sincronização. casa = null sem vínculo. */
export function useCasa() {
  const [aparelho, setAparelho] = useState(lerAparelho)
  const casaId = aparelho.vinculo?.casa.id

  useEffect(() => {
    const reler = () => setAparelho(lerAparelho())
    const atualizar = async () => {
      await sincronizar()
      if (casaId) await buscarServidor(casaId)
    }
    const aoVoltarInternet = () => void atualizar()

    void atualizar()
    window.addEventListener(EVENTO_FILA, reler)
    // outra aba do navegador mudou os dados (o painel abre em outra aba)
    window.addEventListener('storage', reler)
    window.addEventListener('online', aoVoltarInternet)
    const timer = window.setInterval(() => {
      reler() // mesmo offline, o turno e o dia mudam com o relógio
      void atualizar()
    }, INTERVALO_MS)

    // nome único: mais de uma tela pode usar este hook ao mesmo tempo
    const canal = casaId ? supabase?.channel(`casa-${casaId}-${novoClientId()}`) : undefined
    canal
      ?.on('postgres_changes', { event: '*', schema: 'public', table: 'casas', filter: `id=eq.${casaId}` }, () =>
        void atualizar(),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'rondas', filter: `casa_id=eq.${casaId}` },
        () => void atualizar(),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'passos', filter: `casa_id=eq.${casaId}` },
        () => void atualizar(),
      )
      // recarrega ao conectar, para não perder o que entrou entre a leitura e a assinatura
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') void atualizar()
      })

    return () => {
      window.removeEventListener(EVENTO_FILA, reler)
      window.removeEventListener('storage', reler)
      window.removeEventListener('online', aoVoltarInternet)
      window.clearInterval(timer)
      if (canal) void supabase?.removeChannel(canal)
    }
  }, [casaId])

  /** Salva o plano da casa no aparelho e envia. Só o gestor edita. */
  const salvarCasa = useCallback((casa: Casa) => {
    if (lerVinculo()?.papel !== 'gestor') return
    salvarCasaLocal(casa)
    void sincronizar()
  }, [])

  /** "A energia caiu", "A energia voltou" ou "Encerrar e voltar ao normal". Só o gestor muda a fase. */
  const mudarFase = useCallback(
    (mudanca: 'caiu' | 'voltou' | 'encerrar') => {
      const casa = lerVinculo()?.casa
      if (!casa) return
      const agora = new Date().toISOString()
      if (mudanca === 'caiu') salvarCasa({ ...casa, apagaoInicio: agora, apagaoFim: null })
      else if (mudanca === 'voltou') salvarCasa({ ...casa, apagaoFim: agora })
      else salvarCasa({ ...casa, apagaoInicio: null, apagaoFim: null })
    },
    [salvarCasa],
  )

  /** Salva a ronda no aparelho e tenta enviar. Para saber se foi enviada, procure o client_id em filaRondas. */
  const registrarRonda = useCallback(
    async (dados: Pick<Ronda, 'quarto' | 'ronda_id' | 'status' | 'observacao'>): Promise<RondaFila | null> => {
      const casa = lerVinculo()?.casa
      if (!casa) return null
      const ronda = adicionarRonda({ casa_id: casa.id, ...dados })
      await sincronizar()
      return ronda
    },
    [],
  )

  /** Marca ou desmarca um passo do protocolo para toda a equipe. */
  const marcarPasso = useCallback((passoId: string, feito: boolean) => {
    const casa = lerVinculo()?.casa
    if (!casa) return
    adicionarPasso({ casa_id: casa.id, passo_id: passoId, feito })
    void sincronizar()
  }, [])

  const dados = useMemo(() => {
    const { agora, vinculo, filaRondas, filaPassos, casaPendente, cache } = aparelho
    const rondas = juntar(cache.rondas, filaRondas)
    const passos = juntar(cache.passos, filaPassos)

    const hoje = new Date(agora)
    hoje.setHours(0, 0, 0, 0)
    const qtdRondasHoje = rondas.filter((r) => Date.parse(r.criado_em) >= hoje.getTime()).length

    const ultimaPorQuarto = new Map<string, Ronda>()
    for (const r of rondas) if (!ultimaPorQuarto.has(r.quarto)) ultimaPorQuarto.set(r.quarto, r)

    // um quarto removido do plano não fica pendente para sempre
    const numeros = new Set([POSTO, ...(vinculo?.casa.quartos ?? []).map((q) => q.numero)])
    const pendentes = [...ultimaPorQuarto.values()].filter((r) => r.status === 'precisa' && numeros.has(r.quarto))

    const inicio = inicioDoTurno(agora).getTime()
    // "precisa" continua valendo nos turnos seguintes, até receber um "tudo bem"
    const statusDoQuarto = (numero: string): StatusQuarto => {
      const ultima = ultimaPorQuarto.get(numero)
      if (ultima?.status === 'precisa') return 'precisa'
      return ultima && Date.parse(ultima.criado_em) >= inicio ? 'tudo_bem' : 'sem_ronda'
    }

    return {
      casa: vinculo?.casa ?? null,
      papel: vinculo?.papel ?? null,
      /** Hora da última leitura, atualizada a cada 10 s. */
      agora,
      turno: turnoAtual(agora),
      rondas,
      passos,
      filaRondas,
      /** Rondas e passos que ainda não foram enviados. */
      qtdPendentes: naoEnviados(filaRondas).length + naoEnviados(filaPassos).length,
      /** O plano da casa tem mudança que ainda não foi enviada. */
      casaPendente,
      qtdRondasHoje,
      pendentes,
      statusDoQuarto,
    }
  }, [aparelho])

  return { ...dados, salvarCasa, mudarFase, registrarRonda, marcarPasso }
}
