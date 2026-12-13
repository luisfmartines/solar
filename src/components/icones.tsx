import type { ReactNode } from 'react'

type IconeProps = { tamanho?: number; children: ReactNode }

/** Base de todos os ícones dos mockups: passe os <path> copiados do .dc.html como children. */
export function Icone({ tamanho = 22, children }: IconeProps) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  )
}

type Props = { tamanho?: number }

export const IconeSol = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Icone>
)

export const IconePlano = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4" />
  </Icone>
)

export const IconeMapa = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
    <path d="M9 3v15M15 6v15" />
  </Icone>
)

export const IconePredio = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="5" y="3" width="14" height="18" rx="1.5" />
    <path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M11 21v-3h2v3" />
  </Icone>
)

export const IconeCelular = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="7" y="2.5" width="10" height="19" rx="2" />
    <path d="M11 18.5h2" />
  </Icone>
)

export const IconeTelaCheia = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </Icone>
)

export const IconeOnline = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" />
    <path d="M12 20h.01" />
  </Icone>
)

export const IconeOffline = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 4-2.2M19 12.5a10 10 0 0 0-2.4-1.6M2 8.8a15 15 0 0 1 4-2.6M22 8.8A15 15 0 0 0 11 5" />
    <path d="M12 20h.01" />
  </Icone>
)

export const IconeAlerta = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3.5L2.5 20h19z" />
    <path d="M12 10v4M12 17h.01" />
  </Icone>
)
