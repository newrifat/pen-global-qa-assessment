# Test report

| | |
|---|---|
| Date | 23 December 2026 |
| Target | <https://www.saucedemo.com> (live site) and the local login stub |
| Environment | Linux, Node.js 22, Playwright 1.66.1, Chromium 153, headless |
| Result | **26 of 26 passed** |
| Stability | 3 repeats of the whole suite: 78 of 78 passed |

## Conclusion

Products can be added to the cart, and checkout can be completed with the correct total. Two defects were found in checkout. Both let invalid orders through.

## Results

| Area | Tests | Result | Covers |
|---|---|---|---|
| Add to cart | 5 | Passed | one product, several products, from the details page, removing, cart kept after reload |
| Checkout | 4 | Passed | full order with total check, and each of the three required fields |
| Cancel checkout | 2 | Passed | cancelling from each checkout step keeps the cart |
| Agent seed | 1 | Passed | the logged-in starting page used by the QA agents |
| Known defects | 2 | Failed as expected | the two defects below |
| Login API (stub) | 12 | Passed | scenarios API-01 to API-09 |

## Defects

### 1. An order can be placed with an empty cart

- **Suggested severity:** High
- **Steps:** log in as `standard_user`, open the empty cart, choose Checkout, enter any customer details, Continue, Finish.
- **Expected:** checkout is not possible without products.
- **Actual:** the site shows "Thank you for your order!".

### 2. Customer details made only of spaces are accepted

- **Suggested severity:** Medium
- **Steps:** add a product, go to Checkout, enter one space in First Name, Last Name and Zip/Postal Code, then Continue.
- **Expected:** the "is required" error is shown, as it is for empty fields.
- **Actual:** the order moves on to Checkout: Overview.

## Limits

- The API tests ran against a stub written for this project, because there is no real endpoint. They validate the scenarios, not a real service.
- Only desktop Chromium and `standard_user` were covered. Other browsers, mobile and the site's other demo users were not.
- The tax rate is not specified anywhere, so the tests check that the total equals subtotal plus tax, not that the tax itself is right.
