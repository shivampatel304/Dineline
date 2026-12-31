import { prisma } from '../db.ts';

// The only place that knows how the menu is stored
export async function getMenu() {
  const items = await prisma.menuItem.findMany();
  // Prices are stored in cents, but Lucia should read dollars
  return items.map(({ priceCents, ...item }) => ({ ...item, price: priceCents / 100 }));
}
