-- Esquema unificado del Punto de Venta.
-- Las políticas anon abiertas son SOLO para pruebas. Para producción usa Auth + RLS por negocio.
create table if not exists public.pos_app_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.pos_productos (
  id text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.pos_app_data enable row level security;
alter table public.pos_productos enable row level security;
grant select,insert,update,delete on public.pos_app_data to anon, authenticated;
grant select,insert,update,delete on public.pos_productos to anon, authenticated;
drop policy if exists "POS prueba acceso total" on public.pos_app_data;
create policy "POS prueba acceso total" on public.pos_app_data
for all to anon, authenticated using (true) with check (true);
drop policy if exists "POS productos prueba acceso total" on public.pos_productos;
create policy "POS productos prueba acceso total" on public.pos_productos
for all to anon, authenticated using (true) with check (true);
do $$
begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pos_app_data') then
  alter publication supabase_realtime add table public.pos_app_data;
 end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pos_productos') then
  alter publication supabase_realtime add table public.pos_productos;
 end if;
end $$;
