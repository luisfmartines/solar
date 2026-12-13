import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { ItemChecklist } from '../../lib/checklist'
import { calcular, plural, type DadosPlano } from './calculo'
import { DIAS } from './constantes'
import type { Contato } from './contatos'
import { IconeFogo, IconeGelo, IconeRaio } from './icones'

const CONTATOS_PUBLICOS = [
  ['SAMU', '192'],
  ['Bombeiros', '193'],
  ['Defesa Civil', '199'],
  ['Polícia', '190'],
]

// na impressão, só o cartão aparece
const CSS_IMPRESSAO = '@media print { @page { size: A4; margin: 0 } body { background: #fff } #root { display: none } }'

const hoje = () => new Date().toLocaleDateString('pt-BR')

function descreverCasa({ adultos, criancas, pets }: DadosPlano) {
  const partes = [`${adultos} ${plural(adultos, 'adulto', 'adultos')}`]
  if (criancas) partes.push(`${criancas} ${plural(criancas, 'criança', 'crianças')}`)
  if (pets) partes.push(`${pets} ${plural(pets, 'pet', 'pets')}`)
  return new Intl.ListFormat('pt-BR').format(partes)
}

const Titulo = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-2 font-display text-[18px] font-extrabold">{children}</h2>
)

const AvisoImpresso = ({ icone, children }: { icone: ReactNode; children: ReactNode }) => (
  <div className="flex items-start gap-2.5 rounded-[10px] border-[1.5px] border-[#111] px-3.5 py-3">
    {icone}
    <p className="text-[14px] leading-[1.45]">{children}</p>
  </div>
)

type Props = { plano: DadosPlano; itens: ItemChecklist[]; contatos: Contato[] }

/** Folha A4 de design/2-3-cartao-geladeira.dc.html: invisível na tela, só aparece em window.print(). */
export default function CartaoGeladeira({ plano, itens, contatos }: Props) {
  const total = calcular(plano)
  const quantidades = [
    ['Água', `${total.agua} L`],
    ['Refeições', `${total.refeicoes}${total.racao}`],
    ['Lanternas', total.lanternas],
    ['Pilhas', `${total.pilhas} jogos`],
    ['Velas', total.velas],
    ['Power banks', total.powerBanks],
    ['Dinheiro', total.dinheiro],
  ]

  return createPortal(
    <div className="hidden min-h-[296mm] w-[210mm] flex-col gap-[22px] bg-white p-14 text-[#111] print:flex">
      <style>{CSS_IMPRESSAO}</style>
      <header className="flex items-end justify-between gap-5 border-b-[3px] border-[#111] pb-3.5">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[30px] leading-[1.1] font-extrabold">Solar — Plano da casa para apagão</h1>
          <span className="text-[15px]">
            Casa com {descreverCasa(plano)} · reserva para {DIAS * 24} horas
          </span>
        </div>
        <span className="text-[15px] font-bold whitespace-nowrap">Data: {hoje()}</span>
      </header>

      <div className="grid grid-cols-[1.15fr_1fr] gap-8">
        <div className="flex flex-col gap-[18px]">
          <div>
            <Titulo>Quantidades calculadas</Titulo>
            <table className="t w-full rounded-[10px] border-[1.5px] border-[#111]">
              <thead>
                <tr className="text-[13px]">
                  <th scope="col" className="w-[45%] border-b-2 border-[#111] px-2.5 py-2 text-left font-extrabold">
                    Item
                  </th>
                  <th scope="col" className="w-[55%] border-b-2 border-[#111] px-2.5 py-2 text-right font-extrabold">
                    Quantidade
                  </th>
                </tr>
              </thead>
              <tbody>
                {quantidades.map(([item, quantidade]) => (
                  <tr key={item} className="text-[15px]">
                    <th scope="row" className="border-b border-[#111] px-2.5 py-[9px] text-left font-bold">
                      {item}
                    </th>
                    <td className="border-b border-[#111] px-2.5 py-[9px] text-right font-semibold">{quantidade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-2.5">
            <Titulo>Avisos</Titulo>
            {plano.remedio && (
              <AvisoImpresso icone={<IconeGelo />}>
                <strong className="font-bold">Remédio na geladeira:</strong> caixa térmica + gelo reutilizável. Confirme
                com o médico ou farmacêutico como conservar.
              </AvisoImpresso>
            )}
            {plano.fogao === 'gas' ? (
              <AvisoImpresso icone={<IconeFogo />}>
                <strong className="font-bold">Fogão a gás:</strong> pode cozinhar; mantenha o ambiente ventilado.
              </AvisoImpresso>
            ) : (
              <AvisoImpresso icone={<IconeRaio />}>
                <strong className="font-bold">Fogão elétrico:</strong> priorize alimentos que não precisam cozinhar.
              </AvisoImpresso>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-[18px]">
          <div>
            <Titulo>Contatos públicos</Titulo>
            {CONTATOS_PUBLICOS.map(([nome, numero]) => (
              <div key={nome} className="flex items-baseline justify-between border-b border-[#111] py-2">
                <span className="text-[16px] font-bold">{nome}</span>
                <span className="font-display text-[30px] leading-none font-extrabold">{numero}</span>
              </div>
            ))}
          </div>
          <div>
            <Titulo>Contatos da família</Titulo>
            {contatos.map(({ nome, telefone }, i) => (
              <div key={i} className="flex justify-between gap-2.5 border-b border-[#111] py-2.5 text-[15px]">
                {/* sem dados, a linha fica em branco para preencher à mão */}
                <span className="font-bold">{nome || '\u00a0'}</span>
                <span>{telefone}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <Titulo>Checklist — marque à mão</Titulo>
        <div className="grid grid-cols-2 gap-x-8 gap-y-1.5">
          {itens.map((item) => (
            <div key={item.id} className="flex min-h-[30px] items-center gap-2.5 text-[15px]">
              <span aria-hidden="true" className="box-content size-[18px] shrink-0 rounded-[3px] border-2 border-[#111]" />
              <span className="min-w-0 wrap-anywhere">{item.texto}</span>
            </div>
          ))}
        </div>
      </div>

      <footer className="mt-auto flex justify-between border-t border-[#111] pt-3 text-[12px]">
        <span>Valores aproximados para fins de demonstração.</span>
        <span>Guarde na porta da geladeira.</span>
      </footer>
    </div>,
    document.body,
  )
}
