CREATE TABLE shipment_items (
    shipment_id INTEGER NOT NULL REFERENCES shipments(shipment_id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(product_id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (shipment_id, product_id)
);

CREATE TABLE tracking_events (
    event_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shipment_id INTEGER NOT NULL REFERENCES shipments(shipment_id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL CHECK (status IN (
        'pending',
        'packed',
        'in_transit',
        'delivered',
        'cancelled'
    )),
    location VARCHAR(250),
    notes TEXT,
    event_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

