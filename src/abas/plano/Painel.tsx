import { useEffect, useRef, useState } from 'react'
import { BotaoPrincipal, Chip } from '../../components/ui'
import { supabase } from '../../lib/supabase'
import { D } from '../../casa/calculo'
import { NECESSIDADES, RONDAS, type Casa, type Necessidades } from '../../casa/dados'
import { novoClientId, type Ronda } from '../../casa/fila'
import { diaDoApagao, faseAtual } from '../../casa/protocolo'
import { useCasa, type StatusQuarto } from '../../casa/useCasa'

const DESTAQUE_MS = 10_000
const ULTIMOS = 10
const COLUNAS_GRADE = 3

const CELULA: Record<StatusQuarto, { fundo: string; texto: string; rotulo: string }> = {
  tudo_bem: { fundo: 'bg-cell-ok', texto: 'text-green-ink', rotulo: 'Tudo bem' },
  precisa: { fundo: 'bg-cell-need', texto: 'text-orange-ink', rotulo: 'Precisa de algo' },
  sem_ronda: { fundo: 'bg-cell-none', texto: 'text-[#5E5750]', rotulo: 'Sem ronda neste turno' },
}

const LEGENDA = [
  { cor: 'bg-cell-ok', rotulo: 'Ronda feita, tudo bem' },
  { cor: 'bg-cell-need', rotulo: 'Precisa de algo' },
  { cor: 'bg-cell-none', rotulo: 'Sem ronda neste turno' },
]

// só estas necessidades viram tag na grade do painel
const TAGS = NECESSIDADES.filter(({ id }) => (['oxigenio', 'acamado'] as (keyof Necessidades)[]).includes(id))

const horario = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

const tituloRonda = (id: Ronda['ronda_id']) => RONDAS.find((r) => r.id === id)?.titulo ?? id

function textoFase(casa: Casa, agora: Date): string {
  const fase = faseAtual(casa, agora)
  if (fase === 'alerta') return 'Antes do apagão'
  if (fase === 'volta') return 'Energia de volta'
  const dia = diaDoApagao(casa, agora) ?? 1
  return dia > D ? `Apagão — dia ${dia} (passou dos ${D} dias previstos)` : `Apagão — dia ${dia} de ~${D}`
}

/** client_ids das rondas que chegaram pelo tempo real, em destaque por 10 s. */
function useRondasNovas(casaId: string | undefined): ReadonlySet<string> {
  const [novos, setNovos] = useState<ReadonlySet<string>>(new Set())
  const timers = useRef<number[]>([])

  useEffect(() => {
    if (!casaId) return
    const pendentes = timers.current

    function chegou(ronda: Ronda) {
      setNovos((atuais) => new Set(atuais).add(ronda.client_id))
      const timer = window.setTimeout(() => {
        setNovos((atuais) => {
          const sem = new Set(atuais)
          sem.delete(ronda.client_id)
          return sem
        })
      }, DESTAQUE_MS)
      pendentes.push(timer)
    }

    // os dados chegam pelo useCasa; aqui só se marca o que é novo
    const canal = supabase
      ?.channel(`painel-rondas-${casaId}-${novoClientId()}`)
      .on<Ronda>(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'rondas', filter: `casa_id=eq.${casaId}` },
        (payload) => chegou(payload.new),
      )
      .subscribe()

    return () => {
      pendentes.forEach((t) => window.clearTimeout(t))
      if (canal) void supabase?.removeChannel(canal)
    }
  }, [casaId])

  return novos
}

