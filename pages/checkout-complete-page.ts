import { BasePage } from './base-page';

export class CheckoutCompletePage extends BasePage {
  readonly confirmationHeading = this.page.getByRole('heading', {
    name: 'Thank you for your order!',
  });
  readonly backHomeButton = this.page.getByRole('button', {
    name: 'Back Home',
  });

  async backHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}
