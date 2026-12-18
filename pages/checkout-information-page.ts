import { BasePage } from './base-page';

export type CheckoutInformation = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

export class CheckoutInformationPage extends BasePage {
  readonly firstNameInput = this.page.getByRole('textbox', {
    name: 'First Name',
  });
  readonly lastNameInput = this.page.getByRole('textbox', {
    name: 'Last Name',
  });
  readonly postalCodeInput = this.page.getByRole('textbox', {
    name: 'Zip/Postal Code',
  });
  readonly continueButton = this.page.getByRole('button', {
    name: 'Continue',
  });
  readonly cancelButton = this.page.getByRole('button', { name: 'Cancel' });
  readonly errorMessage = this.page.getByRole('alert');

  async fillInformation(information: CheckoutInformation): Promise<void> {
    await this.firstNameInput.fill(information.firstName);
    await this.lastNameInput.fill(information.lastName);
    await this.postalCodeInput.fill(information.postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
