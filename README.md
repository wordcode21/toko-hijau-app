# Toko Hijau - Aplikasi Manajemen Penjualan

Aplikasi web manajemen penjualan berbasis JavaScript dengan Express.js (Backend) dan React (Frontend).

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### Setup & Run - SUPER MUDAH! 🔥

```bash
# 1. Masuk ke folder project
cd /home/wordcode21/Development/tokoHijauApp

# 2. Jalankan satu command saja!
docker-compose up -d

# (Optional) Lihat log untuk memastikan semua running
docker-compose logs -f
```

**Tunggu 10-15 detik untuk database initialize, lalu akses:**

- 🌐 **Frontend**: http://localhost:3000
- 🔌 **Backend API**: http://localhost:5000
- 🗄️ **Database**: localhost:5432

### ✅ Default Login
- **Username**: `admin`
- **Password**: `admin123`

---

### 📝 Complete Docker Commands

```bash
# Start in background (silent)
docker-compose up -d

# Start with logs visible
docker-compose up

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db

# Stop all services
docker-compose down

# Stop & delete volumes (reset database)
docker-compose down -v

# Rebuild images (jika ada perubahan Dockerfile)
docker-compose up -d --build

# Remove all containers, volumes, networks
docker-compose down --remove-orphans -v

# Check services status
docker-compose ps

# Open shell ke backend container
docker-compose exec backend sh

# Open PostgreSQL CLI
docker-compose exec db psql -U toko_user -d toko_hijau
```

## 🔑 Default Admin Credentials

**Username:** `admin`  
**Password:** `admin123`

⚠️ **PENTING:** Ganti password admin sesegera mungkin di production!

## 📁 Struktur Proyek

```
tokoHijauApp/
├── backend/                    # Express.js API Server
│   ├── src/
│   │   ├── controllers/        # Business logic untuk API
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   └── transactionController.js
│   │   ├── routes/             # API route handlers
│   │   │   ├── authRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   └── transactionRoutes.js
│   │   ├── middleware/         # Custom middleware
│   │   │   └── auth.js         # JWT authentication
│   │   ├── config/             # Configuration
│   │   │   └── database.js     # PostgreSQL connection
│   │   ├── utils/              # Helper functions
│   │   │   └── jwt.js          # JWT token generation
│   │   └── app.js              # Main Express app
│   ├── init.sql                # Database initialization (auto-run)
│   ├── Dockerfile              # Backend container config
│   ├── .dockerignore           # Files to ignore in Docker
│   ├── .env.example            # Environment template
│   ├── .env                    # Environment (created)
│   └── package.json
│
├── frontend/                   # React + Vite App
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components
│   │   │   ├── LoginPage.jsx   # Login page
│   │   │   └── DashboardPage.jsx # Main dashboard
│   │   ├── services/           # API integration
│   │   │   ├── api.js          # Axios instance + interceptors
│   │   │   └── endpoints.js    # API endpoint wrappers
│   │   ├── styles/             # CSS files
│   │   │   ├── index.css       # Global styles
│   │   │   ├── LoginPage.css
│   │   │   └── DashboardPage.css
│   │   ├── utils/              # Helper functions
│   │   ├── App.jsx             # Main app component
│   │   └── main.jsx            # Entry point
│   ├── index.html              # HTML template
│   ├── Dockerfile              # Frontend container (Vite + Nginx)
│   ├── nginx.conf              # Nginx config for production
│   ├── .dockerignore           # Files to ignore in Docker
│   ├── .env.example            # Environment template
│   ├── .env                    # Environment (created)
│   ├── vite.config.js          # Vite configuration
│   └── package.json
│
├── docker-compose.yml          # Docker Compose orchestration
├── .env.example                # Global environment template
├── .env                        # Global environment (created)
├── .gitignore                  # Git ignore rules
├── PROJECT_PLAN.md             # Project planning document
└── README.md                   # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login

### Products (Barang)
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/sku/:sku` - Get product by SKU (untuk QR scan)
- `POST /api/products` - Create product (require auth)
- `PUT /api/products/:id` - Update product (require auth)
- `DELETE /api/products/:id` - Delete product (require auth)

### Transactions (Penjualan)
- `POST /api/transactions` - Create transaction (require auth)
- `GET /api/transactions` - Get all transactions (require auth)
- `GET /api/transactions/:id` - Get transaction details (require auth)
- `POST /api/transactions/:transactionId/items` - Add item to transaction (require auth)
- `DELETE /api/transactions/:transactionId/items/:itemId` - Remove item (require auth)
- `PATCH /api/transactions/:transactionId/complete` - Complete transaction (require auth)

## 📊 Sample Data

Database sudah dilengkapi dengan:
- **Admin User** - username: `admin`, password: `admin123`
- **5 Sample Products** - Tanaman dan perlengkapan untuk demo

## 🏗️ Technology Stack

**Backend:**
- Node.js + Express.js
- PostgreSQL (Database)
- JWT (Authentication)
- bcryptjs (Password hashing)
- QRCode (QR code generation)

