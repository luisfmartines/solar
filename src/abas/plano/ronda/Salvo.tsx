import type { RondaFila } from '../../../casa/fila'
import StatusBadge from '../../../components/StatusBadge'
import { BotaoSecundario, Card } from '../../../components/ui'
import { IconeCheck, IconeMaoLevantada } from './icones'
import { rondaPorId } from './rondas'

type Props = { item: RondaFila; aoVoltar: () => void }

const linha = 'flex min-h-10 items-center justify-between gap-3 text-[16px]'

/** 2-8. Se a internet voltar com a tela aberta, ela passa sozinha para "enviada". */
export default function Salvo({ item, aoVoltar }: Props) {
  const enviada = item.sincronizado
  const precisa = item.status === 'precisa'

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-28 items-center justify-center rounded-full bg-green-soft text-green">
          <IconeCheck tamanho={60} traco={2.4} />
        </span>
        <h1 className="m-0 font-display text-[28px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          {enviada ? 'Ronda enviada' : 'Ronda registrada'}
        </h1>
        <StatusBadge />
        <p className="m-0 max-w-[300px] text-[18px] leading-[1.45]">
          {enviada ? 'O painel da casa já foi atualizado.' : 'Ela será enviada sozinha quando a internet voltar.'}
        </p>
        <Card as="section" className="mt-2 self-stretch px-[18px] py-2.5 text-left">
          <div className={linha}>
            <span className="text-muted">Quarto</span>
            <span className="text-right font-bold">{item.quarto}</span>
          </div>
          <div className="h-px bg-line" />
          <div className={linha}>
            <span className="text-muted">Ronda</span>
            <span className="text-right font-bold">{rondaPorId(item.ronda_id).titulo}</span>
          </div>
          <div className="h-px bg-line" />
          <div className="flex min-h-11 items-center justify-between text-[16px]">
            <span className="text-muted">Status</span>
            <span
              className={`inline-flex h-[30px] items-center gap-1.5 rounded-pilula px-2.5 text-[14px] font-bold ${
                precisa ? 'bg-orange-soft text-orange-ink' : 'bg-green-soft text-green-ink'
              }`}
            >
              {precisa ? <IconeMaoLevantada tamanho={16} /> : <IconeCheck tamanho={16} />}
              {precisa ? 'Precisa de algo' : 'Tudo bem'}
            </span>
          </div>
        </Card>
      </div>
      <BotaoSecundario onClick={aoVoltar}>Voltar ao início</BotaoSecundario>
    </>
  )
}
