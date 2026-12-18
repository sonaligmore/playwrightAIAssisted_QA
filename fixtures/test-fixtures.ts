import { test as base, expect, type APIResponse } from '@playwright/test';
import { CartPage } from '../pages/cart-page';
import { CheckoutCompletePage } from '../pages/checkout-complete-page';
import { CheckoutInformationPage } from '../pages/checkout-information-page';
import { CheckoutOverviewPage } from '../pages/checkout-overview-page';
import { FooterPage } from '../pages/footer-page';
import { LoginPage } from '../pages/login-page';
import { MenuPage } from '../pages/menu-page';
import { ProductDetailsPage } from '../pages/product-details-page';
import { ProductsPage } from '../pages/products-page';
import { BasePage } from '../pages/base-page';
import {
  getRestfulBookerCredentials,
  type BookingData,
  type CreatedBooking,
} from '../test-data/restful-booker';

const apiBaseUrl =
  process.env.API_BASE_URL || 'https://restful-booker.herokuapp.com';
const jsonHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

type BookingManager = {
  token: string;
  create(data: BookingData): Promise<CreatedBooking>;
  delete(bookingId: number): Promise<APIResponse>;
};

type TestFixtures = {
  appPage: BasePage;
  cartPage: CartPage;
  checkoutCompletePage: CheckoutCompletePage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  footerPage: FooterPage;
  loginPage: LoginPage;
  menuPage: MenuPage;
  productDetailsPage: ProductDetailsPage;
  productsPage: ProductsPage;
  bookingManager: BookingManager;
};

export const test = base.extend<TestFixtures>({
  appPage: async ({ page }, use) => {
    await use(new BasePage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },
  checkoutInformationPage: async ({ page }, use) => {
    await use(new CheckoutInformationPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  footerPage: async ({ page }, use) => {
    await use(new FooterPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  menuPage: async ({ page }, use) => {
    await use(new MenuPage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  bookingManager: async ({ request }, use) => {
    const credentials = getRestfulBookerCredentials();
    const authResponse = await request.post(`${apiBaseUrl}/auth`, {
      data: credentials,
      headers: jsonHeaders,
    });

    if (authResponse.status() !== 200) {
      throw new Error(
        `Restful Booker auth failed with status ${authResponse.status()}: ${await authResponse.text()}`,
      );
    }

    const authBody: unknown = await authResponse.json();
    if (!isTokenResponse(authBody)) {
      throw new Error('Restful Booker auth response did not contain a token.');
    }

    const createdIds = new Set<number>();
    const deletedIds = new Set<number>();
    const manager: BookingManager = {
      token: authBody.token,
      async create(data) {
        const response = await request.post(`${apiBaseUrl}/booking`, {
          data,
          headers: jsonHeaders,
        });

        if (response.status() !== 200) {
          throw new Error(
            `Restful Booker create failed with status ${response.status()}: ${await response.text()}`,
          );
        }

        const body: unknown = await response.json();
        if (!isCreatedBooking(body)) {
          throw new Error('Restful Booker create response was malformed.');
        }

        createdIds.add(body.bookingid);
        return body;
      },
      async delete(bookingId) {
        const response = await request.delete(
          `${apiBaseUrl}/booking/${bookingId}`,
          { headers: { Cookie: `token=${authBody.token}` } },
        );

        if (response.status() === 201) {
          deletedIds.add(bookingId);
        }
        return response;
      },
    };

    await use(manager);

    for (const bookingId of createdIds) {
      if (!deletedIds.has(bookingId)) {
        const response = await request.delete(
          `${apiBaseUrl}/booking/${bookingId}`,
          { headers: { Cookie: `token=${authBody.token}` } },
        );
        if (response.status() !== 201) {
          throw new Error(
            `Failed to clean up booking ${bookingId}; received status ${response.status()}: ${await response.text()}`,
          );
        }
      }
    }
  },
});

export { expect };

function isTokenResponse(value: unknown): value is { token: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'token' in value &&
    typeof value.token === 'string' &&
    value.token.length > 0
  );
}

function isCreatedBooking(value: unknown): value is CreatedBooking {
  if (typeof value !== 'object' || value === null || !('bookingid' in value)) {
    return false;
  }

  return (
    typeof value.bookingid === 'number' &&
    'booking' in value &&
    isBookingData(value.booking)
  );
}

function isBookingData(value: unknown): value is BookingData {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'firstname' in value &&
    typeof value.firstname === 'string' &&
    'lastname' in value &&
    typeof value.lastname === 'string' &&
    'totalprice' in value &&
    typeof value.totalprice === 'number' &&
    'depositpaid' in value &&
    typeof value.depositpaid === 'boolean' &&
    'bookingdates' in value &&
    typeof value.bookingdates === 'object' &&
    value.bookingdates !== null &&
    'checkin' in value.bookingdates &&
    typeof value.bookingdates.checkin === 'string' &&
    'checkout' in value.bookingdates &&
    typeof value.bookingdates.checkout === 'string'
  );
}
