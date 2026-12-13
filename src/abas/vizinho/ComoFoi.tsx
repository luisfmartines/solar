import { useRef, useState } from 'react'
import { BotaoTexto } from '../../components/ui'
import { rotuloApto, type Missao } from './dados'
import type { StatusRegistro } from './fila'
import { IconeCheck, IconeMaoLevantada, IconeQr, IconeSetaEsquerda } from './icones'

type Props = {
  missao: Missao
  apartamento: string
  cartaoLido: boolean
  aoVoltar: () => void
  /** Salva e abre 4-4; a promessa termina depois da tentativa de sincronizar. */
  aoSalvar: (status: StatusRegistro, observacao: string) => Promise<void>
}

const opcao =
  'flex min-h-[150px] flex-[1_1_0] flex-col items-center justify-center gap-2.5 rounded-secao-sm border-2 p-3 text-center text-[19px] font-extrabold disabled:cursor-wait'

export default function ComoFoi({ missao, apartamento, cartaoLido, aoVoltar, aoSalvar }: Props) {
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const campo = useRef<HTMLTextAreaElement>(null)

  async function salvar(status: StatusRegistro) {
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

      {cartaoLido && (
        <span className="inline-flex h-[30px] items-center gap-1.5 self-start rounded-pilula bg-green-soft px-3 text-[14px] font-bold text-green-ink">
          <IconeQr tamanho={16} />
          Cartão lido
        </span>
      )}
      <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        {rotuloApto(apartamento)} — {missao.titulo}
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
        <label htmlFor="obs" className="text-[16px] font-bold">
          Observação <span className="font-medium text-muted">(obrigatória para Precisa de algo)</span>
        </label>
        <textarea
          ref={campo}
          id="obs"
          rows={4}
          placeholder="Ex.: pediu água para amanhã cedo."
          value={observacao}
          onChange={(e) => {
            setObservacao(e.target.value)
            if (erro && e.target.value.trim()) setErro(false)
          }}
          aria-invalid={erro}
          aria-describedby={erro ? 'erro-obs' : undefined}
          className="min-h-32 w-full resize-none rounded-botao border-[1.5px] border-line-strong bg-surface px-4 py-3.5 text-[17px] leading-[1.4] text-ink"
        />
        {erro && (
          <p id="erro-obs" className="m-0 text-[14px] text-red-ink">
            Conte do que o vizinho precisa.
          </p>
        )}
      </div>
    </>
  )
}
