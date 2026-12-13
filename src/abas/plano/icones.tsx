import { Icone } from '../../components/icones'

type Props = { tamanho?: number }

export const IconePessoa = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="12" cy="7" r="3.5" />
    <path d="M5 21a7 7 0 0 1 14 0" />
  </Icone>
)

export const IconeCrianca = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="12" cy="7" r="3" />
    <path d="M8 21v-5a4 4 0 0 1 8 0v5M6 13l2 1M18 13l-2 1" />
  </Icone>
)

export const IconePet = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <circle cx="6.5" cy="10" r="1.7" />
    <circle cx="10" cy="6" r="1.7" />
    <circle cx="14" cy="6" r="1.7" />
    <circle cx="17.5" cy="10" r="1.7" />
    <path d="M12 12c-3 0-5 3-5 5.2 0 1.8 1.6 2.3 3 1.8 1.2-.4 2.8-.4 4 0 1.4.5 3-.1 3-1.8C17 15 15 12 12 12z" />
  </Icone>
)

export const IconeRemedio = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z" />
    <path d="M8.5 8.5l7 7" />
  </Icone>
)

export const IconeMenos = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M5 12h14" />
  </Icone>
)

export const IconeMais = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 5v14M5 12h14" />
  </Icone>
)

export const IconeX = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icone>
)

export const IconeRaio = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
  </Icone>
)

export const IconeFogo = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3c4 4 6 7 6 10.5a6 6 0 0 1-12 0C6 10.5 8 9 9 7c.5 2 1.5 3 3 3.5C11.5 8 11.5 5.5 12 3z" />
  </Icone>
)

export const IconeAgua = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11z" />
  </Icone>
)

export const IconeRefeicao = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 1-3 3.5-3 7h3" />
  </Icone>
)

export const IconeLanterna = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M7 3h10v4l-2 3v11H9V10L7 7z" />
    <path d="M12 13v3" />
  </Icone>
)

export const IconeVela = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="9" y="10" width="6" height="11" rx="1" />
    <path d="M12 10V8M12 3c1.5 1.6 2 2.6 2 3.4a2 2 0 0 1-4 0c0-.8.5-1.8 2-3.4z" />
  </Icone>
)

export const IconeBateria = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="3" y="7" width="16" height="10" rx="2" />
    <path d="M22 11v2M7 10v4M11 10v4" />
  </Icone>
)

export const IconeDinheiro = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6 12h.01M18 12h.01" />
  </Icone>
)

export const IconeGelo = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 2v20M4 7l16 10M20 7L4 17M9 4l3 2 3-2M9 20l3-2 3 2" />
  </Icone>
)

export const IconeTelefone = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </Icone>
)

export const IconeImpressora = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M7 9V3h10v6" />
    <rect x="3" y="9" width="18" height="8" rx="2" />
    <path d="M7 14h10v7H7z" />
  </Icone>
)

/** Ícone da visita do Vizinho, usado na ronda de rotina. */
export const IconeRonda = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18" />
    <path d="M14.5 12h.01" />
  </Icone>
)

/** Galão de diesel, igual ao da Rede de ajuda. */
export const IconeDiesel = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M6 3h8l4 4v14H6zM9 3v3h4M12 11c1.5 2 2.5 3.2 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1.3 1-2.5 2.5-4.5z" />
  </Icone>
)

/** Cilindro de oxigênio, igual ao do mapa e da Rede de ajuda. */
export const IconeCilindro = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M9 7h6v13H9zM10 7V4h4v3" />
  </Icone>
)

/** Seta do "Voltar", igual à do Vizinho. */
export const IconeSetaEsquerda = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M15 6l-6 6 6 6" />
  </Icone>
)

/** Escudo do aviso de 3-3. */
export const IconeEscudo = ({ tamanho }: Props) => (
  <Icone tamanho={tamanho}>
    <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
  </Icone>
)
