import type { ReactNode } from 'react'
import { Aviso, Card } from '../../components/ui'
import { calcular, plural, type DadosPlano } from './calculo'
import { MINIMOS } from './constantes'
import {
  IconeAgua,
  IconeBateria,
  IconeCrianca,
  IconeDinheiro,
  IconeFogo,
  IconeGelo,
  IconeLanterna,
  IconeMais,
  IconeMenos,
  IconePessoa,
  IconePet,
  IconeRaio,
  IconeRefeicao,
  IconeRemedio,
  IconeVela,
} from './icones'

const CONTADORES = [
  { campo: 'adultos', rotulo: 'Adultos', Icone: IconePessoa },
  { campo: 'criancas', rotulo: 'Crianças', Icone: IconeCrianca },
  { campo: 'pets', rotulo: 'Pets', Icone: IconePet },
] as const

const FOGOES = [
  { valor: 'eletrico', rotulo: 'elétrico', Icone: IconeRaio },
  { valor: 'gas', rotulo: 'a gás', Icone: IconeFogo },
] as const

const BOTAO_CONTADOR =
  'flex size-11 items-center justify-center rounded-icone border-[1.5px] border-line-strong bg-surface text-ink disabled:text-line-strong'

const Circulo = ({ children }: { children: ReactNode }) => (
  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sun-soft">{children}</span>
)

const Divisoria = () => <div className="my-2.5 h-px bg-line" />

type Props = { plano: DadosPlano; aoMudar: (mudanca: Partial<DadosPlano>) => void }

export default function Calculadora({ plano, aoMudar }: Props) {
  const total = calcular(plano)
  const resultados = [
    { Icone: IconeAgua, valor: `${total.agua} L`, texto: 'de água' },
    { Icone: IconeRefeicao, valor: total.refeicoes, texto: `refeições${total.racao}` },
    {
      Icone: IconeLanterna,
      valor: total.lanternas,
      texto: `${plural(total.lanternas, 'lanterna', 'lanternas')} e ${total.pilhas} jogos de pilhas`,
    },
    { Icone: IconeVela, valor: total.velas, texto: 'velas' },
    { Icone: IconeBateria, valor: total.powerBanks, texto: plural(total.powerBanks, 'power bank', 'power banks') },
    { Icone: IconeDinheiro, valor: total.dinheiro, texto: 'em dinheiro' },
  ]

  return (
    <>
      <h1 className="font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        Calculadora para 72 horas
      </h1>

      <Card as="section" aria-label="Quem mora na casa" className="flex flex-col gap-1 px-4 py-3.5">
        {CONTADORES.map(({ campo, rotulo, Icone }) => (
          <div key={campo} className="flex min-h-14 items-center gap-3">
            <Circulo>
              <Icone />
            </Circulo>
            <span className="flex-1 text-[17px] font-bold">{rotulo}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Diminuir ${rotulo.toLowerCase()}`}
                disabled={plano[campo] <= MINIMOS[campo]}
                onClick={() => aoMudar({ [campo]: plano[campo] - 1 })}
                className={BOTAO_CONTADOR}
              >
                <IconeMenos tamanho={20} />
              </button>
              <output aria-label={rotulo} className="min-w-[30px] text-center text-[20px] font-extrabold tabular-nums">
                {plano[campo]}
              </output>
              <button
                type="button"
                aria-label={`Aumentar ${rotulo.toLowerCase()}`}
                onClick={() => aoMudar({ [campo]: plano[campo] + 1 })}
                className={BOTAO_CONTADOR}
              >
                <IconeMais tamanho={20} />
              </button>
            </div>
          </div>
        ))}

        <Divisoria />

        <label className="flex min-h-14 cursor-pointer items-center gap-3">
          <Circulo>
            <IconeRemedio />
          </Circulo>
          <span className="flex-1 text-[16px] leading-[1.4] font-semibold">
            Alguém usa remédio que precisa de geladeira (ex.: insulina)
          </span>
          <input
            type="checkbox"
            role="switch"
            className="sw"
            checked={plano.remedio}
            onChange={(e) => aoMudar({ remedio: e.target.checked })}
          />
        </label>

        <Divisoria />

        <fieldset>
          <legend className="mb-2.5 text-[17px] font-bold">Fogão</legend>
          <div className="flex gap-2.5">
            {FOGOES.map(({ valor, rotulo, Icone }) => (
              <label
                key={valor}
                className={`flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-campo px-3 text-[16px] font-bold ${
                  plano.fogao === valor
                    ? 'border-2 border-sun bg-sun-soft'
                    : 'border-[1.5px] border-line-strong bg-surface'
                }`}
              >
                <input
                  type="radio"
                  name="fogao"
                  checked={plano.fogao === valor}
                  onChange={() => aoMudar({ fogao: valor })}
                  className="size-5 accent-ink"
                />
                <Icone tamanho={20} />
                {rotulo}
              </label>
            ))}
          </div>
        </fieldset>
      </Card>

      <h2 className="font-display text-[20px] leading-[1.2] font-bold">Sua casa precisa de</h2>
      <div className="grid grid-cols-3 gap-2.5">
        {resultados.map(({ Icone, valor, texto }, i) => (
          <Card key={i} raio={16} className="flex flex-col gap-1 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sun-soft">
              <Icone tamanho={20} />
            </span>
            <div className="mt-1 font-display text-[22px] leading-[1.15] font-extrabold whitespace-nowrap">{valor}</div>
            <div className="text-[13px] leading-[1.3] text-muted">{texto}</div>
          </Card>
        ))}
      </div>

      {plano.remedio && (
        <section className="flex items-start gap-3 rounded-card border-2 border-sun bg-sun-soft p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface">
            <IconeGelo tamanho={24} />
          </span>
          <div className="flex flex-col gap-1">
            <strong className="text-[18px] leading-[1.3] font-bold">Caixa térmica + gelo reutilizável.</strong>
            <span className="text-[16px] leading-[1.45]">Confirme com o médico ou farmacêutico como conservar.</span>
          </div>
        </section>
      )}

      <Aviso>
        {plano.fogao === 'gas'
          ? 'Pode cozinhar; mantenha o ambiente ventilado.'
          : 'Priorize alimentos que não precisam cozinhar.'}
      </Aviso>

      <p className="text-center text-[13px] text-muted">Valores aproximados para fins de demonstração.</p>
    </>
  )
}
