import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { calcular, D, type Aviso } from '../../casa/calculo'
import { NECESSIDADES, totais, type Casa, type Necessidades, type Quarto } from '../../casa/dados'
import { passosDaCasa, type Fase } from '../../casa/protocolo'
import { BotaoTexto } from '../../components/ui'
import { IconeCilindro, IconeFogo, IconeGelo, IconePessoa, IconeRaio, IconeSetaEsquerda } from './icones'
import './impressao.css'

const CONTATOS_PUBLICOS = [
  ['SAMU', '192'],
  ['Bombeiros', '193'],
  ['Defesa Civil', '199'],
  ['Polícia', '190'],
]

const FASES: [fase: Fase, titulo: string][] = [
  ['alerta', 'Alerta'],
  ['24h', 'Primeiras 24 h'],
  ['dias', `Dias 2 a ${D}`],
  ['volta', 'Volta da energia'],
]

const NOMES: Record<keyof Necessidades, string> = {
  oxigenio: 'oxigênio',
  aspirador: 'aspirador',
  camaEletrica: 'cama elétrica',
  cpap: 'CPAP',
  remedioGeladeira: 'remédio na geladeira',
  acamado: 'acamado',
  cadeirante: 'cadeirante',
}

/** Ícone e começo em negrito de cada aviso, como em 2-3. */
const AVISOS: Record<string, { Icone: typeof IconeGelo; titulo?: string }> = {
  velas: { Icone: IconeFogo },
  oxigenio: { Icone: IconeCilindro, titulo: 'Oxigênio' },
  'remedio-geladeira': { Icone: IconeGelo, titulo: 'Remédio na geladeira' },
  'cpap-com-gerador': { Icone: IconeRaio, titulo: 'CPAP' },
  'cpap-sem-gerador': { Icone: IconeRaio, titulo: 'CPAP' },
  'cama-eletrica': { Icone: IconeRaio, titulo: 'Cama elétrica' },
  acamados: { Icone: IconePessoa, titulo: 'Acamados' },
  cadeirantes: { Icone: IconePessoa, titulo: 'Cadeirantes' },
  'fogao-eletrico': { Icone: IconeRaio, titulo: 'Fogão elétrico' },
  'sem-gerador': { Icone: IconeRaio, titulo: 'Sem gerador' },
}

const hoje = () => new Date().toLocaleDateString('pt-BR')
const numero = (n: number) => n.toLocaleString('pt-BR')
const plural = (n: number, um: string, varios: string) => `${numero(n)} ${n === 1 ? um : varios}`

/** Tabela de 2-1 em texto, sem os itens que dão zero. */
function quantidades(casa: Casa): [item: string, quantidade: string][] {
  const c = calcular(casa)
  const linhas: [n: number, item: string, quantidade: string][] = [
    [c.agua, 'Água', `${numero(c.agua)} L`],
    [c.aguaSeparar, 'Separar em galões', `${numero(c.aguaSeparar)} L`],
    [c.refeicoes, 'Refeições', numero(c.refeicoes)],
    [c.dieselComprar, 'Diesel a comprar', `${numero(c.dieselComprar)} L`],
    [c.cilindros, 'Cilindros de oxigênio', numero(c.cilindros)],
    [c.aspiradores, 'Aspiradores manuais', numero(c.aspiradores)],
    [c.caixasTermicas, 'Caixas térmicas', `${numero(c.caixasTermicas)} + ${numero(c.placasDeGelo)} placas de gelo`],
    [c.lanternas, 'Lanternas', numero(c.lanternas)],
    [c.pilhas, 'Pilhas', `${numero(c.pilhas)} jogos`],
    [c.powerBanks, 'Power banks', numero(c.powerBanks)],
    [c.dinheiro, 'Dinheiro', `R$ ${numero(c.dinheiro)}`],
  ]
  return linhas.filter(([n]) => n > 0).map(([, item, quantidade]) => [item, quantidade])
}

/** Ordem do plano, só com o que a casa usa. */
function prioridades(casa: Casa): string[] {
  const soma = totais(casa)
  return [
    soma.oxigenio > 0 && 'Oxigênio',
    soma.remedioGeladeira > 0 && 'Geladeira de remédios',
    soma.cpap > 0 && 'CPAP à noite',
    'Luz de emergência',
  ].filter((item) => item !== false)
}

