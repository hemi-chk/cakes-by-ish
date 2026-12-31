import type { Cake, CakeType, CupcakeType } from "./types";

// Mock catalog until D1 lands. Shapes match the cake_types / cakes tables; the prices are dummy values
// for the seed, not the client's real prices. Image keys are paths in public/images for now (R2 keys later).

const cakeTypes: CakeType[] = [
  { id: 1, slug: "birthday", name: "Birthday", description: "Bright, fun cakes for every age, from first birthdays to fiftieths.", imageKey: "/images/cake-butterfly.jpg", displayOrder: 1 },
  { id: 2, slug: "anniversary", name: "Anniversary", description: "Elegant cakes to celebrate the years together.", imageKey: "/images/cake-rose-ombre.jpg", displayOrder: 2 },
  { id: 3, slug: "weddings", name: "Weddings", description: "Soft, romantic cakes for the big day.", imageKey: "/images/cake-wedding.jpg", displayOrder: 3 },
  { id: 4, slug: "christening", name: "Christening", description: "Gentle, pretty cakes for christenings and baptisms.", imageKey: "/images/cake-christening-grace.jpg", displayOrder: 4 },
  { id: 5, slug: "halloween", name: "Halloween", description: "Spooky, sweet cakes for 31 October.", imageKey: "/images/cake-halloween.jpg", displayOrder: 5 },
  { id: 6, slug: "christmas", name: "Christmas", description: "Festive cakes for the Christmas table.", imageKey: "/images/cake-christmas.jpg", displayOrder: 6 },
  { id: 7, slug: "new-year", name: "New Year", description: "Sparkly cakes to welcome the new year.", imageKey: "/images/cake-pastel-ombre.jpg", displayOrder: 7 },
  { id: 8, slug: "valentines", name: "Valentine's Day", description: "Chocolate, berries and romance for 14 February.", imageKey: "/images/cake-berry-chocolate-ganache.jpg", displayOrder: 8 },
  { id: 9, slug: "mothers-day", name: "Mother's Day", description: "Sweet treats to say thank you, Mum.", imageKey: "/images/giftbox-mothers-day.jpg", displayOrder: 9 },
  { id: 10, slug: "fathers-day", name: "Father's Day", description: "Cakes for the best dad ever.", imageKey: "/images/cake-fathers-day.jpg", displayOrder: 10 },
];

