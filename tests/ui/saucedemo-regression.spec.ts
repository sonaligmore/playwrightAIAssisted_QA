import { test, expect } from '../../fixtures/test-fixtures';
import type { CartPage } from '../../pages/cart-page';
import type { LoginPage } from '../../pages/login-page';
import type { ProductsPage } from '../../pages/products-page';
import {
  getSauceDemoCredentials,
  inventoryProducts,
} from '../../test-data/saucedemo';

const invalidCredentialsMessage =
  'Epic sadface: Username and password do not match any user in this service';
const loginRequiredMessage =
  "Epic sadface: You can only access '/inventory.html' when you are logged in.";

test.describe('SauceDemo login regression', () => {
  test('LOG-02 rejects a locked-out user @regression', async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials('lockedOut'));

    await expect(page).toHaveURL('/');
    await expect(loginPage.errorMessage).toContainText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
  });

  test('LOG-03/LOG-04 rejects invalid credentials @regression', async ({
    page,
    loginPage,
  }) => {
    await test.step('LOG-03 rejects an incorrect password', async () => {
      await loginPage.open();
      await loginPage.login({
        username: getSauceDemoCredentials().username,
        password: 'wrong-password',
      });

      await expect(page).toHaveURL('/');
      await expect(loginPage.errorMessage).toContainText(
        invalidCredentialsMessage,
      );
    });

    await test.step('LOG-04 rejects an unknown username', async () => {
      await loginPage.open();
      await loginPage.login({
        username: 'no_such_user_123',
        password: getSauceDemoCredentials().password,
      });

      await expect(page).toHaveURL('/');
      await expect(loginPage.errorMessage).toContainText(
        invalidCredentialsMessage,
      );
    });
  });

  test('LOG-05/LOG-06/LOG-07 validates required login fields @regression', async ({
    loginPage,
  }) => {
    await test.step('LOG-05 requires a username', async () => {
      await loginPage.open();
      await loginPage.fillPassword(getSauceDemoCredentials().password);
      await loginPage.submit();

      await expect(loginPage.errorMessage).toContainText(
        'Epic sadface: Username is required',
      );
    });

    await test.step('LOG-06 requires a password', async () => {
      await loginPage.open();
      await loginPage.fillUsername(getSauceDemoCredentials().username);
      await loginPage.submit();

      await expect(loginPage.errorMessage).toContainText(
        'Epic sadface: Password is required',
      );
    });

    await test.step('LOG-07 requires a username when both fields are empty', async () => {
      await loginPage.open();
      await loginPage.submit();

      await expect(loginPage.errorMessage).toContainText(
        'Epic sadface: Username is required',
      );
    });
  });

  test('LOG-08 dismisses the login error @regression', async ({
    loginPage,
  }) => {
    await loginPage.open();
    await loginPage.login({
      username: getSauceDemoCredentials().username,
      password: 'wrong-password',
    });
    await loginPage.dismissError();

    await expect(loginPage.errorMessage).toHaveCount(0);
  });

  test('LOG-09 redirects unauthenticated inventory access @regression', async ({
    page,
    loginPage,
  }) => {
    await page.goto('/inventory.html');

    await expect(page).toHaveURL('/');
    await expect(loginPage.errorMessage).toContainText(loginRequiredMessage);
  });

  test('LOG-11 does not restore inventory after logout and browser back @regression', async ({
    page,
    loginPage,
    menuPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await menuPage.logout();
    await page.goBack();

    await expect(page).toHaveURL('/');
    await expect(loginPage.errorMessage).toContainText(loginRequiredMessage);
    await expect(productsPage.heading).toHaveCount(0);
  });
});

