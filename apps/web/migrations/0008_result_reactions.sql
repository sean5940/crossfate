create table result_reactions (result_id text not null, item_key text not null, value text not null check (value in ('yes', 'no')), reacted_at text not null, primary key (result_id, item_key));
create index result_reactions_reacted_idx on result_reactions (reacted_at);
