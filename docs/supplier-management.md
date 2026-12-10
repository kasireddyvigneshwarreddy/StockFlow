# supplier management

Supplier records use a unique supplier code and unique email address and store a contact person, phone number, address and status. Active suppliers can be selected for new purchase orders. Inactive suppliers remain available for historical reporting but should not be used for new procurement.

Trim text values and normalize email addresses to lowercase. Validate email format and avoid duplicate supplier codes or addresses. Keep supplier codes stable because purchases reference supplier IDs. When a supplier is no longer used, prefer deactivation over deletion if historical purchases refer to the record.
