create table omikuji_draw_shares (
  draw_id text primary key,
  share_id text not null unique,
  created_at text not null
);
