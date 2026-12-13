import { lerJSON, salvarJSON } from '../lib/storage'
import { supabase } from '../lib/supabase'
import { LAR_AURORA, ROTULOS_CONTATOS, SEM_NECESSIDADES, type Casa, type Vinculo } from './dados'

const CHAVE = 'casa-vinculo'

/** Disparado na window quando a casa, uma das filas ou a cópia do servidor muda no aparelho. */
export const EVENTO_FILA = 'solar:fila-casa'

export function lerVinculo(): Vinculo | null {
  return lerJSON<Vinculo | null>(CHAVE, null)
}

export function salvarVinculo(vinculo: Vinculo | null): void {
  salvarJSON(CHAVE, vinculo)
  window.dispatchEvent(new Event(EVENTO_FILA))
}

// Atalho de teste: /?aba=missao&demo=1 entra no Lar Aurora como gestor
if (new URLSearchParams(window.location.search).get('demo') === '1' && !lerVinculo()) {
  salvarVinculo({ casa: LAR_AURORA, papel: 'gestor' })
}

/** Linha da tabela "casas" do Supabase. */
type LinhaCasa = Pick<Casa, 'id' | 'nome' | 'responsavel' | 'quartos' | 'equipe' | 'estrutura' | 'contatos'> & {
  apagao_inicio: string | null
  apagao_fim: string | null
  atualizado_em: string
}

export const COLUNAS_CASA =
  'id, nome, responsavel, quartos, equipe, estrutura, contatos, apagao_inicio, apagao_fim, atualizado_em'

export function casaParaLinha({ apagaoInicio, apagaoFim, atualizadoEm, ...resto }: Casa): LinhaCasa {
  return { ...resto, apagao_inicio: apagaoInicio, apagao_fim: apagaoFim, atualizado_em: atualizadoEm }
}

export function linhaParaCasa({ apagao_inicio, apagao_fim, atualizado_em, ...resto }: LinhaCasa): Casa {
  return { ...resto, apagaoInicio: apagao_inicio, apagaoFim: apagao_fim, atualizadoEm: atualizado_em }
}

/** "Lar Bem Viver" → "lar-bem-viver-k3f9" */
function novoId(nome: string): string {
  const base = nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)
  const sufixo = Math.random().toString(36).slice(2, 6)
  return `${base || 'casa'}-${sufixo}`
}

export type NovaCasa = Pick<Casa, 'nome' | 'responsavel'> & { numQuartos: number }

/** Cria no Supabase. Lança um erro com a mensagem para mostrar na tela. */
export async function criarCasa({ nome, responsavel, numQuartos }: NovaCasa): Promise<Casa> {
  if (!supabase) throw new Error('O app está sem conexão com o banco de dados.')
  if (!navigator.onLine) throw new Error('Sem internet. Crie a casa quando a conexão voltar.')
  const casa: Casa = {
    id: novoId(nome),
    nome,
    responsavel,
    quartos: Array.from({ length: numQuartos }, (_, i) => ({
      numero: String(i + 1),
      idosos: 1,
      necessidades: { ...SEM_NECESSIDADES },
    })),
    equipe: { manha: 0, tarde: 0, noite: 0 },
    estrutura: { gerador: false, dieselLitros: 0, caixaLitros: 0, fogao: 'gas', elevador: false },
    contatos: ROTULOS_CONTATOS.map((rotulo) => ({ rotulo, nome: '', telefone: '' })),
    apagaoInicio: null,
    apagaoFim: null,
    atualizadoEm: new Date().toISOString(),
  }
  const { error } = await supabase.from('casas').insert(casaParaLinha(casa)).abortSignal(AbortSignal.timeout(8000))
  if (error) {
    console.warn('Não foi possível criar a casa.', error)
    throw new Error('Não foi possível criar a casa. Tente de novo.')
  }
  return casa
}

/** Procura pelo código (id). null = não existe. Lança erro se não deu para consultar. */
export async function buscarCasa(codigo: string): Promise<Casa | null> {
  if (!supabase) throw new Error('O app está sem conexão com o banco de dados.')
  if (!navigator.onLine) throw new Error('Sem internet. Entre na casa quando a conexão voltar.')
  const { data, error } = await supabase
    .from('casas')
    .select(COLUNAS_CASA)
    .eq('id', codigo.trim().toLowerCase())
    .abortSignal(AbortSignal.timeout(8000))
    .maybeSingle()
  if (error) {
    console.warn('Não foi possível buscar a casa.', error)
    throw new Error('Não foi possível buscar a casa. Tente de novo.')
  }
  return data ? linhaParaCasa(data as LinhaCasa) : null
}
