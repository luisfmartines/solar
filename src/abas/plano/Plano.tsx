import { useState } from 'react'
import { flushSync } from 'react-dom'
import type { Casa, Vinculo } from '../../casa/dados'
import { useCasa } from '../../casa/useCasa'
import { salvarVinculo } from '../../casa/vinculo'
import Coluna from './Coluna'
import Entrar from './Entrar'
import FichaQuarto from './FichaQuarto'
import PlanoA4 from './PlanoA4'
import PlanoCasa from './PlanoCasa'
import Quartos from './Quartos'
import Ronda from './ronda/Ronda'
import SeletorVista, { type Vista } from './SeletorVista'

export default function Plano() {
  // salvarVinculo avisa o useCasa, que relê a casa e busca a versão do servidor
  const dados = useCasa()
  const { casa, papel } = dados
  // casa recém-criada neste aparelho: abre direto na ficha do primeiro quarto
  const [nova, setNova] = useState(false)

  if (!casa || !papel) {
    return (
      <Coluna tela="entrar">
        <Entrar
          aoEntrar={(novaCasa, novoPapel, criada = false) => {
            setNova(criada)
            salvarVinculo({ casa: novaCasa, papel: novoPapel })
          }}
        />
      </Coluna>
    )
  }

  // a key volta para a tela inicial do papel ao trocar de casa
  return <NaCasa key={`${casa.id}-${papel}`} casa={casa} papel={papel} nova={nova} dados={dados} />
}

type Props = Vinculo & { nova: boolean; dados: ReturnType<typeof useCasa> }

/** Telas 2-2, 2-3 e 2-4, abertas por cima do Plano. */
type TelaAberta = { tela: 'quartos' } | { tela: 'a4' } | { tela: 'ficha'; numero: string }

function NaCasa({ casa, papel, nova, dados }: Props) {
  const [vista, setVista] = useState<Vista>(papel === 'gestor' ? 'plano' : 'ronda')
  const [aberta, setAberta] = useState<TelaAberta | null>(
    nova ? { tela: 'ficha', numero: casa.quartos[0].numero } : null,
  )
  const aoMudar = papel === 'gestor' ? (mudanca: Partial<Casa>) => dados.salvarCasa({ ...casa, ...mudanca }) : undefined
  const abrirQuartos = () => setAberta({ tela: 'quartos' })

  function gerarPlano() {
    // a folha precisa estar na página antes de abrir a impressão
    flushSync(() => setAberta({ tela: 'a4' }))
    window.print()
  }

  if (aberta?.tela === 'a4') return <PlanoA4 casa={casa} aoVoltar={() => setAberta(null)} />

  // se o quarto foi removido em outro aparelho, a ficha dá lugar à lista
  const quarto = aberta?.tela === 'ficha' && casa.quartos.find((q) => q.numero === aberta.numero)
  if (quarto) {
    return (
      <Coluna tela={`ficha-${quarto.numero}`}>
        <FichaQuarto
          key={quarto.numero}
          quarto={quarto}
          aoSalvar={
            aoMudar &&
            ((salvo) => {
              aoMudar({ quartos: casa.quartos.map((q) => (q.numero === salvo.numero ? salvo : q)) })
              abrirQuartos()
            })
          }
          aoVoltar={abrirQuartos}
        />
      </Coluna>
    )
  }

  if (aberta) {
    return (
      <Coluna tela="quartos">
        <Quartos
          casa={casa}
          aoMudar={aoMudar}
          aoAbrir={(numero) => setAberta({ tela: 'ficha', numero })}
          aoVoltar={() => setAberta(null)}
        />
      </Coluna>
    )
  }

  const seletor = <SeletorVista vista={vista} aoMudar={setVista} />

  if (vista === 'ronda') return <Ronda casa={casa} dados={dados} seletor={seletor} aoImprimir={gerarPlano} />

  return (
    <Coluna tela="plano">
      {seletor}
      <PlanoCasa
        casa={casa}
        aoMudar={aoMudar}
        aoAbrirQuartos={abrirQuartos}
        aoGerarPlano={gerarPlano}
        aoTrocarCasa={() => salvarVinculo(null)}
      />
    </Coluna>
  )
}
