const pool = require('../config/database');
const QRCode = require('qrcode');
const { randomUUID } = require('crypto');

const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM products WHERE is_active = true ORDER BY created_at DESC'
    );
    const products = result.rows;
    for (const product of products) {
      if (!product.qr_code && product.sku) {
        try {
          const qrCodeUrl = await QRCode.toDataURL(product.sku);
          await pool.query(
            'UPDATE products SET qr_code = $1 WHERE id = $2',
            [qrCodeUrl, product.id]
          );
          product.qr_code = qrCodeUrl;
        } catch (qrErr) {
          console.error(`Failed to generate QR code for SKU ${product.sku}:`, qrErr);
        }
      }
    }
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProductBySku = async (req, res) => {
  try {
    const { sku } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE sku = $1', [sku]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    // Ambil hasil scan QR dari camera (bukan generate QR code baru)
    const { scannedData } = req.body; // Hasil scan camera
    
    // Atau jika QR langsung dikirim dari frontend
    // const { qrCodeValue } = req.body;
    
    // Data produk diisi manual oleh admin + hasil scan
    const { 
      name, 
      description, 
      category, 
      price, 
      cost, 
      quantity_in_stock, 
      image_url 
    } = req.body;
    
    // SKU diambil dari hasil scan QR (bisa barcode produk asli)
    const productSku = scannedData || req.body.sku; // Hasil scan camera
    
    if (!productSku) {
      return res.status(400).json({ 
        message: 'Silakan scan QR code produk terlebih dahulu' 
      });
    }
    
    // Cek apakah SKU sudah ada di database
    const checkExisting = await pool.query(
      'SELECT * FROM products WHERE sku = $1',
      [productSku]
    );
    
    if (checkExisting.rows.length > 0) {
      return res.status(409).json({ 
        message: 'Produk dengan QR code ini sudah terdaftar' 
      });
    }
    
    // Simpan produk dengan SKU dari hasil scan
    const result = await pool.query(
      `INSERT INTO products (sku, name, description, category, price, cost, quantity_in_stock, image_url, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       RETURNING *`,
      [productSku, name, description, category, price, cost, quantity_in_stock, image_url]
    );
    
    res.status(201).json({
      message: 'Produk berhasil ditambahkan',
      product: result.rows[0],
      note: 'Sekarang produk siap digunakan, cukup scan QR code untuk transaksi'
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Endpoint untuk transaksi (scan QR saat checkout)
const addToCartByScan = async (req, res) => {
  try {
    const { scannedQR } = req.body; // Hasil scan camera
    
    if (!scannedQR) {
      return res.status(400).json({ message: 'Silakan scan QR code produk' });
    }
    
    // Cari produk berdasarkan SKU dari scan
    const productResult = await pool.query(
      'SELECT * FROM products WHERE sku = $1 AND is_active = true',
      [scannedQR]
    );
    
    if (productResult.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Produk tidak ditemukan. Mungkin perlu ditambahkan dulu ke sistem.' 
      });
    }
    
    const product = productResult.rows[0];
    
    // Cek stok
    if (product.quantity_in_stock <= 0) {
      return res.status(400).json({ message: 'Stok produk habis' });
    }
    
    // Tambahkan ke keranjang (session atau temporary cart)
    // Contoh dengan session
    if (!req.session.cart) {
      req.session.cart = [];
    }
    
    // Cek apakah produk sudah ada di cart
    const existingItem = req.session.cart.find(item => item.sku === product.sku);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      req.session.cart.push({
        sku: product.sku,
        name: product.name,
        price: product.price,
        quantity: 1,
        product_id: product.id
      });
    }
    
    res.json({
      message: 'Produk ditambahkan ke keranjang',
      cart: req.session.cart,
      product: {
        name: product.name,
        price: product.price,
        sku: product.sku
      }
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, description, category, price, cost, quantity_in_stock, image_url } = req.body;

    // Get existing product to check if SKU changed
    const existingResult = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (existingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const existing = existingResult.rows[0];

    let qrCodeUrl = existing.qr_code;
    if (sku && sku !== existing.sku) {
      qrCodeUrl = await QRCode.toDataURL(sku);
    }

    const result = await pool.query(
      `UPDATE products 
       SET name = COALESCE($1, name), 
           sku = COALESCE($2, sku),
           description = COALESCE($3, description),
           category = COALESCE($4, category),
           price = COALESCE($5, price),
           cost = COALESCE($6, cost),
           quantity_in_stock = COALESCE($7, quantity_in_stock),
           image_url = COALESCE($8, image_url),
           qr_code = COALESCE($9, qr_code),
           updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [name, sku, description, category, price, cost, quantity_in_stock, image_url, qrCodeUrl, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      message: 'Product updated successfully',
      product: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'UPDATE products SET is_active = false WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  getProductBySku,
  createProduct,
  updateProduct,
  deleteProduct
};
