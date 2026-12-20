# Test cases: SauceDemo (UI) and Restful-Booker (API)

Notes for the agent
- Expected values below come from public knowledge of these demo apps.
  Before writing each test, confirm the real labels, messages, URLs and status codes
  with the Playwright MCP tools and assert what you observe.
- Tags: S = @smoke, R = @regression, A = @api.
- Priority: P1 = critical, P2 = important, P3 = nice to have.

---

## Part 1. SauceDemo UI (https://www.saucedemo.com)

Test users (password for all: `secret_sauce`): `standard_user`, `locked_out_user`,
`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`.

### Login (LOG)
| ID | Scenario | Steps | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| LOG-01 | Login with valid credentials | Enter `standard_user` / `secret_sauce`, click Login | URL contains `/inventory.html`; product list is visible | P1 | S |
| LOG-02 | Locked-out user | Login as `locked_out_user` | Error message says the user has been locked out; stays on login page | P1 | R |
| LOG-03 | Wrong password | `standard_user` with a wrong password | Error says username and password do not match any user | P1 | R |
| LOG-04 | Unknown username | Enter a username that does not exist | Same "do not match" error | P2 | R |
| LOG-05 | Empty username | Leave username empty, enter a password | Error says username is required | P2 | R |
| LOG-06 | Empty password | Enter a username, leave password empty | Error says password is required | P2 | R |
| LOG-07 | Both fields empty | Click Login with nothing entered | Username is required error | P3 | R |
| LOG-08 | Dismiss error | Trigger an error, click the error close (x) button | Error message disappears | P3 | R |
| LOG-09 | Direct URL access when logged out | Open `/inventory.html` without logging in | Redirected to login with an error about needing to log in first | P2 | R |
| LOG-10 | Logout | Log in, open the menu, click Logout | Returned to the login page; session ended | P1 | S |
| LOG-11 | Session after logout | After logout, press browser Back | Inventory page is not accessible | P3 | R |

### Product list and sorting (INV)
| ID | Scenario | Steps | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| INV-01 | Products displayed | Log in as `standard_user` | 6 products shown, each with name, description, price, image and Add to cart | P1 | S |
| INV-02 | Sort by name A to Z | Choose "Name (A to Z)" | Names are in ascending alphabetical order | P2 | R |
| INV-03 | Sort by name Z to A | Choose "Name (Z to A)" | Names are in descending alphabetical order | P2 | R |
| INV-04 | Sort by price low to high | Choose "Price (low to high)" | Prices are in ascending order | P2 | R |
| INV-05 | Sort by price high to low | Choose "Price (high to low)" | Prices are in descending order | P2 | R |
| INV-06 | Open product details | Click a product name | Details page shows the same name, description and price | P2 | R |
| INV-07 | Back from details | Click "Back to products" | Returns to the product list | P3 | R |
| INV-08 | Problem user images | Log in as `problem_user` | Record whether all products show distinct, correct images (expected defect: images are wrong) | P3 | R |

### Cart (CART)
| ID | Scenario | Steps | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| CART-01 | Add one item | Click Add to cart on a product | Button changes to Remove; cart badge shows 1 | P1 | S |
| CART-02 | Add multiple items | Add three different products | Badge shows 3 | P2 | R |
| CART-03 | Remove from product list | Click Remove on an added product | Badge decreases; button returns to Add to cart | P2 | R |
| CART-04 | View cart contents | Add items, open the cart | Cart lists the exact items, quantities and prices added | P1 | S |
| CART-05 | Remove from cart page | Click Remove in the cart | Item disappears; badge updates | P2 | R |
| CART-06 | Cart persists across pages | Add an item, navigate to product details and back | Item remains in the cart; badge unchanged | P3 | R |
| CART-07 | Continue shopping | Click Continue Shopping in the cart | Returns to the product list | P3 | R |
| CART-08 | Empty cart | Open the cart with nothing added | No items are listed; badge is not shown | P3 | R |

### Checkout (CHK)
| ID | Scenario | Steps | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| CHK-01 | Complete purchase (end to end) | Log in, add an item, open the cart, Checkout, enter first name, last name, postal code, Continue, Finish | Confirmation page shows a "Thank you for your order" message; cart is empty | P1 | S |
| CHK-02 | Missing first name | Leave first name empty, Continue | Error says first name is required | P1 | R |
| CHK-03 | Missing last name | Leave last name empty, Continue | Error says last name is required | P2 | R |
| CHK-04 | Missing postal code | Leave postal code empty, Continue | Error says postal code is required | P2 | R |
| CHK-05 | Cancel on information step | Click Cancel | Returns to the cart with items intact | P3 | R |
| CHK-06 | Order overview totals | Reach the overview with 2 items | Item total equals the sum of prices; total equals item total plus tax | P1 | R |
| CHK-07 | Cancel on overview step | Click Cancel on the overview | Returns to the product list | P3 | R |
| CHK-08 | Back home after order | Click Back Home on the confirmation page | Returns to the product list with an empty cart | P3 | R |
| CHK-09 | Checkout with empty cart | Open checkout with nothing in the cart | Record the behavior (the app may allow it, which would be a defect to report) | P3 | R |

### Other (MISC)
| ID | Scenario | Steps | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| MISC-01 | Reset app state | Add items, menu, Reset App State | Cart badge clears, but added products remain marked Remove (known defect) | P3 | R |
| MISC-02 | Footer social links | Check the Twitter, Facebook and LinkedIn links | Links have the expected targets (check `href`, do not follow external pages) | P3 | R |
| MISC-03 | Performance glitch user | Log in as `performance_glitch_user` | Login still succeeds; measure the delay and assert it stays under a stated limit | P3 | R |

