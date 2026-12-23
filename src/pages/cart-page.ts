import type { Locator, Page } from '@playwright/test';
import type { Product } from '../data/test-data';
import { BasePage } from './base-page';

export class CartPage extends BasePage {
  readonly items: Locator;
  readonly itemNames: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
  }

  item(product: Product): Locator {
    return this.items.filter({ has: this.itemNames.getByText(product.name, { exact: true }) });
  }

  quantity(product: Product): Locator {
    return this.item(product).getByTestId('item-quantity');
  }

  price(product: Product): Promise<number> {
    return this.readCents(this.item(product).getByTestId('inventory-item-price'));
  }

  async remove(product: Product): Promise<void> {
    await this.item(product).getByRole('button', { name: 'Remove' }).click();
  }

  async checkout(): Promise<void> {
    await this.page.getByTestId('checkout').click();
  }
}
