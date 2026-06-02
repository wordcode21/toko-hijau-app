-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(120) UNIQUE,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Products Table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  price DECIMAL(12, 2) NOT NULL,
  cost DECIMAL(12, 2),
  quantity_in_stock INT DEFAULT 0,
  qr_code TEXT,
  image_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  transaction_number VARCHAR(50) UNIQUE NOT NULL,
  user_id INT REFERENCES users(id),
  total_amount DECIMAL(12, 2) NOT NULL,
  payment_method VARCHAR(50),
  status VARCHAR(20) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Transaction Items Table
CREATE TABLE IF NOT EXISTS transaction_items (
  id SERIAL PRIMARY KEY,
  transaction_id INT REFERENCES transactions(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id),
  quantity INT NOT NULL,
  unit_price DECIMAL(12, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Default Admin User
-- Username: admin
-- Password: admin123 (hashed with bcrypt)
-- Hash: $2b$10$eMN2Eg5MDudIpCi4QtwmMe1NULeywPqY19.C5Tfemkee6orfepw8q
INSERT INTO users (username, password, email, role) 
VALUES ('admin', '$2b$10$eMN2Eg5MDudIpCi4QtwmMe1NULeywPqY19.C5Tfemkee6orfepw8q', 'admin@tokohijau.com', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Insert Sample Products
INSERT INTO products (sku, name, description, category, price, cost, quantity_in_stock, is_active)
VALUES 
  ('SKU-001', 'Tanaman Kaktus', 'Tanaman hias kaktus mini', 'Tanaman', 25000.00, 15000.00, 10, TRUE),
  ('SKU-002', 'Tanaman Monstera', 'Tanaman monstera dengan pot', 'Tanaman', 75000.00, 50000.00, 5, TRUE),
  ('SKU-003', 'Pot Tanah Liat', 'Pot standar untuk tanaman', 'Pot', 15000.00, 8000.00, 20, TRUE),
  ('SKU-004', 'Pupuk Organik', 'Pupuk organik 1kg', 'Pupuk', 35000.00, 20000.00, 30, TRUE),
  ('SKU-005', 'Sprayer Air', 'Sprayer untuk menyiram tanaman', 'Perlengkapan', 45000.00, 25000.00, 15, TRUE)
ON CONFLICT (sku) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_transaction_items_transaction_id ON transaction_items(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_items_product_id ON transaction_items(product_id);
