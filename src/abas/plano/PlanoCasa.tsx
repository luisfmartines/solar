import { useEffect, useState, type ReactNode } from 'react'
import { calcular, D } from '../../casa/calculo'
import { totais, type Casa, type Necessidades } from '../../casa/dados'
import { Aviso, BotaoPrincipal, BotaoSecundario, BotaoTexto, Card, Chip } from '../../components/ui'
import Contador from './Contador'
import ContatosCasa from './ContatosCasa'
import {
  IconeAgua,
  IconeBateria,
  IconeCilindro,
  IconeDiesel,
  IconeDinheiro,
  IconeFogo,
  IconeGelo,
  IconeImpressora,
  IconeLanterna,
  IconeMais,
  IconePessoa,
  IconeRaio,
  IconeRefeicao,
} from './icones'

const TURNOS = [
  { id: 'manha', rotulo: 'Manhã' },
  { id: 'tarde', rotulo: 'Tarde' },
  { id: 'noite', rotulo: 'Noite' },
] as const

const FOGOES = [
  { valor: 'eletrico', rotulo: 'elétrico', Icone: IconeRaio },
  { valor: 'gas', rotulo: 'a gás', Icone: IconeFogo },
] as const

/** Texto dos chips de totais, na ordem da ficha do quarto. */
const CHIPS: [id: keyof Necessidades, um: string, varios: string][] = [
  ['oxigenio', 'oxigênio', 'oxigênio'],
  ['aspirador', 'aspirador', 'aspirador'],
  ['camaEletrica', 'cama elétrica', 'cama elétrica'],
  ['cpap', 'CPAP', 'CPAP'],
  ['remedioGeladeira', 'remédio na geladeira', 'remédio na geladeira'],
  ['acamado', 'acamado', 'acamados'],
  ['cadeirante', 'cadeirante', 'cadeirantes'],
]

const numero = (n: number) => n.toLocaleString('pt-BR')
const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios)

const Titulo = ({ children }: { children: ReactNode }) => (
  <h2 className="m-0 font-display text-[20px] leading-[1.2] font-bold">{children}</h2>
)

const Circulo = ({ children }: { children: ReactNode }) => (
  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sun-soft">{children}</span>
)

const Divisoria = () => <div className="my-2.5 h-px bg-line" />

/** Valor no lugar do controle, para o cuidador. */
const SoLeitura = ({ children }: { children: ReactNode }) => (
  <span className="text-[17px] font-extrabold tabular-nums">{children}</span>
)

/** O clipboard só existe em https ou localhost; no celular pelo IP, copia do jeito antigo. */
async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = texto
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    const copiou = document.execCommand('copy')
    area.remove()
    return copiou
  }
}

function CodigoDaCasa({ codigo }: { codigo: string }) {
  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => {
    if (!aviso) return
    const timer = window.setTimeout(() => setAviso(null), 2000)
    return () => window.clearTimeout(timer)
  }, [aviso])
  return (
    <div className="flex flex-wrap items-center gap-x-2">
      {/* o Chip se alinha no topo; o span o deixa no meio, ao lado do botão */}
      <span className="flex">
        <Chip>Código da casa: {codigo}</Chip>
      </span>
      <BotaoTexto
        aria-label={aviso ? undefined : 'Copiar o código da casa'}
        onClick={async () => setAviso((await copiarTexto(codigo)) ? 'Copiado' : 'Não deu para copiar')}
      >
        <span role="status">{aviso ?? 'Copiar'}</span>
      </BotaoTexto>
    </div>
  )
}

function Interruptor(props: { rotulo: string; ligado: boolean; aoMudar?: (ligado: boolean) => void }) {
  const { rotulo, ligado, aoMudar } = props
  const texto = <span className="flex-1 text-[16px] leading-[1.4] font-semibold">{rotulo}</span>
  if (!aoMudar) {
    return (
      <div className="flex min-h-14 items-center gap-3">
        {texto}
        <SoLeitura>{ligado ? 'Sim' : 'Não'}</SoLeitura>
      </div>
    )
  }
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-3">
      {texto}
      <input
        type="checkbox"
        role="switch"
        className="sw"
        checked={ligado}
        onChange={(e) => aoMudar(e.target.checked)}
      />
    </label>
  )
}