export default function Painel() {
  const { casa, agora, rondas, qtdRondasHoje, statusDoQuarto } = useCasa()
  const novos = useRondasNovas(casa?.id)

  if (!casa) {
    return (
      <div className="flex flex-col items-start gap-[18px] px-8 py-6">
        <p className="m-0 text-[16px] text-muted">Escolha uma casa no Plano da Casa.</p>
        <BotaoPrincipal to="/?aba=plano" largura="auto">
          Abrir o Plano da Casa
        </BotaoPrincipal>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-[18px] px-8 py-6">
      <h1 className="m-0 font-display text-[32px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        Painel do {casa.nome}
      </h1>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
          <section
            aria-label="Progresso da casa"
            className="flex items-center gap-5 rounded-secao bg-sun-soft px-[26px] py-[22px]"
          >
            <span className="font-display text-[96px] leading-[0.85] font-extrabold tracking-[-0.03em]">
              {qtdRondasHoje}
            </span>
            <div className="flex flex-col gap-1">
              <strong className="text-[26px] leading-[1.2] font-bold">
                {qtdRondasHoje === 1 ? 'ronda hoje' : 'rondas hoje'}
              </strong>
              <Chip>{textoFase(casa, agora)}</Chip>
            </div>
          </section>

          <section className="flex flex-col gap-3.5 rounded-secao border border-line bg-surface p-5">
            <h2 className="m-0 font-display text-[22px] leading-[1.2] font-bold">Quartos neste turno</h2>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-[14px] text-muted">
              {LEGENDA.map(({ cor, rotulo }) => (
                <span key={rotulo} className="inline-flex items-center gap-1.5">
                  <span className={`size-3.5 rounded-[4px] ${cor}`} />
                  {rotulo}
                </span>
              ))}
              {TAGS.map(({ id, rotulo, curto }) => (
                <span key={id} className="inline-flex items-center gap-1.5">
                  <span className="text-[12px] font-bold text-ink">{curto}</span>
                  {/* "Acamado Acamado" não: só a tag quando o texto é o mesmo */}
                  {rotulo !== curto && rotulo}
                </span>
              ))}
            </div>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${COLUNAS_GRADE}, minmax(0, 1fr))` }}>
              {casa.quartos.map(({ numero, necessidades }) => {
                const celula = CELULA[statusDoQuarto(numero)]
                const tags = TAGS.filter(({ id }) => necessidades[id] > 0)
                return (
                  <div
                    key={numero}
                    className={`flex min-h-[76px] flex-col gap-0.5 rounded-campo px-3 py-2.5 ${celula.fundo}`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-[22px] font-extrabold text-ink">{numero}</span>
                      {tags.length > 0 && (
                        <span className="inline-flex flex-wrap justify-end gap-x-1.5 text-[12px] font-bold text-ink">
                          {tags.map(({ id, curto }) => (
                            <span key={id}>{curto}</span>
                          ))}
                        </span>
                      )}
                    </div>
                    <span className={`text-[14px] font-bold ${celula.texto}`}>{celula.rotulo}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        <section className="flex min-w-0 flex-[1.3_1_600px] flex-col gap-3.5">
          <h2 className="m-0 font-display text-[22px] leading-[1.2] font-bold">Últimos registros</h2>
          <div className="overflow-x-auto">
            <table className="t w-full rounded-botao border border-line bg-surface">
              <thead>
                <tr>
                  {[
                    ['Quarto', 'w-[20%] text-left'],
                    ['Ronda', 'w-[44%] text-left'],
                    ['Status', 'w-[22%] text-left'],
                    ['Horário', 'w-[14%] text-right'],
                  ].map(([rotulo, classe]) => (
                    <th
                      key={rotulo}
                      scope="col"
                      className={`border-b-[1.5px] border-line bg-bg px-3.5 py-2.5 text-[14px] font-bold text-muted ${classe}`}
                    >
                      {rotulo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rondas.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3.5 py-2.5 text-[15px] text-muted">
                      Nenhuma ronda registrada ainda.
                    </td>
                  </tr>
                )}
                {rondas.slice(0, ULTIMOS).map((r) => {
                  const novo = novos.has(r.client_id)
                  const celula = `border-b border-line px-3.5 py-2.5 text-[15px] ${novo ? 'bg-sun-soft' : ''}`
                  const status = CELULA[r.status]
                  return (
                    <tr key={r.client_id}>
                      <th scope="row" className={`${celula} text-left font-extrabold`}>
                        <span className="inline-flex items-center gap-2">
                          {r.quarto}
                          {novo && (
                            <span className="inline-flex h-[22px] items-center rounded-pilula bg-ink px-2 text-[12px] font-extrabold text-surface">
                              novo
                            </span>
                          )}
                        </span>
                      </th>
                      <td className={celula}>{tituloRonda(r.ronda_id)}</td>
                      <td className={celula}>
                        <span
                          className={`inline-flex h-[26px] items-center rounded-pilula px-2.5 text-[13px] font-bold whitespace-nowrap ${status.fundo} ${status.texto}`}
                        >
                          {status.rotulo}
                        </span>
                      </td>
                      <td className={`${celula} text-right tabular-nums`}>{horario(r.criado_em)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
