import type { ComponentType } from 'react'
import StatusBadge from '../../components/StatusBadge'
import { BotaoPrincipal, BotaoSecundario, BotaoTexto, Card } from '../../components/ui'
import CartoesVizinho from './CartoesVizinho'
import { MISSOES, missaoPorId, rotuloApto, type Condominio } from './dados'
import type { Pedido, Registro } from './fila'
import { IconeImpressora, IconeMaoLevantada, IconeNuvemEnviar, IconeSetaDireita } from './icones'

type Props = {
  condominio: Condominio
  meuApartamento: string
  qtdHoje: number
  qtdPendentes: number
  /** "Pedidos pendentes" do design: apartamentos cujo último registro foi "Precisa de algo". */
  urgentes: Registro[]
  /** Pedidos de moradores ainda não atendidos. */
  missoes: Pedido[]
  aoPedirAjuda: () => void
  aoEscolherMissao: (pedido: Pedido) => void
  aoEscolherMural: () => void
  aoEscolherUrgente: (registro: Registro) => void
  aoTrocarCondominio: () => void
}

/** Cartão de missão de 4-1 (ícone em círculo sun-soft, título, subtítulo opcional, seta). */
function CartaoMissao(props: {
  Icone: ComponentType<{ tamanho?: number }>
  titulo: string
  subtitulo?: string
  onClick: () => void
}) {
  const { Icone, titulo, subtitulo, onClick } = props
  return (
    <Card
      as="button"
      raio={18}
      onClick={onClick}
      className="flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-left text-ink"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sun-soft text-ink">
        <Icone tamanho={22} />
      </span>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[17px] leading-[1.3] font-bold">{titulo}</span>
        {subtitulo && <span className="text-[14px] font-bold text-orange-ink">{subtitulo}</span>}
      </span>
      <span className="flex text-muted">
        <IconeSetaDireita tamanho={22} />
      </span>
    </Card>
  )
}

export default function Inicio(props: Props) {
  const { condominio, meuApartamento, qtdHoje, qtdPendentes, urgentes, missoes } = props

  return (
    <>
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          {condominio.nome}
        </h1>
        <div className="flex flex-wrap gap-2">
          <StatusBadge />
          {qtdPendentes > 0 && (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-pilula bg-sand px-3 text-[14px] font-semibold">
              <IconeNuvemEnviar tamanho={18} />
              {qtdPendentes === 1
                ? '1 registro aguardando sincronização'
                : `${qtdPendentes} registros aguardando sincronização`}
            </span>
          )}
        </div>
      </div>

      <section aria-label="Progresso coletivo" className="flex items-center gap-4 rounded-secao bg-sun-soft p-5">
        <span className="font-display text-[76px] leading-[0.9] font-extrabold tracking-[-0.03em]">{qtdHoje}</span>
        <div className="flex flex-col gap-1">
          <strong className="text-[21px] leading-[1.2] font-bold">
            {qtdHoje === 1 ? 'gesto de cuidado hoje' : 'gestos de cuidado hoje'}
          </strong>
          <span className="text-[14px] text-muted">Progresso de todo o prédio, sem ranking.</span>
        </div>
      </section>

      <BotaoPrincipal onClick={props.aoPedirAjuda}>
        <IconeMaoLevantada tamanho={22} />
        Pedir ajuda
      </BotaoPrincipal>

      <section className="flex flex-col gap-2.5">
        <h2 className="m-0 font-display text-[20px] leading-[1.2] font-bold">Pedidos pendentes</h2>
        {urgentes.length === 0 ? (
          <p className="m-0 text-[16px] text-muted">Nenhum pedido pendente.</p>
        ) : (
          urgentes.map((registro) => {
            const { Icone } = missaoPorId(registro.missao_id)
            return (
              <button
                key={registro.client_id}
                type="button"
                onClick={() => props.aoEscolherUrgente(registro)}
                className="flex min-h-16 w-full items-center gap-3 rounded-card-sm border-2 border-orange bg-orange-soft px-3.5 py-3 text-left text-ink"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-orange-ink">
                  <Icone tamanho={22} />
                </span>
                <span className="flex-1 text-[17px] font-bold">
                  {rotuloApto(registro.apartamento)} — {registro.observacao || 'precisa de algo'}
                </span>
                <IconeSetaDireita tamanho={22} />
              </button>
            )
          })
        )}
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="m-0 font-display text-[20px] leading-[1.2] font-bold">Missões</h2>
        {missoes.length === 0 && <p className="m-0 text-[16px] text-muted">Nenhum morador pediu ajuda ainda.</p>}
        {missoes.map((pedido) => {
          const missao = missaoPorId(pedido.missao_id)
          const meu = pedido.apartamento === meuApartamento
          const subtitulo = [meu ? 'Seu pedido' : '', pedido.observacao].filter(Boolean).join(' · ')
          return (
            <CartaoMissao
              key={pedido.client_id}
              Icone={missao.Icone}
              titulo={`${rotuloApto(pedido.apartamento)} — ${missao.titulo}`}
              subtitulo={subtitulo || undefined}
              onClick={() => props.aoEscolherMissao(pedido)}
            />
          )
        })}
        <CartaoMissao Icone={MISSOES.mural.Icone} titulo={MISSOES.mural.titulo} onClick={props.aoEscolherMural} />
      </section>

      <CartoesVizinho condominio={condominio} />
      <BotaoSecundario onClick={() => window.print()}>
        <IconeImpressora tamanho={22} />
        Imprimir Cartões do Vizinho
      </BotaoSecundario>
      <BotaoSecundario onClick={() => window.open('/painel', '_blank', 'noopener')}>
        Abrir painel do prédio
      </BotaoSecundario>

      <div className="flex flex-col items-center gap-1 text-center">
        <p className="m-0 text-[14px] text-muted">
          Código para os vizinhos entrarem: <strong className="font-bold text-ink">{condominio.id}</strong>
        </p>
        <BotaoTexto onClick={props.aoTrocarCondominio}>Trocar de condomínio</BotaoTexto>
      </div>
    </>
  )
}
