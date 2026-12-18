import { BasePage } from './base-page';

export class ProductsPage extends BasePage {
  readonly heading = this.page.getByText('Products', { exact: true });
  readonly sortSelect = this.page.getByRole('combobox', {
    name: 'Sort products',
  });
  readonly addToCartButtons = this.page.getByRole('button', {
    name: 'Add to cart',
    exact: true,
  });
  readonly removeButtons = this.page.getByRole('button', {
    name: 'Remove',
    exact: true,
  });
  readonly productImages = this.page.getByRole('main').getByRole('img');
  readonly productPrices = this.page
    .getByRole('main')
    .getByText(/^\$\d+\.\d+$/);
  readonly productNameButtons = this.page
    .getByRole('main')
    .getByRole('button', { name: /^View details for/ })
    .filter({ hasText: /\S/ });
  readonly cartButton = this.page.getByRole('button', { name: /^Cart/ });

  productName(name: string) {
    return this.page
      .getByRole('button', { name: `View details for ${name}`, exact: true })
      .last();
  }

  productDescription(description: string) {
    return this.page.getByText(description, { exact: true });
  }

  productImage(name: string) {
    return this.page.getByRole('img', { name, exact: true });
  }

  async imageSources(): Promise<string[]> {
    return this.productImages.evaluateAll((images) =>
      images.map((image) => image.getAttribute('src') ?? ''),
    );
  }

  async addFirstAvailableProduct(): Promise<void> {
    await this.addToCartButtons.first().click();
  }

  async removeFirstProduct(): Promise<void> {
    await this.removeButtons.first().click();
  }

  async addFirstTwoAvailableProducts(): Promise<void> {
    await this.addFirstAvailableProduct();
    await this.addFirstAvailableProduct();
  }

  async openDetails(name: string): Promise<void> {
    await this.productName(name).click();
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  async sortBy(label: string): Promise<void> {
    await this.sortSelect.selectOption({ label });
  }
}
