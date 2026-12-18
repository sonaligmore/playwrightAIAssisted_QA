import { BasePage } from './base-page';

export class CheckoutOverviewPage extends BasePage {
  readonly itemTotal = this.page.getByText(/^Item total:/);
  readonly tax = this.page.getByText(/^Tax:/);
  readonly total = this.page.getByText(/^Total:/);
  readonly finishButton = this.page.getByRole('button', { name: 'Finish' });
  readonly cancelButton = this.page.getByRole('button', { name: 'Cancel' });

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
