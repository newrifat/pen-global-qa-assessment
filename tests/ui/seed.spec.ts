import { expect, test } from '../../src/fixtures/ui';

/** Starting point for the QA agents: a logged-in page on the product list, with an empty cart. */
test('seed', async ({ inventoryPage }) => {
  await expect(inventoryPage.title).toHaveText('Products');
  await expect(inventoryPage.cartBadge).toBeHidden();
});
