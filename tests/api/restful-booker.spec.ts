import type { APIRequestContext, APIResponse } from '@playwright/test';
import { test, expect } from '../../fixtures/test-fixtures';
import {
  createBookingData,
  getRestfulBookerCredentials,
  type BookingData,
} from '../../test-data/restful-booker';
import { restfulBookerUrl } from '../../utils/restful-booker';

const jsonHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

test.describe('Restful Booker health and authentication', () => {
  test('AUTH-01 returns Created for the health check @api @smoke', async ({
    request,
  }) => {
    const response = await request.get(restfulBookerUrl('/ping'));

    expect(response.status()).toBe(201);
    await expect(response.text()).resolves.toBe('Created');
  });

  test('AUTH-02 creates a token with valid credentials @api @smoke', async ({
    request,
  }) => {
    const response = await request.post(restfulBookerUrl('/auth'), {
      data: getRestfulBookerCredentials(),
      headers: jsonHeaders,
    });

    expect(response.status()).toBe(200);
    const body: unknown = await response.json();
    const tokenResponse = requireTokenResponse(body);
    expect(tokenResponse.token).not.toBe('');
  });

  test('AUTH-03/AUTH-04 rejects invalid or missing credentials @api @regression', async ({
    request,
  }) => {
    await test.step('AUTH-03 rejects an incorrect password', async () => {
      const response = await request.post(restfulBookerUrl('/auth'), {
        data: { ...getRestfulBookerCredentials(), password: 'wrong-password' },
        headers: jsonHeaders,
      });

      expect(response.status()).toBe(200);
      await expect(response.json()).resolves.toEqual({
        reason: 'Bad credentials',
      });
    });

    await test.step('AUTH-04 rejects missing credentials', async () => {
      const response = await request.post(restfulBookerUrl('/auth'), {
        data: {},
        headers: jsonHeaders,
      });

      expect(response.status()).toBe(200);
      await expect(response.json()).resolves.toEqual({
        reason: 'Bad credentials',
      });
    });
  });
});

