// spec: specs/checkout-cancel.plan.md
// seed: tests/ui/seed.spec.ts
import { products } from '../../../src/data/test-data';
import { expect, test } from '../../../src/fixtures/ui';

const { backpack } = products;

test.describe('Cancel checkout', () => {
  test('cancelling customer information returns to the cart', async ({ inventoryPage, cartPage, checkoutPage }) => {
    // 1. Add 'Sauce Labs Backpack' to the cart
    await inventoryPage.addToCart(backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // 2. Open the cart and click 'Checkout'
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');

    // 3. Click 'Cancel'
    await checkoutPage.cancel();
    await expect(cartPage.title).toHaveText('Your Cart');
    await expect(cartPage.itemNames).toHaveText([backpack.name]);
  });
});
