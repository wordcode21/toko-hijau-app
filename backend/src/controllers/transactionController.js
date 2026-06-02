const pool = require('../config/database');
const { randomUUID } = require('crypto');

const getAllTransactions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, u.username 
       FROM transactions t
       JOIN users u ON t.user_id = u.id
       ORDER BY t.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;

    const txnResult = await pool.query(
      `SELECT t.*, u.username 
       FROM transactions t
       JOIN users u ON t.user_id = u.id
       WHERE t.id = $1`,
      [id]
    );

    if (txnResult.rows.length === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const itemsResult = await pool.query(
      `SELECT ti.*, p.name, p.sku
       FROM transaction_items ti
       JOIN products p ON ti.product_id = p.id
       WHERE ti.transaction_id = $1`,
      [id]
    );

    res.json({
      ...txnResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { payment_method = 'cash' } = req.body;
    const userId = req.user.userId;

    const transactionNumber = `TXN-${randomUUID().slice(0, 8).toUpperCase()}`;

    const result = await pool.query(
      `INSERT INTO transactions (transaction_number, user_id, total_amount, payment_method, status)
       VALUES ($1, $2, 0, $3, 'pending')
       RETURNING *`,
      [transactionNumber, userId, payment_method]
    );

    res.status(201).json({
      message: 'Transaction created',
      transaction: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addTransactionItem = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { product_id, quantity } = req.body;

    // ✅ Validasi input
    if (!product_id || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'product_id dan quantity wajib diisi' });
    }

    // ✅ Cek transaksi ada dan masih pending
    const txnCheck = await pool.query(
      'SELECT * FROM transactions WHERE id = $1',
      [transactionId]
    );
    if (txnCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    if (txnCheck.rows[0].status !== 'pending') {
      return res.status(400).json({ message: 'Transaksi sudah tidak bisa diubah' });
    }

    // Get product details
    const productResult = await pool.query(
      'SELECT * FROM products WHERE id = $1',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = productResult.rows[0];

    // ✅ Cek stok cukup sebelum tambah item
    if (product.quantity_in_stock < quantity) {
      return res.status(400).json({
        message: `Stok tidak cukup. Stok tersedia: ${product.quantity_in_stock}`
      });
    }

    const unitPrice = product.price;
    const subtotal = unitPrice * quantity;

    const itemResult = await pool.query(
      `INSERT INTO transaction_items (transaction_id, product_id, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [transactionId, product_id, quantity, unitPrice, subtotal]
    );

    const totalResult = await pool.query(
      `UPDATE transactions 
       SET total_amount = (SELECT COALESCE(SUM(subtotal), 0) FROM transaction_items WHERE transaction_id = $1),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [transactionId]
    );

    res.status(201).json({
      message: 'Item added to transaction',
      item: itemResult.rows[0],
      transaction: totalResult.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const removeTransactionItem = async (req, res) => {
  try {
    const { transactionId, itemId } = req.params;

    // ✅ Cek item benar-benar milik transaksi ini
    const itemCheck = await pool.query(
      'SELECT * FROM transaction_items WHERE id = $1 AND transaction_id = $2',
      [itemId, transactionId]
    );
    if (itemCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Item not found in this transaction' });
    }

    await pool.query('DELETE FROM transaction_items WHERE id = $1', [itemId]);

    const totalResult = await pool.query(
      `UPDATE transactions 
       SET total_amount = (SELECT COALESCE(SUM(subtotal), 0) FROM transaction_items WHERE transaction_id = $1),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [transactionId]
    );

    res.json({
      message: 'Item removed from transaction',
      transaction: totalResult.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const completeTransaction = async (req, res) => {
  const client = await pool.connect(); // ✅ Pakai DB transaction agar atomic
  try {
    const { transactionId } = req.params;

    await client.query('BEGIN');

    // ✅ Cek transaksi ada dan masih pending
    const txnCheck = await client.query(
      'SELECT * FROM transactions WHERE id = $1 FOR UPDATE',
      [transactionId]
    );
    if (txnCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Transaction not found' });
    }
    if (txnCheck.rows[0].status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Transaksi sudah selesai atau dibatalkan' });
    }

    // ✅ Cek transaksi punya item
    const itemsResult = await client.query(
      'SELECT * FROM transaction_items WHERE transaction_id = $1',
      [transactionId]
    );
    if (itemsResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Transaksi tidak memiliki item' });
    }

    // ✅ Validasi stok semua produk sebelum proses
    for (const item of itemsResult.rows) {
      const productResult = await client.query(
        'SELECT id, name, quantity_in_stock FROM products WHERE id = $1 FOR UPDATE',
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: `Produk ID ${item.product_id} tidak ditemukan` });
      }

      const stock = productResult.rows[0].quantity_in_stock;
      if (stock < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          message: `Stok tidak cukup untuk "${productResult.rows[0].name}". Stok tersedia: ${stock}, dibutuhkan: ${item.quantity}`
        });
      }
    }

    // ✅ Kurangi stok setelah semua validasi lolos
    for (const item of itemsResult.rows) {
      await client.query(
        `UPDATE products 
         SET quantity_in_stock = quantity_in_stock - $1
         WHERE id = $2 AND quantity_in_stock >= $1`,
        [item.quantity, item.product_id]
      );
    }

    // Update status transaksi
    const result = await client.query(
      `UPDATE transactions 
       SET status = 'completed', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [transactionId]
    );

    await client.query('COMMIT');

    res.json({
      message: 'Transaction completed successfully',
      transaction: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    client.release(); // ✅ Selalu release connection
  }
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  addTransactionItem,
  removeTransactionItem,
  completeTransaction
};