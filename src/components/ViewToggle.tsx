import type { Modo } from '../lib/modo'
import { IconeCelular, IconeTelaCheia } from './icones'

const OPCOES = [
  { modo: 'celular', rotulo: 'Modo celular', Icone: IconeCelular },
  { modo: 'cheia', rotulo: 'Tela cheia', Icone: IconeTelaCheia },
] as const

type Props = { modo: Modo; aoMudar: (modo: Modo) => void }

export default function ViewToggle({ modo, aoMudar }: Props) {
  return (
    <div role="group" aria-label="Modo de visualização" className="flex rounded-pilula bg-sand p-[3px]">
      {OPCOES.map(({ modo: opcao, rotulo, Icone }) => (
        <button
          key={opcao}
          type="button"
          aria-pressed={modo === opcao}
          onClick={() => aoMudar(opcao)}
          className={`inline-flex h-10 items-center gap-1.5 rounded-pilula px-3 text-[13px] font-bold whitespace-nowrap ${
            modo === opcao
              ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(43,39,36,0.18)]'
              : 'bg-transparent text-muted'
          }`}
        >
          <Icone tamanho={16} />
          {rotulo}
        </button>
      ))}
    </div>
  )
}
