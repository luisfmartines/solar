import { lerJSON, salvarJSON } from '../../lib/storage'
import { supabase } from '../../lib/supabase'
import type { Condominio } from './dados'

/** Condomínio do usuário, guardado no aparelho (funciona offline). */
export type Vinculo = {
  condominio: Condominio
  /** Apartamento de quem usa o app; null até escolher. */
  apartamento: string | null
  sindico: boolean
}

const CHAVE = 'vizinho-vinculo'

export function lerVinculo(): Vinculo | null {
  return lerJSON<Vinculo | null>(CHAVE, null)
}

export function salvarVinculo(vinculo: Vinculo | null): void {
  salvarJSON(CHAVE, vinculo)
}

const COLUNAS = 'id, nome, sindico, andares, aptos_por_andar, mora_sozinho'

/** "Residencial Bela Vista" → "residencial-bela-vista-k3f9" */
function novoId(nome: string): string {
  const base = nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)
  const sufixo = Math.random().toString(36).slice(2, 6)
  return `${base || 'condominio'}-${sufixo}`
}

export type NovoCondominio = Pick<Condominio, 'nome' | 'sindico' | 'andares' | 'aptos_por_andar'>

/** Cria no Supabase. Lança um erro com a mensagem para mostrar na tela. */
export async function criarCondominio(dados: NovoCondominio): Promise<Condominio> {
  if (!supabase) throw new Error('O app está sem conexão com o banco de dados.')
  if (!navigator.onLine) throw new Error('Sem internet. Crie o condomínio quando a conexão voltar.')
  const condominio: Condominio = { ...dados, id: novoId(dados.nome), mora_sozinho: [] }
  const { error } = await supabase.from('condominios').insert(condominio).abortSignal(AbortSignal.timeout(8000))
  if (error) {
    console.warn('Não foi possível criar o condomínio.', error)
    throw new Error('Não foi possível criar o condomínio. Tente de novo.')
  }
  return condominio
}

/** Procura pelo código (id). null = não existe. Lança erro se não deu para consultar. */
export async function buscarCondominio(id: string): Promise<Condominio | null> {
  if (!supabase) throw new Error('O app está sem conexão com o banco de dados.')
  if (!navigator.onLine) throw new Error('Sem internet. Entre no condomínio quando a conexão voltar.')
  const { data, error } = await supabase
    .from('condominios')
    .select(COLUNAS)
    .eq('id', id.trim().toLowerCase())
    .abortSignal(AbortSignal.timeout(8000))
    .maybeSingle()
  if (error) {
    console.warn('Não foi possível buscar o condomínio.', error)
    throw new Error('Não foi possível buscar o condomínio. Tente de novo.')
  }
  return data as Condominio | null
}