**Frontend:**
- React 18
- Vite (Build tool)
- React Router
- Axios (HTTP client)

**DevOps:**
- Docker
- Docker Compose

## 🔐 Security Notes

- Passwords di-hash menggunakan bcryptjs
- API protected dengan JWT token
- Default credentials harus diubah untuk production
- Environment variables untuk sensitive data

## 🏗️ Technology Stack

### Backend
- **Node.js + Express.js** - Web framework
- **PostgreSQL** - Relational database
- **jwt (jsonwebtoken)** - Authentication tokens
- **bcryptjs** - Password hashing
- **QRCode** - QR code generation
- **uuid** - Unique ID generation
- **CORS** - Cross-origin requests
- **Helmet** - Security headers

### Frontend
- **React 18** - UI library
- **Vite** - Lightning-fast build tool
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Zustand** - State management (optional)
- **qrcode.react** - QR code display
- **react-toastify** - Notifications

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Container orchestration
- **PostgreSQL Docker Image** - Database container
- **Nginx** - Web server & reverse proxy (frontend)
- **Alpine Linux** - Lightweight Linux images

---

## 🔐 Security Highlights

✅ **JWT Token Authentication** - Secure API endpoints  
✅ **Password Hashing** - bcryptjs with salt rounds  
✅ **CORS Protection** - Restricted origins  
✅ **Helmet Security Headers** - HTTP headers security  
✅ **Prepared Statements** - SQL injection prevention  
✅ **Environment Variables** - Sensitive data protection  
✅ **API Rate Limiting** - (Ready to implement)  

---

## 🐛 Troubleshooting

### Database tidak mau connect
```bash
# Check database logs
docker-compose logs db

# Reset database & volume
docker-compose down -v
docker-compose up -d
```

### Port sudah terpakai
```bash
# Ubah port di docker-compose.yml
# Atau kill proses yang menggunakan port
lsof -i :3000  # Find process using port 3000
kill -9 <PID>  # Kill the process
```

### Frontend tidak bisa connect ke backend
```bash
# Check backend logs
docker-compose logs backend

# Verify API URL di frontend/.env
# Pastikan VITE_API_URL=http://localhost:5000/api
```

### Container stuck/won't start
```bash
# Force rebuild
docker-compose up -d --build

# Remove all containers & restart
docker-compose down --remove-orphans
docker-compose up -d
```

### Database connection error
```bash
# Verify database is running
docker-compose ps

# Check database logs
docker-compose logs db

# Wait longer for database to initialize (first time can take 20s)
docker-compose logs -f db  # Watch logs until "database system is ready"
```

---

## 📊 Database Info

**Database:** PostgreSQL 15  
**Name:** `toko_hijau`  
**User:** `toko_user`  
**Password:** (from .env)  
**Port:** 5432 (internal), accessible via `db` hostname in Docker network

### Access Database CLI
```bash
# Connect to PostgreSQL
docker-compose exec db psql -U toko_user -d toko_hijau

# Common commands
\dt              # List tables
\d products      # Show products table schema
SELECT * FROM products;  # Query products
\q               # Exit
```

---

## 🚀 Next Steps / Road Map

### Phase 1 ✅ (Completed)
- [x] Docker setup
- [x] Backend API structure
- [x] Frontend React app
- [x] Database schema
- [x] Authentication (JWT)
- [x] Product CRUD
- [x] Transaction endpoints

### Phase 2 (In Progress)
- [ ] QR Scanner frontend component
- [ ] Sales/Checkout flow UI
- [ ] Transaction history page
- [ ] Product image upload
- [ ] Stock management

### Phase 3 (Planned)
- [ ] Dashboard with charts
- [ ] Sales reports
- [ ] Daily summaries
- [ ] Print functionality
- [ ] Export to CSV/PDF

### Phase 4 (Future)
- [ ] Mobile app
- [ ] WhatsApp integration
- [ ] Advanced analytics
- [ ] Multi-user support
- [ ] Inventory alerts

---

### Backend Development

```bash
cd backend
npm install
npm run dev
```

Backend akan run di `http://localhost:5000`

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

Frontend akan run di `http://localhost:5173`

## 📝 Environment Variables

### Backend (.env)
```
DB_HOST=db
DB_PORT=5432
DB_NAME=toko_hijau
DB_USER=toko_user
DB_PASSWORD=secure_password
NODE_ENV=development
PORT=5000
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 🐳 Docker Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db

# Stop services
docker-compose down

# Rebuild images
docker-compose up -d --build
```

## 📱 Features (MVP)

- [x] User Authentication (Login/Register)
- [x] Product Management (CRUD)
- [x] QR Code Generation
- [x] Transaction Management
- [ ] QR Code Scanner (Frontend)
- [ ] Dashboard
- [ ] Reports

## 🚦 Status

- Backend: ✅ Ready
- Database: ✅ Ready
- Frontend: ⏳ In Development
- Docker Setup: ✅ Ready

## 📄 License

ISC

## 👤 Author

Toko Hijau Team
