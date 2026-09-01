-- ===============================================
-- INIT DATABASE BERESAC
-- ===============================================

-- Drop existing tables if they exist (development only!)
DROP TABLE IF EXISTS ratings CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS service_types CASCADE;
DROP TABLE IF EXISTS technicians CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ===============================================
-- TABLE: users (Customers)
-- ===============================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255),
  password VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- TABLE: technicians (Mitra)
-- ===============================================
CREATE TABLE technicians (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255),
  password VARCHAR(255),
  status VARCHAR(50) DEFAULT 'offline', -- offline, online, busy
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  bike_plate VARCHAR(20),
  rating DECIMAL(3, 2) DEFAULT 0,
  total_earnings DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- TABLE: service_types
-- ===============================================
CREATE TABLE service_types (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  base_price DECIMAL(10, 2) DEFAULT 0,
  icon VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- TABLE: orders
-- ===============================================
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES users(id),
  technician_id INTEGER REFERENCES technicians(id),
  service_type_id INTEGER REFERENCES service_types(id),
  qty INTEGER DEFAULT 1,
  total_price DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, on_the_way, arrived, in_progress, completed, cancelled
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  payment_method VARCHAR(50), -- E-Wallet, Transfer, Cash
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- TABLE: ratings
-- ===============================================
CREATE TABLE ratings (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  customer_id INTEGER NOT NULL REFERENCES users(id),
  technician_id INTEGER NOT NULL REFERENCES technicians(id),
  rating DECIMAL(3, 2),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- INDEXES
-- ===============================================
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_technician_id ON orders(technician_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_technicians_status ON technicians(status);
CREATE INDEX idx_ratings_order_id ON ratings(order_id);

-- ===============================================
-- SAMPLE DATA
-- ===============================================
INSERT INTO service_types (title, description, base_price, icon) VALUES
  ('Cuci AC', 'Pembersihan unit AC dari debu dan karat', 75000, 'water-outline'),
  ('Isi Freon', 'Pengisian freon untuk AC yang tidak dingin', 150000, 'water-sharp'),
  ('Perbaikan Bocor', 'Perbaikan AC yang bocor atau bermasalah', 100000, 'construct-outline'),
  ('Bongkar Pasang', 'Jasa bongkar pasang dan instalasi ulang AC', 200000, 'layers-outline');

INSERT INTO users (name, phone, email, address, city, latitude, longitude) VALUES
  ('Ahmad Riwanto', '08123456789', 'ahmad@test.com', 'Jl. Sudirman No. 10', 'Jakarta', -6.200000, 106.816666),
  ('Siti Nurhaliza', '08198765432', 'siti@test.com', 'Jl. Gatot Subroto No. 5', 'Jakarta', -6.210000, 106.820000);

INSERT INTO technicians (name, phone, email, status, bike_plate, rating, latitude, longitude) VALUES
  ('Budi Santoso', '08111111111', 'budi@mitra.com', 'offline', 'B 1234 ABC', 4.8, -6.200000, 106.816666),
  ('Hendra Wijaya', '08122222222', 'hendra@mitra.com', 'offline', 'B 5678 DEF', 4.5, -6.205000, 106.810000);
