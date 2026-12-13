import { IconeMais, IconeMenos } from './icones'

const BOTAO =
  'flex size-11 items-center justify-center rounded-icone border-[1.5px] border-line-strong bg-surface text-ink disabled:text-line-strong'

type Props = {
  rotulo: string
  valor: number
  min?: number
  max?: number
  /** Sem aoMudar, mostra só o valor. */
  aoMudar?: (valor: number) => void
}

/** Stepper de 2-1 (os botões - e + com o valor no meio). */
export default function Contador({ rotulo, valor, min = 0, max = Infinity, aoMudar }: Props) {
  if (!aoMudar) return <span className="text-[20px] font-extrabold tabular-nums">{valor}</span>
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={`Diminuir ${rotulo}`}
        disabled={valor <= min}
        onClick={() => aoMudar(valor - 1)}
        className={BOTAO}
      >
        <IconeMenos tamanho={20} />
      </button>
      <output aria-label={rotulo} className="min-w-[30px] text-center text-[20px] font-extrabold tabular-nums">
        {valor}
      </output>
      <button
        type="button"
        aria-label={`Aumentar ${rotulo}`}
        disabled={valor >= max}
        onClick={() => aoMudar(valor + 1)}
        className={BOTAO}
      >
        <IconeMais tamanho={20} />
      </button>
    </div>
  )
}
