/** Public demo credentials, printed on the SauceDemo login page. */
export const standardUser = { username: 'standard_user', password: 'secret_sauce' };

export interface Product {
  name: string;
  priceInCents: number;
}

export const products = {
  backpack: { name: 'Sauce Labs Backpack', priceInCents: 2999 },
  bikeLight: { name: 'Sauce Labs Bike Light', priceInCents: 999 },
  onesie: { name: 'Sauce Labs Onesie', priceInCents: 799 },
} satisfies Record<string, Product>;

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customer: Customer = { firstName: 'Test', lastName: 'Customer', postalCode: '12345' };
