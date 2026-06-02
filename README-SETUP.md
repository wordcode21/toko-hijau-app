# Toko Hijau - Aplikasi Manajemen Penjualan 🌿

Aplikasi web manajemen penjualan dengan inventori dan transaksi real-time. Dibangun dengan Express.js (Backend), React (Frontend), dan PostgreSQL (Database), semuanya berjalan di Docker.

---

## ⚡ Quick Start (5 Menit)

### Prerequisites
- Linux dengan Docker & Docker Compose installed
- ~10 GB free disk space

### Step 1: Setup Docker Permission

```bash
# Tambahkan user ke docker group (hanya sekali)
sudo usermod -aG docker $USER

# Refresh group membership (pilih salah satu):
# Option A: Logout dan login kembali
# Option B: 
newgrp docker
# Option C: Full reboot
sudo reboot
```

**Verify permission sudah work:**
```bash
docker ps  # Should NOT show permission error
```

### Step 2: Run Docker Compose

```bash
cd /home/wordcode21/Development/tokoHijauApp

# Build images dan start all services
docker-compose build --no-cache
docker-compose up -d

# Wait sambil build & startup ~2-3 menit
```

### Step 3: Verify Services

```bash
# Check status
docker-compose ps

# Should show 3 services running:
# - toko_hijau_db (postgres)
# - toko_hijau_backend (node)
# - toko_hijau_frontend (nginx)
```

### Step 4: Access Application

Open browser dan ke:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health (should return `{"status":"OK"}`)
- **Database**: localhost:5432 (admin: toko_user/secure_password)

---

## 🔑 Login Credentials

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

⚠️ **IMPORTANT:** Change password di production!

---

## 🐳 Docker Management

### Start/Stop Services

```bash
# Start all services (background)
docker-compose up -d

# Stop all services
docker-compose down

# Stop dan remove all volumes (database data will be deleted)
docker-compose down -v

# Restart services
docker-compose restart
```

### View Logs

```bash
# View all logs
docker-compose logs -f

# View specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db

# View last 50 lines
docker-compose logs --tail=50
```

### Rebuild Images

```bash
# Force rebuild (clear cache)
docker-compose build --no-cache

# After rebuild, restart
docker-compose up -d
```

---

## 🔧 Troubleshooting

### ❌ "permission denied while trying to connect to docker API"

Penyebab: User belum di docker group atau session belum refresh

```bash
# 1. Verify user di docker group
id | grep docker  # Should show "groups=...954(docker)"

# 2. Jika tidak ada, add user:
sudo usermod -aG docker $USER

# 3. Refresh session (pilih salah satu):
# A. Logout-login shell
# B. newgrp docker
# C. exec su - $USER
# D. Reboot sistem
```

### ❌ Docker build fails dengan npm error

Penyebab: npm registry tidak punya version package tertentu

```bash
# Solution: Clear build cache dan rebuild
docker-compose build --no-cache --no-parallel

# Atau lihat error detail:
docker-compose build --progress=plain backend
```

### ❌ "port 3000/5000/5432 is already in use"

Penyebab: Port sudah digunakan service lain

```bash
# Option 1: Stop existing containers
docker-compose down

# Option 2: Change port di docker-compose.yml
# Edit docker-compose.yml dan ubah:
# ports:
#   - "3001:80"  # ganti 3000 ke 3001
# ports:
#   - "5001:5000"  # ganti 5000 ke 5001
```

### ❌ Database tidak connect

```bash
# Check database status
docker-compose logs db

# Wait for database ready (5-10 seconds)
sleep 10

# Restart backend to reconnect
docker-compose restart backend
```

### ❌ Cannot connect to API from frontend

Frontend URL untuk API mungkin salah. Check:

```bash
# Backend harus accessible dari frontend container
docker-compose exec frontend curl http://backend:5000/api/health

# Atau check env variables:
docker-compose config | grep -A5 backend
```

---

## 📁 Project Structure

