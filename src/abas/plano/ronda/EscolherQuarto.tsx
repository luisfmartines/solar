import type { Casa, TipoRonda } from '../../../casa/dados'
import { BotaoTexto, Chip } from '../../../components/ui'
import { IconeSetaEsquerda } from '../icones'

type Props = {
  casa: Casa
  ronda: TipoRonda
  /** Quarto do pedido (como o 302 de 4-2); null = nenhum. */
  destacado: string | null
  aoVoltar: () => void
  aoEscolher: (quarto: string) => void
}

/** 2-6: a grade de 4-2, sem o QR. */
export default function EscolherQuarto({ casa, ronda, destacado, aoVoltar, aoEscolher }: Props) {
  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>

      <div className="flex flex-col gap-2.5">
        <Chip>{ronda.titulo}</Chip>
        <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          Escolha o quarto
        </h1>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {casa.quartos.map((quarto) => {
          const { numero } = quarto
          const serve = ronda.servePara(quarto)
          const cor = !serve
            ? 'border-[1.5px] border-cell-none bg-cell-none text-[#5E5750]'
            : numero === destacado
              ? 'border-2 border-sun bg-sun-soft text-ink'
              : 'border-[1.5px] border-line-strong bg-surface text-ink'
          return (
            <button
              key={numero}
              type="button"
              disabled={!serve}
              onClick={() => aoEscolher(numero)}
              aria-label={`Quarto ${numero}`}
              aria-current={numero === destacado ? 'true' : undefined}
              className={`flex min-h-14 items-center justify-center rounded-campo text-[20px] font-extrabold tabular-nums ${cor}`}
            >
              {numero}
            </button>
          )
        })}
      </div>
    </>
  )
}
