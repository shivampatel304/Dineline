import { prisma } from '../db.ts';
import type { Prisma } from '../generated/prisma/client.ts';

const DURATION_MINUTES = 90;
const MINUTES_IN_DAY = 24 * 60;
const MAX_ATTEMPTS = 3;

export interface BookingRequest {
  firstName: string;
  lastName: string;
  contactNumber: string;
  noOfPeople: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM, 24-hour
}

export async function bookReservation(request: BookingRequest) {
  const date = parseDate(request.date);
  if (!date) {
    return { success: false, message: 'Invalid reservation date.' };
  }

  const startMinutes = toMinutes(request.time);
  if (startMinutes + DURATION_MINUTES > MINUTES_IN_DAY) {
    return { success: false, message: 'Reservation cannot extend past midnight.' };
  }

  return retryOnConflict(() =>
    prisma.$transaction((tx) => createBooking(tx, request, date, startMinutes), {
      isolationLevel: 'Serializable',
    }),
  );
}

async function createBooking(
  tx: Prisma.TransactionClient,
  request: BookingRequest,
  date: Date,
  startMinutes: number,
) {
  const { firstName, lastName, contactNumber, noOfPeople } = request;

  const table = await tx.table.findFirst({
    where: {
      capacity: { gte: noOfPeople },
      reservations: { none: { date, time: overlapping(startMinutes) } },
    },
    orderBy: { capacity: 'asc' },
  });
  if (!table) {
    return { success: false, message: 'Sorry, no tables are available for that time.' };
  }

  const user = await tx.userDetails.upsert({
    where: { contactNumber },
    update: { firstName, lastName },
    create: { firstName, lastName, contactNumber },
  });

  const booking = await tx.reservation.create({
    data: {
      userId: user.id,
      tableId: table.id,
      date,
      time: toTime(startMinutes),
      noOfPeople,
    },
  });

  return {
    success: true,
    message: 'Reservation successfully created!',
    reservationId: booking.id,
    tableId: table.id,
    date: request.date,
    time: request.time,
    guests: noOfPeople,
    duration: `${DURATION_MINUTES} minutes`,
  };
}

function overlapping(startMinutes: number): Prisma.DateTimeFilter {
  const earliest = startMinutes - DURATION_MINUTES;
  const latest = startMinutes + DURATION_MINUTES;
  return {
    ...(earliest >= 0 && { gt: toTime(earliest) }),
    ...(latest < MINUTES_IN_DAY && { lt: toTime(latest) }),
  };
}

async function retryOnConflict<T>(action: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await action();
    } catch (error) {
      if (!isConflict(error) || attempt === MAX_ATTEMPTS) throw error;
    }
  }
}

function isConflict(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2034';
}

function parseDate(text: string): Date | null {
  const date = new Date(`${text}T00:00:00.000Z`);
  const isReal = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
  return isReal ? date : null;
}

function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes: number): Date {
  return new Date(Date.UTC(1970, 0, 1, 0, minutes));
}
