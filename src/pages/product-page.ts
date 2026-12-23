import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class ProductPage extends BasePage {
  readonly backButton: Locator;
  readonly name: Locator;

  constructor(page: Page) {
    super(page);
    this.backButton = page.getByTestId('back-to-products');
    this.name = page.getByTestId('inventory-item-name');
  }

  async addToCart(): Promise<void> {
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
  }
}
