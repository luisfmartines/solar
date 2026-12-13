import { useState } from 'react'
import { BotaoPrincipal, BotaoTexto } from '../../components/ui'
import { D } from '../../casa/calculo'
import type { Fase } from '../../casa/protocolo'
import { lerJSON, salvarJSON } from '../../lib/storage'
import { IconeRecarregar, IconeRelogio, IconeSeta } from './icones'

const CHAVE = 'alerta'

type Cores = { caixa: string; selo: string; texto: string; divisoria: string }

const VERDE: Cores = {
  caixa: 'border-green bg-green-soft',
  selo: 'bg-green text-surface',
  texto: 'text-green-ink',
  divisoria: 'border-green/50',
}

const LARANJA: Cores = {
  caixa: 'border-orange bg-orange-soft',
  selo: 'bg-orange text-ink',
  texto: 'text-orange-ink',
  divisoria: 'border-[#e2a877]',
}

// cores dos níveis: LEIA-ME, "Navegação: o que falta", Aba 1
const NIVEIS: { nivel: string; titulo: string; risco: string; cores: Cores }[] = [
  { nivel: 'G1', titulo: 'Tempestade fraca', risco: 'Sem risco para a rede elétrica.', cores: VERDE },
  { nivel: 'G2', titulo: 'Tempestade moderada', risco: 'Pequenas oscilações são possíveis.', cores: VERDE },
  {
    nivel: 'G3',
    titulo: 'Tempestade forte',
    risco: 'GPS e rádio podem falhar.',
    cores: { caixa: 'border-sun bg-sun-soft', selo: 'bg-sun text-ink', texto: 'text-orange-ink', divisoria: 'border-sun' },
  },
  { nivel: 'G4', titulo: 'Tempestade severa', risco: 'Risco de apagão nas próximas 6 horas.', cores: LARANJA },
  {
    nivel: 'G5',
    titulo: 'Tempestade extrema',
    risco: 'Apagão provável nas próximas horas.',
    cores: {
      caixa: 'border-red-ink bg-red-soft',
      selo: 'bg-red-ink text-surface',
      texto: 'text-red-ink',
      divisoria: 'border-red-ink/50',
    },
  },
]

/** Nível da demo (docs/plano-idosos.md, "Fases do apagão"). */
const G4 = 3

function lerIndice() {
  const salvo = lerJSON<unknown>(CHAVE, null)
  const indice = NIVEIS.findIndex(({ nivel }) => nivel === salvo)
  return indice < 0 ? G4 : indice
}

/** "12/12 às 14:05" */
function dataHora(iso: string) {
  const data = new Date(iso)
  const dia = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${dia} às ${hora}`
}

/** Textos e cores do painel em cada fase (docs/plano-idosos.md, "Tela 1-A"). */
function conteudo(
  fase: Fase,
  nivel: (typeof NIVEIS)[number],
  dia: number | null,
  apagaoInicio: string | null,
  apagaoFim: string | null,
): { selo: string | null; titulo: string; destaque: string; texto: string; cores: Cores } {
  if (fase === 'alerta') {
    return {
      selo: nivel.nivel,
      titulo: nivel.titulo,
      destaque: nivel.risco,
      texto: `A previsão é de uns ${D} dias sem energia, internet e GPS. Siga os passos abaixo antes do corte.`,
      cores: nivel.cores,
    }
  }
  if (fase === 'volta') {
    return {
      selo: null,
      titulo: 'Energia de volta',
      destaque: apagaoFim ? `Energia de volta desde ${dataHora(apagaoFim)}.` : 'A energia voltou.',
      texto: 'Religue tudo com calma e siga os passos abaixo antes de voltar ao normal.',
      cores: VERDE,
    }
  }
  const diaAtual = dia ?? 1
  return {
    selo: null,
    titulo:
      diaAtual > D ? `Apagão — dia ${diaAtual} (passou dos ${D} dias previstos)` : `Apagão — dia ${diaAtual} de ~${D}`,
    destaque: apagaoInicio ? `Sem energia desde ${dataHora(apagaoInicio)}.` : 'Sem energia.',
    texto:
      fase === '24h'
        ? 'As primeiras 24 horas são as mais importantes. Siga os passos abaixo e marque o que já foi feito.'
        : 'Siga os passos do dia. Os passos diários voltam a ficar abertos à meia-noite.',
    cores: LARANJA,
  }
}

type Props = {
  /** A fase atual da casa (não a escolhida no seletor). */
  fase: Fase
  /** Dia do apagão, ou null na fase Alerta. */
  dia: number | null
  apagaoInicio: string | null
  apagaoFim: string | null
}

export default function PainelAlerta({ fase, dia, apagaoInicio, apagaoFim }: Props) {
  const [indice, setIndice] = useState(lerIndice)

  function mudarNivel() {
    const proximo = (indice + 1) % NIVEIS.length
    setIndice(proximo)
    salvarJSON(CHAVE, NIVEIS[proximo].nivel)
  }

  const { selo, titulo, destaque, texto, cores } = conteudo(fase, NIVEIS[indice], dia, apagaoInicio, apagaoFim)

  return (
    <section
      aria-labelledby="t-alerta"
      className={`flex flex-col gap-3 rounded-secao-sm border-2 px-[18px] pt-[18px] ${
        fase === 'alerta' ? 'pb-1.5' : 'pb-[18px]'
      } ${cores.caixa}`}
    >
      <div className="flex items-center gap-2.5">
        {selo && (
          <span
            className={`inline-flex h-10 min-w-[54px] items-center justify-center rounded-icone px-2.5 font-display text-[22px] font-extrabold ${cores.selo}`}
          >
            {selo}
          </span>
        )}
        <h1 id="t-alerta" className="font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          {titulo}
        </h1>
      </div>
      <p className={`flex items-start gap-2 text-[18px] leading-[1.3] font-bold ${cores.texto}`}>
        <IconeRelogio />
        <span>{destaque}</span>
      </p>
      <p className="text-[16px] leading-[1.5]">{texto}</p>
      <BotaoPrincipal to="/?aba=plano">
        Ver plano da casa
        <IconeSeta />
      </BotaoPrincipal>
      {fase === 'alerta' && (
        <div className={`flex justify-center border-t border-dashed ${cores.divisoria}`}>
          <BotaoTexto onClick={mudarNivel}>
            <span className={`inline-flex items-center gap-1.5 ${cores.texto}`}>
              <IconeRecarregar tamanho={16} />
              Demo: mudar nível
            </span>
          </BotaoTexto>
        </div>
      )}
    </section>
  )
}
