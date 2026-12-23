# Cancel checkout

## Application Overview

SauceDemo is a demo shop. Checkout has two pages with a Cancel button: Your Information and Overview. Cancelling must never place an order or lose the cart.

## Test Scenarios

### 1. Cancel checkout

**Seed:** `tests/ui/seed.spec.ts`

#### 1.1. cancelling customer information returns to the cart

**File:** `tests/ui/checkout-cancel/cancel-information.spec.ts`

**Steps:**
  1. Add 'Sauce Labs Backpack' to the cart
    - expect: The cart badge shows 1
  2. Open the cart and click 'Checkout'
    - expect: The title is 'Checkout: Your Information'
  3. Click 'Cancel'
    - expect: The title is 'Your Cart'
    - expect: The cart still lists 'Sauce Labs Backpack'

#### 1.2. cancelling the overview returns to the products and keeps the cart

**File:** `tests/ui/checkout-cancel/cancel-overview.spec.ts`

**Steps:**
  1. Add 'Sauce Labs Backpack' to the cart, open the cart and click 'Checkout'
    - expect: The title is 'Checkout: Your Information'
  2. Fill in first name, last name and postal code, then click 'Continue'
    - expect: The title is 'Checkout: Overview'
  3. Click 'Cancel'
    - expect: The title is 'Products'
    - expect: The cart badge still shows 1
