export const ABAS = ['missao', 'plano', 'bairro', 'vizinho'] as const

export type Aba = (typeof ABAS)[number]

/** Converte o valor de ?aba= em uma aba válida (padrão: missao). */
export function lerAba(valor: string | null): Aba {
  return ABAS.find((aba) => aba === valor) ?? 'missao'
}
