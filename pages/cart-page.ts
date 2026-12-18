import { BasePage } from './base-page';

export class CartPage extends BasePage {
  readonly heading = this.page.getByText('Your Cart', { exact: true });
  readonly continueShoppingButton = this.page.getByRole('button', {
    name: 'Continue Shopping',
  });
  readonly checkoutButton = this.page.getByRole('button', {
    name: 'Checkout',
  });
  readonly removeButtons = this.page.getByRole('button', {
    name: 'Remove',
    exact: true,
  });
  readonly productNameButtons = this.page
    .getByRole('main')
    .getByRole('button', { name: /^View details for/ });
  readonly cartButton = this.page.getByRole('button', { name: /^Cart/ });
  readonly quantities = this.page
    .getByRole('main')
    .getByText('1', { exact: true });

  productName(name: string) {
    return this.page.getByRole('button', {
      name: `View details for ${name}`,
      exact: true,
    });
  }

  productPrice(price: string) {
    return this.page.getByText(price, { exact: true });
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async removeFirstItem(): Promise<void> {
    await this.removeButtons.first().click();
  }
}
