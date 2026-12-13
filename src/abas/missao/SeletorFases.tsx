import type { Fase } from '../../casa/protocolo'

const FASES: { fase: Fase; rotulo: string }[] = [
  { fase: 'alerta', rotulo: 'Alerta' },
  { fase: '24h', rotulo: '24 h' },
  { fase: 'dias', rotulo: 'Dias 2 a 10' },
  { fase: 'volta', rotulo: 'Volta' },
]

type Props = { fase: Fase; aoMudar: (fase: Fase) => void }

/** Mesmo visual do grupo "Modo celular | Tela cheia" (ViewToggle). */
export default function SeletorFases({ fase, aoMudar }: Props) {
  return (
    <div role="group" aria-label="Fase do apagão" className="flex rounded-pilula bg-sand p-[3px]">
      {FASES.map(({ fase: opcao, rotulo }) => (
        <button
          key={opcao}
          type="button"
          aria-pressed={fase === opcao}
          onClick={() => aoMudar(opcao)}
          className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-pilula px-3 text-[13px] font-bold whitespace-nowrap ${
            fase === opcao ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(43,39,36,0.18)]' : 'bg-transparent text-muted'
          }`}
        >
          {rotulo}
        </button>
      ))}
    </div>
  )
}
