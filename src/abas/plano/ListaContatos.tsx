import { useState } from 'react'
import { BotaoPrincipal, Card } from '../../components/ui'
import type { Contato } from './contatos'
import { IconePessoa, IconeTelefone } from './icones'

// campos no estilo de design/3-3-novo-card.dc.html
const ROTULO = 'flex flex-col gap-2 text-[16px] font-bold'
const CAMPO = 'h-14 w-full rounded-campo border-[1.5px] border-line-strong bg-surface px-4 text-[17px] font-normal'

function Formulario({ contato, aoSalvar }: { contato: Contato; aoSalvar: (contato: Contato) => void }) {
  const [nome, setNome] = useState(contato.nome)
  const [telefone, setTelefone] = useState(contato.telefone)
  return (
    <form
      className="flex flex-col gap-4 py-3"
      onSubmit={(e) => {
        e.preventDefault()
        aoSalvar({ nome: nome.trim(), telefone: telefone.trim() })
      }}
    >
      <label className={ROTULO}>
        Nome
        <input type="text" autoFocus value={nome} onChange={(e) => setNome(e.target.value)} className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Telefone
        <input type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} className={CAMPO} />
      </label>
      <BotaoPrincipal type="submit">Salvar</BotaoPrincipal>
    </form>
  )
}

type Props = { contatos: Contato[]; aoMudar: (contatos: Contato[]) => void }

export default function ListaContatos({ contatos, aoMudar }: Props) {
  const [aberto, setAberto] = useState<number | null>(null)
  return (
    <>
      <h2 className="font-display text-[20px] leading-[1.2] font-bold">Contatos da família</h2>
      <Card as="section" aria-label="Contatos da família" className="-mt-1.5 px-4 py-1">
        {contatos.map((contato, i) => (
          <div key={i} className="border-line not-first:border-t">
            {aberto === i ? (
              <Formulario
                contato={contato}
                aoSalvar={(novo) => {
                  aoMudar(contatos.map((c, j) => (j === i ? novo : c)))
                  setAberto(null)
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setAberto(i)}
                className="flex min-h-14 w-full items-center gap-3 text-left"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sand">
                  <IconePessoa tamanho={20} />
                </span>
                <span
                  className={`min-w-0 flex-1 text-[16px] font-bold wrap-anywhere ${contato.nome ? '' : 'text-muted'}`}
                >
                  {contato.nome || 'Adicionar contato'}
                </span>
                {contato.telefone && (
                  <span className="inline-flex items-center gap-1.5 text-[15px] text-muted">
                    <IconeTelefone tamanho={16} />
                    {contato.telefone}
                  </span>
                )}
              </button>
            )}
          </div>
        ))}
      </Card>
    </>
  )
}
