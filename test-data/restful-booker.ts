import { randomUUID } from 'node:crypto';
import { requiredEnvironmentValue } from '../utils/environment';

export type BookingData = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds?: string;
};

export type CreatedBooking = {
  bookingid: number;
  booking: BookingData;
};

export type RestfulBookerCredentials = {
  username: string;
  password: string;
};

export function getRestfulBookerCredentials(): RestfulBookerCredentials {
  return {
    username: requiredEnvironmentValue('RESTFUL_BOOKER_USERNAME'),
    password: requiredEnvironmentValue('RESTFUL_BOOKER_PASSWORD'),
  };
}

export function createBookingData(): BookingData {
  const checkin = new Date();
  checkin.setDate(checkin.getDate() + 1);
  const checkout = new Date(checkin);
  checkout.setDate(checkout.getDate() + 2);

  return {
    firstname: `Playwright${Date.now()}`,
    lastname: `Smoke${randomUUID().slice(0, 8)}`,
    totalprice: 137,
    depositpaid: true,
    bookingdates: {
      checkin: checkin.toISOString().slice(0, 10),
      checkout: checkout.toISOString().slice(0, 10),
    },
    additionalneeds: 'Breakfast',
  };
}
