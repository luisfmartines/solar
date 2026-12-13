import { Icone } from '../../components/icones'
import { TRACOS_TIPO, type TipoPonto } from './pontos'

type Props = { tamanho?: number }

export const IconeTipo = ({ tipo, tamanho }: Props & { tipo: TipoPonto }) => (
  <Icone tamanho={tamanho}>
    {TRACOS_TIPO[tipo].map((d) => (
      <path key={d} d={d} />
    ))}
  </Icone>
)

export const IconeLoja = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6" />
  </Icone>
)

export const IconeFechar = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icone>
)

export const IconeLocal = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Icone>
)

export const IconeCheck = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icone>
)

/** Ícone de "Posso ajudar" em 3-2/3-4. */
export const IconeMao = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-2.5 0-4-1.2-5.3-3L3 15a1.5 1.5 0 0 1 2.4-1.8L8 16" />
  </Icone>
)