/** Campo de 3-3 com o "L" à direita. */
function CampoLitros(props: { rotulo: string; litros: number; aoMudar?: (litros: number) => void }) {
  const { rotulo, litros, aoMudar } = props
  // o texto digitado só vale enquanto o campo está em uso: assim dá para apagar tudo sem aparecer um 0
  const [digitado, setDigitado] = useState<string | null>(null)
  if (!aoMudar) {
    return (
      <div className="flex flex-[1_1_0] flex-col gap-2">
        <span className="text-[16px] font-bold">{rotulo}</span>
        <SoLeitura>{numero(litros)} L</SoLeitura>
      </div>
    )
  }
  return (
    <label className="flex flex-[1_1_0] flex-col gap-2 text-[16px] font-bold">
      {rotulo}
      <span className="relative">
        <input
          type="text"
          inputMode="numeric"
          value={digitado ?? litros}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const texto = e.target.value.replace(/\D/g, '').slice(0, 6)
            setDigitado(texto)
            aoMudar(Number(texto))
          }}
          onBlur={() => setDigitado(null)}
          className="box-border h-14 w-full rounded-campo border-[1.5px] border-line-strong bg-surface pr-9 pl-4 text-[17px] font-normal text-ink"
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[17px] font-normal text-muted">
          L
        </span>
      </span>
    </label>
  )
}

/** Itens do resultado, sem os que dão zero. */
function itensDoResultado(casa: Casa) {
  const c = calcular(casa)
  return [
    { n: c.agua, valor: `${numero(c.agua)} L`, texto: 'de água', Icone: IconeAgua },
    { n: c.aguaSeparar, valor: `${numero(c.aguaSeparar)} L`, texto: 'a separar em galões', Icone: IconeAgua },
    { n: c.refeicoes, valor: numero(c.refeicoes), texto: 'refeições', Icone: IconeRefeicao },
    { n: c.dieselComprar, valor: `${numero(c.dieselComprar)} L`, texto: 'de diesel a comprar', Icone: IconeDiesel },
    {
      n: c.cilindros,
      valor: numero(c.cilindros),
      texto: 'cilindros de oxigênio',
      Icone: IconeCilindro,
    },
    {
      n: c.aspiradores,
      valor: numero(c.aspiradores),
      texto: plural(c.aspiradores, 'aspirador manual', 'aspiradores manuais'),
      Icone: IconeMais,
    },
    {
      n: c.caixasTermicas,
      valor: numero(c.caixasTermicas),
      texto: `${plural(c.caixasTermicas, 'caixa térmica', 'caixas térmicas')} + ${c.placasDeGelo} placas de gelo`,
      Icone: IconeGelo,
    },
    {
      n: c.lanternas,
      valor: numero(c.lanternas),
      texto: `${plural(c.lanternas, 'lanterna', 'lanternas')} e ${numero(c.pilhas)} jogos de pilhas`,
      Icone: IconeLanterna,
    },
    {
      n: c.powerBanks,
      valor: numero(c.powerBanks),
      texto: plural(c.powerBanks, 'power bank', 'power banks'),
      Icone: IconeBateria,
    },
    { n: c.dinheiro, valor: `R$ ${numero(c.dinheiro)}`, texto: 'em dinheiro', Icone: IconeDinheiro },
  ].filter((item) => item.n > 0)
}

/** Nota da caixa térmica de 2-1: a primeira frase em destaque e o resto embaixo. */
function NotaGeladeira({ texto }: { texto: string }) {
  const fim = texto.indexOf('. ') + 1
  return (
    <section className="flex items-start gap-3 rounded-card border-2 border-sun bg-sun-soft p-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface">
        <IconeGelo tamanho={24} />
      </span>
      <div className="flex flex-col gap-1">
        <strong className="text-[18px] leading-[1.3] font-bold">{texto.slice(0, fim)}</strong>
        <span className="text-[16px] leading-[1.45]">{texto.slice(fim + 1)}</span>
      </div>
    </section>
  )
}

type Props = {
  casa: Casa
  /** Só o gestor edita: sem aoMudar, a tela fica só leitura. */
  aoMudar?: (mudanca: Partial<Casa>) => void
  aoAbrirQuartos: () => void
  aoGerarPlano: () => void
  aoTrocarCasa: () => void
}

