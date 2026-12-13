import type { ButtonHTMLAttributes, ElementType, HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { IconeAlerta } from './icones'

type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Se informado, o botão vira um link interno (ex.: "/?aba=plano"). */
  to?: string
}

function BotaoBase({ to, type = 'button', className, children, ...resto }: BotaoProps) {
  if (to !== undefined) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <button type={type} className={className} {...resto}>
      {children}
    </button>
  )
}

type BotaoGrandeProps = BotaoProps & {
  /** "auto" = largura do conteúdo, como "Novo card" em 3-4. */
  largura?: 'total' | 'auto'
  /** "grande" = 56px/18px, como "Gerar Cartão de Geladeira" em 2-2. */
  tamanho?: 'normal' | 'grande'
}

function BotaoGrande({ largura = 'total', tamanho = 'normal', className = '', ...resto }: BotaoGrandeProps) {
  return (
    <BotaoBase
      {...resto}
      className={`items-center justify-center gap-2 rounded-botao px-5 font-bold ${
        largura === 'total' ? 'flex w-full' : 'inline-flex'
      } ${tamanho === 'grande' ? 'min-h-14 text-[18px]' : 'min-h-[52px] text-[17px]'} ${className}`}
    />
  )
}

export const BotaoPrincipal = ({ className = '', ...resto }: BotaoGrandeProps) => (
  <BotaoGrande {...resto} className={`bg-sun text-ink ${className}`} />
)

export const BotaoSecundario = ({ className = '', ...resto }: BotaoGrandeProps) => (
  <BotaoGrande {...resto} className={`border-[1.5px] border-line-strong bg-surface text-ink ${className}`} />
)

/** Botão de texto, como "Demo: mudar nível" em 1-1 (ícone de 16px antes do texto). */
export const BotaoTexto = ({ className = '', ...resto }: BotaoProps) => (
  <BotaoBase
    {...resto}
    className={`inline-flex h-11 items-center gap-1.5 px-1.5 text-[14px] font-semibold text-orange-ink ${className}`}
  />
)

const RAIOS = {
  16: 'rounded-botao',
  18: 'rounded-card-sm',
  20: 'rounded-card',
  22: 'rounded-secao-sm',
  24: 'rounded-secao',
} as const

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  raio?: keyof typeof RAIOS
}

/** Fundo branco com borda. O padding muda em cada tela: passe por className. */
export const Card = ({ as: Tag = 'div', raio = 20, className = '', ...resto }: CardProps) => (
  <Tag {...resto} className={`border border-line bg-surface ${RAIOS[raio]} ${className}`} />
)

/** Etiqueta neutra, como "Rodada 1 de 6" em 1-1. */
export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-7 items-center self-start rounded-pilula bg-sand px-3 text-[13px] font-bold">
    {children}
  </span>
)

type AvisoProps = {
  children: ReactNode
  icone?: ReactNode
  /** "verde" = retorno de acerto da aba 1 (ver LEIA-ME). */
  tom?: 'laranja' | 'verde'
}

/** Bloco com ícone, como "Priorize alimentos que não precisam cozinhar." em 2-1. */
export const Aviso = ({ children, icone = <IconeAlerta tamanho={24} />, tom = 'laranja' }: AvisoProps) => (
  <div
    className={`flex items-start gap-2.5 rounded-botao p-3.5 ${
      tom === 'verde' ? 'bg-green-soft text-green-ink' : 'bg-orange-soft text-orange-ink'
    }`}
  >
    {icone}
    <div className="text-[16px] leading-[1.4] font-bold">{children}</div>
  </div>
)
