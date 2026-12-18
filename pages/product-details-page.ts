import { BasePage } from './base-page';

export class ProductDetailsPage extends BasePage {
  readonly backToProductsButton = this.page.getByRole('button', {
    name: 'Back to products',
  });

  productName(name: string) {
    return this.page.getByRole('main').getByText(name, { exact: true });
  }

  productDescription(description: string) {
    return this.page.getByRole('main').getByText(description, { exact: true });
  }

  productPrice(price: string) {
    return this.page.getByRole('main').getByText(price, { exact: true });
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }
}