const cakes: Cake[] = [
  // Birthday
  { id: 1, cakeTypeId: 1, slug: "golden-butterfly", name: "Golden Butterfly", description: "Peach buttercream with pink butterflies, piped rosettes and a gold number of your choice.", price: 5500, imageKeys: ["/images/cake-butterfly.jpg"], imageAlt: "Peach buttercream birthday cake with a gold number 7, pink butterflies, piped rosettes and gold and blush spheres", available: true, featured: true },
  { id: 2, cakeTypeId: 1, slug: "pink-drip", name: "Pink Drip", description: "Pink drip cake topped with macarons and gold meringue kisses.", price: 5000, imageKeys: ["/images/cake-pink-drip.jpg"], imageAlt: "Pink drip birthday cake topped with macarons and gold meringue kisses, with a Happy Birthday disc", available: true, featured: true },
  { id: 3, cakeTypeId: 1, slug: "blush-ribbon-butterfly", name: "Blush Ribbon Butterfly", description: "Peach buttercream tied with pink satin ribbons and dotted with butterflies.", price: 4800, imageKeys: ["/images/cake-blush-ribbon-butterfly.jpg"], imageAlt: "Peach buttercream cake with pink satin bows at the sides, lilac butterflies on top and a pink name plaque", available: true, featured: false },
  { id: 4, cakeTypeId: 1, slug: "crown-butterfly", name: "Crown & Butterflies", description: "Gold crown, lilac butterflies and a Happy Birthday topper.", price: 6000, imageKeys: ["/images/cake-crown-butterfly.jpg"], imageAlt: "Peach birthday cake with a gold crown, lilac butterflies, gold spheres and a gold Happy Birthday topper", available: true, featured: false },
  { id: 5, cakeTypeId: 1, slug: "celestial-dreamscape", name: "Celestial Dreamscape", description: "Vanilla buttercream with fondant clouds, a gold moon and gold spheres.", price: 4500, imageKeys: ["/images/cake-celestial-dreamscape.jpg"], imageAlt: "Pale yellow buttercream cake topped with white fondant clouds, a large gold disc and gold spheres", available: true, featured: false },
  { id: 6, cakeTypeId: 1, slug: "gamer-level-up", name: "Gamer Level Up", description: "Navy fondant with games-controller symbols, for the player in your life.", price: 5000, imageKeys: ["/images/cake-gamer-level-up.jpg"], imageAlt: "Navy blue fondant cake with a white logo in the centre and coloured circle, cross, square and triangle symbols", available: true, featured: false },
  { id: 7, cakeTypeId: 1, slug: "puppy-firefighter", name: "Puppy Firefighter", description: "Sky-blue fondant with a firefighter puppy on top and paw prints round the side.", price: 6500, imageKeys: ["/images/cake-puppy-firefighter.jpg"], imageAlt: "Light blue fondant cake topped with a sculpted dalmatian puppy in a red firefighter hat, with white paw prints", available: true, featured: false },
  { id: 8, cakeTypeId: 1, slug: "sunny-duckling", name: "Sunny Duckling", description: "Two tiers of ruffles and rosettes with a little duckling on top. Perfect for a first birthday.", price: 7500, imageKeys: ["/images/cake-sunny-duckling.jpg"], imageAlt: "Two-tier pink and yellow cake with fondant ruffles, buttercream rosettes, a number 1 and a fondant duckling on top", available: true, featured: false },
  { id: 9, cakeTypeId: 1, slug: "bavarian-prestige", name: "Bavarian Prestige", description: "Vanilla buttercream with a teal piped border and an edible car-badge topper.", price: 4800, imageKeys: ["/images/cake-bavarian-prestige.jpg"], imageAlt: "Cream buttercream cake with teal piped borders at the top and bottom and a round car badge printed on top", available: true, featured: false },
  // Anniversary
  { id: 10, cakeTypeId: 2, slug: "silver-cascade", name: "Silver Cascade", description: "White fondant with a cascade of piped flowers and a silver number.", price: 7000, imageKeys: ["/images/cake-anniversary.jpg"], imageAlt: "White fondant anniversary cake with a cascade of piped white flowers, a silver 25 and the couple's names", available: true, featured: true },
  { id: 11, cakeTypeId: 2, slug: "rose-ombre", name: "Rose Ombré", description: "Pink and white ombré buttercream with fresh roses and gold-dipped strawberries.", price: 6500, imageKeys: ["/images/cake-rose-ombre.jpg"], imageAlt: "Pink and white ombré buttercream cake with fresh pink roses, baby's breath and gold-dipped strawberries", available: true, featured: true },
  { id: 12, cakeTypeId: 2, slug: "chocolate-strawberry", name: "Chocolate & Strawberry", description: "Chocolate drip with gold leaf, chocolate rosettes and fresh strawberries.", price: 6000, imageKeys: ["/images/cake-chocolate-strawberry.jpg"], imageAlt: "Chocolate drip cake with gold leaf, chocolate rosettes, fresh strawberries and white chocolate pearls", available: true, featured: false },
  { id: 13, cakeTypeId: 2, slug: "chocolate-raspberry", name: "Chocolate & Raspberry", description: "Chocolate shavings, cream rosettes and fresh raspberries.", price: 5500, imageKeys: ["/images/cake-chocolate-raspberry.jpg"], imageAlt: "Chocolate cake coated in chocolate shavings, crowned with cream rosettes and fresh raspberries", available: true, featured: false },
  { id: 14, cakeTypeId: 2, slug: "chocolate-lace", name: "Chocolate Lace", description: "A crown of pink rosettes wrapped in a hand-piped chocolate lace collar.", price: 5800, imageKeys: ["/images/cake-chocolate-lace.jpg"], imageAlt: "Cake topped with peach and pink buttercream rosettes, wrapped in a tall collar of piped dark pink chocolate lace", available: true, featured: false },
  { id: 15, cakeTypeId: 2, slug: "noir-velvet-rose", name: "Noir Velvet Rose", description: "Chocolate fondant with a bow, an ivory rose and a gold monogram.", price: 6500, imageKeys: ["/images/cake-noir-velvet-rose.jpg"], imageAlt: "Chocolate brown fondant cake with a fondant bow, an ivory sugar rose on top and a gold monogram on the front", available: true, featured: false },
  // Events
  { id: 16, cakeTypeId: 3, slug: "ivory-gold-roses", name: "Ivory & Gold Roses", description: "Cream buttercream with gold leaf, ivory roses and baby's breath.", price: 12000, imageKeys: ["/images/cake-wedding.jpg"], imageAlt: "Cream buttercream wedding cake with gold leaf, topped and finished with ivory roses and baby's breath", available: true, featured: false },
  { id: 17, cakeTypeId: 4, slug: "christening-grace", name: "Christening Grace", description: "Two tiers of white fondant with sugar roses, pink bows and a sparkling cross.", price: 9500, imageKeys: ["/images/cake-christening-grace.jpg"], imageAlt: "Two-tier white fondant cake with pink sugar roses, pink ribbon bows and a sparkling rose-gold cross on top", available: true, featured: false },
  { id: 18, cakeTypeId: 5, slug: "mummy", name: "Mummy", description: "White buttercream bandages with big orange eyes peeking out.", price: 4500, imageKeys: ["/images/cake-halloween.jpg"], imageAlt: "Mummy cake wrapped in white buttercream bandages with big orange eyes peeking out, bats behind", available: true, featured: false },
  { id: 19, cakeTypeId: 6, slug: "gold-snowflake", name: "Gold Snowflake", description: "Pink drip with gold snowflakes, macarons, raspberries and meringue kisses.", price: 5500, imageKeys: ["/images/cake-christmas.jpg"], imageAlt: "Pink drip cake topped with gold snowflakes, macarons, raspberries and meringue kisses on a gold stand", available: true, featured: false },
  { id: 20, cakeTypeId: 7, slug: "pastel-stars", name: "Pastel Stars", description: "Mint, lilac and pink ombré with silver stars and meringue kisses.", price: 5000, imageKeys: ["/images/cake-pastel-ombre.jpg"], imageAlt: "Mint, lilac and pink ombré buttercream cake with silver stars, topped with meringue kisses", available: true, featured: false },
  { id: 21, cakeTypeId: 8, slug: "berry-ganache", name: "Berry Ganache", description: "Chocolate ganache with fresh strawberries and dark and white chocolate.", price: 5000, imageKeys: ["/images/cake-berry-chocolate-ganache.jpg"], imageAlt: "Chocolate ganache cake topped with fresh strawberries and squares of dark and white chocolate", available: true, featured: false },
  { id: 22, cakeTypeId: 9, slug: "smash-heart-giftbox", name: "Smash Heart Gift Box", description: "Pink chocolate smash heart with a little hammer, two cupcakes and two macarons.", price: 3500, imageKeys: ["/images/giftbox-mothers-day.jpg"], imageAlt: "Pink chocolate smash heart reading MUM with a little hammer, two cupcakes and two macarons", available: true, featured: false },
  { id: 23, cakeTypeId: 10, slug: "best-dad-ever", name: "Best Dad Ever", description: "Blue buttercream with white chocolate drips and a Best Dad Ever plaque.", price: 5000, imageKeys: ["/images/cake-fathers-day.jpg"], imageAlt: "Blue buttercream cake with white chocolate drips and a Best Dad Ever plaque, ringed with blue rosettes", available: true, featured: false },
];

