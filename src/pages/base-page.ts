import type { Locator, Page } from '@playwright/test';

/** What every page behind the login shares: the title and the header cart. */
export abstract class BasePage {
  readonly title: Locator;
  readonly cartBadge: Locator;

  constructor(protected readonly page: Page) {
    this.title = page.getByTestId('title');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async openCart(): Promise<void> {
    await this.page.getByTestId('shopping-cart-link').click();
  }

  /** Reads an amount such as "Item total: $39.98" as cents, to avoid floating-point sums. */
  protected async readCents(locator: Locator): Promise<number> {
    const text = await locator.innerText();
    const match = /\$(\d+)\.(\d{2})/.exec(text);
    if (!match) throw new Error(`No dollar amount found in "${text}"`);
    return Number(match[1]) * 100 + Number(match[2]);
  }
}
