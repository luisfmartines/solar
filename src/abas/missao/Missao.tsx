import { useMemo, useState } from 'react'
import { BotaoPrincipal, Card, Chip } from '../../components/ui'
import type { EventoPasso } from '../../casa/fila'
import { diaDoApagao, estadoDosPassos, faseAtual, passosDaCasa, type Fase } from '../../casa/protocolo'
import { useCasa } from '../../casa/useCasa'
import { useTelaCheia } from '../../lib/modo'
import { lerJSON, salvarJSON } from '../../lib/storage'
import { IconeSeta } from './icones'
import ListaPassos from './ListaPassos'
import MudarFase from './MudarFase'
import PainelAlerta from './PainelAlerta'
import Prontidao from './Prontidao'
import SeletorFases from './SeletorFases'

// Sem casa cadastrada, os passos "sempre" ficam marcados só neste aparelho (último evento de cada passo).
const CHAVE_SEM_CASA = 'protocolo-sem-casa'
const lerSemCasa = () => lerJSON<EventoPasso[]>(CHAVE_SEM_CASA, [])

export default function Missao() {
  const telaCheia = useTelaCheia()
  const { casa, papel, agora, passos: eventos, marcarPasso, mudarFase } = useCasa()
  const [eventosSemCasa, setEventosSemCasa] = useState(lerSemCasa)

  const faseDaCasa: Fase = casa ? faseAtual(casa, agora) : 'alerta'

  // abre na fase atual e acompanha quando ela muda (aqui ou em outro aparelho)
  const [fase, setFase] = useState(faseDaCasa)
  const [faseVista, setFaseVista] = useState(faseDaCasa)
  if (faseVista !== faseDaCasa) {
    setFaseVista(faseDaCasa)
    setFase(faseDaCasa)
  }

  const passos = useMemo(() => passosDaCasa(casa, fase), [casa, fase])
  const estado = useMemo(
    () => estadoDosPassos(casa ? eventos : eventosSemCasa, agora),
    [casa, eventos, eventosSemCasa, agora],
  )
  const feito = (id: string) => estado.get(id)?.feito === true

  function marcar(id: string, marcado: boolean) {
    if (casa) {
      marcarPasso(id, marcado)
      return
    }
    const evento: EventoPasso = {
      client_id: `${id}-${Date.now()}`,
      casa_id: '',
      passo_id: id,
      feito: marcado,
      criado_em: new Date().toISOString(),
    }
    const novos = [...lerSemCasa().filter((e) => e.passo_id !== id), evento]
    salvarJSON(CHAVE_SEM_CASA, novos)
    setEventosSemCasa(novos)
  }

  return (
    <div className={`flex flex-col gap-4 px-5 pb-5 ${telaCheia ? 'mx-auto max-w-[640px] pt-6' : 'pt-2'}`}>
      <PainelAlerta
        fase={faseDaCasa}
        dia={casa ? diaDoApagao(casa, agora) : null}
        apagaoInicio={casa?.apagaoInicio ?? null}
        apagaoFim={casa?.apagaoFim ?? null}
      />

      {!casa && (
        <Card as="section" aria-label="Casa não cadastrada" className="flex flex-col gap-4 p-[18px]">
          <p className="text-[16px] leading-[1.5]">Cadastre a casa no Plano da Casa para ver os passos da sua casa.</p>
          <BotaoPrincipal to="/?aba=plano">
            Ir para o Plano da Casa
            <IconeSeta />
          </BotaoPrincipal>
        </Card>
      )}

      <Card as="section" aria-labelledby="t-prontidao" className="flex flex-col gap-4 p-[18px]">
        <div className="flex flex-col gap-1.5">
          {casa && (
            <Chip>
              {casa.nome} · {papel === 'gestor' ? 'Gestor' : 'Cuidador'}
            </Chip>
          )}
          <h2 id="t-prontidao" className="font-display text-[22px] leading-[1.2] font-bold">
            Prontidão da casa
          </h2>
        </div>
        <Prontidao passos={passos} feito={feito} />
      </Card>

      <SeletorFases fase={fase} aoMudar={setFase} />

      <ListaPassos key={`lista-${fase}`} passos={passos} feito={feito} aoMarcar={marcar} />

      {casa && papel === 'gestor' && <MudarFase key={`fase-${faseDaCasa}`} fase={faseDaCasa} aoConfirmar={mudarFase} />}
    </div>
  )
}
