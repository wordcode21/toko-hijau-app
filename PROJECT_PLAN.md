# Plan Aplikasi Web Penjualan - Toko Hijau

## 📋 Overview
Aplikasi web berbasis JavaScript untuk manajemen penjualan dengan fitur:
- Manajemen barang (CRUD)
- Transaksi penjualan
- Scan QR code untuk barang
- Dashboard penjualan

**Tech Stack:**
- Backend: Node.js + Express
- Frontend: React + Vite
- Database: PostgreSQL/MySQL (dalam Docker)
- Containerization: Docker + Docker Compose

---

## 📁 Struktur Folder Proyek

```
tokoHijauApp/
├── backend/                      # Express API
│   ├── src/
│   │   ├── controllers/         # Handler untuk routes
│   │   ├── models/              # Database models
│   │   ├── routes/              # API routes
│   │   ├── middleware/          # Custom middleware
│   │   ├── utils/               # Helper functions
│   │   ├── config/              # Configuration files
│   │   └── app.js               # Express app setup
│   ├── .env.example             # Environment variables template
│   ├── package.json
│   ├── Dockerfile
│   └── docker-entrypoint.sh
│
├── frontend/                     # React Vite
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API calls
│   │   ├── hooks/               # Custom hooks
│   │   ├── context/             # React Context
│   │   ├── styles/              # CSS/SCSS files
│   │   ├── assets/              # Images, icons
│   │   ├── utils/               # Utility functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf               # Nginx config untuk production
│
├── docker-compose.yml           # Orchestration semua services
├── .env.example                 # Global env variables
└── README.md                    # Dokumentasi proyek
```

---

## 🗄️ Database Schema

### Tabel: users
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(120) UNIQUE,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabel: products (barang)
```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  price DECIMAL(12, 2) NOT NULL,
  cost DECIMAL(12, 2),
  quantity_in_stock INT DEFAULT 0,
  qr_code VARCHAR(500),
  image_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabel: transactions (penjualan)
```sql
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  transaction_number VARCHAR(50) UNIQUE NOT NULL,
  user_id INT REFERENCES users(id),
  total_amount DECIMAL(12, 2) NOT NULL,
  payment_method VARCHAR(50),
  status VARCHAR(20) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabel: transaction_items (detail penjualan)
```sql
CREATE TABLE transaction_items (
  id SERIAL PRIMARY KEY,
  transaction_id INT REFERENCES transactions(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id),
  quantity INT NOT NULL,
  unit_price DECIMAL(12, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token

### Products (Barang)
- `GET /api/products` - List semua barang
- `GET /api/products/:id` - Detail barang
- `GET /api/products/sku/:sku` - Cari barang by SKU/QR code
- `POST /api/products` - Tambah barang (admin)
- `PUT /api/products/:id` - Edit barang (admin)
- `DELETE /api/products/:id` - Hapus barang (admin)
- `PATCH /api/products/:id/stock` - Update stock

### Transactions (Penjualan)
- `GET /api/transactions` - List penjualan
- `GET /api/transactions/:id` - Detail penjualan
- `POST /api/transactions` - Buat transaksi penjualan
- `POST /api/transactions/:id/items` - Tambah item ke transaksi
- `GET /api/transactions/:id/items` - List item dalam transaksi
- `DELETE /api/transactions/:id/items/:itemId` - Hapus item dari transaksi
- `PATCH /api/transactions/:id/complete` - Selesaikan transaksi

### Dashboard/Reports
- `GET /api/dashboard/summary` - Ringkasan penjualan hari ini
- `GET /api/reports/sales` - Report penjualan (filter by date)
- `GET /api/reports/products` - Report stok barang

---

## 🎨 Frontend Components

### Pages
1. **Dashboard** - Overview penjualan
2. **Products Page** - List barang, tambah, edit, hapus
3. **Sales Page** - Proses penjualan dengan pencarian & QR scan
4. **Transaction History** - Riwayat penjualan
5. **Reports** - Laporan penjualan
6. **Login Page** - Halaman login

### Components
- `ProductForm` - Form tambah/edit barang
- `ProductTable` - Tabel daftar barang
- `QRScanner` - Komponen scan QR code
- `SalesCart` - Keranjang belanja
- `TransactionList` - List transaksi
- `Header/Navbar` - Navigation
- `Sidebar` - Side menu
- `Modal` - Reusable modal dialog
- `Toast/Alert` - Notification

---

## 🐳 Docker Setup

### Backend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### docker-compose.yml
```yaml
version: '3.8'

