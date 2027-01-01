import { Agent } from '@livekit/agents';
import { instructions } from './instructions.ts';
import { getAllMenuItems } from './tools/menu.ts';
import { bookReservation } from './tools/reservation.ts';

export function createAgent() {
  return Agent.create({
    instructions,
    tools: [getAllMenuItems, bookReservation],
  });
}