```
tokoHijauApp/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app entry
│   │   ├── controllers/        # Business logic
│   │   ├── routes/             # API endpoints
│   │   ├── middleware/         # Auth, error handling
│   │   ├── models/             # DB models
│   │   ├── config/             # Database config
│   │   └── utils/              # JWT, helpers
│   ├── init.sql               # Database schema + default data
│   ├── Dockerfile             # Backend image
│   ├── package.json           # Dependencies
│   └── .env.example           # Env template
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx           # React entry
│   │   ├── App.jsx            # Root component
│   │   ├── components/        # React components
│   │   ├── pages/             # Pages
│   │   ├── services/          # API client
│   │   ├── styles/            # CSS files
│   │   └── utils/             # Helpers
│   ├── Dockerfile             # Frontend image
│   ├── nginx.conf             # Nginx config
│   ├── package.json           # Dependencies
│   └── vite.config.js         # Vite config
│
├── docker-compose.yml         # Multi-container config
├── .env.example              # Global env template
├── setup.sh                  # Auto setup script
├── PROJECT_PLAN.md           # Project planning
└── README.md                 # This file
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login & get JWT token

### Products
- `GET /api/products` - List semua barang
- `GET /api/products/:id` - Get detail barang
- `GET /api/products/sku/:sku` - Search barang by SKU (untuk QR scan)
- `POST /api/products` - Create barang (auth required)
- `PUT /api/products/:id` - Update barang (auth required)
- `DELETE /api/products/:id` - Delete barang (auth required)

### Transactions
- `POST /api/transactions` - Buat transaksi penjualan (auth required)
- `GET /api/transactions` - List transaksi (auth required)
- `GET /api/transactions/:id` - Detail transaksi (auth required)
- `POST /api/transactions/:transactionId/items` - Add item (auth required)
- `DELETE /api/transactions/:transactionId/items/:itemId` - Remove item (auth required)
- `PATCH /api/transactions/:transactionId/complete` - Selesaikan transaksi (auth required)

---

## 🏗️ Technology Stack

| Category | Technology |
|----------|-----------|
| **Backend** | Node.js 18 + Express.js |
| **Frontend** | React 18 + Vite |
| **Database** | PostgreSQL 15 |
| **Auth** | JWT + bcryptjs |
| **Form Validation** | Joi |
| **Containerization** | Docker + Docker Compose |
| **API Client** | Axios |
| **QR Code** | qrcode library |

---

## 📊 Sample Data

Database otomatis terisi dengan:

**Admin User:**
- username: `admin`
- password: `admin123` (hashed)

**5 Sample Products:**
1. Tanaman Kaktus - Rp 25.000
2. Tanaman Monstera - Rp 75.000
3. Pot Tanah Liat - Rp 15.000
4. Pupuk Organik - Rp 35.000
5. Sprayer Air - Rp 45.000

---

## 🚀 Environment Variables

### Backend (.env)

```env
# Database
DB_HOST=db
DB_PORT=5432
DB_NAME=toko_hijau
DB_USER=toko_user
DB_PASSWORD=secure_password

# Server
NODE_ENV=production
PORT=5000
JWT_SECRET=your_jwt_secret_key_change_in_production

# Frontend
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🛠️ Development Mode

Development tanpa Docker:

**Backend:**
```bash
cd backend
npm install
npm run dev  # Uses nodemon for auto-reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev  # Uses Vite dev server
```

**Database (Docker):**
```bash
docker run -d \
  -p 5432:5432 \
  -e POSTGRES_DB=toko_hijau \
  -e POSTGRES_USER=toko_user \
  -e POSTGRES_PASSWORD=secure_password \
  postgres:15-alpine
```

---

## 📈 Features (MVP)

### ✅ Implemented
- [x] User authentication (register/login)
- [x] Product management (CRUD)
- [x] Product search by SKU
- [x] QR code generation
- [x] Transaction management
- [x] Transaction items (cart-like)
- [x] Stock management
- [x] Default admin user
- [x] Database initialization with sample data
- [x] Docker containerization

### 🔄 In Development
- [ ] QR code scanner (frontend)
- [ ] Dashboard with statistics
- [ ] Sales reports
- [ ] Product categories
- [ ] Customer management
- [ ] Payment methods
- [ ] Receipt/Invoice printing
- [ ] Backup & restore

### 📋 Future
- [ ] Multi-user support with roles
- [ ] Real-time notifications
- [ ] Mobile app
- [ ] Cloud deployment
- [ ] API documentation (Swagger)

---

## 🔐 Security

- Passwords hashed dengan bcryptjs (salt rounds: 10)
- JWT token-based authentication (24h expiration)
- API authentication middleware
- CORS enabled untuk frontend
- Helmet untuk security headers
- Input validation dengan Joi
- SQL injection prevention (parameterized queries)

**Production Checklist:**
- [ ] Change JWT_SECRET
- [ ] Change database password
- [ ] Change admin password
- [ ] Setup HTTPS/SSL
- [ ] Configure CORS origins
- [ ] Setup monitoring/logging
- [ ] Setup backups

---

## 📚 Useful Commands

```bash
# Docker Compose
docker-compose ps                    # List all containers
docker-compose logs -f               # Stream all logs
docker-compose exec backend sh       # SSH into backend
docker-compose exec db psql -U toko_user -d toko_hijau  # Access database
docker-compose exec -T db pg_dump -U toko_user -d toko_hijau -Fc > backup_toko_hijau_$(date +%Y%m%d_%H%M%S).dump #backup
# Untuk database KOSONG (recommended)
cat backup_file.dump | docker-compose exec -T db pg_restore -U toko_user -d toko_hijau -c
# Untuk database yang SUDAH ADA (hapus dulu baru restore)
cat backup_toko_hijau_20260602_173119.dump | sudo docker-compose exec -T db pg_restore -U toko_user -d toko_hijau --clean

# Database
docker-compose exec db psql -U toko_user toko_hijau -c "SELECT * FROM users;"

# Clear everything
docker-compose down -v               # Stop & delete all volumes
docker system prune -a              # Remove all unused images

# Rebuild specific service
docker-compose build --no-cache backend
docker-compose up -d backend        # Restart just backend
```

---

## 🐛 Reporting Issues

Jika ada masalah:

1. **Check logs:**
   ```bash
   docker-compose logs -f
   ```

2. **Verify services:**
   ```bash
   docker-compose ps
   docker-compose exec backend curl http://localhost:5000/api/health
   ```

3. **Restart services:**
   ```bash
   docker-compose restart
   ```

4. **Nuclear option (fresh start):**
   ```bash
   docker-compose down -v
   docker-compose build --no-cache
   docker-compose up -d
   sleep 10
   docker-compose logs
   ```

---

## 📄 License

ISC

## 👥 Contributors

Toko Hijau Development Team

---

**Last Updated:** June 2, 2026  
**Status:** MVP Ready ✅
