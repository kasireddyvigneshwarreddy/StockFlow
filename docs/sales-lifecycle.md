# sales lifecycle

A sale records customer details, a product, quantity, unit price and payment status. When a sale is created, the backend validates the request, confirms sufficient inventory, deducts stock, creates the Sale record and writes an OUT StockMovement. These writes belong in one database transaction so a partial sale cannot leave inventory and the audit history inconsistent.

Payment statuses currently include Pending, Paid and Refunded. Changing payment status does not automatically restore inventory. A physical return should be represented by an explicit stock IN movement with a traceable reason. Reconcile sale quantities with their stock movement records when investigating inventory differences.
