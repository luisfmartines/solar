# Solar

Protótipo de hackathon, tema "apagão solar" (tempestade solar que derruba energia e internet). O app fala com o gestor e os cuidadores de uma casa de idosos (ILPI) num apagão solar de ~10 dias. Plano completo: `docs/plano-idosos.md`.

## Projeto
- Web app responsivo com 3 abas: Missão Solar (`src/abas/missao`), Plano da Casa (`src/abas/plano`), Bairro (`src/abas/bairro`).
- `src/casa/`: código compartilhado pelas abas 1 e 2 (dados da casa, Supabase, fila offline, cálculo e protocolo).
- A antiga aba Vizinho foi removida: `?aba=vizinho` abre o Plano da Casa, e os arquivos `design/4-*.dc.html` servem só de referência de layout para a Ronda e o Painel.
- Stack: React + Vite + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + react-router-dom.

## Regras
- Fonte da verdade visual: os arquivos `design/*.dc.html`. Cada tela deve ficar EXATAMENTE igual ao arquivo correspondente: layout, cores, fontes, tamanhos, espaçamentos, raios, textos e ícones (copie os SVGs inline dos arquivos). Os `.dc.html` são mockups estáticos: converta para componentes React + Tailwind, sem usar `support.js`, `<x-dc>` ou `<helmet>`.
- O que não existe nas telas segue `design/LEIA-ME.md` (seção "Navegação: o que falta") e reaproveita componentes e tokens que já existem. Nunca invente estilo novo.
- Telas novas reaproveitam os layouts dos mockups indicados em docs/plano-idosos.md; nenhum estilo novo. Nelas, textos e conteúdo vêm do plano.
- Nunca guardar nome de residente: quartos são identificados só por número.
- Os mockups têm altura fixa; no app, só a área de conteúdo rola.
- Todo texto em português do Brasil.
- As abas 1 e 2 usam o Supabase com fila offline, pelo código em `src/casa/`. A aba 3 salva só no localStorage, por `src/lib/storage.ts`.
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
