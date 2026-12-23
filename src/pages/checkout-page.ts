import type { Locator, Page } from '@playwright/test';
import type { Customer } from '../data/test-data';
import { BasePage } from './base-page';

/** The three checkout steps: customer information, overview and confirmation. */
export class CheckoutPage extends BasePage {
  readonly error: Locator;
  readonly overviewItemNames: Locator;
  readonly confirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.error = page.getByTestId('error');
    this.overviewItemNames = page.getByTestId('inventory-item-name');
    this.confirmation = page.getByTestId('complete-header');
  }

  async submitInformation(customer: Customer): Promise<void> {
    await this.page.getByTestId('firstName').fill(customer.firstName);
    await this.page.getByTestId('lastName').fill(customer.lastName);
    await this.page.getByTestId('postalCode').fill(customer.postalCode);
    await this.page.getByTestId('continue').click();
  }

  /** Overview amounts, in cents. */
  async amounts(): Promise<{ subtotal: number; tax: number; total: number }> {
    return {
      subtotal: await this.readCents(this.page.getByTestId('subtotal-label')),
      tax: await this.readCents(this.page.getByTestId('tax-label')),
      total: await this.readCents(this.page.getByTestId('total-label')),
    };
  }

  /** Cancel exists on both the information and the overview step. */
  async cancel(): Promise<void> {
    await this.page.getByTestId('cancel').click();
  }

  async finish(): Promise<void> {
    await this.page.getByTestId('finish').click();
  }
}
