import type { Locator } from '@playwright/test';
import type { Product } from '../data/test-data';
import { BasePage } from './base-page';

export class InventoryPage extends BasePage {
  private card(product: Product): Locator {
    return this.page
      .getByTestId('inventory-item')
      .filter({ has: this.page.getByTestId('inventory-item-name').getByText(product.name, { exact: true }) });
  }

  removeButton(product: Product): Locator {
    return this.card(product).getByRole('button', { name: 'Remove' });
  }

  async addToCart(...items: Product[]): Promise<void> {
    for (const item of items) await this.card(item).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openDetails(product: Product): Promise<void> {
    await this.card(product).getByTestId('inventory-item-name').click();
  }
}
