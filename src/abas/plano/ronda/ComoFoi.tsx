import { useRef, useState } from 'react'
import { rotuloQuarto, type TipoRonda } from '../../../casa/dados'
import type { StatusRonda } from '../../../casa/fila'
import { BotaoTexto } from '../../../components/ui'
import { IconeSetaEsquerda } from '../icones'
import { IconeCheck, IconeMaoLevantada } from './icones'

type Props = {
  ronda: TipoRonda
  quarto: string
  aoVoltar: () => void
  /** Salva e abre 2-8; a promessa termina depois da tentativa de sincronizar. */
  aoSalvar: (status: StatusRonda, observacao: string) => Promise<void>
}

const opcao =
  'flex min-h-[150px] flex-[1_1_0] flex-col items-center justify-center gap-2.5 rounded-secao-sm border-2 p-3 text-center text-[19px] font-extrabold disabled:cursor-wait'

/** 2-7: "Tudo bem" salva na hora; "Precisa de algo" só salva com a observação. */
export default function ComoFoi({ ronda, quarto, aoVoltar, aoSalvar }: Props) {
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const campo = useRef<HTMLTextAreaElement>(null)

  async function salvar(status: StatusRonda) {
    if (salvando) return
    if (status === 'precisa' && !observacao.trim()) {
      setErro(true)
      campo.current?.focus()
      return
    }
    setSalvando(true)
    await aoSalvar(status, observacao)
  }

  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>

      <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        {rotuloQuarto(quarto)} · {ronda.titulo}
      </h1>
      <h2 className="m-0 mt-2 font-display text-[32px] font-extrabold">Como foi?</h2>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={salvando}
          onClick={() => void salvar('tudo_bem')}
          className={`${opcao} border-green bg-green-soft text-green-ink`}
        >
          <IconeCheck tamanho={40} traco={2.2} />
          Tudo bem
        </button>
        <button
          type="button"
          disabled={salvando}
          onClick={() => void salvar('precisa')}
          className={`${opcao} border-orange bg-orange-soft text-orange-ink`}
        >
          <IconeMaoLevantada tamanho={40} traco={2.2} />
          Precisa de algo
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="obs-ronda" className="text-[16px] font-bold">
          Observação <span className="font-medium text-muted">(obrigatória para Precisa de algo)</span>
        </label>
        <textarea
          ref={campo}
          id="obs-ronda"
          rows={4}
          placeholder="Ex.: o cilindro está no fim."
          value={observacao}
          onChange={(e) => {
            setObservacao(e.target.value)
            if (erro && e.target.value.trim()) setErro(false)
          }}
          aria-invalid={erro}
          aria-describedby={erro ? 'erro-obs-ronda' : undefined}
          className="min-h-32 w-full resize-none rounded-botao border-[1.5px] border-line-strong bg-surface px-4 py-3.5 text-[17px] leading-[1.4] text-ink"
        />
        {erro && (
          <p id="erro-obs-ronda" className="m-0 text-[14px] text-red-ink">
            Conte do que o quarto precisa.
          </p>
        )}
      </div>
    </>
  )
}
