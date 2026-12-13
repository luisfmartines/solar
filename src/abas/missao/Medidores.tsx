import { BARRAS, type Barras } from './dilemas'
import { IconeAgua, IconeCalma, IconeDesceu, IconeEnergia, IconeSeguranca, IconeSubiu } from './icones'

const ROTULOS = {
  energia: { rotulo: 'Energia', Icone: IconeEnergia },
  agua: { rotulo: 'Água', Icone: IconeAgua },
  seguranca: { rotulo: 'Segurança', Icone: IconeSeguranca },
  calma: { rotulo: 'Calma', Icone: IconeCalma },
}

type Props = {
  barras: Barras
  /** Quanto cada barra mudou na última escolha. */
  mudancas?: Barras
}

export default function Medidores({ barras, mudancas }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-[18px] gap-y-3.5">
      {BARRAS.map((barra) => {
        const { rotulo, Icone } = ROTULOS[barra]
        const valor = barras[barra]
        const mudanca = mudancas?.[barra] ?? 0
        const [corTexto, corBarra] =
          mudanca < 0 ? ['text-orange-ink', 'bg-orange'] : mudanca > 0 ? ['text-green-ink', 'bg-green'] : ['', 'bg-sun']
        return (
          <div key={barra} className="flex flex-col gap-1.5">
            {/* "Segurança" com seta e número não cabe em uma linha no celular: o valor desce */}
            <div className="flex flex-wrap items-center gap-x-0.5 text-[15px] font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Icone tamanho={18} />
                {rotulo}
              </span>
              <span className={`ml-auto inline-flex items-center gap-1 tabular-nums ${corTexto}`}>
                {mudanca !== 0 && (
                  <span className="inline-flex items-center text-[13px] font-extrabold">
                    {mudanca < 0 ? <IconeDesceu tamanho={14} /> : <IconeSubiu tamanho={14} />}
                    <span className="sr-only">{mudanca < 0 ? 'caiu' : 'subiu'} </span>
                    {Math.abs(mudanca)}
                  </span>
                )}
                {valor}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={rotulo}
              aria-valuenow={valor}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-auto h-2.5 overflow-hidden rounded-pilula bg-sand"
            >
              <div className={`h-full rounded-pilula ${corBarra}`} style={{ width: `${valor}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
