create table if not exists settings (
  id int primary key default 1,
  company_name text not null,
  tagline text not null,
  phone text not null,
  email text not null,
  service_area text not null,
  license_number text not null,
  license_note text not null,
  years_label text not null,
  about text not null,
  address_line text not null,
  hours text not null,
  hero_image text not null,
  hero_video text not null default '',
  passcode_hash text not null,
  constraint settings_singleton check (id = 1)
);

create table if not exists categories (
  slug text primary key,
  name text not null,
  blurb text not null,
  sort_order int not null,
  group_name text not null
);

create table if not exists projects (
  id text primary key,
  category_slug text not null references categories (slug),
  title text not null,
  caption text not null,
  location text not null,
  image text not null,
  video_url text not null default '',
  featured boolean not null default false,
  sort_order int not null default 0
);

create index if not exists projects_category_idx on projects (category_slug, sort_order);

create table if not exists testimonials (
  id text primary key,
  quote text not null,
  client_name text not null,
  detail text not null,
  sort_order int not null default 0
);

insert into settings (
  id, company_name, tagline, phone, email, service_area, license_number, license_note,
  years_label, about, address_line, hours, hero_image, hero_video, passcode_hash
) values (
  1,
  'Rivera Construction',
  'Additions, ADUs, and houses built from the ground up.',
  '(818) 555-0148',
  'office@rivera.example',
  'Greater Los Angeles',
  'CSLB #000000',
  'California licensed contractor',
  'Los Angeles County',
  'Rivera Construction is a Los Angeles residential builder. The jobs are kitchens, baths, room additions, backyard ADUs, roofs, solar, pools, paint, windows, and the structure under the house — seismic bolting, foundation, and full builds from the slab up. Plans and the finished room stay on the same job.',
  'Greater Los Angeles',
  'Monday–Saturday, by appointment',
  '/work/hero.jpg',
  '/work/walkthrough.mp4',
  '8ba35ebe3d5c74320285c75c019a06197837d4b53ea93a3f6834d725be957117'
) on conflict (id) do nothing;

insert into categories (slug, name, blurb, sort_order, group_name) values
  ('additions', 'Room additions', 'Second stories and new rooms matched to the house already standing.', 10, 'Living'),
  ('adus', 'ADUs', 'Backyard homes, permitted and built to live in or rent.', 20, 'Living'),
  ('kitchens', 'Kitchens', 'Layout, cabinets, stone, and light — a kitchen that gets used.', 30, 'Living'),
  ('bathrooms', 'Bathrooms', 'Tile, vanities, and wet rooms detailed so they stay dry.', 40, 'Living'),
  ('fireplaces', 'Fireplaces', 'New fireplaces and surrounds, inside the house and out.', 50, 'Living'),
  ('roofing', 'Roofing', 'Tear-offs and new roofs, with the flashing done properly.', 60, 'Site'),
  ('solar', 'Solar panels', 'Panels set on a roof that was built to carry them.', 70, 'Site'),
  ('pools', 'Pools', 'Residential pools and the stone and drainage around them.', 80, 'Site'),
  ('patios', 'Patios', 'Covers, beams, and outdoor rooms.', 90, 'Site'),
  ('cement', 'Cement & landscape', 'Flatwork, steps, and the planting that finishes a yard.', 100, 'Site'),
  ('painting', 'Painting', 'Interior and exterior, prepped before the first coat.', 110, 'Site'),
  ('windows', 'Windows', 'New windows and doors, set square and flashed.', 120, 'Site'),
  ('fences', 'Fences', 'Wood, steel, and gates built to the line.', 130, 'Site'),
  ('builds', 'Full builds', 'Houses built from the ground up.', 140, 'Structure'),
  ('retrofit', 'Bolting & foundation', 'Seismic bolting, retrofit, and foundation work.', 150, 'Structure'),
  ('plans', 'Plans & blueprints', 'Drawings, the permit set, and the plan the crew builds from.', 160, 'Structure')
on conflict (slug) do nothing;

