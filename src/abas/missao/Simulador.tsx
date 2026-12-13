import type { Ref } from 'react'
import { IconeAlerta } from '../../components/icones'
import { Aviso, BotaoPrincipal, Chip } from '../../components/ui'
import { DILEMAS, type Opcao } from './dilemas'
import { IconeCheck, IconeMais, IconeSeta } from './icones'
import Medidores from './Medidores'
import { opcoesDaRodada, type Partida } from './partida'

const CLASSE_OPCAO =
  'flex min-h-[52px] w-full items-start gap-3 rounded-botao px-3.5 py-[13px] text-left text-[16px] leading-[1.4]'

const Letra = ({ indice }: { indice: number }) => (
  <span className="box-content flex size-[26px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-strong bg-surface text-[13px] font-extrabold">
    {'ABC'[indice]}
  </span>
)

type Props = {
  ref: Ref<HTMLElement>
  partida: Partida
  aoEscolher: (indice: number) => void
  aoAvancar: () => void
}

export default function Simulador({ ref, partida, aoEscolher, aoAvancar }: Props) {
  const { rodada, barras, escolha } = partida
  const opcoes = opcoesDaRodada(partida)
  const { pergunta } = DILEMAS[rodada]

  return (
    // mesmo visual do Card, que não aceita ref
    <section
      ref={ref}
      tabIndex={-1}
      aria-label="Simulador"
      className="flex scroll-mt-2 flex-col gap-4 rounded-card border border-line bg-surface p-[18px] outline-none"
    >
      <div className="flex flex-col gap-1.5">
        <Chip>
          Rodada {rodada + 1} de {DILEMAS.length}
        </Chip>
        <h2 className="font-display text-[22px] leading-[1.2] font-bold">Você está preparado?</h2>
      </div>

      <Medidores barras={barras} mudancas={escolha?.mudancas} />

      {escolha ? (
        <Retorno opcao={opcoes[escolha.indice]} indice={escolha.indice} pergunta={pergunta} aoAvancar={aoAvancar} />
      ) : (
        <>
          <p className="text-[18px] leading-[1.4] font-bold">{pergunta}</p>
          <div className="flex flex-col gap-2.5">
            {opcoes.map((opcao, i) => (
              <button
                key={opcao.texto}
                type="button"
                onClick={() => aoEscolher(i)}
                className={`${CLASSE_OPCAO} border-[1.5px] border-line-option bg-bg`}
              >
                <Letra indice={i} />
                <span>{opcao.texto}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

type RetornoProps = { opcao: Opcao; indice: number; pergunta: string; aoAvancar: () => void }

function Retorno({ opcao, indice, pergunta, aoAvancar }: RetornoProps) {
  const { texto, erro } = opcao
  return (
    <>
      <p className="text-[16px] leading-[1.4] text-muted">{pergunta}</p>

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-muted">Sua escolha</span>
        <div className={`${CLASSE_OPCAO} border-2 ${erro ? 'border-orange bg-orange-soft' : 'border-green bg-green-soft'}`}>
          <Letra indice={indice} />
          <span>{texto}</span>
        </div>
      </div>

      <div role="status">
        <Aviso
          tom={erro ? 'laranja' : 'verde'}
          icone={erro ? <IconeAlerta tamanho={24} /> : <IconeCheck tamanho={24} />}
        >
          <p className="text-[17px]">{erro ? erro.explicacao : 'Boa escolha!'}</p>
        </Aviso>
      </div>

      {erro && (
        <div className="flex items-start gap-2 rounded-campo bg-sun-soft px-3 py-2.5 text-[15px] leading-[1.4] font-semibold">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sun">
            <IconeMais tamanho={16} />
          </span>
          <span>
            Adicionado ao seu plano: <strong>{erro.item}</strong>
          </span>
        </div>
      )}

      <BotaoPrincipal onClick={aoAvancar}>
        Próxima
        <IconeSeta />
      </BotaoPrincipal>
    </>
  )
}
