import { useState } from 'react'
import { NECESSIDADES, rotuloQuarto, type Necessidades, type Quarto } from '../../casa/dados'
import { Aviso, BotaoPrincipal, BotaoSecundario, BotaoTexto, Card } from '../../components/ui'
import Contador from './Contador'
import { IconeEscudo, IconeSetaEsquerda } from './icones'

const MAX_IDOSOS = 4

/** Nenhuma necessidade passa do número de idosos do quarto. */
function comIdosos(quarto: Quarto, idosos: number): Quarto {
  const necessidades = { ...quarto.necessidades }
  for (const { id } of NECESSIDADES) necessidades[id] = Math.min(necessidades[id], idosos)
  return { ...quarto, idosos, necessidades }
}

type Props = {
  quarto: Quarto
  /** Só o gestor edita: sem aoSalvar, a ficha fica só leitura. */
  aoSalvar?: (quarto: Quarto) => void
  aoVoltar: () => void
}

/** 2-3: quantos idosos o quarto tem e do que eles precisam, sem nomes. */
export default function FichaQuarto({ quarto, aoSalvar, aoVoltar }: Props) {
  const [rascunho, setRascunho] = useState(quarto)
  // o cuidador não tem rascunho: vê sempre a versão mais nova
  const ficha = aoSalvar ? rascunho : quarto

  const mudarNecessidade = (id: keyof Necessidades, valor: number) =>
    setRascunho((atual) => ({ ...atual, necessidades: { ...atual.necessidades, [id]: valor } }))

  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>

      <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        {rotuloQuarto(quarto.numero)}
      </h1>

      <Card as="section" aria-label="Ficha do quarto" className="flex flex-col gap-1 px-4 py-3.5">
        <div className="flex min-h-14 items-center gap-3">
          <span className="flex-1 text-[17px] font-bold">Idosos no quarto</span>
          <Contador
            rotulo="idosos no quarto"
            valor={ficha.idosos}
            min={1}
            max={MAX_IDOSOS}
            aoMudar={aoSalvar && ((idosos) => setRascunho((atual) => comIdosos(atual, idosos)))}
          />
        </div>
        <div className="my-2.5 h-px bg-line" />
        {NECESSIDADES.map(({ id, rotulo }) => (
          <div key={id} className="flex min-h-14 items-center gap-3">
            <span className="flex-1 text-[17px] font-bold">{rotulo}</span>
            <Contador
              rotulo={rotulo}
              valor={ficha.necessidades[id]}
              max={ficha.idosos}
              aoMudar={aoSalvar && ((valor) => mudarNecessidade(id, valor))}
            />
          </div>
        ))}
      </Card>

      {aoSalvar && (
        <>
          <div role="note">
            <Aviso icone={<IconeEscudo tamanho={24} />}>Por segurança, não informe nomes. Só quantidades.</Aviso>
          </div>
          <div className="mt-auto flex flex-col gap-2.5">
            <BotaoPrincipal onClick={() => aoSalvar(rascunho)}>Salvar</BotaoPrincipal>
            <BotaoSecundario onClick={aoVoltar}>Cancelar</BotaoSecundario>
          </div>
        </>
      )}
    </>
  )
}