test.describe('Restful Booker read and create bookings', () => {
  test('GET-01 lists booking IDs @api @smoke', async ({ request }) => {
    const response = await request.get(restfulBookerUrl('/booking'));

    expect(response.status()).toBe(200);
    const body: unknown = await response.json();
    for (const booking of parseBookingIds(body)) {
      expect(booking.bookingid).toBeGreaterThan(0);
    }
  });

  test('GET-02/POST-02 retrieves a newly created booking @api @smoke @regression', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());

    await test.step('GET-02/POST-02 retrieves the created booking by ID', async () => {
      const response = await request.get(
        restfulBookerUrl(`/booking/${created.bookingid}`),
      );

      expect(response.status()).toBe(200);
      await expect(response.json()).resolves.toEqual(created.booking);
    });
  });

  test('GET-03 returns not found for a non-existent booking @api @regression', async ({
    request,
  }) => {
    const response = await request.get(restfulBookerUrl('/booking/0'));

    expect(response.status()).toBe(404);
    await expect(response.text()).resolves.toBe('Not Found');
  });

  test('GET-04/GET-05/GET-06 filters bookings by criteria @api @regression', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());

    await test.step('GET-04 filters by first name', async () => {
      const ids = await bookingIdsForFilter(
        request,
        'firstname',
        created.booking.firstname,
      );
      expect(ids).toContain(created.bookingid);
    });

    await test.step('GET-05 filters by last name', async () => {
      const ids = await bookingIdsForFilter(
        request,
        'lastname',
        created.booking.lastname,
      );
      expect(ids).toContain(created.bookingid);
    });

    await test.step('GET-06 filters by check-in date', async () => {
      const checkinFilterDate = new Date(
        `${created.booking.bookingdates.checkin}T00:00:00.000Z`,
      );
      checkinFilterDate.setUTCDate(checkinFilterDate.getUTCDate() - 1);
      const ids = await bookingIdsForFilter(
        request,
        'checkin',
        checkinFilterDate.toISOString().slice(0, 10),
      );
      expect(ids).toContain(created.bookingid);
    });
  });

  test('GET-07 returns an empty list when no booking matches @api @regression', async ({
    request,
  }) => {
    const unmatchedName = createBookingData().firstname;
    const response = await request.get(
      bookingFilterUrl('firstname', unmatchedName),
    );

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual([]);
  });

  test('POST-01 creates a booking with valid data @api @smoke', async ({
    bookingManager,
  }) => {
    const data = createBookingData();
    const created = await bookingManager.create(data);

    expect(created.bookingid).toBeGreaterThan(0);
    expect(created.booking).toEqual(data);
  });

  test('POST-03 creates a booking without optional additional needs @api @regression', async ({
    bookingManager,
  }) => {
    const data = createBookingData();
    delete data.additionalneeds;
    const created = await bookingManager.create(data);

    expect(created.booking).toEqual(data);
    expect(created.booking).not.toHaveProperty('additionalneeds');
  });

  test('POST-04 records the server error for a missing first name @api @regression', async ({
    request,
    bookingManager,
  }, testInfo) => {
    testInfo.annotations.push({
      type: 'known-defect',
      description: 'Restful-Booker returns 500 when firstname is omitted.',
    });
    const data = createBookingData();
    const invalidData = {
      lastname: data.lastname,
      totalprice: data.totalprice,
      depositpaid: data.depositpaid,
      bookingdates: data.bookingdates,
      additionalneeds: data.additionalneeds,
    };

    try {
      const response = await request.post(restfulBookerUrl('/booking'), {
        data: invalidData,
        headers: jsonHeaders,
      });

      expect(response.status()).toBe(500);
      await expect(response.text()).resolves.toBe('Internal Server Error');
    } finally {
      await cleanupBookingsByLastName(
        request,
        data.lastname,
        bookingManager.delete,
      );
    }
  });

  test('POST-05 records text price coercion to null @api @regression', async ({
    request,
    bookingManager,
  }, testInfo) => {
    testInfo.annotations.push({
      type: 'known-defect',
      description:
        'Restful-Booker accepts a text totalprice and stores it as null.',
    });
    const data = {
      ...createBookingData(),
      totalprice: 'not-a-number',
    };
    let createdBookingId: number | undefined;

    try {
      const response = await request.post(restfulBookerUrl('/booking'), {
        data,
        headers: jsonHeaders,
      });

      expect(response.status()).toBe(200);
      const body: unknown = await response.json();
      createdBookingId = bookingIdFrom(body);
      expect(createdBookingId).toBeGreaterThan(0);
      expect(body).toHaveProperty('booking.totalprice', null);
    } finally {
      await cleanupBooking(createdBookingId, bookingManager.delete);
    }
  });

  test('POST-06 rejects malformed JSON @api @regression', async ({
    request,
  }) => {
    const response = await request.post(restfulBookerUrl('/booking'), {
      data: '{bad json',
      headers: jsonHeaders,
    });

    expect(response.status()).toBe(400);
    await expect(response.text()).resolves.toBe('Bad Request');
  });
});

