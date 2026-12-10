# purchase lifecycle

Purchase records connect a supplier, product, quantity and unit price. The supported statuses are Pending, Ordered, Received and Cancelled. Pending represents a request awaiting ordering; Ordered means the supplier order has been placed; Received means goods have arrived; Cancelled means procurement stopped before receipt.

Creating a Pending or Ordered purchase does not change inventory. Transitioning an eligible purchase to Received increments product stock and writes an IN StockMovement in the same database transaction. Receiving must not be repeated because it would double-count inventory. Verify the supplier is active and the product exists before creating an order. Received and Cancelled are terminal states in the current workflow.
