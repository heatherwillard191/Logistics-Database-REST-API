CREATE INDEX IF NOT EXISTS idx_shipments_customer
ON shipments(customer_id);

CREATE INDEX IF NOT EXISTS idx_shipments_warehouse
ON shipments(warehouse_id);

CREATE INDEX IF NOT EXISTS idx_shipments_carrier
ON shipments(carrier_id);

CREATE INDEX IF NOT EXISTS idx_shipments_status
ON shipments(status);

CREATE INDEX IF NOT EXISTS idx_shipments_created_at
ON shipments(created_at);

CREATE INDEX IF NOT EXISTS idx_inventory_product
ON inventory(product_id);

CREATE INDEX IF NOT EXISTS idx_shipment_items_product
ON shipment_items(product_id);

CREATE INDEX IF NOT EXISTS idx_tracking_events_shipment
ON tracking_events(shipment_id, event_at, event_id);