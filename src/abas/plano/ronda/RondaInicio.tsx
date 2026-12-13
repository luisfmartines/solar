import { RONDAS, rotuloQuarto, totais, type Casa, type RondaId, type Turno } from '../../../casa/dados'
import type { Ronda } from '../../../casa/fila'
import type { StatusQuarto } from '../../../casa/useCasa'
import StatusBadge from '../../../components/StatusBadge'
import { BotaoSecundario, Card } from '../../../components/ui'
import { IconeImpressora } from '../icones'
import { IconeNuvemEnviar, IconeSetaDireita } from './icones'
import { ICONES_RONDA } from './rondas'

type Props = {
  casa: Casa
  turno: Turno
  qtdHoje: number
  /** Rondas deste aparelho que ainda não foram enviadas. */
  qtdNaFila: number
  /** Último registro de cada quarto que "Precisa de algo". */
  pendentes: Ronda[]
  statusDoQuarto: (numero: string) => StatusQuarto
  aoEscolherRonda: (ronda: RondaId) => void
  aoEscolherPendente: (quarto: string) => void
  aoImprimir: () => void
}

const CHIP = 'inline-flex h-8 items-center gap-1.5 rounded-pilula bg-sand px-3 text-[14px] font-semibold'
const H2 = 'm-0 font-display text-[20px] leading-[1.2] font-bold'

/** 2-5: o início da ronda, no layout de 4-1. */
export default function RondaInicio(props: Props) {
  const { casa, turno, qtdHoje, qtdNaFila, pendentes, statusDoQuarto } = props
  const soma = totais(casa)
  const semRonda = casa.quartos.filter((q) => statusDoQuarto(q.numero) === 'sem_ronda').length

  const apoio: Partial<Record<RondaId, string>> = {
    rotina:
      semRonda > 0
        ? `${semRonda} de ${soma.quartos} ${soma.quartos === 1 ? 'quarto' : 'quartos'} sem ronda neste turno`
        : 'Nenhum quarto sem ronda neste turno',
    posicao: `${soma.acamado} ${soma.acamado === 1 ? 'acamado' : 'acamados'}`,
    oxigenio: `${soma.oxigenio} ${soma.oxigenio === 1 ? 'idoso' : 'idosos'}`,
  }

  return (
    <>
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em] wrap-anywhere">
          {casa.nome}
        </h1>
        <div className="flex flex-wrap gap-2">
          <StatusBadge />
          <span className={CHIP}>
            {turno.titulo} · {turno.horario}
          </span>
          {qtdNaFila > 0 && (
            <span className={CHIP}>
              <IconeNuvemEnviar tamanho={18} />
              {qtdNaFila} {qtdNaFila === 1 ? 'ronda' : 'rondas'} aguardando sincronização
            </span>
          )}
        </div>
      </div>

      <section aria-label="Rondas de hoje" className="flex items-center gap-4 rounded-secao bg-sun-soft p-5">
        <span className="font-display text-[76px] leading-[0.9] font-extrabold tracking-[-0.03em]">{qtdHoje}</span>
        <div className="flex flex-col gap-1">
          <strong className="text-[21px] leading-[1.2] font-bold">{qtdHoje === 1 ? 'ronda hoje' : 'rondas hoje'}</strong>
          <span className="text-[14px] text-muted">Cuidado de toda a casa, sem ranking.</span>
        </div>
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className={H2}>Precisa de algo</h2>
        {pendentes.length === 0 ? (
          <p className="m-0 text-[16px] text-muted">Nenhum pedido pendente.</p>
        ) : (
          pendentes.map((ronda) => {
            const Icone = ICONES_RONDA[ronda.ronda_id] ?? ICONES_RONDA.atender
            return (
              <button
                key={ronda.client_id}
                type="button"
                onClick={() => props.aoEscolherPendente(ronda.quarto)}
                className="flex min-h-16 w-full items-center gap-3 rounded-card-sm border-2 border-orange bg-orange-soft px-3.5 py-3 text-left text-ink"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-orange-ink">
                  <Icone tamanho={22} />
                </span>
                <span className="min-w-0 flex-1 text-[17px] font-bold wrap-anywhere">
                  {rotuloQuarto(ronda.quarto)} — {ronda.observacao || 'precisa de algo'}
                </span>
                <IconeSetaDireita tamanho={22} />
              </button>
            )
          })
        )}
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className={H2}>Rondas</h2>
        {RONDAS.filter((ronda) => ronda.aparece(casa)).map(({ id, titulo }) => {
          const Icone = ICONES_RONDA[id]
          return (
            <Card
              key={id}
              as="button"
              raio={18}
              onClick={() => props.aoEscolherRonda(id)}
              className="flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-left text-ink"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sun-soft text-ink">
                <Icone tamanho={22} />
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-[17px] leading-[1.3] font-bold">{titulo}</span>
                {apoio[id] && <span className="text-[14px] font-bold text-orange-ink">{apoio[id]}</span>}
              </span>
              <span className="flex text-muted">
                <IconeSetaDireita tamanho={22} />
              </span>
            </Card>
          )
        })}
      </section>

      <BotaoSecundario onClick={props.aoImprimir}>
        <IconeImpressora tamanho={22} />
        Imprimir Plano de Contingência
      </BotaoSecundario>
      <BotaoSecundario onClick={() => window.open('/painel', '_blank', 'noopener')}>Abrir painel da casa</BotaoSecundario>
    </>
  )
}
