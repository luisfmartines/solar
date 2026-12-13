import { Link } from 'react-router-dom'
import type { Aba } from '../lib/abas'
import { IconeMapa, IconePlano, IconePredio, IconeSol } from './icones'

const ITENS = [
  { aba: 'missao', rotulo: 'Missão Solar', Icone: IconeSol },
  { aba: 'plano', rotulo: 'Plano da Casa', Icone: IconePlano },
  { aba: 'bairro', rotulo: 'Bairro', Icone: IconeMapa },
  { aba: 'vizinho', rotulo: 'Vizinho', Icone: IconePredio },
] as const

type Props = { aba: Aba; variante: 'celular' | 'cheia' }

export default function TabBar({ aba: abaAtiva, variante }: Props) {
  if (variante === 'cheia') {
    return (
      <nav aria-label="Abas do app" className="flex flex-wrap gap-1">
        {ITENS.map(({ aba, rotulo, Icone }) => {
          const ativa = aba === abaAtiva
          return (
            <Link
              key={aba}
              to={`/?aba=${aba}`}
              aria-current={ativa ? 'page' : undefined}
              className={`inline-flex h-12 items-center gap-2 rounded-pilula px-[18px] text-[16px] ${
                ativa ? 'bg-sun font-extrabold text-ink' : 'font-semibold text-muted'
              }`}
            >
              <Icone />
              {rotulo}
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav
      aria-label="Abas do app"
      className="grid shrink-0 grid-cols-4 gap-0.5 border-t border-line bg-surface px-1.5 pt-2 pb-3.5"
    >
      {ITENS.map(({ aba, rotulo, Icone }) => {
        const ativa = aba === abaAtiva
        return (
          <Link
            key={aba}
            to={`/?aba=${aba}`}
            aria-current={ativa ? 'page' : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 text-center text-[12px] ${
              ativa ? 'font-extrabold text-ink' : 'font-semibold text-muted'
            }`}
          >
            <span
              className={`flex h-8 w-[58px] items-center justify-center rounded-pilula ${
                ativa ? 'bg-sun' : 'bg-transparent'
              }`}
            >
              <Icone />
            </span>
            {rotulo}
          </Link>
        )
      })}
    </nav>
  )
}