services:
  # PostgreSQL Database
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: toko_hijau
      POSTGRES_USER: toko_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - db_data:/var/lib/postgresql/data
      - ./backend/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U toko_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Backend API
  backend:
    build: ./backend
    environment:
      NODE_ENV: development
      DB_HOST: db
      DB_PORT: 5432
      DB_NAME: toko_hijau
      DB_USER: toko_user
      DB_PASSWORD: secure_password
      JWT_SECRET: your_jwt_secret_key
      PORT: 5000
    ports:
      - "5000:5000"
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run dev

  # Frontend
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    environment:
      VITE_API_URL: http://localhost:5000/api

volumes:
  db_data:
```

---

## 📦 Package Dependencies

### Backend (package.json)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.10.0",
    "sequelize": "^6.35.2",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.1.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "joi": "^17.11.0",
    "qrcode": "^1.5.3"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "eslint": "^8.54.0"
  }
}
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0",
    "react-router-dom": "^6.20.0",
    "zustand": "^4.4.0",
    "qr-reader": "^2.2.3",
    "qrcode.react": "^1.0.1",
    "react-toastify": "^9.1.3"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.8",
    "tailwindcss": "^3.4.0"
  }
}
```

---

## 🚀 Development Workflow

### Setup Awal
```bash
# Clone & setup
git clone <repo>
cd tokoHijauApp

# Copy env files
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start dengan Docker
docker-compose up -d

# Frontend akan running di http://localhost:3000
# Backend API di http://localhost:5000
# Database di localhost:5432
```

### Development Mode
```bash
# Terminal 1: Backend development
cd backend
npm install
npm run dev

# Terminal 2: Frontend development
cd frontend
npm install
npm run dev

# Terminal 3: Database (gunakan Docker)
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:15
```

### Production Deployment
```bash
# Build dan jalankan
docker-compose up -d --build

# Services akan berjalan di background
```

---

## ⚙️ Fitur Utama - Implementation Timeline

### Phase 1: Setup & Infrastructure ✅
- [x] Struktur folder
- [x] Docker setup
- [x] Database schema
- [ ] Authentication system

### Phase 2: Backend Core
- [ ] User authentication (JWT)
- [ ] Product CRUD API
- [ ] Transaction management
- [ ] QR code generation

### Phase 3: Frontend UI
- [ ] Login page
- [ ] Product management page
- [ ] Sales/checkout page
- [ ] QR scanner integration
- [ ] Transaction history

### Phase 4: Advanced Features
- [ ] Dashboard with charts
- [ ] Sales reports
- [ ] Product search/filter
- [ ] Stock alerts

### Phase 5: Optimization & Deployment
- [ ] Error handling
- [ ] Input validation
- [ ] Performance optimization
- [ ] Production deployment

---

## 🔐 Security Best Practices

1. **Authentication**: JWT token dengan refresh token
2. **Password**: Hash dengan bcrypt
3. **Input Validation**: Joi schema validation
4. **SQL Injection**: Gunakan prepared statements (Sequelize/ORM)
5. **CORS**: Restrict origin ke domain yang diizinkan
6. **Environment Variables**: Sensitive data via .env
7. **Rate Limiting**: Implement rate limit untuk API
8. **HTTPS**: Gunakan SSL/TLS di production

---

## 📚 Referensi Library

- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [Sequelize ORM](https://sequelize.org/)
- [QR Code Generator](https://www.npmjs.com/package/qrcode)
- [QR Code Scanner](https://www.npmjs.com/package/qr-reader)
- [Docker Docs](https://docs.docker.com/)

---

## ✅ Checklist Implementasi

- [ ] Setup project structure
- [ ] Create Dockerfiles & docker-compose.yml
- [ ] Setup database & schema
- [ ] Create backend API endpoints
- [ ] Setup Express middleware
- [ ] Create React components
- [ ] Implement QR scanner
- [ ] Test API integration
- [ ] Style UI (Tailwind/CSS)
- [ ] Deploy dengan Docker
- [ ] Setup CI/CD pipeline (optional)
- [ ] Write documentation

---

**Created**: June 2, 2026  
**Status**: Ready for Implementation
