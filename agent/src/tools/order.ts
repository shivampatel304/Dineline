import { llm } from '@livekit/agents';
import * as z from 'zod';
import * as orderService from '../services/order.ts';
import { phoneNumber } from './reservation.ts';

export const placeOrder = llm.tool({
  name: 'placeOrder',

  description: `Place a pickup order.
  Get each menuItemId from getAllMenuItems.
  Only call this after the caller has confirmed the full order.`,

  parameters: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    contactNumber: phoneNumber,
    items: z
      .array(
        z.object({
          menuItemId: z.string(),
          quantity: z.number().int().positive(),
        }),
      )
      .min(1),
  }),

  execute: async (details) => orderService.placeOrder(details),
});
