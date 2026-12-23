// spec: specs/checkout-cancel.plan.md
// seed: tests/ui/seed.spec.ts
import { customer, products } from '../../../src/data/test-data';
import { expect, test } from '../../../src/fixtures/ui';

const { backpack } = products;

test.describe('Cancel checkout', () => {
  test('cancelling the overview returns to the products and keeps the cart', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    // 1. Add 'Sauce Labs Backpack' to the cart, open the cart and click 'Checkout'
    await inventoryPage.addToCart(backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');

    // 2. Fill in first name, last name and postal code, then click 'Continue'
    await checkoutPage.submitInformation(customer);
    await expect(checkoutPage.title).toHaveText('Checkout: Overview');

    // 3. Click 'Cancel'
    await checkoutPage.cancel();
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
