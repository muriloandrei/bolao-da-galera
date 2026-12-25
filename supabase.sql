-- Rode tudo isto uma vez no SQL Editor do Supabase.
-- Antes, troque a data limite na linha marcada com TROQUE AQUI.

-- 1) Tabela de participantes: 1 cadastro = 1 cota = 3 jogos de 6 números
create table if not exists public.participantes (
  id     uuid primary key default gen_random_uuid(),
  nome   text not null check (char_length(btrim(nome)) between 2 and 60),
  jogos  text[] not null,
  pago   boolean not null default false,
  criado timestamptz not null default now()
);

-- Confere os jogos no próprio banco: 3 jogos, 6 números de 01 a 60, sem repetir
create or replace function public.jogos_validos(j text[]) returns boolean
language plpgsql immutable as $$
declare g text; ns int[];
begin
  if j is null or coalesce(array_length(j, 1), 0) <> 3 then return false; end if;
  foreach g in array j loop
    if g !~ '^\d{2}( \d{2}){5}$' then return false; end if;
    ns := string_to_array(g, ' ')::int[];
    if (select count(distinct x) from unnest(ns) x) <> 6 then return false; end if;
    if exists (select 1 from unnest(ns) x where x < 1 or x > 60) then return false; end if;
  end loop;
  return true;
end $$;

alter table public.participantes drop constraint if exists jogos_ok;
alter table public.participantes add constraint jogos_ok check (public.jogos_validos(jogos));

-- 2) Quem é organizador
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 3) Regras de acesso (RLS)
alter table public.participantes enable row level security;
alter table public.admins enable row level security;

drop policy if exists "todos leem" on public.participantes;
drop policy if exists "qualquer um se cadastra" on public.participantes;
drop policy if exists "admin altera" on public.participantes;
drop policy if exists "admin remove" on public.participantes;
drop policy if exists "admin se ve" on public.admins;

-- qualquer pessoa vê a lista
create policy "todos leem" on public.participantes
  for select to anon, authenticated using (true);

-- qualquer pessoa se cadastra até o prazo, mas nunca já como "pago".
-- TROQUE AQUI: use o dia SEGUINTE ao prazo do config.js (prazo 28/12 = 29/12 à meia-noite, Brasília)
create policy "qualquer um se cadastra" on public.participantes
  for insert to anon, authenticated
  with check (pago = false and now() < timestamptz '2027-12-29 00:00:00-03');

-- só o organizador marca pago, edita ou remove
create policy "admin altera" on public.participantes
  for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
create policy "admin remove" on public.participantes
  for delete to authenticated using (public.eh_admin());

create policy "admin se ve" on public.admins
  for select to authenticated using (user_id = auth.uid());

grant select, insert on public.participantes to anon, authenticated;
grant update, delete on public.participantes to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.eh_admin() to anon, authenticated;

-- 4) DEPOIS de criar seu usuário em Authentication → Users, rode esta linha
--    trocando pelo seu e-mail:
-- insert into public.admins (user_id) select id from auth.users where email = 'seu-email@exemplo.com';


-- 5) PIX e valor da cota, editáveis pelo painel

create table if not exists public.config (
  id         int primary key default 1 check (id = 1),
  tipo       text not null default 'cpf' check (tipo in ('cpf','tel','email','aleatoria')),
  chave      text not null default '' check (char_length(chave) <= 77),
  nome       text not null default '' check (char_length(nome) <= 25),
  cidade     text not null default '' check (char_length(cidade) <= 15),
  atualizado timestamptz not null default now()
);

insert into public.config (id) values (1) on conflict (id) do nothing;

alter table public.config enable row level security;

drop policy if exists "todos leem o pix" on public.config;
drop policy if exists "admin altera o pix" on public.config;

-- qualquer pessoa vê o PIX (precisa, para pagar)
create policy "todos leem o pix" on public.config
  for select to anon, authenticated using (true);

-- só o organizador altera
create policy "admin altera o pix" on public.config
  for update to authenticated using (public.eh_admin()) with check (public.eh_admin());

grant select on public.config to anon, authenticated;
grant update on public.config to authenticated;


alter table public.config
  add column if not exists valor numeric(10,2) not null default 20
  check (valor >= 1 and valor <= 1000);
