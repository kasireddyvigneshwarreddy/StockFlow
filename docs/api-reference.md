# StockFlow API reference

The REST API is mounted under `/api`. Protected endpoints require an `Authorization: Bearer <token>` header returned by login.

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create an account with name, email and password |
| POST | `/auth/login` | Authenticate and return a JWT plus safe user profile |
| GET | `/auth/me` | Return the authenticated user's profile |

## Products

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/products` | List, search, filter and paginate products |
| GET | `/products/categories` | Return the distinct category names |
| GET | `/products/:id` | Read one product |
| POST | `/products` | Create a product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product when it has no linked transaction history |

### Product list query parameters

- `page`: 1-based page number.
- `limit`: page size; defaults to 100 and is capped at 100.
- `search`: partial match against product name or product code.
- `category`: exact category match.
- `stockStatus`: `available`, `low` or `out`.

The low-stock threshold is 10 units: available stock is 10 or more, low stock is greater than zero and below 10, and out of stock is zero.

## Suppliers

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/suppliers` | Search, filter and paginate suppliers |
| GET | `/suppliers/:id` | Read one supplier |
| POST | `/suppliers` | Create a supplier |
| PUT | `/suppliers/:id` | Update supplier details or status |
| DELETE | `/suppliers/:id` | Delete a supplier when it has no linked purchase history |

### Supplier list query parameters

- `page`, `limit`: pagination controls.
- `search`: partial match against supplier name, supplier code, contact person, email or phone.
- `status`: `Active` or `Inactive`.

The list response includes global summary counts for `total`, `active` and `inactive), independent of the current search and page.

## Sales

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/sales` | Search, filter and paginate sales |
| POST | `/sales` | Create a sale and record the stock movement |
| PATCH | `/sales/:id/payment` | Update payment status |

### Sales list query parameters

- `page`, `limit`: pagination controls.
- `search`: partial match against sale code, customer name, customer phone or related product name.
- `paymentStatus`: `Paid`, `Pending` or `Refunded`.

The list response includes global `summary` values: `total`, `paidRevenue`, `pendingPayments` and `paidOrders`.

## Purchases

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/purchases` | Search, filter and paginate purchase orders |
| POST | `/purchases` | Create a purchase order |
| PATCH | `/purchases/:id/status` | Move a purchase through its allowed lifecycle |

### Purchase list query parameters

- `page`, `limit`: pagination controls.
- `search`: partial match against purchase code, supplier name or product name.
- `status`: `Pending`, `Ordered`, `Received` or `Cancelled`.

The list response includes global `summary` values: `total`, `totalValue`, `pendingOrders` and `receivedOrders`.

## Stock

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/stock/history` | Read the inventory movement audit log |
| POST | `/stock/adjust` | Record an inbound or outbound stock adjustment |

### Stock history query parameters

- `page`, `limit`: pagination controls.

Stock adjustments accept `productId`, `type` (`IN` or `OUT`), positive integer `quantity` and `reason`. The history endpoint returns the associated product and pagination metadata.

## Pagination response

Paginated list responses include:

```json
{
  "pagination": {
    "page": 1,
    "limit": 25,
    "total": 80,
    "totalPages": 4
  }
}
```

The API defaults an invalid or missing page to page 1, defaults an invalid or missing limit to 100, and caps larger limits at 100. Endpoint-specific `summary` fields are documented above.

## Response and error conventions

Successful responses use `success: true` and `data`. Validation errors return HTTP 400, unauthenticated requests return 401, missing records return 404, and duplicate or conflicting operations return 409. Some list endpoints also return `pagination` and `summary` metadata.

For exact request-body fields and business rules, consult the matching route and controller under `backend/src/routes` and `backend/src/controllers`.


### JSON request payloads

All `POST`, `PUT` and `PATCH` endpoints require a JSON object as the request body. JSON arrays, strings, numbers and `null` are rejected with HTTP 400. Malformed JSON also returns a sanitized HTTP 400 response. Request bodies larger than 1 MB return HTTP 413. These responses do not include raw parser messages or submitted payload content.


### Stock history filters

The `GET /stock/history` endpoint accepts optional query parameters:

- `type`: filter by `IN` or `OUT` movement.
- `productId`: filter movements for one product.
- `from`, `to`: inclusive calendar-date range in `YYYY-MM-DD` format (UTC).
- `page`, `limit`: pagination controls; totals reflect the filtered result set.

Invalid movement types, malformed dates, and reversed date ranges return HTTP 400. CSV export in the interface exports the currently displayed filtered page.
