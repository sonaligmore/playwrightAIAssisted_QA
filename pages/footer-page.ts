import { BasePage } from './base-page';

export class FooterPage extends BasePage {
  readonly xLink = this.page.getByRole('link', { name: 'X', exact: true });
  readonly facebookLink = this.page.getByRole('link', {
    name: 'Facebook',
    exact: true,
  });
  readonly linkedinLink = this.page.getByRole('link', {
    name: 'LinkedIn',
    exact: true,
  });
}