test.describe('SauceDemo product sorting and details', () => {
  test('INV-02/INV-03/INV-04/INV-05 sorts products by name and price @regression', async ({
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());

    await test.step('INV-02 sorts product names A to Z', async () => {
      await productsPage.sortBy('Name (A to Z)');

      await expect(productsPage.productNameButtons).toHaveText(
        inventoryProducts.map((product) => product.name),
      );
    });

    await test.step('INV-03 sorts product names Z to A', async () => {
      await productsPage.sortBy('Name (Z to A)');

      await expect(productsPage.productNameButtons).toHaveText(
        inventoryProducts.map((product) => product.name).reverse(),
      );
    });

    await test.step('INV-04 sorts prices low to high', async () => {
      await productsPage.sortBy('Price (low to high)');

      await expect(productsPage.productPrices).toHaveText([
        '$7.99',
        '$9.99',
        '$15.99',
        '$15.99',
        '$29.99',
        '$49.99',
      ]);
    });

    await test.step('INV-05 sorts prices high to low', async () => {
      await productsPage.sortBy('Price (high to low)');

      await expect(productsPage.productPrices).toHaveText([
        '$49.99',
        '$29.99',
        '$15.99',
        '$15.99',
        '$9.99',
        '$7.99',
      ]);
    });
  });

  test('INV-06 opens a product with matching details @regression', async ({
    page,
    loginPage,
    productsPage,
    productDetailsPage,
  }) => {
    const product = inventoryProducts[0];
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.openDetails(product.name);

    await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await expect(productDetailsPage.productName(product.name)).toBeVisible();
    await expect(
      productDetailsPage.productDescription(product.description),
    ).toBeVisible();
    await expect(
      productDetailsPage.productPrice(product.price),
    ).toBeVisible();
  });

  test('INV-07 returns from product details to the product list @regression', async ({
    page,
    loginPage,
    productsPage,
    productDetailsPage,
  }) => {
    const product = inventoryProducts[0];
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.openDetails(product.name);
    await productDetailsPage.backToProducts();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.heading).toBeVisible();
  });

  test('INV-08 records the problem-user image defect @regression', async ({
    loginPage,
    productsPage,
  }, testInfo) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials('problem'));
    const imageSources = await productsPage.imageSources();

    expect(imageSources).toHaveLength(6);
    expect(new Set(imageSources).size).toBe(1);
    testInfo.annotations.push({
      type: 'known-defect',
      description: 'problem_user renders the same broken image for all products.',
    });
  });
});

