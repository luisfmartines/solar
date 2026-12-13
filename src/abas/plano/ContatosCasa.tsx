import { useState } from 'react'
import type { Casa } from '../../casa/dados'
import { BotaoPrincipal, Card } from '../../components/ui'
import { IconePessoa, IconeTelefone } from './icones'

type Contato = Casa['contatos'][number]

// campos no estilo de 3-3
const ROTULO = 'flex flex-col gap-2 text-[16px] font-bold'
const CAMPO =
  'box-border h-14 w-full rounded-campo border-[1.5px] border-line-strong bg-surface px-4 text-[17px] font-normal text-ink'

/** Linha de contato de 2-2, com o papel do contato em cima do nome. */
const Linha = ({ rotulo, nome, telefone }: Contato) => (
  <>
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sand">
      <IconePessoa tamanho={20} />
    </span>
    <span className="flex min-w-0 flex-1 flex-col gap-0.5 wrap-anywhere">
      <span className="text-[16px] font-bold">{rotulo}</span>
      <span className="text-[14px] text-muted">{nome || 'Não informado'}</span>
    </span>
    {telefone && (
      <span className="inline-flex items-center gap-1.5 text-[15px] text-muted">
        <IconeTelefone tamanho={16} />
        {telefone}
      </span>
    )}
  </>
)

function Formulario({ contato, aoSalvar }: { contato: Contato; aoSalvar: (contato: Contato) => void }) {
  const [nome, setNome] = useState(contato.nome)
  const [telefone, setTelefone] = useState(contato.telefone)
  return (
    <form
      aria-label={contato.rotulo}
      className="flex flex-col gap-4 pt-1 pb-3"
      onSubmit={(e) => {
        e.preventDefault()
        aoSalvar({ ...contato, nome: nome.trim(), telefone: telefone.trim() })
      }}
    >
      <label className={ROTULO}>
        Nome
        <input
          type="text"
          autoFocus
          value={nome}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setNome(e.target.value)}
          className={CAMPO}
        />
      </label>
      <label className={ROTULO}>
        Telefone
        <input
          type="tel"
          value={telefone}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setTelefone(e.target.value)}
          className={CAMPO}
        />
      </label>
      <BotaoPrincipal type="submit">Salvar</BotaoPrincipal>
    </form>
  )
}

type Props = {
  contatos: Contato[]
  /** Só o gestor edita: sem aoMudar, as linhas não abrem. */
  aoMudar?: (contatos: Contato[]) => void
}

/** Contatos da casa: tocar na linha abre nome e telefone; tocar de novo fecha sem salvar. */
export default function ContatosCasa({ contatos, aoMudar }: Props) {
  const [aberto, setAberto] = useState<string | null>(null)
  return (
    <Card as="section" aria-label="Contatos da casa" className="-mt-1.5 px-4 py-1">
      {contatos.map((contato) => {
        const { rotulo } = contato
        return (
          <div key={rotulo} className="border-line not-first:border-t">
            {aoMudar ? (
              <button
                type="button"
                aria-expanded={aberto === rotulo}
                onClick={() => setAberto(aberto === rotulo ? null : rotulo)}
                className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
              >
                <Linha {...contato} />
              </button>
            ) : (
              <div className="flex min-h-14 items-center gap-3 py-2">
                <Linha {...contato} />
              </div>
            )}
            {aoMudar && aberto === rotulo && (
              <Formulario
                contato={contato}
                aoSalvar={(novo) => {
                  aoMudar(contatos.map((c) => (c.rotulo === rotulo ? novo : c)))
                  setAberto(null)
                }}
              />
            )}
          </div>
        )
      })}
    </Card>
  )
}
