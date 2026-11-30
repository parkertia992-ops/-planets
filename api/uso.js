-- Contador global por usuario (mensajes + adjuntos)
create table public.uso_diario (
  user_id uuid primary key references auth.users(id) on delete cascade,
  mensajes int not null default 0,
  imagenes int not null default 0,
  enlaces int not null default 0,
  ancla timestamptz not null default now() -- inicio de la ventana de 24h
);
alter table public.uso_diario enable row level security;

-- El cliente PUEDE leer SU uso (para pintar el chip)
create policy "ver propio uso" on public.uso_diario
  for select using (auth.uid() = user_id);

-- ⚠️ NO hay política de INSERT/UPDATE desde el cliente.
-- Solo el backend (service_role) puede incrementarlos. Imposible hacer cheat.
