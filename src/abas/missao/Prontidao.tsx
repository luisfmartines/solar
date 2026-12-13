import type { Categoria, PassoDaCasa } from '../../casa/protocolo'
import { IconeAgua, IconeCalma, IconeEnergia, IconeSeguranca } from './icones'

// as 4 barras de 1-1, com os rótulos novos e os mesmos ícones
const BARRAS: { categoria: Categoria; rotulo: string; Icone: typeof IconeEnergia }[] = [
  { categoria: 'energia', rotulo: 'Energia', Icone: IconeEnergia },
  { categoria: 'agua', rotulo: 'Água', Icone: IconeAgua },
  { categoria: 'saude', rotulo: 'Saúde', Icone: IconeSeguranca },
  { categoria: 'equipe', rotulo: 'Equipe', Icone: IconeCalma },
]

type Props = { passos: PassoDaCasa[]; feito: (id: string) => boolean }

/** Feitos ÷ total dos passos de cada categoria na fase escolhida. A barra some se a categoria não tem passos. */
export default function Prontidao({ passos, feito }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-[18px] gap-y-3.5">
      {BARRAS.map(({ categoria, rotulo, Icone }) => {
        const daCategoria = passos.filter((passo) => passo.categoria === categoria)
        if (daCategoria.length === 0) return null
        const valor = Math.round((daCategoria.filter((passo) => feito(passo.id)).length / daCategoria.length) * 100)
        return (
          <div key={categoria} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-[15px] font-bold">
              <Icone tamanho={18} />
              {rotulo}
              <span className="ml-auto inline-flex items-center gap-1 tabular-nums">{valor}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={rotulo}
              aria-valuenow={valor}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-auto h-2.5 overflow-hidden rounded-pilula bg-sand"
            >
              <div className="h-full rounded-pilula bg-sun" style={{ width: `${valor}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
