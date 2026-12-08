-- Referens: tabellerna är redan skapade i Neon. Kör inte som migrering.
create table users (id bigserial primary key, email text not null unique, password_hash text not null, is_admin boolean not null default false, created_at timestamptz not null default now());
create table invites (id bigserial primary key, email text not null unique, invited_by bigint references users(id) on delete set null, created_at timestamptz not null default now());
create table watches (id bigserial primary key, user_id bigint not null references users(id) on delete cascade, name text not null, from_label text, from_lat double precision, from_lon double precision, from_radius_km integer, to_label text, to_lat double precision, to_lon double precision, to_radius_km integer, date_from date, date_to date, car_query text, active boolean not null default true, created_at timestamptz not null default now());
create index watches_user_idx on watches(user_id);
create table notifications (id bigserial primary key, watch_id bigint not null references watches(id) on delete cascade, route_id text not null, summary text not null, sent_at timestamptz not null default now(), unique (watch_id, route_id));