insert into projects (id, category_slug, title, caption, location, image, video_url, featured, sort_order) values
  ('p-add-1', 'additions', 'Second-story addition', 'New rooms on the original craftsman, matched at the eaves and the paint.', 'Pasadena', '/work/addition.jpg', '', false, 10),
  ('p-adu-1', 'adus', 'Backyard ADU', 'A one-bedroom cottage with its own path off the side yard.', 'Sherman Oaks', '/work/adu.jpg', '', true, 10),
  ('p-kit-1', 'kitchens', 'Oak and stone kitchen', 'A new layout, oak cabinets, and a stone island the family actually eats at.', 'Culver City', '/work/kitchen.jpg', '', true, 10),
  ('p-kit-2', 'kitchens', 'Waterfall island', 'Stone wrapped down the end of the island, brass light above it.', 'Studio City', '/work/kitchen-island.jpg', '', false, 20),
  ('p-bath-1', 'bathrooms', 'Limestone bath', 'A freestanding tub, walnut vanity, and waterproofing you do not see.', 'Los Feliz', '/work/bath.jpg', '', false, 10),
  ('p-fire-1', 'fireplaces', 'Linear fireplace', 'A low plaster wall and a fireplace that does not take over the room.', 'Silver Lake', '/work/fireplace.jpg', '', false, 10),
  ('p-roof-1', 'roofing', 'New architectural roof', 'Full tear-off, new underlayment, and copper at the valleys.', 'Burbank', '/work/roof.jpg', '', false, 10),
  ('p-solar-1', 'solar', 'Roof-mounted solar', 'Panels set after the roof was ready for them, not on top of a tired one.', 'Glendale', '/work/solar.jpg', '', false, 10),
  ('p-pool-1', 'pools', 'Garden pool', 'Pale plaster, limestone coping, and a deck that drains away from the house.', 'Encino', '/work/pool.jpg', '', true, 10),
  ('p-patio-1', 'patios', 'Covered patio', 'A wood structure, stone floor, and a place to sit that is not an afterthought.', 'Mar Vista', '/work/patio.jpg', '', false, 10),
  ('p-cem-1', 'cement', 'Steps and flatwork', 'Board-formed steps, a broom-finish patio, and planting after the concrete cured.', 'Highland Park', '/work/hardscape.jpg', '', false, 10),
  ('p-paint-1', 'painting', 'Exterior repaint', 'Plaster repaired first, then a clay body color and olive trim.', 'Santa Monica', '/work/paint.jpg', '', false, 10),
  ('p-win-1', 'windows', 'Steel windows', 'New openings, flashed, with the garden let into the room.', 'Los Feliz', '/work/windows.jpg', '', false, 10),
  ('p-fence-1', 'fences', 'Cedar and steel', 'Horizontal cedar, a steel gate, and a clean line at the street.', 'Studio City', '/work/fence.jpg', '', false, 10),
  ('p-build-1', 'builds', 'Hillside house', 'A full build: foundation, frame, and the finish you see here.', 'Los Angeles', '/work/full-build.jpg', '/work/walkthrough.mp4', true, 10),
  ('p-bolt-1', 'retrofit', 'Sill bolting', 'Foundation plates and anchors, so the house stays on its footing.', 'Glendale', '/work/retrofit.jpg', '', false, 10),
  ('p-plan-1', 'plans', 'Permit set', 'The drawings the city stamps, and the sheets the crew builds from.', 'Los Angeles', '/work/plans.jpg', '', false, 10)
on conflict (id) do nothing;

insert into testimonials (id, quote, client_name, detail, sort_order) values
  ('t1', $$They matched the old craftsman so well you can't tell where the addition starts.$$, 'Elena M.', 'Room addition, Pasadena', 10),
  ('t2', $$The ADU was permitted, built, and ready without us chasing the city.$$, 'David & Priya', 'ADU, Sherman Oaks', 20),
  ('t3', $$The kitchen was done the week they said it would be. That almost never happens.$$, 'Marcus L.', 'Kitchen, Culver City', 30),
  ('t4', $$They bolted the foundation before they opened up the bath. One crew, one schedule.$$, 'Andre S.', 'Retrofit and bath, Glendale', 40)
on conflict (id) do nothing;
