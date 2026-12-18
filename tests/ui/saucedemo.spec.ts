import { test, expect } from '../../fixtures/test-fixtures';
import { getSauceDemoCredentials, inventoryProducts } from '../../test-data/saucedemo';
import { CheckoutInformation } from '../../pages/checkout-information-page';

const checkoutInformation: CheckoutInformation = {
  firstName: 'Playwright',
  lastName: 'Smoke',
  postalCode: '12345',
};

test.describe('SauceDemo login', () => {
  test('LOG-01 logs in with valid credentials @smoke', async ({
    page,
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.heading).toBeVisible();
  });

  test('LOG-10 logs out and ends the session @smoke', async ({
    page,
    loginPage,
    menuPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await menuPage.logout();

    await expect(page).toHaveURL('/');
    await expect(loginPage.usernameInput).toBeVisible();
    await page.goto('/inventory.html');
    await expect(page).toHaveURL('/');
    await expect(loginPage.errorMessage).toContainText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
  });
});

test.describe('SauceDemo products', () => {
  test('INV-01 displays all products and their details @smoke', async ({
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());

    await expect(productsPage.addToCartButtons).toHaveCount(6);
    await expect(productsPage.productImages).toHaveCount(6);
    await expect(productsPage.productPrices).toHaveText(
      inventoryProducts.map((product) => product.price),
    );

    for (const product of inventoryProducts) {
      await expect(productsPage.productName(product.name)).toBeVisible();
      await expect(
        productsPage.productDescription(product.description),
      ).toBeVisible();
      await expect(productsPage.productImage(product.name)).toBeVisible();
    }
  });
});

test.describe('SauceDemo cart', () => {
  test('CART-01 adds one item to the cart @smoke', async ({
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstAvailableProduct();

    await expect(productsPage.removeButtons).toHaveCount(1);
    await expect(productsPage.cartButton).toHaveAccessibleName(
      'Cart, 1 items',
    );
  });

  test('CART-04 shows the exact added items in the cart @smoke', async ({
    loginPage,
    productsPage,
    cartPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstTwoAvailableProducts();
    await productsPage.openCart();

    await expect(cartPage.heading).toBeVisible();
    await expect(
      cartPage.productName('Sauce Labs Backpack'),
    ).toBeVisible();
    await expect(cartPage.productName('Sauce Labs Bike Light')).toBeVisible();
    await expect(cartPage.productPrice('$29.99')).toBeVisible();
    await expect(cartPage.productPrice('$9.99')).toBeVisible();
    await expect(cartPage.quantities).toHaveText(['1', '1']);
  });
});

test.describe('SauceDemo checkout', () => {
  test('CHK-01 completes a purchase @smoke', async ({
    loginPage,
    productsPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await test.step('Add an item and open the cart', async () => {
      await loginPage.open();
      await loginPage.login(getSauceDemoCredentials());
      await productsPage.addFirstAvailableProduct();
      await productsPage.openCart();
      await cartPage.checkout();
    });

    await test.step('Provide checkout information', async () => {
      await checkoutInformationPage.fillInformation(checkoutInformation);
      await checkoutInformationPage.continue();
    });

    await test.step('Complete the order', async () => {
      await checkoutOverviewPage.finish();
      await expect(checkoutCompletePage.confirmationHeading).toBeVisible();
      await expect(productsPage.cartButton).toHaveAccessibleName('Cart, empty');
    });
  });
});
