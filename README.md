
# SpendWise — Personal Expense Tracker

SpendWise is a full-stack personal finance web application
designed to help users track income, manage expenses, visualize
spending patterns, and monitor monthly budgets through a
responsive dashboard.

![Dashboard](screenshots/Dashboard.png)

## Features

- Add, edit, and delete income and expense transactions
- Real-time income, expense, and balance calculations
- Category-wise spending analytics using interactive charts
- Monthly budget management and progress indicators
- Budget warnings and overspending alerts
- Search transactions by description or category
- Filter transactions by type, category, month, and year
- Calendar-based monthly transaction history
- Clear transaction history with confirmation
- Persistent SQLite database storage
- Responsive dark-themed user interface
- Client-side and server-side data validation
- Parameterized SQL queries

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | SQLite, better-sqlite3 |
| Data Visualization | Chart.js |
| Version Control | Git, GitHub |

## Architecture

```mermaid
flowchart TD
    A[User] --> B[Frontend Dashboard]
    B <-->|HTTP Requests and JSON| C[Express REST API]
    C <-->|Parameterized SQL Queries| D[(SQLite Database)]
    B --> E[Chart.js Analytics]
```

The frontend communicates with the Express backend through
REST-style API endpoints. The backend validates incoming
data and performs database operations using SQLite.

The frontend dynamically updates the dashboard using
asynchronous JavaScript and DOM manipulation.

Financial amounts are stored as integer paise to reduce
floating-point precision errors.

## Screenshots

### Transaction Management

![Add Transaction](screenshots/add-transaction.png)

### Monthly Transaction Filtering

![Monthly Filter](screenshots/monthly-filter.png)

### Budget and Overspending Warnings

![Budget Warning](screenshots/budget-warning.png)

### Responsive Mobile Layout

<img src="screenshots/mobile-view.png"
     alt="SpendWise Mobile View" width="300">

All screenshots use fictional demonstration data.

## Getting Started

### Prerequisites

- A supported Node.js version (LTS recommended)
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/saptarshisaha07/SpendWise.git
   ```

2. Navigate to the project directory:

   ```bash
   cd SpendWise
   ```

3. Install dependencies:

   ```bash
   npm ci
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open the application in your browser:

   http://localhost:3000

The SQLite database and required tables are automatically
created when the server starts for the first time.

No external database server or API key is required.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check server status |
| GET | /api/transactions | Retrieve all transactions |
| GET | /api/transactions/:id | Retrieve one transaction |
| POST | /api/transactions | Create a transaction |
| PUT | /api/transactions/:id | Update a transaction |
| DELETE | /api/transactions/:id | Delete one transaction |
| DELETE | /api/transactions | Clear transaction history |
| GET | /api/budget | Retrieve monthly budget |
| PUT | /api/budget | Update monthly budget |

## Project Structure

```text
SpendWise/
├── public/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── favicon.svg
├── screenshots/
├── database.js
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Database Design

### Transactions

- id (Primary Key)
- description
- amount_paise
- type
- category
- date

### Budget

- id (Primary Key)
- amount_paise

## Security and Data Integrity

- Server-side input validation
- Parameterized SQL statements
- Database constraints
- Safe DOM rendering using textContent
- Confirmation before clearing transaction history
- Local database excluded from version control

## Current Limitations

SpendWise is currently a local, single-user application.

The financial summary displays all-time totals, while
spending analytics and budget calculations use the current
month's transactions.

The monthly budget is a recurring spending limit rather
than a separate historical budget for each month.

Authentication and multi-user data isolation are not
implemented in the current version.

## Future Improvements

- User authentication
- Multiple user accounts
- CSV transaction export
- Historical spending analytics
- Month-specific budgets
- Recurring transactions
- Light and dark theme switching
- Cloud deployment

## Learning Outcomes

This project was developed to gain practical experience in:

- Full-stack web development
- REST API design and CRUD operations
- Relational databases and SQL
- Asynchronous JavaScript
- DOM manipulation and dynamic rendering
- Responsive web design
- Data aggregation and visualization
- Git and version control

## Author

**Saptarshi Saha**

B.Tech Computer Science and Engineering (AI & ML)

GitHub: https://github.com/saptarshisaha07

Built as a personal learning project with AI-assisted
development.
