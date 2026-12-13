export const ABAS = ['missao', 'plano', 'bairro'] as const

export type Aba = (typeof ABAS)[number]

/** Converte o valor de ?aba= em uma aba válida (padrão: missao). A antiga aba vizinho abre o plano. */
export function lerAba(valor: string | null): Aba {
  if (valor === 'vizinho') return 'plano'
  return ABAS.find((aba) => aba === valor) ?? 'missao'
}
