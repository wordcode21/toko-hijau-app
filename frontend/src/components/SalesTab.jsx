import React, { useState } from 'react'
import { transactionAPI } from '../services/endpoints'
import QRScanner from './QRScanner'
import '../styles/SalesTab.css'

const SalesTab = ({ products, onRefreshProducts }) => {
  const [cart, setCart] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showScanner, setShowScanner] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [amountPaid, setAmountPaid] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showReceipt, setShowReceipt] = useState(null)

  const filteredProducts = products.filter(product => {
    const query = searchQuery.toLowerCase()
    return (
      product.name?.toLowerCase().includes(query) ||
      product.sku?.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query)
    )
  })

  const cartTotal = cart.reduce(
    (total, item) => total + (parseFloat(item.product.price) * item.quantity),
    0
  )

  const changeAmount = amountPaid && parseFloat(amountPaid) >= cartTotal
    ? parseFloat(amountPaid) - cartTotal
    : 0

  const addToCart = (product) => {
    if (product.quantity_in_stock <= 0) {
      setError('Stok produk habis!')
      setTimeout(() => setError(''), 3000)
      return
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id)
      
      if (existingItem) {
        if (existingItem.quantity >= product.quantity_in_stock) {
          setError('Stok tidak mencukupi!')
          setTimeout(() => setError(''), 3000)
          return prevCart
        }
        
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      
      setSuccess(`✓ ${product.name} ditambahkan ke keranjang`)
      setTimeout(() => setSuccess(''), 2000)
      return [...prevCart, { product, quantity: 1 }]
    })
  }

  const updateQuantity = (productId, change) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.product.id === productId) {
            const newQuantity = item.quantity + change
            if (newQuantity <= 0) return null
            if (newQuantity > item.product.quantity_in_stock) {
              setError('Melebihi stok yang tersedia!')
              setTimeout(() => setError(''), 3000)
              return item
            }
            return { ...item, quantity: newQuantity }
          }
          return item
        })
        .filter(Boolean)
    })
  }

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId))
    setSuccess('Item dihapus dari keranjang')
    setTimeout(() => setSuccess(''), 2000)
  }

  const clearCart = () => {
    if (window.confirm('Yakin ingin membatalkan transaksi?')) {
      setCart([])
      setAmountPaid('')
      setSuccess('Keranjang dikosongkan')
      setTimeout(() => setSuccess(''), 2000)
    }
  }

  const handleScanSuccess = (scannedData) => {
    setShowScanner(false)
    const foundProduct = products.find(p => p.sku === scannedData)
    if (foundProduct) {
      addToCart(foundProduct)
    } else {
      setError(`Produk dengan SKU "${scannedData}" tidak ditemukan!`)
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleCheckout = async () => {
    if (cart.length === 0) return
    const numericPaid = parseFloat(amountPaid) || 0
    if (paymentMethod === 'cash' && numericPaid < cartTotal) {
      setError('Uang diterima kurang dari total belanja')
      setTimeout(() => setError(''), 3000)
      return
    }

    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const txnRes = await transactionAPI.create({ payment_method: paymentMethod })
      const transactionId = txnRes.data.transaction.id
      const transactionNumber = txnRes.data.transaction.transaction_number

      for (const item of cart) {
        await transactionAPI.addItem(transactionId, {
          product_id: item.product.id,
          quantity: item.quantity
        })
      }

      await transactionAPI.complete(transactionId)

      setShowReceipt({
        transaction_number: transactionNumber,
        payment_method: paymentMethod,
        items: cart.map(item => ({
          name: item.product.name,
          quantity: item.quantity,
          price: parseFloat(item.product.price),
          subtotal: parseFloat(item.product.price) * item.quantity
        })),
        total: cartTotal,
        amount_paid: paymentMethod === 'cash' ? numericPaid : cartTotal,
        change: paymentMethod === 'cash' ? (numericPaid - cartTotal) : 0,
        date: new Date()
      })

      setSuccess('Transaksi Berhasil!')
      setCart([])
      setAmountPaid('')
      
      if (onRefreshProducts) {
        await onRefreshProducts()
      }

      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed')
      console.error('Checkout error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="section-sales">
      <div className="section-header">
        <h2>🛒 Proses Penjualan</h2>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="sales-layout">
        {/* LEFT PANEL - Product Catalog */}
        <div className="sales-catalog">
          <div className="sales-search-bar">
            <input
              type="text"
              className="sales-search-input"
              placeholder="Cari produk (nama, SKU, kategori)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="btn-scan" onClick={() => setShowScanner(true)}>
              📷 Scan QR
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <p>📦 Produk tidak ditemukan</p>
            </div>
          ) : (
            <div className="sales-products-grid">
              {filteredProducts.map(product => (
                <div key={product.id} className="mini-product-card" onClick={() => addToCart(product)}>
                  <div className="mini-product-info">
                    <h4>{product.name}</h4>
                    <div className="sku">SKU: {product.sku}</div>
                    <div className="mini-product-stock">
                      Stok: <span className={product.quantity_in_stock < 5 ? 'low-stock' : ''}>{product.quantity_in_stock}</span>
                    </div>
                  </div>
                  <div className="mini-product-meta">
                    <span className="mini-product-price">
                      Rp {parseFloat(product.price).toLocaleString('id-ID')}
                    </span>
                    <button
                      className="btn-add-item"
                      onClick={(e) => {
                        e.stopPropagation()
                        addToCart(product)
                      }}
                      disabled={product.quantity_in_stock <= 0}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT PANEL - Shopping Cart */}
        <div className="sales-cart-panel">
          <div className="cart-header">
            <h3>🛒 Keranjang Belanja</h3>
            {cart.length > 0 && (
              <button className="btn-clear-cart" onClick={clearCart}>
                Kosongkan
              </button>
            )}
          </div>

          <div className="cart-items-list">
            {cart.length === 0 ? (
              <div className="cart-empty-state">
                <span className="icon">🛒</span>
                <p>Keranjang masih kosong</p>
                <small>Scan QR atau klik produk untuk menambah</small>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.product.id} className="cart-item">
                  <div className="cart-item-details">
                    <h4>{item.product.name}</h4>
                    <div className="price">
                      Rp {parseFloat(item.product.price).toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div className="cart-item-actions">
                    <div className="quantity-controls">
                      <button className="quantity-btn" onClick={() => updateQuantity(item.product.id, -1)}>-</button>
                      <span className="quantity-val">{item.quantity}</span>
                      <button className="quantity-btn" onClick={() => updateQuantity(item.product.id, 1)}>+</button>
                    </div>
                    <div className="cart-item-subtotal">
                      Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                    </div>
                    <button className="btn-remove-item" onClick={() => removeFromCart(item.product.id)}>×</button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="payment-section">
            <label>Metode Pembayaran</label>
            <div className="payment-options">
              <button
                className={`payment-option-btn ${paymentMethod === 'cash' ? 'active' : ''}`}
                onClick={() => {
                  setPaymentMethod('cash')
                  setAmountPaid('')
                }}
              >
                💵 Tunai
              </button>
              <button
                className={`payment-option-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                onClick={() => {
                  setPaymentMethod('card')
                  setAmountPaid('')
                }}
              >
                💳 Kartu
              </button>
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <div className="cash-input-section">
              <label>Uang Diterima</label>
              <input
                type="number"
                className="sales-search-input"
                placeholder="Masukkan nominal uang tunai"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
              />
              {amountPaid && (
                <div className={`change-preview ${parseFloat(amountPaid) >= cartTotal ? 'sufficient' : 'insufficient'}`}>
                  {parseFloat(amountPaid) >= cartTotal 
                    ? `Kembalian: Rp ${changeAmount.toLocaleString('id-ID')}`
                    : `Kurang: Rp ${(cartTotal - parseFloat(amountPaid)).toLocaleString('id-ID')}`
                  }
                </div>
              )}
            </div>
          )}

          <div className="cart-summary">
            <div className="summary-row">
              <span>Total Item:</span>
              <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div className="summary-row total">
              <span>Total Bayar:</span>
              <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div className="cart-actions">
            <button
              className="btn-cancel"
              disabled={cart.length === 0 || isSubmitting}
              onClick={() => {
                if (window.confirm('Batalkan seluruh transaksi ini?')) {
                  clearCart()
                  setAmountPaid('')
                }
              }}
            >
              🚫 Batalkan
            </button>
            <button
              className="btn-checkout"
              disabled={cart.length === 0 || isSubmitting || (paymentMethod === 'cash' && (!amountPaid || parseFloat(amountPaid) < cartTotal))}
              onClick={handleCheckout}
            >
              {isSubmitting ? 'Memproses...' : '✅ Proses Pembayaran'}
            </button>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <div className="scanner-modal-overlay">
          <div className="scanner-modal">
            <QRScanner
              onScanSuccess={handleScanSuccess}
              onScanFailure={(err) => console.log(err)}
              onClose={() => setShowScanner(false)}
            />
            <button className="scanner-close-btn" onClick={() => setShowScanner(false)}>
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="receipt-overlay">
          <div className="receipt-modal">
            <div className="receipt-header">
              <span className="receipt-icon">🌿</span>
              <h2>TOKO HIJAU</h2>
              <p>Struk Pembayaran</p>
              <div className="receipt-date">{showReceipt.date.toLocaleString('id-ID')}</div>
            </div>
            
            <div className="receipt-body">
              <div className="receipt-info-row">
                <span className="label">No. Transaksi:</span>
                <span className="value">{showReceipt.transaction_number}</span>
              </div>
              <div className="receipt-info-row">
                <span className="label">Metode:</span>
                <span className="value">{showReceipt.payment_method === 'cash' ? '💵 Tunai' : '💳 Kartu'}</span>
              </div>
              
              <div className="receipt-divider"></div>
              
              {showReceipt.items.map((item, idx) => (
                <div key={idx} className="receipt-item-row">
                  <div className="item-name">{item.name}</div>
                  <div className="item-details">{item.quantity} x Rp {item.price.toLocaleString('id-ID')}</div>
                  <div className="item-subtotal">Rp {item.subtotal.toLocaleString('id-ID')}</div>
                </div>
              ))}
              
              <div className="receipt-divider"></div>
              
              <div className="receipt-summary-row">
                <span className="label">Total Belanja:</span>
                <span className="value">Rp {showReceipt.total.toLocaleString('id-ID')}</span>
              </div>
              {showReceipt.payment_method === 'cash' && (
                <>
                  <div className="receipt-summary-row">
                    <span className="label">Uang Diterima:</span>
                    <span className="value">Rp {showReceipt.amount_paid.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="receipt-summary-row change">
                    <span className="label">Kembalian:</span>
                    <span className="value">Rp {showReceipt.change.toLocaleString('id-ID')}</span>
                  </div>
                </>
              )}
            </div>
            
            <div className="receipt-footer">
              <p>Terima kasih telah berbelanja!</p>
              <button className="receipt-close-btn" onClick={() => setShowReceipt(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SalesTab