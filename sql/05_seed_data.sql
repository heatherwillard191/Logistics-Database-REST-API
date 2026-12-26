INSERT INTO customers (name, email, phone)
VALUES
    ('Oak & River Supply', 'orders@oakriver.example', '555-0101'),
    ('Buckeye Studio', 'shipping@buckeye.example', '555-0102'),
    ('Summit Home Goods', 'orders@summit.example', '555-0103')
ON CONFLICT (email) DO NOTHING;

INSERT INTO warehouses (code, name, city, state)
VALUES
    ('CMH-01', 'Central Ohio Distribution', 'Columbus', 'OH'),
    ('CIN-01', 'Southwest Ohio Distribution', 'Cincinnati', 'OH')
ON CONFLICT (code) DO NOTHING;INSERT INTO carriers (name, service_level)
VALUES
    ('Midwest Freight Demo', 'Ground'),
    ('Parcel Express Demo', 'Two-day')
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (sku, name, weight_kg)
VALUES
    ('BOX-100', 'Shipping Carton', 0.450),
    ('TAPE-200', 'Packing Tape', 0.180),
    ('WRAP-300', 'Protective Wrap', 0.750),
    ('LABEL-400', 'Label Roll', 0.120)
ON CONFLICT (sku) DO NOTHING;