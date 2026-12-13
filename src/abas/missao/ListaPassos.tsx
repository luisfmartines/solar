import { useState } from 'react'
import { IconeSol } from '../../components/icones'
import { Card } from '../../components/ui'
import type { PassoDaCasa } from '../../casa/protocolo'

type Props = {
  passos: PassoDaCasa[]
  feito: (id: string) => boolean
  aoMarcar: (id: string, feito: boolean) => void
}

/** Barra de progresso e lista de 2-2; o "Como fazer" usa o bloco de retorno de 1-2 em sun-soft. */
export default function ListaPassos({ passos, feito, aoMarcar }: Props) {
  const [aberto, setAberto] = useState<string | null>(null)
  const total = passos.length
  const feitos = passos.filter((passo) => feito(passo.id)).length

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[16px] font-bold">
          <span>Passos desta fase</span>
          <span>
            {feitos} de {total} feitos
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Passos desta fase"
          aria-valuenow={feitos}
          aria-valuemin={0}
          aria-valuemax={total}
          className="h-3 overflow-hidden rounded-pilula bg-sand"
        >
          <div className="h-full rounded-pilula bg-green" style={{ width: `${total ? (feitos / total) * 100 : 0}%` }} />
        </div>
      </div>

      <Card as="section" aria-label="Passos desta fase" className="px-4 py-1">
        {passos.map((passo) => {
          const marcado = feito(passo.id)
          const expandido = aberto === passo.id
          const idComo = `como-${passo.id}`
          return (
            <div key={passo.id} className="border-line not-first:border-t">
              <div className="box-content flex min-h-[52px] items-center gap-3.5 py-1.5">
                {/* área de toque de 44px sem mudar o espaço do checkbox de 24px */}
                <label className="-mx-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center">
                  <input
                    type="checkbox"
                    checked={marcado}
                    aria-label={passo.texto}
                    onChange={() => aoMarcar(passo.id, !marcado)}
                    className="size-6 shrink-0 cursor-pointer accent-green"
                  />
                </label>
                <button
                  type="button"
                  aria-expanded={expandido}
                  aria-controls={expandido ? idComo : undefined}
                  onClick={() => setAberto(expandido ? null : passo.id)}
                  className="flex min-w-0 flex-1 flex-col gap-1 text-left"
                >
                  <span
                    className={`text-[16px] leading-[1.35] ${marcado ? 'text-muted line-through' : 'font-semibold'}`}
                  >
                    {passo.texto}
                  </span>
                  {passo.porCausaDe && (
                    <span className="inline-flex min-h-6 items-center gap-1 self-start rounded-pilula bg-sun-soft px-2 py-0.5 text-[12px] leading-[1.3] font-extrabold">
                      <IconeSol tamanho={14} />
                      {passo.porCausaDe}
                    </span>
                  )}
                </button>
              </div>
              {expandido && (
                <div
                  id={idComo}
                  className="mb-3 flex items-start gap-2.5 rounded-botao bg-sun-soft p-3.5 text-ink"
                >
                  <IconeSol tamanho={24} />
                  <p className="text-[17px] leading-[1.4] font-bold">
                    Como fazer:{' '}
                    {passo.comoFazer}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </Card>
    </>
  )
}
