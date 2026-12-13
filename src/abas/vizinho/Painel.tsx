import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { AURORA, apartamentosDe, missaoPorId, type Condominio } from './dados'
import type { Registro, StatusRegistro } from './fila'
import { IconePessoa } from './icones'
import { buscarServidor, inicioDeHoje, juntar, lerCache } from './useRegistros'
import { lerVinculo } from './vinculo'

const DESTAQUE_MS = 10_000
const ULTIMOS = 10

// grade de cima para baixo, como no prédio: último andar primeiro
const gradeDe = (condominio: Condominio) =>
  apartamentosDe(condominio).sort(
    (a, b) =>
      Math.floor(Number(b.numero) / 100) - Math.floor(Number(a.numero) / 100) || Number(a.numero) - Number(b.numero),
  )

const CELULA: Record<StatusRegistro | 'nenhum', { fundo: string; texto: string; rotulo: string }> = {
  tudo_bem: { fundo: 'bg-cell-ok', texto: 'text-green-ink', rotulo: 'Tudo bem' },
  precisa: { fundo: 'bg-cell-need', texto: 'text-orange-ink', rotulo: 'Precisa de algo' },
  nenhum: { fundo: 'bg-cell-none', texto: 'text-[#5E5750]', rotulo: 'Sem visita hoje' },
}

const LEGENDA = [
  { cor: 'bg-cell-ok', rotulo: 'Visitado, tudo bem' },
  { cor: 'bg-cell-need', rotulo: 'Precisa de algo' },
  { cor: 'bg-cell-none', rotulo: 'Sem visita hoje' },
]

const horario = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

/** Registros do condomínio + inserções em tempo real; "novos" = client_id em destaque por 10 s. */
function useRegistrosAoVivo(condominioId: string) {
  const [registros, setRegistros] = useState<Registro[]>(() => lerCache(condominioId).registros)
  const [novos, setNovos] = useState<ReadonlySet<string>>(new Set())
  const timers = useRef<number[]>([])

  useEffect(() => {
    let ativo = true

    async function carregar() {
      const dados = await buscarServidor(condominioId)
      if (!ativo || !dados) return
      // mantém o que já chegou pelo tempo real e ainda não está na leitura
      setRegistros((atuais) => juntar(atuais, dados.registros))
    }

    function chegou(registro: Registro) {
      setRegistros((atuais) =>
        atuais.some((r) => r.client_id === registro.client_id) ? atuais : juntar(atuais, [registro]),
      )
      setNovos((atuais) => new Set(atuais).add(registro.client_id))
      const timer = window.setTimeout(() => {
        setNovos((atuais) => {
          const sem = new Set(atuais)
          sem.delete(registro.client_id)
          return sem
        })
      }, DESTAQUE_MS)
      timers.current.push(timer)
    }

    const canal = supabase
      ?.channel(`painel-registros-${condominioId}`)
      .on<Registro>(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'registros', filter: `condominio_id=eq.${condominioId}` },
        (payload) => chegou(payload.new),
      )
      // recarrega ao conectar, para não perder o que entrou entre a leitura e a assinatura
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') void carregar()
      })

    // carrega já, sem esperar o tempo real (que pode não estar ligado na tabela)
    void carregar()
    const aoVoltarInternet = () => void carregar()
    window.addEventListener('online', aoVoltarInternet)
    const pendentes = timers.current

    return () => {
      ativo = false
      window.removeEventListener('online', aoVoltarInternet)
      pendentes.forEach((t) => window.clearTimeout(t))
      if (canal) void supabase?.removeChannel(canal)
    }
  }, [condominioId])

  return { registros, novos }
}

export default function Painel() {
  // o painel abre em outra aba do mesmo navegador: usa o condomínio salvo no aparelho
  const [condominio] = useState<Condominio>(() => lerVinculo()?.condominio ?? AURORA)
  const grade = useMemo(() => gradeDe(condominio), [condominio])
  const { registros, novos } = useRegistrosAoVivo(condominio.id)

  const { hoje, ultimoHoje } = useMemo(() => {
    const desde = inicioDeHoje()
    const hoje = registros.filter((r) => new Date(r.criado_em).getTime() >= desde)
    const ultimoHoje = new Map<string, Registro>()
    for (const r of hoje) if (!ultimoHoje.has(r.apartamento)) ultimoHoje.set(r.apartamento, r)
    return { hoje, ultimoHoje }
  }, [registros])

  return (
    <div className="flex flex-col gap-[18px] px-8 py-6">
      <h1 className="m-0 font-display text-[32px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        Painel do {condominio.nome}
      </h1>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
          <section
            aria-label="Progresso coletivo"
            className="flex items-center gap-5 rounded-secao bg-sun-soft px-[26px] py-[22px]"
          >
            <span className="font-display text-[96px] leading-[0.85] font-extrabold tracking-[-0.03em]">
              {hoje.length}
            </span>
            <div className="flex flex-col gap-1">
              <strong className="text-[26px] leading-[1.2] font-bold">
                {hoje.length === 1 ? 'gesto de cuidado hoje' : 'gestos de cuidado hoje'}
              </strong>
              <span className="text-[16px] text-muted">Progresso de todo o prédio, sem ranking.</span>
            </div>
          </section>

          <section className="flex flex-col gap-3.5 rounded-secao border border-line bg-surface p-5">
            <h2 className="m-0 font-display text-[22px] leading-[1.2] font-bold">Apartamentos hoje</h2>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-[14px] text-muted">
              {LEGENDA.map(({ cor, rotulo }) => (
                <span key={rotulo} className="inline-flex items-center gap-1.5">
                  <span className={`size-3.5 rounded-[4px] ${cor}`} />
                  {rotulo}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5">
                <span className="size-[18px] rounded-[4px] border-[3px] border-ink" />
                Mora sozinho
              </span>
            </div>
            <div
              className="grid gap-2.5"
              style={{ gridTemplateColumns: `repeat(${condominio.aptos_por_andar}, minmax(0, 1fr))` }}
            >
              {grade.map(({ numero, moraSozinho }) => {
                const celula = CELULA[ultimoHoje.get(numero)?.status ?? 'nenhum']
                return (
                  <div
                    key={numero}
                    className={`flex min-h-[76px] flex-col gap-0.5 rounded-campo px-3 py-2.5 ${celula.fundo} ${
                      moraSozinho ? 'outline-[3px] -outline-offset-[3px] outline-ink outline-solid' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-[22px] font-extrabold text-ink">{numero}</span>
                      {moraSozinho && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-bold text-ink">
                          <IconePessoa tamanho={14} />
                          Mora sozinho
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
                    ['Apartamento', 'w-[20%] text-left'],
                    ['Missão', 'w-[44%] text-left'],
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
                {registros.slice(0, ULTIMOS).map((r) => {
                  const novo = novos.has(r.client_id)
                  const celula = `border-b border-line px-3.5 py-2.5 text-[15px] ${novo ? 'bg-sun-soft' : ''}`
                  const status = CELULA[r.status]
                  return (
                    <tr key={r.client_id}>
                      <th scope="row" className={`${celula} text-left font-extrabold`}>
                        <span className="inline-flex items-center gap-2">
                          {r.apartamento}
                          {novo && (
                            <span className="inline-flex h-[22px] items-center rounded-pilula bg-ink px-2 text-[12px] font-extrabold text-surface">
                              novo
                            </span>
                          )}
                        </span>
                      </th>
                      <td className={celula}>{missaoPorId(r.missao_id).titulo}</td>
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
