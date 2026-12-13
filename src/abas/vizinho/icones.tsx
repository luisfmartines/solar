import type { ReactNode } from 'react'
import { Icone } from '../../components/icones'

type Props = { tamanho?: number }

/** Igual a Icone, mas com traço configurável (4-3 usa 2.2, 4-4 usa 2.4). */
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

export const IconePortaVisita = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18" />
    <path d="M14.5 12h.01" />
  </Icone>
)

export const IconeAgua = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11z" />
  </Icone>
)

export const IconePowerBank = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="3" y="7" width="16" height="10" rx="2" />
    <path d="M22 11v2M7 10v4M11 10v4" />
  </Icone>
)

export const IconeMural = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="3" y="4" width="18" height="13" rx="1.5" />
    <path d="M7 21l2-4M17 21l-2-4M7 8h6M7 12h10" />
  </Icone>
)

export const IconeHistorias = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
    <path d="M4 21a2 2 0 0 1 2-2h13v2" />
  </Icone>
)

const PATH_MAO =
  'M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-2.5 0-4-1.2-5.3-3L3 15a1.5 1.5 0 0 1 2.4-1.8L8 16'
const PATH_CHECK = 'M5 12.5l4.5 4.5L19 7.5'

/** "Precisa de algo" (4-3 e 4-4); também é o ícone da missão "Atender pedido". */
export const IconeMaoLevantada = ({ tamanho = 22, traco = 2 }: Props & { traco?: number }) => (
  <IconeTraco tamanho={tamanho} traco={traco}>
    <path d={PATH_MAO} />
  </IconeTraco>
)

export const IconeCheck = ({ tamanho = 22, traco = 2 }: Props & { traco?: number }) => (
  <IconeTraco tamanho={tamanho} traco={traco}>
    <path d={PATH_CHECK} />
  </IconeTraco>
)

export const IconeSetaDireita = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M9 6l6 6-6 6" />
  </Icone>
)

/** Espelho de IconeSetaDireita, para o "Voltar". */
export const IconeSetaEsquerda = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M15 6l-6 6 6 6" />
  </Icone>
)

export const IconeNuvemEnviar = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A4 4 0 0 1 17 18" />
    <path d="M12 12v8M9 15l3-3 3 3" />
  </Icone>
)

export const IconeImpressora = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M7 9V3h10v6" />
    <rect x="3" y="9" width="18" height="8" rx="2" />
    <path d="M7 14h10v7H7z" />
  </Icone>
)

export const IconeQr = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 14h3v3M21 14v.01M14 21h.01M17 21h4v-4" />
  </Icone>
)

export const IconePessoa = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="12" cy="7" r="3.5" />
    <path d="M5 21a7 7 0 0 1 14 0" />
  </Icone>
)
