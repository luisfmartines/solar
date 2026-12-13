import { useState } from 'react'
import { BotaoPrincipal, BotaoTexto } from '../../components/ui'
import { lerJSON, salvarJSON } from '../../lib/storage'
import { IconeRecarregar, IconeRelogio, IconeSeta } from './icones'

const CHAVE = 'alerta'

const VERDE = {
  caixa: 'border-green bg-green-soft',
  selo: 'bg-green text-surface',
  texto: 'text-green-ink',
  divisoria: 'border-green/50',
}

const NIVEIS = [
  { nivel: 'G1', titulo: 'Tempestade fraca', risco: 'Sem risco para a rede elétrica.', cores: VERDE },
  { nivel: 'G2', titulo: 'Tempestade moderada', risco: 'Pequenas oscilações são possíveis.', cores: VERDE },
  {
    nivel: 'G3',
    titulo: 'Tempestade forte',
    risco: 'GPS e rádio podem falhar.',
    cores: {
      caixa: 'border-sun bg-sun-soft',
      selo: 'bg-sun text-ink',
      texto: 'text-orange-ink',
      divisoria: 'border-sun',
    },
  },
  {
    nivel: 'G4',
    titulo: 'Tempestade severa',
    risco: 'Risco de apagão nas próximas 6 horas.',
    cores: {
      caixa: 'border-orange bg-orange-soft',
      selo: 'bg-orange text-ink',
      texto: 'text-orange-ink',
      divisoria: 'border-[#e2a877]',
    },
  },
  {
    nivel: 'G5',
    titulo: 'Tempestade extrema',
    risco: 'Apagão provável. Prepare-se agora.',
    cores: {
      caixa: 'border-red-ink bg-red-soft',
      selo: 'bg-red-ink text-surface',
      texto: 'text-red-ink',
      divisoria: 'border-red-ink/50',
    },
  },
]

const G4 = 3

function lerIndice() {
  const salvo = lerJSON<unknown>(CHAVE, null)
  const indice = NIVEIS.findIndex(({ nivel }) => nivel === salvo)
  return indice < 0 ? G4 : indice
}

export default function PainelAlerta() {
  const [indice, setIndice] = useState(lerIndice)
  const { nivel, titulo, risco, cores } = NIVEIS[indice]

  function mudarNivel() {
    const proximo = (indice + 1) % NIVEIS.length
    setIndice(proximo)
    salvarJSON(CHAVE, NIVEIS[proximo].nivel)
  }

  return (
    <section
      aria-labelledby="t-alerta"
      className={`flex flex-col gap-3 rounded-secao-sm border-2 px-[18px] pt-[18px] pb-1.5 ${cores.caixa}`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex h-10 min-w-[54px] items-center justify-center rounded-icone px-2.5 font-display text-[22px] font-extrabold ${cores.selo}`}
        >
          {nivel}
        </span>
        <h1 id="t-alerta" className="font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          {titulo}
        </h1>
      </div>
      <p className={`flex items-start gap-2 text-[18px] leading-[1.3] font-bold ${cores.texto}`}>
        <IconeRelogio />
        <span>{risco}</span>
      </p>
      <p className="text-[16px] leading-[1.5]">
        O Sol lançou uma nuvem de partículas em direção à Terra. Ao chegar, ela pode sobrecarregar a rede elétrica e
        derrubar energia, internet e GPS.
      </p>
      {indice >= G4 && (
        <BotaoPrincipal to="/?aba=plano">
          Ver meu plano
          <IconeSeta />
        </BotaoPrincipal>
      )}
      <div className={`flex justify-center border-t border-dashed ${cores.divisoria}`}>
        <BotaoTexto onClick={mudarNivel}>
          <span className={`inline-flex items-center gap-1.5 ${cores.texto}`}>
            <IconeRecarregar tamanho={16} />
            Demo: mudar nível
          </span>
        </BotaoTexto>
      </div>
    </section>
  )
}
