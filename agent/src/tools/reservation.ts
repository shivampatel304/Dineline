import { llm } from '@livekit/agents';
import * as z from 'zod';
import * as reservationService from '../services/reservation.ts';

export const bookReservation = llm.tool({
  name: 'bookReservation',

  description: `Check table availability and book a restaurant reservation.
  Collect all required customer information before calling this tool.`,

  parameters: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    noOfPeople: z.number().int().positive(),
    contactNumber: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  }),

  execute: async (request) => {
    try {
      return await reservationService.bookReservation(request);
    } catch (error) {
      console.error('Reservation error:', error);
      return {
        success: false,
        message: 'Unable to complete the reservation. Please try again.',
      };
    }
  },
});
