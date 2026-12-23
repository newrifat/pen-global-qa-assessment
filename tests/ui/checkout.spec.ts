import { customer, products } from '../../src/data/test-data';
import { expect, test } from '../../src/fixtures/ui';

const { backpack, bikeLight, onesie } = products;

test.describe('Checkout', () => {
  test('completes an order and charges the right total', { tag: '@smoke' }, async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    const order = [backpack, bikeLight, onesie];
    await inventoryPage.addToCart(...order);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    await checkoutPage.submitInformation(customer);

    await expect(checkoutPage.title).toHaveText('Checkout: Overview');
    await expect(checkoutPage.overviewItemNames).toHaveText(order.map((p) => p.name));
    const { subtotal, tax, total } = await checkoutPage.amounts();
    expect(subtotal).toBe(order.reduce((sum, p) => sum + p.priceInCents, 0));
    expect(tax).toBeGreaterThan(0);
    expect(total).toBe(subtotal + tax);

    await checkoutPage.finish();
    await expect(checkoutPage.title).toHaveText('Checkout: Complete!');
    await expect(checkoutPage.confirmation).toHaveText('Thank you for your order!');
    await expect(checkoutPage.cartBadge).toBeHidden();
  });

  const requiredFields = [
    { field: 'firstName', message: 'Error: First Name is required' },
    { field: 'lastName', message: 'Error: Last Name is required' },
    { field: 'postalCode', message: 'Error: Postal Code is required' },
  ] as const;
  for (const { field, message } of requiredFields) {
    test(`rejects customer information without ${field}`, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(backpack);
      await inventoryPage.openCart();
      await cartPage.checkout();

      await checkoutPage.submitInformation({ ...customer, [field]: '' });

      await expect(checkoutPage.error).toHaveText(message);
      await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    });
  }
});

/**
 * These describe the CORRECT behaviour, which the site does not have today. `test.fail` makes
 * Playwright expect the failure, so the suite stays green. If the site is fixed, the test is
 * reported as "expected to fail, but passed": then remove `.fail`.
 */
test.describe('Known defects', () => {
  test.fail('an empty cart cannot be checked out', async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(0);

    // Try to order, and record whether it worked. Being stopped at any step counts as not accepted,
    // so this reports a fix wherever the site adds the check.
    const tryToOrder = async () => {
      await cartPage.checkout();
      await checkoutPage.submitInformation(customer);
      await checkoutPage.finish();
      await checkoutPage.confirmation.waitFor();
    };
    const orderAccepted = await tryToOrder().then(
      () => true,
      () => false,
    );

    expect(orderAccepted, 'an order without products must not be accepted').toBe(false);
  });

  test.fail('whitespace-only customer information is rejected', async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart(backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.submitInformation({ firstName: ' ', lastName: ' ', postalCode: ' ' });

    await expect(checkoutPage.error, 'blank customer details must be rejected').toBeVisible();
  });
});
