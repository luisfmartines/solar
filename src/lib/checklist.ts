import { lerJSON, salvarJSON } from './storage'

export type ItemChecklist = {
  id: string
  texto: string
  feito: boolean
  origem: 'padrao' | 'simulador' | 'usuario'
}

const CHAVE = 'checklist'

/** Disparado na window quando adicionarItemChecklist inclui um item. */
export const EVENTO_CHECKLIST = 'solar:checklist'

// crypto.randomUUID não existe em http:// fora do localhost (ex.: testar no celular pelo IP)
const novoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

const normalizar = (texto: string) => texto.trim().toLocaleLowerCase('pt-BR')

export function lerChecklist(): ItemChecklist[] {
  return lerJSON<ItemChecklist[]>(CHAVE, [])
}

export function salvarChecklist(lista: ItemChecklist[]): void {
  salvarJSON(CHAVE, lista)
}

/** Não faz nada se o texto estiver vazio ou já existir na lista. */
export function adicionarItemChecklist(texto: string, origem: ItemChecklist['origem']): void {
  const lista = lerChecklist()
  const chave = normalizar(texto)
  if (!chave || lista.some((item) => normalizar(item.texto) === chave)) return
  salvarChecklist([...lista, { id: novoId(), texto: texto.trim(), feito: false, origem }])
  window.dispatchEvent(new Event(EVENTO_CHECKLIST))
}
