import { NECESSIDADES, SEM_NECESSIDADES, type Casa, type Quarto } from '../../casa/dados'
import { BotaoSecundario, BotaoTexto } from '../../components/ui'
import { MAX_QUARTOS } from './Entrar'
import { IconeMais, IconeSetaEsquerda } from './icones'

type Props = {
  casa: Casa
  /** Só o gestor edita: sem aoMudar, a tela fica só leitura. */
  aoMudar?: (mudanca: Partial<Casa>) => void
  aoAbrir: (numero: string) => void
  aoVoltar: () => void
}

/** 2-2: a grade de 4-2 com as necessidades de cada quarto. */
export default function Quartos({ casa, aoMudar, aoAbrir, aoVoltar }: Props) {
  const { quartos } = casa

  function adicionar() {
    const ultimo = Math.max(0, ...quartos.map((q) => Number(q.numero)))
    const novo: Quarto = { numero: String(ultimo + 1), idosos: 1, necessidades: { ...SEM_NECESSIDADES } }
    aoMudar?.({ quartos: [...quartos, novo] })
  }

  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>

      <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em] wrap-anywhere">
        Quartos do {casa.nome}
      </h1>

      <div className="grid grid-cols-3 gap-2.5">
        {quartos.map(({ numero, necessidades }) => {
          const tags = NECESSIDADES.filter(({ id }) => necessidades[id] > 0)
          return (
            <button
              key={numero}
              type="button"
              onClick={() => aoAbrir(numero)}
              aria-label={[`Quarto ${numero}`, ...tags.map((t) => t.rotulo)].join(', ')}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-campo border-[1.5px] border-line-strong bg-surface px-1.5 py-2 text-ink"
            >
              <span className="text-[20px] font-extrabold tabular-nums">{numero}</span>
              {/* tag "Mora sozinho" de 4-6 */}
              {tags.map(({ id, curto }) => (
                <span key={id} className="text-[12px] font-bold">
                  {curto}
                </span>
              ))}
            </button>
          )
        })}
      </div>

      {aoMudar && (
        <div className="flex flex-col items-center gap-1">
          <BotaoSecundario onClick={adicionar} disabled={quartos.length >= MAX_QUARTOS}>
            <IconeMais tamanho={20} />
            Adicionar quarto
          </BotaoSecundario>
          {quartos.length > 1 && (
            <BotaoTexto onClick={() => aoMudar({ quartos: quartos.slice(0, -1) })}>Remover o último</BotaoTexto>
          )}
        </div>
      )}
    </>
  )
}
