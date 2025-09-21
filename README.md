# ZenKakeibo - Budget Tracking App

ZenKakeibo is a cross-platform budgeting app inspired by the Japanese Kakeibo method. This web MVP provides essential budgeting features with a clean, modern interface built with Bootstrap 5 and Chart.js.

## Features

### Implemented (Web MVP)
- **Dashboard**: Overview with income, expenses, and savings visualization
- **Authentication**: User registration and login with JWT tokens
- **Charts**:
  - Doughnut chart for monthly expenses by category
  - Bar chart for income vs expenses comparison
  - Line chart for savings goal progress
- **Recent Transactions**: Table showing latest expenses
- **Responsive Design**: Bootstrap 5 mobile-friendly interface

### Architecture
- **Backend**: Node.js with Express
- **Database**: SQLite with structured schema
- **Frontend**: Bootstrap 5 + Chart.js
- **Authentication**: JWT-based sessions

## Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start Application**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

4. **Access Application**
   - Open browser to `http://localhost:3000`
   - Register a new account or login

## Project Structure

```
kakeibo/
├── backend/
│   ├── models/
│   │   └── database.js      # SQLite database setup
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── expenses.js      # Expense management
│   │   ├── incomes.js       # Income management
│   │   ├── budgets.js       # Budget tracking
│   │   ├── goals.js         # Savings goals
│   │   └── reports.js       # Dashboard data
│   ├── middleware/
│   │   └── auth.js          # JWT authentication
│   └── server.js            # Express server
├── frontend/
│   ├── pages/
│   │   ├── login.html       # Login page
│   │   └── register.html    # Registration page
│   ├── js/
│   │   ├── auth.js          # Authentication utilities
│   │   └── dashboard.js     # Dashboard functionality
│   └── index.html           # Main dashboard
├── data/                    # SQLite database files
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Data Management
- `GET/POST /api/incomes` - Income management
- `GET/POST /api/expenses` - Expense management
- `GET/POST /api/budgets` - Budget management
- `GET/POST /api/goals` - Savings goals

### Reports
- `GET /api/reports/dashboard-summary` - Dashboard overview
- `GET /api/reports/monthly-comparison` - Income vs expense trends

## Database Schema

### Tables
- **users**: User accounts and authentication
- **categories**: Income/expense categories with colors
- **incomes**: Income transactions
- **expenses**: Expense transactions
- **budgets**: Monthly/yearly budget limits
- **savings_goals**: Target savings with progress tracking

### Default Categories
- Income: Gehalt, Freelancing
- Expenses: Lebensmittel, Transport, Freizeit, Fixkosten

## Development

### Adding New Features
1. Create backend routes in `backend/routes/`
2. Add frontend JavaScript in `frontend/js/`
3. Update UI components in HTML files
4. Test API endpoints

### Security Notes
- JWT tokens stored in localStorage
- Password hashing with bcryptjs
- SQL injection protection with parameterized queries
- CORS enabled for cross-origin requests

## Future Roadmap

### Next Phase
- CRUD operations for all entities
- Category management
- Budget alerts and notifications
- Data export functionality
- Advanced reporting

### Mobile Apps
- React Native iOS/Android apps
- Shared API backend
- Offline capability
- Push notifications

### Advanced Features
- Multi-currency support
- Bank account integration
- AI spending insights
- Family account sharing

## Environment Variables

```env
PORT=3000                    # Server port
JWT_SECRET=your-secret-key   # JWT signing key (change in production!)
DB_PATH=./data/kakeibo.db   # SQLite database path
NODE_ENV=development        # Environment mode
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

## License

MIT License - see LICENSE file for details

---

Built with ❤️ using the Japanese Kakeibo budgeting philosophy.