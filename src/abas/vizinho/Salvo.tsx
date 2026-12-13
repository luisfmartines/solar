import type { ReactNode } from 'react'
import StatusBadge from '../../components/StatusBadge'
import { BotaoSecundario, Card } from '../../components/ui'
import { missaoPorId } from './dados'
import type { PedidoFila, RegistroFila } from './fila'
import { IconeCheck, IconeMaoLevantada } from './icones'

type Props = { aoVoltar: () => void } & (
  { tipo: 'registro'; item: RegistroFila } | { tipo: 'pedido'; item: PedidoFila }
)

const linha = 'flex min-h-10 items-center justify-between gap-3 text-[16px]'

/** 4-4. Serve ao voluntário (registro) e ao morador (pedido). */
export default function Salvo(props: Props) {
  const { item, aoVoltar } = props
  // se a internet voltar com a tela aberta, ela passa sozinha para "enviado"
  const enviado = item.sincronizado
  const missao = missaoPorId(item.missao_id)

  const titulo =
    props.tipo === 'registro'
      ? enviado
        ? 'Registro enviado'
        : 'Registro salvo no aparelho'
      : enviado
        ? 'Pedido enviado'
        : 'Pedido salvo no aparelho'
  const texto = !enviado
    ? 'Ele será enviado sozinho quando a internet voltar.'
    : props.tipo === 'registro'
      ? 'O painel do prédio já foi atualizado.'
      : 'Os vizinhos voluntários já podem ver o seu pedido.'

  const linhas: { rotulo: string; valor: ReactNode }[] = [
    { rotulo: 'Apartamento', valor: item.apartamento },
    props.tipo === 'registro'
      ? { rotulo: 'Missão', valor: missao.titulo }
      : { rotulo: 'Pedido', valor: missao.pedido ?? missao.titulo },
  ]
  if (props.tipo === 'pedido' && item.observacao) linhas.push({ rotulo: 'Observação', valor: item.observacao })

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-28 items-center justify-center rounded-full bg-green-soft text-green">
          <IconeCheck tamanho={60} traco={2.4} />
        </span>
        <h1 className="m-0 font-display text-[28px] leading-[1.15] font-extrabold tracking-[-0.01em]">{titulo}</h1>
        <StatusBadge />
        <p className="m-0 max-w-[300px] text-[18px] leading-[1.45]">{texto}</p>
        <Card as="section" className="mt-2 self-stretch px-[18px] py-2.5 text-left">
          {linhas.map(({ rotulo, valor }, i) => (
            <div key={rotulo}>
              {i > 0 && <div className="h-px bg-line" />}
              <div className={linha}>
                <span className="text-muted">{rotulo}</span>
                <span className="text-right font-bold">{valor}</span>
              </div>
            </div>
          ))}
          {props.tipo === 'registro' && (
            <>
              <div className="h-px bg-line" />
              <div className="flex min-h-11 items-center justify-between text-[16px]">
                <span className="text-muted">Status</span>
                <span
                  className={`inline-flex h-[30px] items-center gap-1.5 rounded-pilula px-2.5 text-[14px] font-bold ${
                    props.item.status === 'precisa' ? 'bg-orange-soft text-orange-ink' : 'bg-green-soft text-green-ink'
                  }`}
                >
                  {props.item.status === 'precisa' ? <IconeMaoLevantada tamanho={16} /> : <IconeCheck tamanho={16} />}
                  {props.item.status === 'precisa' ? 'Precisa de algo' : 'Tudo bem'}
                </span>
              </div>
            </>
          )}
        </Card>
      </div>
      <BotaoSecundario onClick={aoVoltar}>Voltar ao início</BotaoSecundario>
    </>
  )
}
