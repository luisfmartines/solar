import { useLayoutEffect, useRef, useState } from 'react'
import { Cadastro, EscolherApto } from './Cadastro'
import ComoFoi from './ComoFoi'
import { MISSOES, PORTARIA, type Condominio, type MissaoId } from './dados'
import { adicionarPedido, adicionarRegistro, sincronizar, type StatusRegistro } from './fila'
import Inicio from './Inicio'
import Leitura from './Leitura'
import PedirAjuda from './PedirAjuda'
import Salvo from './Salvo'
import { useVizinho } from './useRegistros'
import { lerVinculo, salvarVinculo, type Vinculo } from './vinculo'

type Tela =
  | { nome: 'inicio' }
  | { nome: 'pedir' }
  | { nome: '4-2'; missao: MissaoId; destacado: string | null; pedidoId: string | null }
  | {
      nome: '4-3'
      missao: MissaoId
      apartamento: string
      cartaoLido: boolean
      pedidoId: string | null
      voltarPara: Tela
    }
  | { nome: '4-4'; tipo: 'registro' | 'pedido'; clientId: string }

const INICIO: Tela = { nome: 'inicio' }

/** Largura do mockup (390px) também em tela cheia; padding do <main> do mockup. */
function Coluna({ tela, children }: { tela: string; children: React.ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null)
  // o AppShell só zera a rolagem ao trocar de aba; aqui zera ao trocar de tela
  useLayoutEffect(() => {
    raiz.current?.closest('main')?.scrollTo(0, 0)
  }, [tela])
  return (
    <div ref={raiz} className="mx-auto flex min-h-full max-w-[390px] flex-col gap-4 px-5 pt-2 pb-5">
      {children}
    </div>
  )
}

export default function Vizinho() {
  const [vinculo, setVinculo] = useState<Vinculo | null>(lerVinculo)

  function mudarVinculo(novo: Vinculo | null) {
    salvarVinculo(novo)
    setVinculo(novo)
  }

  if (!vinculo) {
    return (
      <Coluna tela="cadastro">
        <Cadastro aoEntrar={(condominio, sindico) => mudarVinculo({ condominio, sindico, apartamento: null })} />
      </Coluna>
    )
  }

  if (!vinculo.apartamento) {
    return (
      <Coluna tela="apartamento">
        <EscolherApto
          condominio={vinculo.condominio}
          aoEscolher={(apartamento) => mudarVinculo({ ...vinculo, apartamento })}
          aoVoltar={() => mudarVinculo(null)}
        />
      </Coluna>
    )
  }

  // a key zera o estado (cache, telas) ao trocar de condomínio
  return (
    <NoCondominio
      key={vinculo.condominio.id}
      condominio={vinculo.condominio}
      meuApartamento={vinculo.apartamento}
      aoTrocarCondominio={() => mudarVinculo(null)}
    />
  )
}

type Props = { condominio: Condominio; meuApartamento: string; aoTrocarCondominio: () => void }

function NoCondominio({ condominio, meuApartamento, aoTrocarCondominio }: Props) {
  const [tela, setTela] = useState<Tela>(INICIO)
  const dados = useVizinho(condominio.id)
  const voltarAoInicio = () => setTela(INICIO)

  async function salvarRegistro(t: Extract<Tela, { nome: '4-3' }>, status: StatusRegistro, observacao: string) {
    const registro = adicionarRegistro({
      condominio_id: condominio.id,
      apartamento: t.apartamento,
      missao_id: t.missao,
      status,
      observacao,
      pedido_id: t.pedidoId,
    })
    await sincronizar()
    setTela({ nome: '4-4', tipo: 'registro', clientId: registro.client_id })
  }

  async function salvarPedido(missao: MissaoId, observacao: string) {
    const pedido = adicionarPedido({
      condominio_id: condominio.id,
      apartamento: meuApartamento,
      missao_id: missao,
      observacao,
    })
    await sincronizar()
    setTela({ nome: '4-4', tipo: 'pedido', clientId: pedido.client_id })
  }

  let conteudo
  switch (tela.nome) {
    case 'inicio':
      conteudo = (
        <Inicio
          condominio={condominio}
          meuApartamento={meuApartamento}
          qtdHoje={dados.qtdHoje}
          qtdPendentes={dados.qtdPendentes}
          urgentes={dados.urgentes}
          missoes={dados.missoes}
          aoPedirAjuda={() => setTela({ nome: 'pedir' })}
          aoEscolherMissao={(pedido) =>
            setTela({
              nome: '4-2',
              missao: pedido.missao_id,
              destacado: pedido.apartamento,
              pedidoId: pedido.client_id,
            })
          }
          aoEscolherMural={() =>
            setTela({
              nome: '4-3',
              missao: 'mural',
              apartamento: PORTARIA,
              cartaoLido: false,
              pedidoId: null,
              voltarPara: INICIO,
            })
          }
          aoEscolherUrgente={({ apartamento }) =>
            // a portaria não está na grade de 4-2: vai direto para 4-3
            apartamento === PORTARIA
              ? setTela({
                  nome: '4-3',
                  missao: 'atender_pedido',
                  apartamento,
                  cartaoLido: false,
                  pedidoId: null,
                  voltarPara: INICIO,
                })
              : setTela({ nome: '4-2', missao: 'atender_pedido', destacado: apartamento, pedidoId: null })
          }
          aoTrocarCondominio={aoTrocarCondominio}
        />
      )
      break
    case 'pedir':
      conteudo = <PedirAjuda apartamento={meuApartamento} aoVoltar={voltarAoInicio} aoPedir={salvarPedido} />
      break
    case '4-2':
      conteudo = (
        <Leitura
          condominio={condominio}
          missao={MISSOES[tela.missao]}
          destacado={tela.destacado}
          aoVoltar={voltarAoInicio}
          aoEscolher={(apartamento, cartaoLido) =>
            setTela({
              nome: '4-3',
              missao: tela.missao,
              apartamento,
              cartaoLido,
              // o pedido só conta como atendido no apartamento de quem pediu
              pedidoId: apartamento === tela.destacado ? tela.pedidoId : null,
              voltarPara: tela,
            })
          }
        />
      )
      break
    case '4-3':
      conteudo = (
        <ComoFoi
          missao={MISSOES[tela.missao]}
          apartamento={tela.apartamento}
          cartaoLido={tela.cartaoLido}
          aoVoltar={() => setTela(tela.voltarPara)}
          aoSalvar={(status, observacao) => salvarRegistro(tela, status, observacao)}
        />
      )
      break
    case '4-4': {
      if (tela.tipo === 'registro') {
        const item = dados.filaRegistros.find((r) => r.client_id === tela.clientId)
        conteudo = item && <Salvo tipo="registro" item={item} aoVoltar={voltarAoInicio} />
      } else {
        const item = dados.filaPedidos.find((p) => p.client_id === tela.clientId)
        conteudo = item && <Salvo tipo="pedido" item={item} aoVoltar={voltarAoInicio} />
      }
      break
    }
  }

  return <Coluna tela={tela.nome}>{conteudo}</Coluna>
}
