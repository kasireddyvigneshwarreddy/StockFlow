# data dictionary

Product stores productCode (unique), name, category, price and stock. Supplier stores supplierCode (unique), name, contact, email (unique), phone, address and status. Purchase links one Supplier and one Product and stores purchaseCode, quantity, unitPrice, totalAmount, status and purchaseDate. Sale links one Product and stores saleCode, customer details, quantity, unitPrice, totalAmount and paymentStatus. StockMovement links one Product and records type, quantity, previousStock, newStock, reason and createdAt. User stores name, unique email, passwordHash, role and timestamps.

A product can have many purchases, sales and stock movements. A supplier can have many purchases. StockMovement is the audit record for inventory changes. The Prisma schema at backend/prisma/schema.prisma is authoritative; update this reference whenever model fields or relationships change.

## Inventory status rules

The application uses one low-stock threshold of 10 units across backend inventory filters, dashboard counts, product status labels and low-stock alerts.

- **Out of stock:** quantity is 0.
- **Low stock:** quantity is greater than 0 and less than 10.
- **Available:** quantity is 10 or more.

Keep the backend value in `backend/src/config/inventory.js` and the matching frontend value in `frontend/src/constants/inventory.js` synchronized when the business threshold changes.
