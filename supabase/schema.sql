

-- Posts 
create table if not exists posts (
  row_id      bigserial primary key,
  slug        text unique not null,
  title       text not null,
  category    text not null,
  date        text not null,
  read_time   text not null,
  excerpt     text not null default '',
  content     jsonb not null default '[]'::jsonb,
  sort_order  integer not null default 0
);

alter table posts enable row level security;

-- Projects 
create table if not exists projects (
  row_id      bigserial primary key,
  id          text unique not null,
  title       text not null,
  category    text default '',
  stack       text[] not null default '{}',
  description text default '',
  status      text default '',
  link        text default '',
  link1       text default '',
  sort_order  integer not null default 0
);

alter table projects enable row level security;

-- Videos 
create table if not exists videos (
  row_id       bigserial primary key,
  id           text unique not null,
  youtube_id   text default '',
  title        text not null,
  category     text default '',
  description  text default '',
  date         text default '',
  sort_order   integer not null default 0
);

alter table videos enable row level security;