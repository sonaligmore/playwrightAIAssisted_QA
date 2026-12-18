import { BasePage } from './base-page';

export class MenuPage extends BasePage {
  readonly openButton = this.page.getByRole('button', { name: 'Open Menu' });
  readonly logoutButton = this.page.getByRole('button', { name: 'Logout' });
  readonly resetAppStateButton = this.page.getByRole('button', {
    name: 'Reset App State',
  });

  async open(): Promise<void> {
    await this.openButton.click();
  }

  async logout(): Promise<void> {
    await this.open();
    await this.logoutButton.click();
  }

  async resetAppState(): Promise<void> {
    await this.open();
    await this.resetAppStateButton.click();
  }
}