const cupcakeTypes: CupcakeType[] = [
  { id: 1, name: "Vanilla", description: "Vanilla sponge with vanilla buttercream.", price: 250, imageKey: null, available: true },
  { id: 2, name: "Chocolate", description: "Chocolate sponge with chocolate buttercream.", price: 250, imageKey: null, available: true },
  { id: 3, name: "Red Velvet", description: "Red velvet sponge with cream cheese frosting.", price: 300, imageKey: null, available: true },
  { id: 4, name: "Lemon", description: "Lemon sponge with lemon buttercream.", price: 275, imageKey: null, available: true },
  { id: 5, name: "Salted Caramel", description: "Caramel sponge with salted caramel buttercream.", price: 300, imageKey: null, available: true },
];

/** All cake types in display order. */
export async function getCakeTypes(): Promise<CakeType[]> {
  return [...cakeTypes].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getCakeTypeBySlug(slug: string): Promise<CakeType | null> {
  return cakeTypes.find((t) => t.slug === slug) ?? null;
}

/** Cakes customers can order, optionally for one type. Featured first, then by id. */
export async function getAvailableCakes(cakeTypeId?: number): Promise<Cake[]> {
  return cakes
    .filter((c) => c.available && (cakeTypeId === undefined || c.cakeTypeId === cakeTypeId))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
}

/** One cake by its type slug and its own slug, or null if it doesn't exist, is unavailable or sits under another type. */
export async function getCakeBySlugs(typeSlug: string, cakeSlug: string): Promise<{ cake: Cake; type: CakeType } | null> {
  const type = cakeTypes.find((t) => t.slug === typeSlug);
  const cake = cakes.find((c) => c.slug === cakeSlug && c.available);
  if (!type || !cake || cake.cakeTypeId !== type.id) return null;
  return { cake, type };
}

/** Every available cake with its type slug, for building the cake pages ahead of time. */
export async function getCakePaths(): Promise<{ type: string; cake: string }[]> {
  const slugById = new Map(cakeTypes.map((t) => [t.id, t.slug]));
  return cakes.filter((c) => c.available).map((c) => ({ type: slugById.get(c.cakeTypeId)!, cake: c.slug }));
}

/** Cupcake flavours customers can add to a cake or order on their own. */
export async function getAvailableCupcakeTypes(): Promise<CupcakeType[]> {
  return cupcakeTypes.filter((c) => c.available);
}

// ── Admin ──────────────────────────────────────────────────────────────────────────────────────────
// TODO(backend): admin-only reads. The admin pages must check role === "admin" on the server first.

/** Every cake, including hidden ones, grouped by type order then name. For the admin Cakes list. */
export async function getAllCakesForAdmin(): Promise<Cake[]> {
  const order = new Map(cakeTypes.map((t) => [t.id, t.displayOrder]));
  return [...cakes].sort((a, b) => (order.get(a.cakeTypeId) ?? 0) - (order.get(b.cakeTypeId) ?? 0) || a.name.localeCompare(b.name));
}

/** One cake by id, including hidden ones, or null. For the admin cake editor. */
export async function getCakeByIdForAdmin(id: number): Promise<Cake | null> {
  return cakes.find((c) => c.id === id) ?? null;
}
