import { useState, type FormEvent } from 'react'
import { Aviso, BotaoPrincipal, BotaoTexto, Chip } from '../../components/ui'
import { Icone } from '../../components/icones'
import { MISSOES_PEDIVEIS, rotuloApto, type MissaoId } from './dados'
import { IconeSetaEsquerda } from './icones'

type Props = {
  apartamento: string
  aoVoltar: () => void
  /** Grava o pedido e abre a confirmação; termina depois da tentativa de enviar. */
  aoPedir: (missao: MissaoId, observacao: string) => Promise<void>
}

/** O morador pede ajuda enquanto ainda há internet. */
export default function PedirAjuda({ apartamento, aoVoltar, aoPedir }: Props) {
  const [missao, setMissao] = useState<MissaoId | null>(null)
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (enviando) return
    if (!missao) {
      setErro(true)
      document.getElementById('pedido-opcoes')?.querySelector('input')?.focus()
      return
    }
    setEnviando(true)
    await aoPedir(missao, observacao)
  }

  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>

      <div className="flex flex-col gap-2.5">
        <Chip>{rotuloApto(apartamento)}</Chip>
        <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          Do que você precisa?
        </h1>
        <p className="m-0 text-[16px] leading-[1.4] text-muted">
          Peça agora, enquanto há internet. No apagão, um vizinho voluntário vem até a sua porta.
        </p>
      </div>

      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <fieldset className="m-0 border-0 p-0" aria-describedby={erro ? 'erro-pedido' : undefined}>
          <legend className="mb-2.5 p-0 text-[16px] font-bold">Escolha uma opção</legend>
          {/* opções no estilo de "Posso ajudar / Preciso de ajuda" (3-3) */}
          <div id="pedido-opcoes" className="flex flex-col gap-2.5">
            {MISSOES_PEDIVEIS.map(({ id, pedido, Icone: IconeMissao }) => {
              const ativo = missao === id
              return (
                <label
                  key={id}
                  className={`flex min-h-[52px] cursor-pointer items-center gap-2 rounded-campo px-3 text-[16px] font-bold ${
                    ativo ? 'border-2 border-sun bg-sun-soft' : 'border-[1.5px] border-line-strong bg-surface'
                  }`}
                >
                  <input
                    type="radio"
                    name="pedido"
                    checked={ativo}
                    onChange={() => {
                      setMissao(id)
                      setErro(false)
                    }}
                    className="m-0 size-5 accent-ink"
                  />
                  <IconeMissao tamanho={20} />
                  {pedido}
                </label>
              )
            })}
          </div>
          {erro && (
            <p id="erro-pedido" className="m-0 mt-2 text-[14px] text-red-ink">
              Escolha do que você precisa.
            </p>
          )}
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="obs-pedido" className="text-[16px] font-bold">
            Observação <span className="font-medium text-muted">(opcional)</span>
          </label>
          <textarea
            id="obs-pedido"
            rows={4}
            placeholder="Ex.: dois galões de água, de manhã."
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            className="min-h-32 w-full resize-none rounded-botao border-[1.5px] border-line-strong bg-surface px-4 py-3.5 text-[17px] leading-[1.4] text-ink"
          />
        </div>

        <div role="note">
          <Aviso
            icone={
              <Icone tamanho={24}>
                <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
              </Icone>
            }
          >
            Por segurança, não informe nomes, telefones ou condições de saúde.
          </Aviso>
        </div>

        <BotaoPrincipal type="submit" disabled={enviando}>
          Enviar pedido
        </BotaoPrincipal>
      </form>
    </>
  )
}
