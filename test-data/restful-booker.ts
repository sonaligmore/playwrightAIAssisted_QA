import { randomUUID } from 'node:crypto';
import { getCredentials, type Credentials } from './credentials';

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

export type RestfulBookerCredentials = Credentials;

export function getRestfulBookerCredentials(): RestfulBookerCredentials {
  return getCredentials('restfulBooker');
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
