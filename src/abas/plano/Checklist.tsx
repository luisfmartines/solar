import { useRef, useState, type FormEvent } from 'react'
import { IconeSol } from '../../components/icones'
import { Card } from '../../components/ui'
import { adicionarItemChecklist, lerChecklist, type ItemChecklist } from '../../lib/checklist'
import { IconeMais, IconeX } from './icones'

type Props = { itens: ItemChecklist[]; aoMudar: (itens: ItemChecklist[]) => void }

export default function Checklist({ itens, aoMudar }: Props) {
  const campo = useRef<HTMLInputElement>(null)
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')

  const total = itens.length
  const prontos = itens.filter((item) => item.feito).length

  function adicionar(e: FormEvent) {
    e.preventDefault()
    campo.current?.focus()
    if (!texto.trim()) return
    const antes = lerChecklist().length
    // a lista na tela é atualizada pelo evento "solar:checklist"
    adicionarItemChecklist(texto, 'usuario')
    if (lerChecklist().length === antes) {
      setErro('Esse item já está na lista.')
      return
    }
    setTexto('')
    setErro('')
  }

  return (
    <>
      <h2 className="mt-3 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">Meu checklist</h2>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[16px] font-bold">
          <span>Progresso</span>
          <span>
            {prontos} de {total} prontos
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Checklist"
          aria-valuenow={prontos}
          aria-valuemin={0}
          aria-valuemax={total}
          className="h-3 overflow-hidden rounded-pilula bg-sand"
        >
          <div
            className="h-full rounded-pilula bg-green"
            style={{ width: `${total ? (prontos / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      <Card as="section" aria-label="Itens do checklist" className="px-4 py-1">
        {itens.map((item) => (
          <div key={item.id} className="flex items-center gap-2 border-line not-first:border-t">
            <label className="box-content flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-3.5 py-1.5">
              <input
                type="checkbox"
                checked={item.feito}
                onChange={() => aoMudar(itens.map((i) => (i.id === item.id ? { ...i, feito: !i.feito } : i)))}
                className="size-6 shrink-0 accent-green"
              />
              <span className="flex min-w-0 flex-col gap-1">
                <span
                  className={`text-[16px] leading-[1.35] wrap-anywhere ${
                    item.feito ? 'text-muted line-through' : 'font-semibold'
                  }`}
                >
                  {item.texto}
                </span>
                {item.origem === 'simulador' && (
                  <span className="inline-flex h-6 items-center gap-1 self-start rounded-pilula bg-sun-soft px-2 text-[12px] font-extrabold">
                    <IconeSol tamanho={14} />
                    Do simulador
                  </span>
                )}
              </span>
            </label>
            {item.origem === 'usuario' && (
              <button
                type="button"
                aria-label={`Remover ${item.texto}`}
                onClick={() => aoMudar(itens.filter((i) => i.id !== item.id))}
                className="flex size-11 shrink-0 items-center justify-center text-muted"
              >
                <IconeX tamanho={20} />
              </button>
            )}
          </div>
        ))}
      </Card>

      <form onSubmit={adicionar} className="flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            ref={campo}
            type="text"
            aria-label="Adicionar item"
            aria-invalid={erro !== ''}
            aria-describedby={erro ? 'erro-item' : undefined}
            placeholder="Adicionar item"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              setErro('')
            }}
            className="h-[52px] min-w-0 flex-1 rounded-campo border-[1.5px] border-line-strong bg-surface px-4 text-[16px] placeholder:text-[#757575]"
          />
          <button
            type="submit"
            aria-label="Adicionar"
            className="flex size-[52px] shrink-0 items-center justify-center rounded-campo bg-sun text-ink"
          >
            <IconeMais />
          </button>
        </div>
        {erro && (
          <p id="erro-item" role="alert" className="text-[14px] text-red-ink">
            {erro}
          </p>
        )}
      </form>
    </>
  )
}
