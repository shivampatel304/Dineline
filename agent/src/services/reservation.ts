import { prisma } from '../db.ts';

const RESERVATION_DURATION = 90;

function getMinutes(time: Date): number {
  return time.getUTCHours() * 60 + time.getUTCMinutes();
}

function minutesToDate(minutes: number): Date {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return new Date(
    `1970-01-01T${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00.000Z`
  );
}

interface ReservationDetails {
  firstName: string;
  lastName: string;
  noOfPeople: number;
  contactNumber: string;
  date: string;
  time: string;
}

export async function bookReservation({
  firstName,
  lastName,
  noOfPeople,
  contactNumber,
  date,
  time,
}: ReservationDetails) {
  try {
    const reservationDate = new Date(`${date}T00:00:00.000Z`);
    const reservationTime = new Date(`1970-01-01T${time}:00.000Z`);

    if (
      Number.isNaN(reservationDate.getTime()) ||
      reservationDate.toISOString().slice(0, 10) !== date
    ) {
      return {
        success: false,
        message: 'Invalid reservation date.',
      };
    }

    const startTime = getMinutes(reservationTime);
    const endTime = startTime + RESERVATION_DURATION;

    if (endTime > 24 * 60) {
      return {
        success: false,
        message: 'Reservation cannot extend past midnight.',
      };
    }

    const lowerBound = startTime - RESERVATION_DURATION;
    const upperBound = endTime;

    const timeFilter: { gt?: Date; lt?: Date } = {};

    if (lowerBound >= 0) {
      timeFilter.gt = minutesToDate(lowerBound);
    }

    if (upperBound < 24 * 60) {
      timeFilter.lt = minutesToDate(upperBound);
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await prisma.$transaction(
          async (tx) => {

            
            const availableTable = await tx.table.findFirst({
              where: {
                capacity: {
                  gte: noOfPeople,
                },
                reservations: {
                  none: {
                    date: reservationDate,
                    time: timeFilter,
                  },
                },
              },
              orderBy: {
                capacity: 'asc',
              },
            });

            if (!availableTable) {
              return {
                success: false,
                message: 'Sorry, no tables are available for that time.',
              };
            }

            
            const user = await tx.userDetails.upsert({
              where: {
                contactNumber,
              },
              update: {
                firstName,
                lastName,
              },
              create: {
                firstName,
                lastName,
                contactNumber,
              },
            });

            
            const booking = await tx.reservation.create({
              data: {
                userId: user.id,
                tableId: availableTable.id,
                date: reservationDate,
                time: reservationTime,
                noOfPeople,
              },
            });

            return {
              success: true,
              message: 'Reservation successfully created!',
              reservationId: booking.id,
              tableId: availableTable.id,
              date,
              time,
              guests: noOfPeople,
              duration: '90 minutes',
            };
          },
          {
            isolationLevel: 'Serializable',
          }
        );

        return result;

      } catch (error) {
        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === 'P2034' &&
          attempt < 2
        ) {
          continue;
        }

        throw error;
      }
    }

    return {
      success: false,
      message: 'Unable to secure the table. Please try again.',
    };

  } catch (error) {
    console.error('Reservation error:', error);

    return {
      success: false,
      message: 'Unable to complete the reservation. Please try again.',
    };
  }
}

export async function findReservations(contactNumber: string) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });

  const reservations = await prisma.reservation.findMany({
    where: {
      user: { contactNumber },
      date: { gte: new Date(`${today}T00:00:00.000Z`) },
    },
    orderBy: [{ date: 'asc' }, { time: 'asc' }],
  });

  return reservations.map((reservation) => ({
    reservationId: reservation.id,
    date: reservation.date.toISOString().slice(0, 10),
    time: reservation.time.toISOString().slice(11, 16),
    noOfPeople: reservation.noOfPeople,
  }));
}

interface ReservationChanges {
  reservationId: number;
  contactNumber: string;
  date: string;
  time: string;
  noOfPeople: number;
}

export async function updateReservation({
  reservationId,
  contactNumber,
  date,
  time,
  noOfPeople,
}: ReservationChanges) {
  const newDate = new Date(`${date}T00:00:00.000Z`);
  const newTime = new Date(`1970-01-01T${time}:00.000Z`);
  const startTime = getMinutes(newTime);

  if (Number.isNaN(newDate.getTime()) || newDate.toISOString().slice(0, 10) !== date) {
    return { success: false, message: 'Invalid reservation date.' };
  }

  if (startTime + RESERVATION_DURATION > 24 * 60) {
    return { success: false, message: 'Reservation cannot extend past midnight.' };
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const reservation = await tx.reservation.findFirst({
            where: { id: reservationId, user: { contactNumber } },
          });

          if (!reservation) {
            return { success: false, message: 'Reservation not found.' };
          }

          const otherReservations = await tx.reservation.findMany({
            where: { date: newDate, id: { not: reservationId } },
          });

          const busyTableIds = otherReservations
            .filter((other) => Math.abs(getMinutes(other.time) - startTime) < RESERVATION_DURATION)
            .map((other) => other.tableId);

          const table = await tx.table.findFirst({
            where: { capacity: { gte: noOfPeople }, id: { notIn: busyTableIds } },
            orderBy: { capacity: 'asc' },
          });

          if (!table) {
            return {
              success: false,
              message: 'No tables are available for that time. The original reservation is unchanged.',
            };
          }

          await tx.reservation.update({
            where: { id: reservationId },
            data: { tableId: table.id, date: newDate, time: newTime, noOfPeople },
          });

          return { success: true, message: 'Reservation updated!', date, time, noOfPeople };
        },
        { isolationLevel: 'Serializable' },
      );
    } catch (error) {
      const isConflict =
        typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2034';

      if (!isConflict) {
        console.error('Reservation update error:', error);
        break;
      }
    }
  }

  return { success: false, message: 'Unable to update the reservation. Please try again.' };
}
