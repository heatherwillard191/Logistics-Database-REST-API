CREATE TABLE inventory (
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(warehouse_id),
    product_id INTEGER NOT NULL REFERENCES products(product_id),
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (warehouse_id, product_id)
);

CREATE TABLE shipments (
    shipment_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tracking_number VARCHAR(80) NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(warehouse_id),
    carrier_id INTEGER NOT NULL REFERENCES carriers(carrier_id),
    destination VARCHAR(500) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'packed',
            'in_transit',
            'delivered',
            'cancelled'
        )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);