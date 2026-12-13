import { useEffect, useState } from 'react'
import { BotaoPrincipal } from '../../components/ui'
import { EVENTO_CHECKLIST, lerChecklist, salvarChecklist, type ItemChecklist } from '../../lib/checklist'
import { useTelaCheia } from '../../lib/modo'
import { lerPlano, salvarPlano, type DadosPlano } from './calculo'
import Calculadora from './Calculadora'
import CartaoGeladeira from './CartaoGeladeira'
import Checklist from './Checklist'
import { lerContatos, salvarContatos, type Contato } from './contatos'
import { IconeImpressora } from './icones'
import { sincronizarChecklist } from './itensPadrao'
import ListaContatos from './ListaContatos'

export default function Plano() {
  const telaCheia = useTelaCheia()
  const [plano, setPlano] = useState(lerPlano)
  const [contatos, setContatos] = useState(lerContatos)
  const [itens, setItens] = useState(() => {
    const lista = sincronizarChecklist(lerChecklist(), plano)
    salvarChecklist(lista)
    return lista
  })

  useEffect(() => {
    const atualizar = () => setItens(lerChecklist())
    window.addEventListener(EVENTO_CHECKLIST, atualizar)
    return () => window.removeEventListener(EVENTO_CHECKLIST, atualizar)
  }, [])

  function mudarItens(lista: ItemChecklist[]) {
    setItens(lista)
    salvarChecklist(lista)
  }

  function mudarPlano(mudanca: Partial<DadosPlano>) {
    const novo = { ...plano, ...mudanca }
    setPlano(novo)
    salvarPlano(novo)
    mudarItens(sincronizarChecklist(itens, novo))
  }

  function mudarContatos(lista: Contato[]) {
    setContatos(lista)
    salvarContatos(lista)
  }

  return (
    <div className={`flex flex-col gap-4 px-5 pb-5 ${telaCheia ? 'mx-auto max-w-[640px] pt-6' : 'pt-2'}`}>
      <Calculadora plano={plano} aoMudar={mudarPlano} />
      <Checklist itens={itens} aoMudar={mudarItens} />
      <ListaContatos contatos={contatos} aoMudar={mudarContatos} />
      <BotaoPrincipal tamanho="grande" onClick={() => window.print()}>
        <IconeImpressora />
        Gerar Cartão de Geladeira
      </BotaoPrincipal>
      <CartaoGeladeira plano={plano} itens={itens} contatos={contatos} />
    </div>
  )
}
