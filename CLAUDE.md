# Solar

Protótipo de hackathon, tema "apagão solar" (tempestade solar que derruba energia e internet).

## Projeto
- Web app responsivo com 4 abas: Missão Solar (`src/abas/missao`), Meu Plano (`src/abas/plano`), Bairro (`src/abas/bairro`), Vizinho (`src/abas/vizinho`).
- Stack: React + Vite + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + react-router-dom.

## Regras
- Fonte da verdade visual: os arquivos `design/*.dc.html`. Cada tela deve ficar EXATAMENTE igual ao arquivo correspondente: layout, cores, fontes, tamanhos, espaçamentos, raios, textos e ícones (copie os SVGs inline dos arquivos). Os `.dc.html` são mockups estáticos: converta para componentes React + Tailwind, sem usar `support.js`, `<x-dc>` ou `<helmet>`.
- O que não existe nas telas segue `design/LEIA-ME.md` (seção "Navegação: o que falta") e reaproveita componentes e tokens que já existem. Nunca invente estilo novo.
- Os mockups têm altura fixa; no app, só a área de conteúdo rola.
- Todo texto em português do Brasil.
- Abas 1, 2 e 3 salvam dados só no localStorage, por `src/lib/storage.ts`. Só a aba 4 usa Supabase.
- Arquivos compartilhados (`App.tsx`, `src/components`, `src/lib/storage.ts`, `src/lib/checklist.ts`, `src/index.css`) só mudam se o usuário pedir.
- Não instale bibliotecas sem perguntar ao usuário.
- Toda aba entregue tem que funcionar de ponta a ponta: todos os botões levam a algum lugar ou fazem algo.

## Como converter os mockups
- Os mockups usam `content-box`, salvo onde há `box-sizing: border-box` (botões já são border-box). O Tailwind usa `border-box` em tudo: some padding e borda a larguras/alturas fixas, ou use `box-content`.
- Use tamanhos de fonte arbitrários (`text-[16px]`), não `text-base`/`text-sm`, que também mudam a altura de linha.
- Tokens do LEIA-ME viram classes de mesmo nome: `bg-sun-soft`, `text-orange-ink`, `border-line-strong`, `rounded-botao`, `font-display`.
- No computador, o modo celular é uma moldura de 390px: `sm:`/`lg:` olham a janela, não a moldura. Para mudar o layout, use `useTelaCheia()` de `src/lib/modo.ts`.
- Cada aba define o próprio padding (o do `<main>` do mockup); a rolagem já vem do `AppShell`.
- Para abrir outra aba: `<BotaoPrincipal to="/?aba=plano">` ou `navigate('/?aba=plano')`.
