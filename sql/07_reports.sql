CREATE OR REPLACE VIEW shipment_summary AS
SELECT
    s.*,
    c.name AS customer_name,
    w.code AS warehouse_code,
    ca.name AS carrier_name,
    COALESCE(i.total_units, 0) AS total_units
FROM shipments s
JOIN customers c USING (customer_id)
JOIN warehouses w USING (warehouse_id)
JOIN carriers ca USING (carrier_id)
LEFT JOIN (
    SELECT shipment_id, SUM(quantity) AS total_units
    FROM shipment_items
    GROUP BY shipment_id
) i USING (shipment_id);

-- Report 1: Count shipments by status

SELECT
    status,
    COUNT(*) AS shipment_count
FROM shipments
GROUP BY status
ORDER BY status;

-- Report 2: List outstanding shipments

SELECT
    tracking_number,
    customer_name,
    warehouse_code,
    destination,
    status,
    total_units
FROM shipment_summary
WHERE status NOT IN ('delivered', 'cancelled')
ORDER BY created_at;

-- Report 3: Find inventory requiring attention

SELECT
    w.code AS warehouse,
    p.sku,
    p.name AS product,
    i.quantity
FROM inventory i
JOIN warehouses w USING (warehouse_id)
JOIN products p USING (product_id)
WHERE i.quantity <= 20
ORDER BY i.quantity;

-- Report 4: Carrier delivery completion rate

SELECT
    ca.name AS carrier,
    COUNT(s.shipment_id) AS total_shipments,
    COUNT(s.shipment_id) FILTER (
        WHERE s.status = 'delivered'
    ) AS delivered_shipments,
    ROUND(
        100.0 * COUNT(s.shipment_id) FILTER (
            WHERE s.status = 'delivered'
        ) / NULLIF(COUNT(s.shipment_id), 0),
        2
    ) AS delivered_percentage
FROM carriers ca
LEFT JOIN shipments s
    ON ca.carrier_id = s.carrier_id
    AND s.status <> 'cancelled'
GROUP BY ca.carrier_id, ca.name
ORDER BY delivered_percentage DESC NULLS LAST;

