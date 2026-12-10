# stock lifecycle

Stock movements record inventory changes with a direction, quantity, previous stock, new stock and a reason. IN movements increase stock, such as a received purchase. OUT movements decrease stock, such as a sale or manual stock adjustment. The Product stock value is the current balance; StockMovement records are the audit trail.

The stock update and movement record must be written in the same database transaction. If either write fails, the transaction should roll back. To investigate a mismatch, review movements in chronological order, compare previous/new stock values, and reconcile against sales and received purchases. Correct a discrepancy with a documented adjustment rather than editing historical movement rows. Never allow an OUT movement to make stock negative.
