import { llm } from '@livekit/agents';
import * as z from 'zod';
import * as reservationService from '../services/reservation.ts';

export const phoneNumber = z
  .string()
  .regex(/^\d{10}$/)
  .describe('10 digits only, no spaces or dashes');

export const bookReservation = llm.tool({
  name: 'bookReservation',

  description: `Check table availability and book a restaurant reservation.
  Collect all required customer information before calling this tool.`,

  parameters: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    noOfPeople: z.number().int().positive(),
    contactNumber: phoneNumber,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  }),

  execute: async (details) => reservationService.bookReservation(details),
});

export const findReservations = llm.tool({
  name: 'findReservations',

  description: `Find a caller's upcoming reservations by phone number.
  Use this before changing a reservation.`,

  parameters: z.object({
    contactNumber: phoneNumber,
  }),

  execute: async ({ contactNumber }) => {
    try {
      return await reservationService.findReservations(contactNumber);
    } catch (error) {
      console.error('Could not find reservations:', error);
      throw new llm.ToolError('Reservations are unavailable right now.');
    }
  },
});

export const updateReservation = llm.tool({
  name: 'updateReservation',

  description: `Change the date, time or number of people on a reservation.
  Get the reservationId from findReservations.
  Send the current value for anything the caller is not changing.`,

  parameters: z.object({
    reservationId: z.number().int(),
    contactNumber: phoneNumber,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    noOfPeople: z.number().int().positive(),
  }),

  execute: async (changes) => reservationService.updateReservation(changes),
});
