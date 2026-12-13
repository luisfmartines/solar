import { lerJSON, salvarJSON } from '../../lib/storage'

export type Contato = { nome: string; telefone: string }

const CHAVE = 'contatos'
const TOTAL = 3

export function lerContatos(): Contato[] {
  const salvos = lerJSON<Contato[]>(CHAVE, [])
  return Array.from({ length: TOTAL }, (_, i) => salvos[i] ?? { nome: '', telefone: '' })
}

export const salvarContatos = (contatos: Contato[]) => salvarJSON(CHAVE, contatos)
