import { prisma } from '../db.ts';

interface OrderDetails {
  firstName: string;
  lastName: string;
  contactNumber: string;
  items: { menuItemId: string; quantity: number }[];
}

export async function placeOrder({ firstName, lastName, contactNumber, items }: OrderDetails) {
  try {
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: items.map((item) => item.menuItemId) } },
    });

    const orderItems = [];
    let totalCents = 0;

    for (const { menuItemId, quantity } of items) {
      const menuItem = menuItems.find((item) => item.id === menuItemId);

      if (!menuItem) {
        return { success: false, message: `${menuItemId} is not on the menu.` };
      }

      if (!menuItem.available) {
        return { success: false, message: `${menuItem.name} is sold out.` };
      }

      orderItems.push({ name: menuItem.name, priceCents: menuItem.priceCents, quantity });
      totalCents += menuItem.priceCents * quantity;
    }

    const order = await prisma.order.create({
      data: {
        totalCents,
        items: { create: orderItems },
        user: {
          connectOrCreate: {
            where: { contactNumber },
            create: { firstName, lastName, contactNumber },
          },
        },
      },
    });

    return {
      success: true,
      message: 'Order placed!',
      orderId: order.id,
      items: orderItems.map(({ name, quantity }) => ({ name, quantity })),
      total: totalCents / 100,
    };
  } catch (error) {
    console.error('Order error:', error);
    return { success: false, message: 'Unable to place the order. Please try again.' };
  }
}
