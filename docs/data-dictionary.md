# data dictionary

Product stores productCode (unique), name, category, price and stock. Supplier stores supplierCode (unique), name, contact, email (unique), phone, address and status. Purchase links one Supplier and one Product and stores purchaseCode, quantity, unitPrice, totalAmount, status and purchaseDate. Sale links one Product and stores saleCode, customer details, quantity, unitPrice, totalAmount and paymentStatus. StockMovement links one Product and records type, quantity, previousStock, newStock, reason and createdAt. User stores name, unique email, passwordHash, role and timestamps.

A product can have many purchases, sales and stock movements. A supplier can have many purchases. StockMovement is the audit record for inventory changes. The Prisma schema at backend/prisma/schema.prisma is authoritative; update this reference whenever model fields or relationships change.
