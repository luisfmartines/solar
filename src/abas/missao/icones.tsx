import { Icone } from '../../components/icones'

type Props = { tamanho?: number }

export const IconeRelogio = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icone>
)

export const IconeSeta = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icone>
)

export const IconeRecarregar = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />
  </Icone>
)

export const IconeEnergia = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
  </Icone>
)

export const IconeAgua = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11z" />
  </Icone>
)

export const IconeSeguranca = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
  </Icone>
)

export const IconeCalma = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
  </Icone>
)

export const IconeDesceu = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </Icone>
)

export const IconeSubiu = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Icone>
)

export const IconeMais = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 5v14M5 12h14" />
  </Icone>
)

export const IconeCheck = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icone>
)
