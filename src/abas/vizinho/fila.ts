import { lerJSON, salvarJSON } from '../../lib/storage'
import { supabase } from '../../lib/supabase'
import type { MissaoId } from './dados'

export type StatusRegistro = 'tudo_bem' | 'precisa'

/** Linha da tabela "registros": o que o voluntário fez. */
export type Registro = {
  client_id: string
  condominio_id: string
  apartamento: string
  missao_id: MissaoId
  status: StatusRegistro
  observacao: string
  criado_em: string
  /** Pedido de morador que este registro atendeu. */
  pedido_id: string | null
}

/** Linha da tabela "pedidos": o que o morador pediu. */
export type Pedido = {
  client_id: string
  condominio_id: string
  apartamento: string
  missao_id: MissaoId
  observacao: string
  criado_em: string
}

type NaFila<T> = T & { sincronizado: boolean }
export type RegistroFila = NaFila<Registro>
export type PedidoFila = NaFila<Pedido>

/** Disparado na window sempre que uma das filas muda. */
export const EVENTO_FILA = 'solar:fila'

// crypto.randomUUID só existe em contexto seguro (https ou localhost); no celular pelo IP, gera um v4 na mão
function novoClientId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** Uma fila no localStorage que é enviada para uma tabela com upsert por client_id. */
function criarFila<T extends { client_id: string }>(chave: string, tabela: string, normalizar: (item: T) => T) {
  const ler = (): NaFila<T>[] =>
    lerJSON<NaFila<T>[]>(chave, []).map((item) => ({ ...normalizar(item), sincronizado: item.sincronizado }))

  const salvar = (fila: NaFila<T>[]) => {
    salvarJSON(chave, fila)
    window.dispatchEvent(new Event(EVENTO_FILA))
  }

  const adicionar = (item: T): NaFila<T> => {
    const naFila = { ...item, sincronizado: false }
    salvar([...ler(), naFila])
    return naFila
  }

  async function enviar(): Promise<void> {
    const lote = ler().filter((item) => !item.sincronizado)
    if (!supabase || lote.length === 0 || !navigator.onLine) return
    // sem o campo "sincronizado", que só existe no aparelho
    const linhas = lote.map((item) => {
      const linha: Record<string, unknown> = { ...item }
      delete linha.sincronizado
      return linha
    })
    try {
      const { error } = await supabase
        .from(tabela)
        .upsert(linhas, { onConflict: 'client_id', ignoreDuplicates: true })
        .abortSignal(AbortSignal.timeout(8000))
      if (error) throw error
    } catch (erro) {
      console.warn(`Não foi possível sincronizar "${tabela}".`, erro)
      return
    }
    // relê a fila: pode ter entrado item novo durante o envio
    const enviados = new Set(lote.map((item) => item.client_id))
    salvar(ler().map((item) => (enviados.has(item.client_id) ? { ...item, sincronizado: true } : item)))
  }

  return { ler, adicionar, enviar }
}

// registros gravados antes do cadastro de condomínio eram todos do Aurora
const filaRegistros = criarFila<Registro>('fila', 'registros', (r) => ({
  ...r,
  condominio_id: r.condominio_id ?? 'aurora',
  pedido_id: r.pedido_id ?? null,
}))
const filaPedidos = criarFila<Pedido>('fila-pedidos', 'pedidos', (p) => p)

export const lerFilaRegistros = filaRegistros.ler
export const lerFilaPedidos = filaPedidos.ler

export const pendentes = <T extends { sincronizado: boolean }>(fila: T[]) => fila.filter((item) => !item.sincronizado)

export function adicionarRegistro(
  dados: Pick<Registro, 'condominio_id' | 'apartamento' | 'missao_id' | 'status' | 'observacao' | 'pedido_id'>,
): RegistroFila {
  return filaRegistros.adicionar({
    client_id: novoClientId(),
    ...dados,
    observacao: dados.observacao.trim(),
    criado_em: new Date().toISOString(),
  })
}

export function adicionarPedido(
  dados: Pick<Pedido, 'condominio_id' | 'apartamento' | 'missao_id' | 'observacao'>,
): PedidoFila {
  return filaPedidos.adicionar({
    client_id: novoClientId(),
    ...dados,
    observacao: dados.observacao.trim(),
    criado_em: new Date().toISOString(),
  })
}

let emAndamento: Promise<void> | null = null

/** Envia os pendentes das duas filas e marca os enviados. Nunca lança erro. */
export function sincronizar(): Promise<void> {
  // pedidos antes: um registro pode apontar para um pedido feito neste aparelho
  emAndamento ??= filaPedidos
    .enviar()
    .then(() => filaRegistros.enviar())
    .finally(() => {
      emAndamento = null
    })
  return emAndamento
}
