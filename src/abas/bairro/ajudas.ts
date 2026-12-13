import { useState } from 'react'
import { lerJSON, salvarJSON } from '../../lib/storage'
import { RUAS } from './ruas'

export type ModoAjuda = 'posso' | 'preciso'
export type TipoAjuda =
  | 'agua'
  | 'celular'
  | 'energia-medica'
  | 'alimento'
  | 'remedio'
  | 'visita'
  | 'voluntario'
  | 'diesel'
  | 'oxigenio'
  | 'gelo'

/** Só tipo, rua e horário: nunca nome, telefone ou condição de saúde. */
export type Ajuda = {
  id: string
  modo: ModoAjuda
  tipo: TipoAjuda
  rua: string
  /** Momento da publicação (ms). */
  criadoEm: number
  /** Criado neste aparelho: pode ser removido. */
  doUsuario: boolean
}

const CHAVE = 'ajudas' // localStorage "solar:ajudas"

/** Cards de exemplo do design, publicados "há 20 min" no primeiro uso. */
function exemplos(): Ajuda[] {
  const criadoEm = Date.now() - 20 * 60_000
  const base = [
    ['posso', 'agua', RUAS[0]],
    ['posso', 'celular', RUAS[1]],
    ['posso', 'alimento', RUAS[2]],
    ['preciso', 'energia-medica', RUAS[3]],
    ['preciso', 'visita', RUAS[4]],
    ['preciso', 'remedio', RUAS[5]],
    ['preciso', 'voluntario', RUAS[1]],
    ['posso', 'diesel', RUAS[2]],
    ['preciso', 'oxigenio', RUAS[0]],
    ['posso', 'gelo', RUAS[3]],
  ] as const
  return base.map(([modo, tipo, rua], i) => ({ id: `exemplo-${i}`, modo, tipo, rua, criadoEm, doUsuario: false }))
}

// crypto.randomUUID não existe em http:// fora do localhost (ex.: testar no celular pelo IP)
const novoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export function useAjudas() {
  const [ajudas, setAjudas] = useState<Ajuda[]>(() => {
    const salvas = lerJSON<Ajuda[] | null>(CHAVE, null)
    if (salvas) {
      // Exemplos salvos antes pegam as ruas atuais; os cards do usuário ficam como estão.
      const todos = exemplos()
      const atuais = new Map(todos.map((e) => [e.id, e]))
      const atualizadas = salvas.map((s) => (s.doUsuario ? s : { ...s, rua: atuais.get(s.id)?.rua ?? s.rua }))
      // Exemplos criados depois (ex.: exemplo-6 a exemplo-9) entram para quem já tinha a lista salva.
      const ids = new Set(salvas.map((s) => s.id))
      const faltam = todos.filter((e) => !ids.has(e.id))
      if (faltam.length === 0) return atualizadas
      const completas = [...atualizadas, ...faltam]
      salvarJSON(CHAVE, completas)
      return completas
    }
    const iniciais = exemplos()
    salvarJSON(CHAVE, iniciais)
    return iniciais
  })

  function mudar(novas: Ajuda[]) {
    setAjudas(novas)
    salvarJSON(CHAVE, novas)
  }

  return {
    ajudas,
    publicar: (a: Omit<Ajuda, 'id' | 'criadoEm' | 'doUsuario'>) =>
      mudar([{ ...a, id: novoId(), criadoEm: Date.now(), doUsuario: true }, ...ajudas]),
    remover: (id: string) => mudar(ajudas.filter((a) => a.id !== id)),
  }
}
