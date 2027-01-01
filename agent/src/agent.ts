import { Agent } from '@livekit/agents';
import { instructions } from './instructions.ts';
import { getAllMenuItems } from './tools/menu.ts';
import { placeOrder } from './tools/order.ts';
import { bookReservation, findReservations, updateReservation } from './tools/reservation.ts';

export function createAgent() {
  const now = new Date().toLocaleString('en-CA', {
    timeZone: 'America/Toronto',
    dateStyle: 'full',
    timeStyle: 'short',
  });

  return Agent.create({
    instructions: `${instructions}\n\nRight now it is ${now} in Toronto.`,
    tools: [getAllMenuItems, bookReservation, findReservations, updateReservation, placeOrder],
  });
}
