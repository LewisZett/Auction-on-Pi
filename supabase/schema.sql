-- Run once in the SQL editor of a fresh Supabase project.
create table public.users (
  id uuid primary key default gen_random_uuid(),
  pi_uid text not null unique,
  pi_username text not null,
  created_at timestamptz not null default now()
);

create table public.auctions (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.users(id),
  title text not null check (char_length(title) between 1 and 100),
  description text not null check (char_length(description) between 1 and 2000),
  category text not null default 'Other',
  location text not null default '',
  country text not null default '',
  starting_price numeric(18,7) not null check (starting_price > 0),
  current_price numeric(18,7) not null,
  highest_bidder_id uuid references public.users(id),
  end_time timestamptz not null,
  payment_id text unique,
  txid text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.auction_images (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null unique references public.auctions(id) on delete cascade,
  image_url text not null
);

create table public.bids (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null references public.auctions(id) on delete cascade,
  bidder_id uuid not null references public.users(id),
  amount numeric(18,7) not null,
  created_at timestamptz not null default now()
);
create index on public.bids (auction_id);

-- Browsers may only read. All writes go through the server API routes.
alter table public.users enable row level security;
alter table public.auctions enable row level security;
alter table public.auction_images enable row level security;
alter table public.bids enable row level security;

revoke all on public.users, public.auctions, public.auction_images, public.bids from anon, authenticated;
grant select (id, pi_username) on public.users to anon, authenticated;
grant select on public.auctions, public.auction_images, public.bids to anon, authenticated;
grant all on public.users, public.auctions, public.auction_images, public.bids to service_role;

create policy "read users" on public.users for select using (true);
create policy "read auctions" on public.auctions for select using (true);
create policy "read images" on public.auction_images for select using (true);
create policy "read bids" on public.bids for select using (true);

-- Atomic bidding: the row lock stops two bids from both winning.
create function public.place_bid(p_auction uuid, p_bidder uuid, p_amount numeric)
returns void language plpgsql set search_path = public as $$
declare a auctions;
begin
  select * into a from auctions where id = p_auction for update;
  if not found then raise exception 'Auction not found'; end if;
  if a.end_time <= clock_timestamp() then raise exception 'Auction has ended'; end if;
  if a.seller_id = p_bidder then raise exception 'You cannot bid on your own auction'; end if;
  p_amount := round(p_amount, 7);
  if a.highest_bidder_id is null and p_amount < a.starting_price then
    raise exception 'Bid must be at least the starting price';
  elsif a.highest_bidder_id is not null and p_amount <= a.current_price then
    raise exception 'Bid must be higher than the current price';
  end if;
  insert into bids (auction_id, bidder_id, amount) values (p_auction, p_bidder, p_amount);
  update auctions set current_price = p_amount, highest_bidder_id = p_bidder where id = p_auction;
end $$;
revoke execute on function public.place_bid from public, anon, authenticated;
grant execute on function public.place_bid to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('auction-images', 'auction-images', true, 5242880, array['image/jpeg','image/png','image/webp']);
