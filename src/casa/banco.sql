-- Casa (abas Missão Solar e Plano da Casa): rode uma vez no SQL Editor do Supabase.
-- Pode rodar de novo sem problema: nada é apagado.
-- As chaves dentro dos jsonb são as mesmas dos tipos de src/casa/dados.ts.

-- 1. Casas (criadas pelo gestor no app)
create table if not exists public.casas (
  id text primary key,                 -- é o código da casa, ex.: "lar-aurora"
  nome text not null,
  responsavel text not null default '',
  quartos jsonb not null default '[]', -- só número e quantidades: nunca guardar nome de residente
  equipe jsonb not null default '{"manha": 0, "tarde": 0, "noite": 0}',
  estrutura jsonb not null default '{"gerador": false, "dieselLitros": 0, "caixaLitros": 0, "fogao": "gas", "elevador": false}',
  contatos jsonb not null default '[]',
  apagao_inicio timestamptz,           -- vazio = fase Alerta
  apagao_fim timestamptz,              -- preenchido = fase Volta da energia
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);

-- 2. Rondas nos quartos (client_id vem do aparelho, para a fila offline não duplicar)
create table if not exists public.rondas (
  client_id uuid primary key,
  casa_id text not null references public.casas (id),
  quarto text not null,                -- número do quarto ou "Posto"
  ronda_id text not null,
  status text not null check (status in ('tudo_bem', 'precisa')),
  observacao text not null default '',
  criado_em timestamptz not null default now()
);

-- 3. Passos do protocolo: cada linha é um evento, e vale o último de cada passo
create table if not exists public.passos (
  client_id uuid primary key,
  casa_id text not null references public.casas (id),
  passo_id text not null,
  feito boolean not null,
  criado_em timestamptz not null default now()
);

-- 4. Casa de demonstração: Lar Aurora (12 quartos com 2 idosos cada)
insert into public.casas (id, nome, responsavel, quartos, equipe, estrutura, contatos)
select
  'lar-aurora',
  'Lar Aurora',
  'Gestor do Lar Aurora',
  (
    select jsonb_agg(
      jsonb_build_object(
        'numero', n::text,
        'idosos', 2,
        'necessidades',
        '{"oxigenio": 0, "aspirador": 0, "camaEletrica": 0, "cpap": 0, "remedioGeladeira": 0, "acamado": 0, "cadeirante": 0}'::jsonb
          || coalesce(q.necessidades, '{}'::jsonb)
      )
      order by n
    )
    from generate_series(1, 12) as n
    left join (values
      (2,  '{"oxigenio": 1, "acamado": 1}'::jsonb),
      (3,  '{"remedioGeladeira": 1}'::jsonb),
      (5,  '{"oxigenio": 1, "aspirador": 1, "camaEletrica": 1, "acamado": 1}'::jsonb),
      (6,  '{"cpap": 1}'::jsonb),
      (7,  '{"remedioGeladeira": 2, "cadeirante": 1}'::jsonb),
      (8,  '{"cadeirante": 1}'::jsonb),
      (9,  '{"oxigenio": 1, "aspirador": 1, "camaEletrica": 1, "acamado": 1}'::jsonb),
      (11, '{"remedioGeladeira": 1, "camaEletrica": 1}'::jsonb),
      (12, '{"cadeirante": 1}'::jsonb)
    ) as q (numero, necessidades) on q.numero = n
  ),
  '{"manha": 6, "tarde": 5, "noite": 3}'::jsonb,
  '{"gerador": true, "dieselLitros": 200, "caixaLitros": 1000, "fogao": "gas", "elevador": true}'::jsonb,
  '[
    {"rotulo": "Médico responsável", "nome": "[NOME]", "telefone": "[TELEFONE]"},
    {"rotulo": "Fornecedor de oxigênio", "nome": "[NOME]", "telefone": "[TELEFONE]"},
    {"rotulo": "Fornecedor de diesel", "nome": "[NOME]", "telefone": "[TELEFONE]"},
    {"rotulo": "Distribuidora de energia", "nome": "[NOME]", "telefone": "[TELEFONE]"}
  ]'::jsonb
on conflict (id) do nothing;

-- 5. Acesso pela chave pública do app.
-- PROTÓTIPO DE HACKATHON: qualquer pessoa com a chave lê e insere nas três tabelas e altera
-- qualquer casa. Antes de usar com uma casa de verdade, troque por login e regras por casa.
alter table public.casas enable row level security;
alter table public.rondas enable row level security;
alter table public.passos enable row level security;

-- Garante o acesso pela API mesmo se o projeto não liberar tabelas novas automaticamente.
grant select, insert, update on public.casas to anon, authenticated;
grant select, insert on public.rondas to anon, authenticated;
grant select, insert on public.passos to anon, authenticated;

drop policy if exists "solar ler casas" on public.casas;
drop policy if exists "solar criar casas" on public.casas;
drop policy if exists "solar mudar casas" on public.casas;
create policy "solar ler casas" on public.casas for select to anon, authenticated using (true);
create policy "solar criar casas" on public.casas for insert to anon, authenticated with check (true);
create policy "solar mudar casas" on public.casas for update to anon, authenticated using (true) with check (true);

drop policy if exists "solar ler rondas" on public.rondas;
drop policy if exists "solar criar rondas" on public.rondas;
create policy "solar ler rondas" on public.rondas for select to anon, authenticated using (true);
create policy "solar criar rondas" on public.rondas for insert to anon, authenticated with check (true);

drop policy if exists "solar ler passos" on public.passos;
drop policy if exists "solar criar passos" on public.passos;
create policy "solar ler passos" on public.passos for select to anon, authenticated using (true);
create policy "solar criar passos" on public.passos for insert to anon, authenticated with check (true);

-- 6. Tempo real para o painel, a ronda e o protocolo
do $$
begin
  begin
    alter publication supabase_realtime add table public.casas;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.rondas;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.passos;
  exception when duplicate_object then null;
  end;
end $$;
