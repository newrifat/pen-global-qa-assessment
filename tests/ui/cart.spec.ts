import { products } from '../../src/data/test-data';
import { expect, test } from '../../src/fixtures/ui';

const { backpack, bikeLight } = products;

test.describe('Add to cart', () => {
  test('adds one product from the product list', { tag: '@smoke' }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(backpack);

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();

    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([backpack.name]);
    await expect(cartPage.quantity(backpack)).toHaveText('1');
    expect(await cartPage.price(backpack)).toBe(backpack.priceInCents);
  });

  test('adds several products and lists each one in the cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(backpack, bikeLight);

    await expect(inventoryPage.cartBadge).toHaveText('2');
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);
  });

  test('adds a product from its details page', async ({ inventoryPage, productPage, cartPage }) => {
    await inventoryPage.openDetails(bikeLight);
    // The product list uses the same name element, so wait until the details page has replaced it.
    await expect(productPage.backButton).toBeVisible();
    await expect(productPage.name).toHaveText(bikeLight.name);
    await productPage.addToCart();

    await expect(productPage.cartBadge).toHaveText('1');
    await productPage.openCart();
    await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
  });

  test('removes a product and keeps the others', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(backpack, bikeLight);
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(2);

    await cartPage.remove(backpack);

    await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('keeps the cart after a page reload', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addToCart(backpack);
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([backpack.name]);

    await page.reload();

    await expect(cartPage.itemNames).toHaveText([backpack.name]);
  });
});
