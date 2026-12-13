import { IconePlano } from '../../components/icones'
import { IconeRonda } from './icones'

export type Vista = 'plano' | 'ronda'

const OPCOES = [
  { vista: 'plano', rotulo: 'Plano', Icone: IconePlano },
  { vista: 'ronda', rotulo: 'Ronda', Icone: IconeRonda },
] as const

/** Seletor "Plano | Ronda", igual ao "Mapa | Rede de ajuda" do Bairro. */
export default function SeletorVista({ vista, aoMudar }: { vista: Vista; aoMudar: (v: Vista) => void }) {
  return (
    <div role="group" aria-label="O que mostrar" className="inline-flex self-start rounded-pilula bg-sand p-[3px]">
      {OPCOES.map(({ vista: opcao, rotulo, Icone }) => (
        <button
          key={opcao}
          type="button"
          aria-pressed={vista === opcao}
          onClick={() => aoMudar(opcao)}
          className={`inline-flex h-10 items-center gap-1.5 rounded-pilula px-3 text-[13px] font-bold whitespace-nowrap ${
            vista === opcao ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(43,39,36,0.18)]' : 'bg-transparent text-muted'
          }`}
        >
          <Icone tamanho={16} />
          {rotulo}
        </button>
      ))}
    </div>
  )
}