/** "oxigênio, acamado (2)" */
const necessidadesDo = ({ necessidades }: Quarto) =>
  NECESSIDADES.filter(({ id }) => necessidades[id] > 0)
    .map(({ id }) => (necessidades[id] > 1 ? `${NOMES[id]} (${necessidades[id]})` : NOMES[id]))
    .join(', ')

/** "conferir O2 e mudar de posição a cada 2 h; cama baixa e travada" */
function cuidadoDo({ necessidades: n }: Quarto, gerador: boolean): string {
  const aCada2h = [n.oxigenio > 0 && 'conferir O2', n.acamado > 0 && 'mudar de posição'].filter(Boolean).join(' e ')
  return [
    aCada2h && `${aCada2h} a cada 2 h`,
    n.aspirador > 0 && 'aspirador manual no quarto',
    n.camaEletrica > 0 && 'cama baixa e travada',
    n.cpap > 0 && (gerador ? 'CPAP no gerador à noite' : 'falar com o médico sobre as noites sem CPAP'),
    n.remedioGeladeira > 0 && 'remédio na caixa térmica com gelo',
    n.cadeirante > 0 && 'ficar no térreo',
  ]
    .filter(Boolean)
    .join('; ')
}

const Titulo = ({ children }: { children: ReactNode }) => (
  <h2 className="m-0 mb-2 break-after-avoid font-display text-[18px] font-extrabold">{children}</h2>
)

const TH = 'border-b-2 border-[#111111] px-2.5 py-2 text-[13px] font-extrabold'
const TD = 'border-b border-[#111111] px-2.5 py-[9px] text-[15px]'
const TABELA = 't w-full rounded-[10px] border-[1.5px] border-[#111111]'

function AvisoImpresso({ id, texto }: Aviso) {
  const { Icone = IconeRaio, titulo } = AVISOS[id] ?? {}
  return (
    <div className="flex break-inside-avoid items-start gap-2.5 rounded-[10px] border-[1.5px] border-[#111111] px-3.5 py-3">
      <Icone tamanho={22} />
      <p className="m-0 text-[14px] leading-[1.45]">
        {titulo ? (
          <>
            <strong className="font-bold">{titulo}:</strong> {texto[0].toLowerCase() + texto.slice(1)}
          </>
        ) : (
          <strong className="font-bold">{texto}</strong>
        )}
      </p>
    </div>
  )
}

type Props = { casa: Casa; aoVoltar: () => void }