test.describe('SauceDemo cart regression', () => {
  test('CART-02 adds three different products @regression', async ({
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstAvailableProduct();
    await productsPage.addFirstAvailableProduct();
    await productsPage.addFirstAvailableProduct();

    await expect(productsPage.cartButton).toHaveAccessibleName(
      'Cart, 3 items',
    );
  });

  test('CART-03 removes an item from the product list @regression', async ({
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstAvailableProduct();
    await productsPage.removeFirstProduct();

    await expect(productsPage.addToCartButtons).toHaveCount(6);
    await expect(productsPage.removeButtons).toHaveCount(0);
    await expect(productsPage.cartButton).toHaveAccessibleName('Cart, empty');
  });

  test('CART-05 removes an item from the cart page @regression', async ({
    loginPage,
    productsPage,
    cartPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstAvailableProduct();
    await productsPage.openCart();
    await cartPage.removeFirstItem();

    await expect(cartPage.productNameButtons).toHaveCount(0);
    await expect(cartPage.cartButton).toHaveAccessibleName('Cart, empty');
  });

  test('CART-06 preserves the cart across product details @regression', async ({
    loginPage,
    productsPage,
    productDetailsPage,
  }) => {
    const product = inventoryProducts[0];
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstAvailableProduct();
    await productsPage.openDetails(product.name);
    await productDetailsPage.backToProducts();

    await expect(productsPage.cartButton).toHaveAccessibleName(
      'Cart, 1 items',
    );
    await expect(productsPage.removeButtons).toHaveCount(1);
  });

  test('CART-07 continues shopping from the cart @regression', async ({
    page,
    loginPage,
    productsPage,
    cartPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstAvailableProduct();
    await productsPage.openCart();
    await cartPage.continueShopping();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.heading).toBeVisible();
  });

  test('CART-08 displays an empty cart without a badge @regression', async ({
    loginPage,
    productsPage,
    cartPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.openCart();

    await expect(cartPage.productNameButtons).toHaveCount(0);
    await expect(cartPage.cartButton).toHaveAccessibleName('Cart, empty');
  });
});

test.describe('SauceDemo checkout regression', () => {
  test('CHK-02/CHK-03/CHK-04 validates required checkout fields @regression', async ({
    loginPage,
    productsPage,
    cartPage,
    checkoutInformationPage,
  }) => {
    await openCheckout(loginPage, productsPage, cartPage);

    await test.step('CHK-02 requires a first name', async () => {
      await checkoutInformationPage.fillInformation({
        firstName: '',
        lastName: 'Test',
        postalCode: '12345',
      });
      await checkoutInformationPage.continue();

      await expect(checkoutInformationPage.errorMessage).toContainText(
        'Error: First Name is required',
      );
    });

    await test.step('CHK-03 requires a last name', async () => {
      await checkoutInformationPage.fillInformation({
        firstName: 'Test',
        lastName: '',
        postalCode: '12345',
      });
      await checkoutInformationPage.continue();

      await expect(checkoutInformationPage.errorMessage).toContainText(
        'Error: Last Name is required',
      );
    });

    await test.step('CHK-04 requires a postal code', async () => {
      await checkoutInformationPage.fillInformation({
        firstName: 'Test',
        lastName: 'User',
        postalCode: '',
      });
      await checkoutInformationPage.continue();

      await expect(checkoutInformationPage.errorMessage).toContainText(
        'Error: Postal Code is required',
      );
    });
  });

  test('CHK-05 returns to the cart when checkout information is cancelled @regression', async ({
    page,
    loginPage,
    productsPage,
    cartPage,
    checkoutInformationPage,
  }) => {
    await openCheckout(loginPage, productsPage, cartPage);
    await checkoutInformationPage.cancel();

    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(cartPage.productNameButtons).toHaveCount(1);
  });

  test('CHK-06 calculates overview totals for two items @regression', async ({
    loginPage,
    productsPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstTwoAvailableProducts();
    await productsPage.openCart();
    await cartPage.checkout();
    await checkoutInformationPage.fillInformation({
      firstName: 'Test',
      lastName: 'User',
      postalCode: '12345',
    });
    await checkoutInformationPage.continue();

    await expect(checkoutOverviewPage.itemTotal).toHaveText(
      'Item total: $39.98',
    );
    await expect(checkoutOverviewPage.tax).toHaveText('Tax: $3.20');
    await expect(checkoutOverviewPage.total).toHaveText('Total: $43.18');
  });

  test('CHK-07 returns to products when checkout overview is cancelled @regression', async ({
    page,
    loginPage,
    productsPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
  }) => {
    await openCheckout(loginPage, productsPage, cartPage);
    await checkoutInformationPage.fillInformation({
      firstName: 'Test',
      lastName: 'User',
      postalCode: '12345',
    });
    await checkoutInformationPage.continue();
    await checkoutOverviewPage.cancel();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.heading).toBeVisible();
  });

  test('CHK-08 returns home with an empty cart after an order @regression', async ({
    loginPage,
    productsPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await openCheckout(loginPage, productsPage, cartPage);
    await checkoutInformationPage.fillInformation({
      firstName: 'Test',
      lastName: 'User',
      postalCode: '12345',
    });
    await checkoutInformationPage.continue();
    await checkoutOverviewPage.finish();
    await checkoutCompletePage.backHome();

    await expect(productsPage.heading).toBeVisible();
    await expect(productsPage.cartButton).toHaveAccessibleName('Cart, empty');
  });

  test('CHK-09 records that checkout accepts an empty cart @regression', async ({
    page,
    loginPage,
    productsPage,
    cartPage,
  }, testInfo) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.openCart();
    await cartPage.checkout();

    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(productsPage.cartButton).toHaveAccessibleName('Cart, empty');
    testInfo.annotations.push({
      type: 'known-defect',
      description: 'SauceDemo permits checkout to begin with an empty cart.',
    });
  });
});

test.describe('SauceDemo miscellaneous regression', () => {
  test('MISC-01 records stale product states after app reset @regression', async ({
    loginPage,
    productsPage,
    menuPage,
  }, testInfo) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());
    await productsPage.addFirstTwoAvailableProducts();
    await menuPage.resetAppState();

    await expect(productsPage.cartButton).toHaveAccessibleName('Cart, empty');
    await expect(productsPage.addToCartButtons).toHaveCount(4);
    await expect(productsPage.removeButtons).toHaveCount(2);
    testInfo.annotations.push({
      type: 'known-defect',
      description:
        'Reset App State clears the cart badge but leaves selected products marked Remove.',
    });
  });

  test('MISC-02 verifies footer social link targets without navigating @regression', async ({
    loginPage,
    footerPage,
  }) => {
    await loginPage.open();
    await loginPage.login(getSauceDemoCredentials());

    await expect(footerPage.xLink).toHaveAttribute(
      'href',
      'https://x.com/saucelabs',
    );
    await expect(footerPage.facebookLink).toHaveAttribute(
      'href',
      'https://www.facebook.com/saucelabs',
    );
    await expect(footerPage.linkedinLink).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/sauce-labs/',
    );
  });

  test('MISC-03 logs in as the performance-glitch user within 15 seconds @regression', async ({
    page,
    loginPage,
    productsPage,
  }) => {
    await loginPage.open();
    const startedAt = Date.now();
    await loginPage.login(getSauceDemoCredentials('performanceGlitch'));
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(
      productsPage.productName(inventoryProducts[0].name),
    ).toBeVisible({ timeout: 10_000 });
    const elapsedMilliseconds = Date.now() - startedAt;
    expect(elapsedMilliseconds).toBeLessThan(15_000);
  });
});

async function openCheckout(
  loginPage: LoginPage,
  productsPage: ProductsPage,
  cartPage: CartPage,
): Promise<void> {
  await loginPage.open();
  await loginPage.login(getSauceDemoCredentials());
  await productsPage.addFirstAvailableProduct();
  await productsPage.openCart();
  await cartPage.checkout();
}