test.describe('Restful Booker booking updates and deletion', () => {
  test('PUT-01 updates a booking with a token @api @smoke', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());
    const updated = {
      ...created.booking,
      firstname: `Updated${Date.now()}`,
      totalprice: 199,
    };
    const response = await request.put(
      restfulBookerUrl(`/booking/${created.bookingid}`),
      {
        data: updated,
        headers: {
          ...jsonHeaders,
          Cookie: `token=${bookingManager.token}`,
        },
      },
    );

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual(updated);
  });

  test('PUT-02/PUT-03/PATCH-02 rejects unauthorized updates @api @regression', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());

    await test.step('PUT-02 rejects a missing token', async () => {
      const response = await request.put(
        restfulBookerUrl(`/booking/${created.bookingid}`),
        {
          data: { ...created.booking, firstname: `Unauthorized${Date.now()}` },
          headers: jsonHeaders,
        },
      );

      expect(response.status()).toBe(403);
      await expectBookingUnchanged(request, created.bookingid, created.booking);
    });

    await test.step('PUT-03 rejects an invalid token', async () => {
      const response = await request.put(
        restfulBookerUrl(`/booking/${created.bookingid}`),
        {
          data: created.booking,
          headers: { ...jsonHeaders, Cookie: 'token=invalid-token' },
        },
      );

      expect(response.status()).toBe(403);
      await expectBookingUnchanged(request, created.bookingid, created.booking);
    });

    await test.step('PATCH-02 rejects a missing token', async () => {
      const response = await request.patch(
        restfulBookerUrl(`/booking/${created.bookingid}`),
        {
          data: { firstname: `Unauthorized${Date.now()}` },
          headers: jsonHeaders,
        },
      );

      expect(response.status()).toBe(403);
      await expectBookingUnchanged(request, created.bookingid, created.booking);
    });
  });

  test('PUT-04 rejects updates for a non-existent booking @api @regression', async ({
    request,
    bookingManager,
  }) => {
    const response = await request.put(restfulBookerUrl('/booking/0'), {
      data: createBookingData(),
      headers: {
        ...jsonHeaders,
        Cookie: `token=${bookingManager.token}`,
      },
    });

    expect(response.status()).toBe(405);
    await expect(response.text()).resolves.toBe('Method Not Allowed');
  });

  test('PATCH-01 updates only the supplied booking field @api @regression', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());
    const patchedName = `Patched${Date.now()}`;
    const response = await request.patch(
      restfulBookerUrl(`/booking/${created.bookingid}`),
      {
        data: { firstname: patchedName },
        headers: {
          ...jsonHeaders,
          Cookie: `token=${bookingManager.token}`,
        },
      },
    );

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ...created.booking,
      firstname: patchedName,
    });
  });

  test('DEL-01/DEL-02 deletes a booking and confirms it is gone @api @smoke @regression', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());

    await test.step('DEL-01 deletes the booking', async () => {
      const deletion = await bookingManager.delete(created.bookingid);
      expect(deletion.status()).toBe(201);
      await expect(deletion.text()).resolves.toBe('Created');
    });

    await test.step('DEL-02 confirms the booking is gone', async () => {
      const response = await request.get(
        restfulBookerUrl(`/booking/${created.bookingid}`),
      );
      expect(response.status()).toBe(404);
      await expect(response.text()).resolves.toBe('Not Found');
    });
  });

  test('DEL-03 rejects deletion without a token and preserves the booking @api @regression', async ({
    request,
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());
    const response = await request.delete(
      restfulBookerUrl(`/booking/${created.bookingid}`),
    );

    expect(response.status()).toBe(403);
    const current = await request.get(
      restfulBookerUrl(`/booking/${created.bookingid}`),
    );
    expect(current.status()).toBe(200);
    await expect(current.json()).resolves.toEqual(created.booking);
  });

  test('DEL-04 rejects deleting a booking more than once @api @regression', async ({
    bookingManager,
  }) => {
    const created = await bookingManager.create(createBookingData());
    const firstDeletion = await bookingManager.delete(created.bookingid);
    expect(firstDeletion.status()).toBe(201);

    const secondDeletion = await bookingManager.delete(created.bookingid);
    expect(secondDeletion.status()).toBe(405);
    await expect(secondDeletion.text()).resolves.toBe('Method Not Allowed');
  });

  test('E2E-01 completes the booking lifecycle @api @smoke', async ({
    request,
    bookingManager,
  }) => {
    const initialData = createBookingData();
    const created = await bookingManager.create(initialData);

    await test.step('Read the created booking', async () => {
      const response = await request.get(
        restfulBookerUrl(`/booking/${created.bookingid}`),
      );
      expect(response.status()).toBe(200);

      await expect(response.json()).resolves.toEqual(initialData);
    });

    const updated = { ...initialData, firstname: `Updated${Date.now()}` };

    await test.step('Replace the booking', async () => {
      const response = await request.put(
        restfulBookerUrl(`/booking/${created.bookingid}`),
        {
          data: updated,
          headers: {
            ...jsonHeaders,
            Cookie: `token=${bookingManager.token}`,
          },
        },
      );
      expect(response.status()).toBe(200);

      await expect(response.json()).resolves.toEqual(updated);
    });

    const patchedName = `Patched${Date.now()}`;

    await test.step('Patch the booking name', async () => {
      const response = await request.patch(
        restfulBookerUrl(`/booking/${created.bookingid}`),
        {
          data: { firstname: patchedName },
          headers: {
            ...jsonHeaders,
            Cookie: `token=${bookingManager.token}`,
          },
        },
      );
      expect(response.status()).toBe(200);

      await expect(response.json()).resolves.toEqual({
        ...updated,
        firstname: patchedName,
      });
    });

    await test.step('Delete the booking and confirm it is gone', async () => {
      const deletion = await bookingManager.delete(created.bookingid);
      expect(deletion.status()).toBe(201);

      const response = await request.get(
        restfulBookerUrl(`/booking/${created.bookingid}`),
      );
      expect(response.status()).toBe(404);
    });
  });
});