/** 2-4: o Plano de Contingência em A4, para imprimir e fixar no posto. */
export default function PlanoA4({ casa, aoVoltar }: Props) {
  const { equipe, estrutura } = casa
  const soma = totais(casa)
  const { avisos } = calcular(casa)
  // sem gerador, este aviso fica no lugar da lista de prioridades
  const semGerador = avisos.find(({ id }) => id === 'sem-gerador')
  const especiais = casa.quartos.filter(({ necessidades }) => NECESSIDADES.some(({ id }) => necessidades[id] > 0))

  // direto no <body>, para a folha poder esconder o #root inteiro
  return createPortal(
    <div className="plano-a4">
      <div className="mx-auto max-w-[210mm] px-5 py-2 print:hidden">
        <BotaoTexto onClick={aoVoltar}>
          <IconeSetaEsquerda tamanho={16} />
          Voltar
        </BotaoTexto>
      </div>

      <div className="plano-a4-folha mx-auto w-[210mm] bg-white p-14 font-sans text-[#111111]">
        <div className="flex flex-col gap-[22px]">
          <header className="flex items-end justify-between gap-5 border-b-[3px] border-[#111111] pb-3.5">
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="m-0 font-display text-[30px] leading-[1.1] font-extrabold">
                Solar — Plano de contingência para apagão de {D} dias
              </h1>
              <span className="text-[15px] wrap-anywhere">
                {casa.nome} · {plural(soma.idosos, 'idoso', 'idosos')} em {plural(soma.quartos, 'quarto', 'quartos')} ·
                equipe {equipe.manha} / {equipe.tarde} / {equipe.noite}
              </span>
            </div>
            <span className="text-[15px] font-bold whitespace-nowrap">
              Data: {hoje()}
            </span>
          </header>

          <div className="grid grid-cols-[1.15fr_1fr] gap-8">
            <section className="break-inside-avoid">
              <Titulo>Quantidades calculadas</Titulo>
              <table className={TABELA}>
                <thead>
                  <tr>
                    <th scope="col" className={`${TH} w-[55%] text-left`}>
                      Item
                    </th>
                    <th scope="col" className={`${TH} w-[45%] text-right`}>
                      Quantidade
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quantidades(casa).map(([item, quantidade]) => (
                    <tr key={item}>
                      <th scope="row" className={`${TD} text-left font-bold`}>
                        {item}
                      </th>
                      <td className={`${TD} text-right font-semibold`}>{quantidade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="break-inside-avoid">
              <Titulo>Prioridade do gerador</Titulo>
              {estrutura.gerador ? (
                <ol className="m-0 list-none p-0">
                  {prioridades(casa).map((item, i) => (
                    <li key={item} className="flex items-baseline justify-between border-b border-[#111111] py-2">
                      <span className="text-[16px] font-bold">{item}</span>
                      <span className="font-display text-[30px] leading-none font-extrabold">{i + 1}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                semGerador && <AvisoImpresso {...semGerador} />
              )}
            </section>
          </div>

          <section>
            <Titulo>Quartos com cuidado especial</Titulo>
            {especiais.length > 0 ? (
              <table className={TABELA}>
                <thead>
                  <tr>
                    <th scope="col" className={`${TH} w-[10%] text-left`}>
                      Quarto
                    </th>
                    <th scope="col" className={`${TH} w-[37%] text-left`}>
                      Necessidades
                    </th>
                    <th scope="col" className={`${TH} w-[53%] text-left`}>
                      Cuidado
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {especiais.map((quarto) => (
                    <tr key={quarto.numero} className="break-inside-avoid">
                      <th scope="row" className={`${TD} text-left font-bold`}>
                        {quarto.numero}
                      </th>
                      <td className={TD}>{necessidadesDo(quarto)}</td>
                      <td className={TD}>{cuidadoDo(quarto, estrutura.gerador)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="m-0 text-[15px]">Nenhum quarto com cuidado especial.</p>
            )}
          </section>

          <div className="grid grid-cols-[1.15fr_1fr] gap-8">
            <section>
              <Titulo>Avisos</Titulo>
              <div className="flex flex-col gap-2.5">
                {avisos
                  .filter((aviso) => aviso !== semGerador)
                  .map((aviso) => (
                    <AvisoImpresso key={aviso.id} {...aviso} />
                  ))}
              </div>
            </section>

            <div className="flex flex-col gap-[18px]">
              <section className="break-inside-avoid">
                <Titulo>Contatos públicos</Titulo>
                {CONTATOS_PUBLICOS.map(([nome, telefone]) => (
                  <div key={nome} className="flex items-baseline justify-between border-b border-[#111111] py-2">
                    <span className="text-[16px] font-bold">{nome}</span>
                    <span className="font-display text-[30px] leading-none font-extrabold">{telefone}</span>
                  </div>
                ))}
              </section>
              <section className="break-inside-avoid">
                <Titulo>Contatos da casa</Titulo>
                {casa.contatos.map(({ rotulo, nome, telefone }) => (
                  <div
                    key={rotulo}
                    className="flex justify-between gap-2.5 border-b border-[#111111] py-2.5 text-[15px]"
                  >
                    <span className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
                      <span className="font-bold">{rotulo}</span>
                      {/* sem dados, a linha fica em branco para preencher à mão */}
                      <span>{nome || '\u00a0'}</span>
                    </span>
                    <span className="self-end">{telefone}</span>
                  </div>
                ))}
              </section>
            </div>
          </div>

          <section>
            <Titulo>Protocolo — marque à mão</Titulo>
            <div className="flex flex-col gap-3.5">
              {FASES.map(([fase, titulo]) => (
                <div key={fase}>
                  <h3 className="m-0 mb-1.5 break-after-avoid text-[16px] font-bold">{titulo}</h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1.5">
                    {passosDaCasa(casa, fase).map(({ id, texto }) => (
                      <div key={id} className="flex min-h-[30px] break-inside-avoid items-center gap-2.5 text-[15px]">
                        <span
                          aria-hidden="true"
                          className="box-content size-[18px] shrink-0 rounded-[3px] border-2 border-[#111111]"
                        />
                        <span className="min-w-0">{texto}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <footer className="flex break-inside-avoid justify-between border-t border-[#111111] pt-3 text-[12px]">
            <span>Valores aproximados para fins de demonstração.</span>
            <span>Fixe no posto de enfermagem.</span>
          </footer>
        </div>
      </div>
    </div>,
    document.body,
  )
}
