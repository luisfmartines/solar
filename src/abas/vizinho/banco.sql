-- Aba Vizinho: rode uma vez no SQL Editor do Supabase.
-- Pode rodar de novo sem problema: nada é apagado.

-- 1. Condomínios (criados pelo síndico no app)
create table if not exists public.condominios (
  id text primary key,                 -- vai no QR Code: "solar:<id>:<apto>"
  nome text not null,
  sindico text not null default '',
  andares int not null check (andares between 1 and 40),
  aptos_por_andar int not null check (aptos_por_andar between 1 and 8),
  mora_sozinho text[] not null default '{}',
  criado_em timestamptz not null default now()
);

insert into public.condominios (id, nome, sindico, andares, aptos_por_andar, mora_sozinho)
values ('aurora', 'Edifício Aurora', 'Síndico do Aurora', 4, 3, '{102,302,401}')
on conflict (id) do nothing;

-- 2. Pedidos de ajuda dos moradores (feitos enquanto ainda há internet)
create table if not exists public.pedidos (
  client_id uuid primary key,
  condominio_id text not null references public.condominios (id),
  apartamento text not null,
  missao_id text not null,
  observacao text not null default '',
  criado_em timestamptz not null default now()
);

-- 3. Registros dos voluntários: ligam ao condomínio e ao pedido atendido
alter table public.registros add column if not exists condominio_id text not null default 'aurora';
alter table public.registros add column if not exists pedido_id uuid;

-- 4. Acesso pela chave pública do app (protótipo de hackathon: leitura e inserção livres)
alter table public.condominios enable row level security;
alter table public.pedidos enable row level security;
alter table public.registros enable row level security;

drop policy if exists "solar ler condominios" on public.condominios;
drop policy if exists "solar criar condominios" on public.condominios;
create policy "solar ler condominios" on public.condominios for select to anon, authenticated using (true);
create policy "solar criar condominios" on public.condominios for insert to anon, authenticated with check (true);

drop policy if exists "solar ler pedidos" on public.pedidos;
drop policy if exists "solar criar pedidos" on public.pedidos;
create policy "solar ler pedidos" on public.pedidos for select to anon, authenticated using (true);
create policy "solar criar pedidos" on public.pedidos for insert to anon, authenticated with check (true);

drop policy if exists "solar ler registros" on public.registros;
drop policy if exists "solar criar registros" on public.registros;
create policy "solar ler registros" on public.registros for select to anon, authenticated using (true);
create policy "solar criar registros" on public.registros for insert to anon, authenticated with check (true);

-- 5. Tempo real para o painel e para a lista de missões
do $$
begin
  begin
    alter publication supabase_realtime add table public.registros;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.pedidos;
  exception when duplicate_object then null;
  end;
end $$;
