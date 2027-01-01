import { prisma } from '../db.ts';


export async function getMenu() {
  const items = await prisma.menuItem.findMany();
  
  return items.map(({ priceCents, ...item }) => ({ ...item, price: priceCents / 100 }));
}
