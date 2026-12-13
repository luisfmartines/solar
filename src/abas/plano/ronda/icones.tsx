import type { ReactNode } from 'react'
import { Icone } from '../../../components/icones'

type Props = { tamanho?: number }

/** Igual a Icone, mas com traço configurável (2-7 usa 2.2, 2-8 usa 2.4). */
function IconeTraco({ tamanho, traco, children }: { tamanho: number; traco: number; children: ReactNode }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  )
}

/** "Precisa de algo"; também é o ícone da ronda "Atender pedido". */
export const IconeMaoLevantada = ({ tamanho = 22, traco = 2 }: Props & { traco?: number }) => (
  <IconeTraco tamanho={tamanho} traco={traco}>
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-2.5 0-4-1.2-5.3-3L3 15a1.5 1.5 0 0 1 2.4-1.8L8 16" />
  </IconeTraco>
)

export const IconeCheck = ({ tamanho = 22, traco = 2 }: Props & { traco?: number }) => (
  <IconeTraco tamanho={tamanho} traco={traco}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </IconeTraco>
)

export const IconeSetaDireita = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M9 6l6 6-6 6" />
  </Icone>
)

export const IconeNuvemEnviar = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A4 4 0 0 1 17 18" />
    <path d="M12 12v8M9 15l3-3 3 3" />
  </Icone>
)

/** Mural do Vizinho, usado no quadro do posto. */
export const IconeQuadro = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="3" y="4" width="18" height="13" rx="1.5" />
    <path d="M7 21l2-4M17 21l-2-4M7 8h6M7 12h10" />
  </Icone>
)

/** Novo: pessoa deitada com a seta de virar. */
export const IconePosicao = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="5" cy="14.5" r="2" />
    <path d="M10 16.5h11M3 20.5h18" />
    <path d="M7 8a6.5 6.5 0 0 1 11.5 1.5M19 5v4.5h-4.5" />
  </Icone>
)

/** Novo: O2. */
export const IconeOxigenio = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="8.5" cy="11" r="5.5" />
    <path d="M17 14.5a2 2 0 1 1 3.4 1.4L17 19.5h4" />
  </Icone>
)

/** Novo: frasco de remédio. */
export const IconeFrasco = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="8" y="3" width="8" height="4" rx="1" />
    <path d="M9 7v1.5A3.5 3.5 0 0 0 7 11.5V19a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-7.5a3.5 3.5 0 0 0-2-3V7" />
    <path d="M12 12.5v5M9.5 15h5" />
  </Icone>
)
