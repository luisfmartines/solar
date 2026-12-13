import { lerJSON, salvarJSON } from '../lib/storage'
import { supabase } from '../lib/supabase'
import type { Casa, RondaId } from './dados'
import { casaParaLinha, EVENTO_FILA, lerVinculo, salvarVinculo } from './vinculo'

export { EVENTO_FILA }

export type StatusRonda = 'tudo_bem' | 'precisa'

/** Linha da tabela "rondas": o que foi visto num quarto. */
export type Ronda = {
  client_id: string
  casa_id: string
  quarto: string
  ronda_id: RondaId
  status: StatusRonda
  observacao: string
  criado_em: string
}

/** Linha da tabela "passos": alguém marcou ou desmarcou um passo do protocolo. */
export type EventoPasso = {
  client_id: string
  casa_id: string
  passo_id: string
  feito: boolean
  criado_em: string
}

type NaFila<T> = T & { sincronizado: boolean }
export type RondaFila = NaFila<Ronda>
export type PassoFila = NaFila<EventoPasso>

// crypto.randomUUID só existe em contexto seguro (https ou localhost); no celular pelo IP, gera um v4 na mão
export function novoClientId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** Uma fila no localStorage que é enviada para uma tabela com upsert por client_id. */
export function criarFila<T extends { client_id: string }>(chave: string, tabela: string) {
  const ler = (): NaFila<T>[] => lerJSON<NaFila<T>[]>(chave, [])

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

const filaRondas = criarFila<Ronda>('fila-rondas', 'rondas')
const filaPassos = criarFila<EventoPasso>('fila-passos', 'passos')

export const lerFilaRondas = filaRondas.ler
export const lerFilaPassos = filaPassos.ler

export const naoEnviados = <T extends { sincronizado: boolean }>(fila: T[]) =>
  fila.filter((item) => !item.sincronizado)

export function adicionarRonda(
  dados: Pick<Ronda, 'casa_id' | 'quarto' | 'ronda_id' | 'status' | 'observacao'>,
): RondaFila {
  return filaRondas.adicionar({
    client_id: novoClientId(),
    ...dados,
    observacao: dados.observacao.trim(),
    criado_em: new Date().toISOString(),
  })
}

export function adicionarPasso(dados: Pick<EventoPasso, 'casa_id' | 'passo_id' | 'feito'>): PassoFila {
  return filaPassos.adicionar({ client_id: novoClientId(), ...dados, criado_em: new Date().toISOString() })
}

// Casas mudadas neste aparelho e ainda não enviadas, por id: trocar de casa offline não perde a mudança
const CHAVE_CASAS = 'fila-casas'
const lerCasasNaFila = () => lerJSON<Record<string, Casa>>(CHAVE_CASAS, {})

export const casaNaFila = (casaId: string): boolean => casaId in lerCasasNaFila()

function tirarCasaDaFila(casaId: string): void {
  const casas = lerCasasNaFila()
  delete casas[casaId]
  salvarJSON(CHAVE_CASAS, casas)
}

// compara como data: o Postgres devolve "+00:00" com microssegundos, e o aparelho usa "Z"
const instante = (casa: Casa) => new Date(casa.atualizadoEm).getTime()

/** Salva a casa no aparelho com um novo atualizadoEm e deixa na fila para enviar. */
export function salvarCasaLocal(casa: Casa): Casa {
  const vinculo = lerVinculo()
  if (vinculo?.casa.id !== casa.id) return casa
  // sempre depois da versão que já temos, mesmo com o relógio do aparelho atrasado
  const agora = Math.max(Date.now(), instante(vinculo.casa) + 1)
  const nova = { ...casa, atualizadoEm: new Date(agora).toISOString() }
  salvarJSON(CHAVE_CASAS, { ...lerCasasNaFila(), [nova.id]: nova })
  salvarVinculo({ ...vinculo, casa: nova })
  return nova
}

/** Fica com a casa do servidor se ela for mais nova que a do aparelho. */
export function receberCasa(casa: Casa): void {
  const vinculo = lerVinculo()
  if (vinculo?.casa.id !== casa.id || instante(casa) <= instante(vinculo.casa)) return
  tirarCasaDaFila(casa.id)
  salvarVinculo({ ...vinculo, casa })
}

/** Envia as casas da fila. Cada uma só é gravada se for mais nova que a do servidor. Nunca lança erro. */
export async function enviarCasa(): Promise<void> {
  if (!supabase || !navigator.onLine) return
  for (const casa of Object.values(lerCasasNaFila())) {
    const linha = casaParaLinha(casa)
    try {
      // cria se não existir; depois atualiza só se a do servidor for mais velha (o banco compara, sem corrida)
      const criar = await supabase
        .from('casas')
        .upsert(linha, { onConflict: 'id', ignoreDuplicates: true })
        .abortSignal(AbortSignal.timeout(8000))
      if (criar.error) throw criar.error
      const mudar = await supabase
        .from('casas')
        .update(linha)
        .eq('id', casa.id)
        .lt('atualizado_em', casa.atualizadoEm)
        .abortSignal(AbortSignal.timeout(8000))
      if (mudar.error) throw mudar.error
    } catch (erro) {
      console.warn('Não foi possível sincronizar a casa.', erro)
      continue
    }
    // se a casa mudou de novo durante o envio, a versão nova continua na fila
    if (lerCasasNaFila()[casa.id]?.atualizadoEm === casa.atualizadoEm) {
      tirarCasaDaFila(casa.id)
      window.dispatchEvent(new Event(EVENTO_FILA))
    }
  }
}

let emAndamento: Promise<void> | null = null
let proxima: Promise<void> | null = null

/** Envia a casa e os pendentes das duas filas. Nunca lança erro. */
export function sincronizar(): Promise<void> {
  // já tem um envio em curso: espera e envia de novo, para levar também o que acabou de entrar
  if (emAndamento) {
    proxima ??= emAndamento.then(() => {
      proxima = null
      return sincronizar()
    })
    return proxima
  }
  // a casa vai antes: rondas e passos apontam para ela
  emAndamento = enviarCasa()
    .then(() => filaRondas.enviar())
    .then(() => filaPassos.enviar())
    .finally(() => {
      emAndamento = null
    })
  return emAndamento
}
