
# Logistics Database & REST API

## Project Overview

A relational logistics management database and REST API built with PostgreSQL, Node.js, and Express.js.

The application manages customers, warehouses, carriers, products, inventory, shipments, and shipment tracking history. It also provides business reporting endpoints for inventory monitoring, shipment status, and carrier delivery performance.

## Technologies

- PostgreSQL
- SQL
- Node.js
- Express.js
- JavaScript
- REST API
- Docker
- Git and GitHub
- Node.js Test Runner

## Key Features

- Eight relational database tables
- Primary and foreign key relationships
- Database integrity constraints and indexes
- Unique shipment tracking numbers
- Transactional shipment creation
- Shipment lifecycle management
- Warehouse inventory updates
- Automated shipment tracking history
- Business intelligence reports
- Parameterized SQL queries
- Input validation and error handling
- 18 successfully passed automated API tests

## Database Architecture

```mermaid
erDiagram
    CUSTOMERS ||--o{ SHIPMENTS : requests
    WAREHOUSES ||--o{ SHIPMENTS : dispatches
    CARRIERS ||--o{ SHIPMENTS : transports
    WAREHOUSES ||--o{ INVENTORY : stores
    PRODUCTS ||--o{ INVENTORY : stocked_as
    SHIPMENTS ||--|{ SHIPMENT_ITEMS : contains
    PRODUCTS ||--o{ SHIPMENT_ITEMS : included_in
    SHIPMENTS ||--o{ TRACKING_EVENTS : tracks
```

### Database Tables

| Table | Description |
|---|---|
| customers | Customer contact information |
| warehouses | Distribution center locations |
| carriers | Transportation providers |
| products | Product catalog |
| inventory | Warehouse product quantities |
| shipments | Shipment records and current status |
| shipment_items | Products associated with shipments |
| tracking_events | Shipment tracking history |

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | /customers | Retrieve customers |
| GET | /warehouses | Retrieve warehouses |
| GET | /carriers | Retrieve carriers |
| GET | /products | Retrieve products |
| GET | /inventory | Retrieve inventory |
| GET | /shipments | Retrieve shipments |
| GET | /shipments/:id | Retrieve individual shipment |
| GET | /tracking/:trackingNumber | Retrieve tracking history |
| POST | /shipments | Create a shipment |
| PATCH | /shipments/:id/status | Update shipment status |
| PUT | /inventory/:warehouseId/:productId | Update inventory |
| GET | /reports/shipment-status | Shipment status report |
| GET | /reports/low-stock | Low inventory report |
| GET | /reports/carrier-performance | Carrier completion report |
| GET | /reports/outstanding-shipments | Outstanding shipments |

Additional server endpoints:

- GET /
- GET /health

## Shipment Lifecycle

```mermaid
flowchart LR
    A[Pending] --> B[Packed]
    B --> C[In Transit]
    C --> D[Delivered]
    A --> E[Cancelled]
    B --> E
```

## Project Structure

```text
Logistics-Database-REST-API/
├── sql/
│   ├── 01_schema.sql
│   ├── 02_reference_tables.sql
│   ├── 03_operations_tables.sql
│   ├── 04_shipment_details.sql
│   ├── 05_seed_data.sql
│   ├── 06_seed_operations.sql
│   ├── 07_reports.sql
│   └── 08_indexes.sql
├── src/
│   ├── db.js
│   ├── routes.js
│   └── server.js
├── test/
│   └── api.test.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation

Requirements:

- Node.js 22 or newer recommended
- npm
- Docker
- Git

Clone the repository:

```bash
git clone https://github.com/heatherwillard191/Logistics-Database-REST-API.git
cd Logistics-Database-REST-API
npm ci
```

Create a new local PostgreSQL container:

```bash
docker run --name logistics-db \
-e POSTGRES_USER=logistics \
-e POSTGRES_PASSWORD=logistics_dev_password \
-e POSTGRES_DB=logistics \
-p 127.0.0.1:5432:5432 \
-v logistics-db-data:/var/lib/postgresql/data \
-d postgres:16
```

Create the environment file:

```bash
cp .env.example .env
```

Configure the `.env` file with your local database connection:

```env
PORT=3000
DATABASE_URL=postgresql://logistics:logistics_dev_password@localhost:5432/logistics
```

The example password is for local demonstration only. Never commit real credentials.

Wait until PostgreSQL is ready:

```bash
docker exec logistics-db pg_isready -U logistics -d logistics
```

Initialize a fresh, empty database by executing the SQL files in numerical order:

```bash
for file in sql/*.sql; do
    docker exec -i logistics-db psql \
    -U logistics -d logistics \
    -v ON_ERROR_STOP=1 \
    --single-transaction < "$file" || break
done
```

For an existing initialized database, do not rerun the table creation scripts. Start its existing container instead:

```bash
docker start logistics-db
```

Start the application:

```bash
npm start
```

## Testing

With the database and API server running, open another terminal:

```bash
npm test
```

Verified test results:

- Total tests: 18
- Passed: 18
- Failed: 0

Tests cover server health, database connectivity, data retrieval, tracking, reporting, and invalid request handling.

## Skills Demonstrated

- Relational database design
- SQL query development
- Data integrity and normalization
- Backend application development
- REST API development
- Database transactions
- Business logic implementation
- Data analysis and reporting
- Automated testing
- Version control
- Technical documentation

## Future Improvements

- Authentication and role-based access
- Logistics dashboard frontend
- Automated inventory reservations and deductions
- Pagination and advanced search
- Third-party carrier integrations
- Production deployment
- Expanded integration and concurrency testing

## Author

Heather Willard

Developed as a personal portfolio project demonstrating database development, backend engineering, and logistics data analysis.
