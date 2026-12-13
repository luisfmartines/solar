import { lerJSON, salvarJSON } from '../../lib/storage'
import { BARRAS, DILEMAS, type Barras, type Opcao } from './dilemas'

const CHAVE = 'simulador'

export type Partida = {
  /** Índice em DILEMAS; igual a DILEMAS.length no resultado. */
  rodada: number
  barras: Barras
  /** Ordem embaralhada das opções da rodada (índices em DILEMAS[rodada].opcoes). */
  ordem: number[]
  /** Preenchido depois da escolha: posição em `ordem` e quanto cada barra mudou de fato. */
  escolha: { indice: number; mudancas: Barras } | null
  /** Itens que esta partida mandou para o checklist. */
  itens: string[]
}

function novaOrdem(rodada: number): number[] {
  const copia = DILEMAS[rodada]?.opcoes.map((_, i) => i) ?? []
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

export const novaPartida = (): Partida => ({
  rodada: 0,
  barras: { energia: 50, agua: 50, seguranca: 50, calma: 50 },
  ordem: novaOrdem(0),
  escolha: null,
  itens: [],
})

/** Opções da rodada na ordem em que aparecem. */
export const opcoesDaRodada = ({ rodada, ordem }: Partida): Opcao[] => ordem.map((i) => DILEMAS[rodada].opcoes[i])

export function escolher(partida: Partida, indice: number): Partida {
  const { efeitos, erro } = opcoesDaRodada(partida)[indice]
  const barras = { ...partida.barras }
  const mudancas: Barras = { energia: 0, agua: 0, seguranca: 0, calma: 0 }
  for (const barra of BARRAS) {
    barras[barra] = Math.min(100, Math.max(0, barras[barra] + (efeitos[barra] ?? 0)))
    mudancas[barra] = barras[barra] - partida.barras[barra]
  }
  return {
    ...partida,
    barras,
    escolha: { indice, mudancas },
    itens: erro ? [...partida.itens, erro.item] : partida.itens,
  }
}

export function avancar(partida: Partida): Partida {
  const rodada = partida.rodada + 1
  return { ...partida, rodada, ordem: novaOrdem(rodada), escolha: null }
}

const ehInteiro = (valor: unknown, min: number, max: number) =>
  Number.isInteger(valor) && (valor as number) >= min && (valor as number) <= max

/** Confere o que veio do localStorage: um dado quebrado não pode travar a aba. */
function valida(p: Partial<Partida> | null): p is Partida {
  if (!p || !ehInteiro(p.rodada, 0, DILEMAS.length)) return false
  const barrasOk = (barras: Partial<Barras> | undefined, min: number) =>
    BARRAS.every((barra) => ehInteiro(barras?.[barra], min, 100))
  const ordem = p.rodada === DILEMAS.length ? '' : '0,1,2'
  return (
    barrasOk(p.barras, 0) &&
    Array.isArray(p.ordem) &&
    [...p.ordem].sort().join() === ordem &&
    (p.escolha === null ||
      (ordem !== '' && ehInteiro(p.escolha?.indice, 0, 2) && barrasOk(p.escolha?.mudancas, -100))) &&
    Array.isArray(p.itens) &&
    p.itens.every((item) => typeof item === 'string')
  )
}

/** Retoma a partida salva ou começa uma nova. */
export function lerPartida(): Partida {
  const salva = lerJSON<Partial<Partida> | null>(CHAVE, null)
  return valida(salva) ? salva : novaPartida()
}

export const salvarPartida = (partida: Partida) => salvarJSON(CHAVE, partida)

/** Perfil pela média das quatro barras. */
export function perfil(barras: Barras): { titulo: string; texto: string } {
  const media = BARRAS.reduce((soma, barra) => soma + barras[barra], 0) / BARRAS.length
  if (media >= 70) {
    return { titulo: 'Preparado', texto: 'Você usou bem as horas de aviso. Sua casa está pronta.' }
  }
  if (media >= 45) {
    return {
      titulo: 'No sufoco',
      texto: 'Você deixou para depois o que mais pesa no apagão: água e energia. Com o plano, isso se resolve.',
    }
  }
  return {
    titulo: 'Pego de surpresa',
    texto: 'O apagão te pegou desprevenido. O plano abaixo resolve isso.',
  }
}