function requireTokenResponse(value: unknown): { token: string } {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('token' in value) ||
    typeof value.token !== 'string' ||
    value.token.length === 0
  ) {
    throw new Error('Auth response did not contain a non-empty token.');
  }
  return { token: value.token };
}

function bookingFilterUrl(
  filter: 'firstname' | 'lastname' | 'checkin',
  value: string,
): string {
  const url = new URL(restfulBookerUrl('/booking'));
  url.searchParams.set(filter, value);
  return url.toString();
}

async function bookingIdsForFilter(
  request: APIRequestContext,
  filter: 'firstname' | 'lastname' | 'checkin',
  value: string,
): Promise<number[]> {
  const response = await request.get(bookingFilterUrl(filter, value));
  expect(response.status()).toBe(200);
  return parseBookingIds(await response.json()).map(
    ({ bookingid }) => bookingid,
  );
}

async function expectBookingUnchanged(
  request: APIRequestContext,
  bookingId: number,
  expected: BookingData,
): Promise<void> {
  const response = await request.get(restfulBookerUrl(`/booking/${bookingId}`));
  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toEqual(expected);
}

async function cleanupBookingsByLastName(
  request: APIRequestContext,
  lastName: string,
  deleteBooking: (bookingId: number) => Promise<APIResponse>,
): Promise<void> {
  const response = await request.get(bookingFilterUrl('lastname', lastName));
  if (response.status() !== 200) {
    throw new Error(
      `Could not check for a partially created booking; received status ${response.status()}: ${await response.text()}`,
    );
  }

  const ids = parseBookingIds(await response.json());
  for (const { bookingid } of ids) {
    await cleanupBooking(bookingid, deleteBooking);
  }
}

async function cleanupBooking(
  bookingId: number | undefined,
  deleteBooking: (bookingId: number) => Promise<APIResponse>,
): Promise<void> {
  if (bookingId === undefined) {
    return;
  }

  const deletion = await deleteBooking(bookingId);
  if (deletion.status() !== 201) {
    throw new Error(
      `Failed to clean up booking ${bookingId}; received status ${deletion.status()}: ${await deletion.text()}`,
    );
  }
}

function bookingIdFrom(value: unknown): number | undefined {
  return isBookingId(value) ? value.bookingid : undefined;
}

function isBookingId(value: unknown): value is { bookingid: number } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'bookingid' in value &&
    typeof value.bookingid === 'number'
  );
}

function parseBookingIds(value: unknown): { bookingid: number }[] {
  if (!Array.isArray(value)) {
    throw new Error('Booking list response was not an array.');
  }

  return value.map((booking: unknown) => {
    if (!isBookingId(booking)) {
      throw new Error('Booking list contained an invalid booking ID.');
    }
    return booking;
  });
}