---

## Part 2. Restful-Booker API (https://restful-booker.herokuapp.com)

Default credentials for the auth call (published on the API docs page): username `admin`, password `password123`.
Requests that change data need the token from auth, sent as a `Cookie: token=<token>` header
(or `Authorization: Basic ...`). Send `Content-Type: application/json` and `Accept: application/json`.

### Health and auth (AUTH)
| ID | Scenario | Request | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| AUTH-01 | Health check | `GET /ping` | Success status (the API returns 201 Created) | P2 | A, S |
| AUTH-02 | Create token with valid credentials | `POST /auth` with admin credentials | 200; response contains a non-empty `token` | P1 | A, S |
| AUTH-03 | Wrong password | `POST /auth` with a bad password | No token returned; response contains a "Bad credentials" reason | P1 | A, R |
| AUTH-04 | Missing credentials | `POST /auth` with an empty body | No token returned | P3 | A, R |

### Read bookings (GET)
| ID | Scenario | Request | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| GET-01 | List all booking IDs | `GET /booking` | 200; array of objects with `bookingid` | P1 | A, S |
| GET-02 | Get a booking by ID | Create a booking, then `GET /booking/{id}` | 200; fields match what was created | P1 | A, S |
| GET-03 | Non-existent ID | `GET /booking/0` (or a very large ID) | 404 Not Found | P2 | A, R |
| GET-04 | Filter by first name | `GET /booking?firstname=<name of a booking you created>` | The new booking's ID is in the result | P2 | A, R |
| GET-05 | Filter by last name | `GET /booking?lastname=<name>` | The new booking's ID is in the result | P2 | A, R |
| GET-06 | Filter by check-in date | `GET /booking?checkin=<date>` | Result contains bookings on or after that date | P3 | A, R |
| GET-07 | Filter matches nothing | `GET /booking?firstname=NoSuchPerson123` | 200 and an empty array | P3 | A, R |

### Create booking (POST)
| ID | Scenario | Request | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| POST-01 | Create with valid data | `POST /booking` with firstname, lastname, totalprice, depositpaid, bookingdates (checkin, checkout), additionalneeds | 200; response has `bookingid` and a `booking` object matching the input | P1 | A, S |
| POST-02 | Created booking is retrievable | Create, then `GET /booking/{bookingid}` | Returned data matches what was sent | P1 | A, R |
| POST-03 | Without optional field | Omit `additionalneeds` | Record the behavior and assert the observed result | P3 | A, R |
| POST-04 | Missing required field | Omit `firstname` | Error status (the API may respond 500, which would be a defect to note) | P2 | A, R |
| POST-05 | Wrong data type | Send `totalprice` as text | Error status or rejected value; record actual behavior | P3 | A, R |
| POST-06 | Invalid JSON | Send malformed JSON | Error status | P3 | A, R |

### Update booking (PUT and PATCH)
| ID | Scenario | Request | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| PUT-01 | Full update with token | `PUT /booking/{id}` with a full body and valid token | 200; response shows the updated fields | P1 | A, S |
| PUT-02 | Update without token | `PUT /booking/{id}` with no token | 403 Forbidden; booking unchanged | P1 | A, R |
| PUT-03 | Update with invalid token | `PUT /booking/{id}` with a made-up token | 403 Forbidden | P2 | A, R |
| PUT-04 | Update non-existent booking | `PUT /booking/0` with valid token | Error status (405 or 404; assert the observed value) | P3 | A, R |
| PATCH-01 | Partial update | `PATCH /booking/{id}` with only `firstname` | 200; that field changes, the others are unchanged | P1 | A, R |
| PATCH-02 | Partial update without token | `PATCH /booking/{id}` with no token | 403 Forbidden | P2 | A, R |

### Delete booking (DEL)
| ID | Scenario | Request | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| DEL-01 | Delete with token | `DELETE /booking/{id}` with valid token | Success status (the API returns 201 Created) | P1 | A, S |
| DEL-02 | Deleted booking is gone | After DEL-01, `GET /booking/{id}` | 404 Not Found | P1 | A, R |
| DEL-03 | Delete without token | `DELETE /booking/{id}` with no token | 403 Forbidden; booking still exists | P1 | A, R |
| DEL-04 | Delete non-existent booking | `DELETE /booking/{already-deleted-id}` | Error status (405 or 404; assert the observed value) | P3 | A, R |

### End-to-end API flow (E2E)
| ID | Scenario | Steps | Expected result | Priority | Tag |
|---|---|---|---|---|---|
| E2E-01 | Booking lifecycle | Auth, create booking, get it, update it, patch it, delete it, confirm 404 | Every step returns the expected status and data | P1 | A, S |

---

## Summary
- SauceDemo UI: 11 login, 8 product, 8 cart, 9 checkout and 3 other = 39 test cases
- Restful-Booker API: 4 auth, 7 read, 6 create, 6 update, 4 delete and 1 end-to-end = 28 test cases
- Smoke set (S): LOG-01, LOG-10, INV-01, CART-01, CART-04, CHK-01, AUTH-01, AUTH-02, GET-01, GET-02, POST-01, PUT-01, DEL-01, E2E-01

## Data and environment notes
- Both sites are shared public demos. Create bookings with unique names (include a timestamp)
  and clean up the bookings you create. Do not rely on existing data.
- Restful-Booker resets periodically, so never depend on a fixed booking ID.
- Keep parallel workers low to avoid overloading the free servers.
