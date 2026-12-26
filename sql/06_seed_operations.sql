INSERT INTO inventory (warehouse_id, product_id, quantity)
SELECT w.warehouse_id, p.product_id, v.quantity
FROM (
    VALUES
        ('CMH-01', 'BOX-100', 120),
        ('CMH-01', 'TAPE-200', 80),
        ('CMH-01', 'WRAP-300', 15),
        ('CMH-01', 'LABEL-400', 200),
        ('CIN-01', 'BOX-100', 45),
        ('CIN-01', 'WRAP-300', 60),
        ('CIN-01', 'LABEL-400', 8)
) AS v(warehouse_code, sku, quantity)
JOIN warehouses w ON w.code = v.warehouse_code
JOIN products p ON p.sku = v.sku
ON CONFLICT (warehouse_id, product_id) DO NOTHING;

INSERT INTO shipments (
    tracking_number,
    customer_id,
    warehouse_id,
    carrier_id,
    destination,
    status
)
SELECT
    v.tracking_number,
    c.customer_id,
    w.warehouse_id,
    ca.carrier_id,
    v.destination,
    v.status
FROM (
    VALUES
        ('LGT-10001', 'orders@oakriver.example',
         'CMH-01', 'Midwest Freight Demo',
         'Dayton, OH', 'pending'),

        ('LGT-10002', 'shipping@buckeye.example',
         'CIN-01', 'Parcel Express Demo',
         'Grove City, OH', 'in_transit'),

        ('LGT-10003', 'orders@summit.example',
         'CMH-01', 'Parcel Express Demo',
         'Cleveland, OH', 'delivered')
) AS v(tracking_number, email, warehouse_code,
       carrier_name, destination, status)
JOIN customers c ON c.email = v.email
JOIN warehouses w ON w.code = v.warehouse_code
JOIN carriers ca ON ca.name = v.carrier_name
ON CONFLICT (tracking_number) DO NOTHING;

INSERT INTO shipment_items (shipment_id, product_id, quantity)
SELECT s.shipment_id, p.product_id, v.quantity
FROM (
    VALUES
        ('LGT-10001', 'BOX-100', 10),
        ('LGT-10001', 'TAPE-200', 5),
        ('LGT-10002', 'WRAP-300', 4),
        ('LGT-10003', 'LABEL-400', 12)
) AS v(tracking_number, sku, quantity)
JOIN shipments s ON s.tracking_number = v.tracking_number
JOIN products p ON p.sku = v.sku
ON CONFLICT (shipment_id, product_id) DO NOTHING;

INSERT INTO tracking_events (shipment_id, status, location, notes)
SELECT s.shipment_id, v.status, v.location, v.notes
FROM (
    VALUES
        ('LGT-10001', 'pending', 'Columbus, OH', 'Shipment created'),
        ('LGT-10002', 'in_transit', 'Cincinnati, OH', 'Carrier picked up shipment'),
        ('LGT-10003', 'delivered', 'Cleveland, OH', 'Shipment delivered')
) AS v(tracking_number, status, location, notes)
JOIN shipments s ON s.tracking_number = v.tracking_number
WHERE NOT EXISTS (
    SELECT 1
    FROM tracking_events e
    WHERE e.shipment_id = s.shipment_id
    AND e.status = v.status
);

