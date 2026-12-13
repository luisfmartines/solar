import { useState } from 'react'
import { Aviso, BotaoPrincipal, BotaoSecundario } from '../../components/ui'
import type { Fase } from '../../casa/protocolo'

type Mudanca = 'caiu' | 'voltou' | 'encerrar'

const MUDANCAS: Record<Fase, { mudanca: Mudanca; botao: string; pergunta: string }> = {
  alerta: { mudanca: 'caiu', botao: 'A energia caiu', pergunta: 'Confirmar: a energia caiu agora?' },
  '24h': { mudanca: 'voltou', botao: 'A energia voltou', pergunta: 'Confirmar: a energia voltou agora?' },
  dias: { mudanca: 'voltou', botao: 'A energia voltou', pergunta: 'Confirmar: a energia voltou agora?' },
  volta: {
    mudanca: 'encerrar',
    botao: 'Encerrar e voltar ao normal',
    pergunta: 'Confirmar: encerrar e voltar ao normal? A casa volta para a fase Alerta.',
  },
}

type Props = { fase: Fase; aoConfirmar: (mudanca: Mudanca) => void }

/** Botão do gestor para mudar a fase, com a confirmação no bloco de retorno de 1-2. */
export default function MudarFase({ fase, aoConfirmar }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  const { mudanca, botao, pergunta } = MUDANCAS[fase]

  if (!confirmando) return <BotaoPrincipal onClick={() => setConfirmando(true)}>{botao}</BotaoPrincipal>

  return (
    <div className="flex flex-col gap-2.5">
      <div role="status">
        <Aviso>
          <p className="text-[17px]">{pergunta}</p>
        </Aviso>
      </div>
      <BotaoPrincipal
        onClick={() => {
          setConfirmando(false)
          aoConfirmar(mudanca)
        }}
      >
        Confirmar
      </BotaoPrincipal>
      <BotaoSecundario onClick={() => setConfirmando(false)}>Cancelar</BotaoSecundario>
    </div>
  )
}