/** 2-1: o plano da casa para o apagão. */
export default function PlanoCasa({ casa, aoMudar, aoAbrirQuartos, aoGerarPlano, aoTrocarCasa }: Props) {
  const soma = totais(casa)
  const { equipe, estrutura } = casa
  const chips = CHIPS.filter(([id]) => soma[id] > 0)
  const fogao = FOGOES.find((f) => f.valor === estrutura.fogao)
  const mudarEstrutura =
    aoMudar && ((mudanca: Partial<Casa['estrutura']>) => aoMudar({ estrutura: { ...estrutura, ...mudanca } }))

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em] wrap-anywhere">
          {casa.nome}
        </h1>
        {aoMudar && <CodigoDaCasa codigo={casa.id} />}
      </div>

      <Titulo>Quartos</Titulo>
      <Card as="section" aria-label="Quartos" className="-mt-1.5 flex flex-col gap-3 px-4 py-3.5">
        <p className="m-0 text-[17px] font-bold">
          {soma.quartos} {plural(soma.quartos, 'quarto', 'quartos')} · {soma.idosos}{' '}
          {plural(soma.idosos, 'idoso', 'idosos')}
        </p>
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {chips.map(([id, um, varios]) => (
              <Chip key={id}>
                {soma[id]} {plural(soma[id], um, varios)}
              </Chip>
            ))}
          </div>
        )}
        <BotaoSecundario onClick={aoAbrirQuartos}>{aoMudar ? 'Editar quartos' : 'Ver quartos'}</BotaoSecundario>
      </Card>

      <Titulo>Equipe por turno</Titulo>
      <Card as="section" aria-label="Equipe por turno" className="-mt-1.5 flex flex-col gap-1 px-4 py-3.5">
        {TURNOS.map(({ id, rotulo }) => (
          <div key={id} className="flex min-h-14 items-center gap-3">
            <Circulo>
              <IconePessoa />
            </Circulo>
            <span className="flex-1 text-[17px] font-bold">{rotulo}</span>
            <Contador
              rotulo={`equipe da ${rotulo.toLowerCase()}`}
              valor={equipe[id]}
              aoMudar={aoMudar && ((valor) => aoMudar({ equipe: { ...equipe, [id]: valor } }))}
            />
          </div>
        ))}
      </Card>

      <Titulo>Estrutura</Titulo>
      <Card as="section" aria-label="Estrutura" className="-mt-1.5 flex flex-col gap-1 px-4 py-3.5">
        <Interruptor
          rotulo="Tem gerador"
          ligado={estrutura.gerador}
          aoMudar={mudarEstrutura && ((gerador) => mudarEstrutura({ gerador }))}
        />
        <Interruptor
          rotulo="Tem elevador"
          ligado={estrutura.elevador}
          aoMudar={mudarEstrutura && ((elevador) => mudarEstrutura({ elevador }))}
        />
        <Divisoria />
        <div className="flex gap-2.5">
          <CampoLitros
            rotulo="Diesel que já tem"
            litros={estrutura.dieselLitros}
            aoMudar={mudarEstrutura && ((dieselLitros) => mudarEstrutura({ dieselLitros }))}
          />
          <CampoLitros
            rotulo="Caixa d’água"
            litros={estrutura.caixaLitros}
            aoMudar={mudarEstrutura && ((caixaLitros) => mudarEstrutura({ caixaLitros }))}
          />
        </div>
        <Divisoria />
        {mudarEstrutura ? (
          <fieldset>
            <legend className="mb-2.5 text-[17px] font-bold">Fogão</legend>
            <div className="flex gap-2.5">
              {FOGOES.map(({ valor, rotulo, Icone }) => (
                <label
                  key={valor}
                  className={`flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-campo px-3 text-[16px] font-bold ${
                    estrutura.fogao === valor
                      ? 'border-2 border-sun bg-sun-soft'
                      : 'border-[1.5px] border-line-strong bg-surface'
                  }`}
                >
                  <input
                    type="radio"
                    name="fogao"
                    checked={estrutura.fogao === valor}
                    onChange={() => mudarEstrutura({ fogao: valor })}
                    className="size-5 accent-ink"
                  />
                  <Icone tamanho={20} />
                  {rotulo}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <div className="flex min-h-14 items-center gap-3">
            <span className="flex-1 text-[17px] font-bold">Fogão</span>
            <SoLeitura>{fogao?.rotulo}</SoLeitura>
          </div>
        )}
      </Card>

      <Titulo>A casa precisa de, para {D} dias</Titulo>
      <div className="grid grid-cols-3 gap-2.5">
        {itensDoResultado(casa).map(({ Icone, valor, texto }) => (
          <Card key={texto} raio={16} className="flex flex-col gap-1 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sun-soft">
              <Icone tamanho={20} />
            </span>
            <div className="mt-1 font-display text-[22px] leading-[1.15] font-extrabold whitespace-nowrap">{valor}</div>
            <div className="text-[13px] leading-[1.3] text-muted">{texto}</div>
          </Card>
        ))}
      </div>

      <Titulo>Avisos</Titulo>
      {calcular(casa).avisos.map(({ id, texto }) =>
        id === 'remedio-geladeira' ? <NotaGeladeira key={id} texto={texto} /> : <Aviso key={id}>{texto}</Aviso>,
      )}
      <p className="m-0 text-center text-[13px] text-muted">Valores aproximados para fins de demonstração.</p>

      <Titulo>Contatos da casa</Titulo>
      <ContatosCasa contatos={casa.contatos} aoMudar={aoMudar && ((contatos) => aoMudar({ contatos }))} />

      <BotaoPrincipal tamanho="grande" onClick={aoGerarPlano}>
        <IconeImpressora />
        Gerar Plano de Contingência
      </BotaoPrincipal>

      <BotaoTexto onClick={aoTrocarCasa} className="self-center">
        Trocar de casa
      </BotaoTexto>
    </>
  )
}
