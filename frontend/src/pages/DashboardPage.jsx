import { useState, useEffect } from 'react'
import { productAPI, transactionAPI } from '../services/endpoints'
import ProductModal from '../components/ProductModal'
import ProductCard from '../components/ProductCard'
import QRScanner from '../components/QRScanner'
import SalesTab from '../components/SalesTab'
import '../styles/DashboardPage.css'

const DashboardPage = ({ onLogout }) => {
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('products')
  const [showModal, setShowModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Sales Tab States
  const [cart, setCart] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showScanner, setShowScanner] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [amountPaid, setAmountPaid] = useState('')
  const [activeReceipt, setActiveReceipt] = useState(null)

  // Products Tab Search State - TAMBAHKAN INI!
  const [productSearchTerm, setProductSearchTerm] = useState('') // <-- INI PENTING!

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchProducts()
    fetchTransactions()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await productAPI.getAll()
      setProducts(response.data)
    } catch (err) {
      setError('Failed to load products')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchTransactions = async () => {
    try {
      const response = await transactionAPI.getAll()
      setTransactions(response.data)
    } catch (err) {
      console.error('Error fetching transactions:', err)
    }
  }

  const handleAddProduct = () => {
    setSelectedProduct(null)
    setShowModal(true)
  }

  const handleEditProduct = (product) => {
    setSelectedProduct(product)
    setShowModal(true)
  }

  const handleModalClose = () => {
    setShowModal(false)
    setSelectedProduct(null)
  }

  const handleProductSaved = () => {
    setSuccess(selectedProduct?.id ? 'Product updated!' : 'Product added!')
    setShowModal(false)
    fetchProducts()
    setTimeout(() => setSuccess(''), 3000)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    onLogout()
  }

  // Cart operations
  const addToCart = (product) => {
    console.log('Adding to cart:', product);
    if (product.quantity_in_stock <= 0) {
        setError('Product is out of stock');
        setTimeout(() => setError(''), 3000);
        return;
    }

    setCart((prevCart) => {
        const existing = prevCart.find((item) => item.product.id === product.id);
        if (existing) {
        if (existing.quantity >= product.quantity_in_stock) {
            setError('Cannot add more than available stock');
            setTimeout(() => setError(''), 3000);
            return prevCart;
        }
        return prevCart.map((item) =>
            item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        }
        setSuccess(`Added ${product.name} to cart`);
        setTimeout(() => setSuccess(''), 2000);
        return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId, change) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + change
            if (newQty <= 0) return null
            if (newQty > item.product.quantity_in_stock) {
              setError('Cannot exceed available stock')
              setTimeout(() => setError(''), 3000)
              return item
            }
            return { ...item, quantity: newQty }
          }
          return item
        })
        .filter(Boolean)
    })
  }

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId))
  }

  const clearCart = () => {
    setCart([])
  }

  // Scan QR success handler
  const handleScanSuccess = async (sku) => {
    setShowScanner(false)
    setSuccess(`QR Scanned successfully: ${sku}`)
    setTimeout(() => setSuccess(''), 3000)
    
    try {
      const foundProduct = products.find(p => p.sku === sku)
      if (foundProduct) {
        addToCart(foundProduct)
      } else {
        const res = await productAPI.getBySku(sku)
        if (res.data) {
          addToCart(res.data)
        } else {
          setError('Product not found for SKU: ' + sku)
          setTimeout(() => setError(''), 3000)
        }
      }
    } catch (err) {
      setError('Product not found: ' + sku)
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleScanFailure = (error) => {
    // Continuous scanner, ignore noisy scan error messages
  }

  // Filter products untuk Sales Tab
  const filteredProducts = products.filter((product) => {
    const q = searchQuery.toLowerCase()
    return (
      product.name.toLowerCase().includes(q) ||
      product.sku.toLowerCase().includes(q) ||
      (product.category && product.category.toLowerCase().includes(q))
    )
  })

  // Filter products untuk Products Tab - TAMBAHKAN INI!
  const filteredProductsForProducts = products.filter((product) => {
    const q = productSearchTerm.toLowerCase()
    return (
      product.name.toLowerCase().includes(q) ||
      product.sku.toLowerCase().includes(q) ||
      (product.category && product.category.toLowerCase().includes(q)) ||
      (product.description && product.description.toLowerCase().includes(q))
    )
  })

  const cartTotal = cart.reduce(
    (total, item) => total + parseFloat(item.product.price) * item.quantity,
    0
  )

  const changeAmount = amountPaid && parseFloat(amountPaid) >= cartTotal
    ? parseFloat(amountPaid) - cartTotal
    : 0

  // Process checkout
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
      // 1. Create transaction shell
      const txnRes = await transactionAPI.create({ payment_method: paymentMethod })
      const transactionId = txnRes.data.transaction.id
      const transactionNumber = txnRes.data.transaction.transaction_number

      // 2. Add all items sequentially
      for (const item of cart) {
        await transactionAPI.addItem(transactionId, {
          product_id: item.product.id,
          quantity: item.quantity
        })
      }

      // 3. Complete transaction
      await transactionAPI.complete(transactionId)

      // Set active receipt for presentation
      setActiveReceipt({
        transactionNumber,
        paymentMethod,
        items: cart.map(item => ({
          name: item.product.name,
          quantity: item.quantity,
          price: parseFloat(item.product.price),
          subtotal: parseFloat(item.product.price) * item.quantity
        })),
        totalAmount: cartTotal,
        amountPaid: paymentMethod === 'cash' ? numericPaid : cartTotal,
        changeAmount: paymentMethod === 'cash' ? (numericPaid - cartTotal) : 0,
        date: new Date()
      })

      setSuccess('Transaksi Berhasil!')
      setCart([])
      setAmountPaid('')
      
      // 4. Refresh products (stock) and transactions history
      await fetchProducts()
      await fetchTransactions()

      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed')
      console.error('Checkout error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Toko Hijau</h1>
          <div className="header-user">
            <span>Welcome, <strong>{user?.username}</strong></span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button
          className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 Products
        </button>
        <button
          className={`nav-item ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => setActiveTab('sales')}
        >
          🛒 Sales
        </button>
        <button
          className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          📋 History
        </button>
      </nav>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <main className="dashboard-content">
        {activeTab === 'products' && (
          <section className="section-products">
            <div className="section-header">
              <h2>📦 Manage Products</h2>
              <button className="btn btn-primary" onClick={handleAddProduct}>
                + Add Product
              </button>
            </div>

            {/* Search Bar untuk Products */}
            <div className="search-container">
              <div className="search-wrapper">
                <input
                  type="text"
                  placeholder="Search products by name, SKU, or category..."
                  value={productSearchTerm}
                  onChange={(e) => setProductSearchTerm(e.target.value)}
                  className="search-input"
                />
                {productSearchTerm && (
                  <button 
                    className="search-clear"
                    onClick={() => setProductSearchTerm('')}
                    type="button"
                  >
                    ✕
                  </button>
                )}
              </div>
              {!loading && products.length > 0 && productSearchTerm && (
                <div className="search-info">
                  Found {filteredProductsForProducts.length} of {products.length} products
                </div>
              )}
            </div>

            {loading ? (
              <div className="loading">Loading products...</div>
            ) : filteredProductsForProducts.length === 0 ? (
              <div className="empty-state">
                {productSearchTerm ? (
                  <>
                    <p>No products found matching "{productSearchTerm}"</p>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => setProductSearchTerm('')}
                    >
                      Clear Search
                    </button>
                  </>
                ) : (
                  <p>No products yet. Create one to get started!</p>
                )}
              </div>
            ) : (
              <div className="products-grid">
                {filteredProductsForProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onEdit={handleEditProduct}
                    onDelete={fetchProducts}
                    onRefresh={fetchProducts}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'sales' && (
          <SalesTab 
            products={products}
            onRefreshProducts={fetchProducts}
          />
        )}

        {activeTab === 'history' && (
          <section className="section-history">
            <div className="section-header">
              <h2>📋 Transaction History</h2>
            </div>

            {transactions.length === 0 ? (
              <div className="empty-state">
                <p>No transactions yet</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Transaction #</th>
                      <th>User</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((txn) => (
                      <tr key={txn.id}>
                        <td>{txn.id}</td>
                        <td>{txn.transaction_number}</td>
                        <td>{txn.username}</td>
                        <td>Rp {txn.total_amount?.toLocaleString('id-ID') || 0}</td>
                        <td>
                          <span className={`badge badge-${txn.status}`}>
                            {txn.status}
                          </span>
                        </td>
                        <td>{new Date(txn.created_at).toLocaleDateString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      {showModal && (
        <ProductModal
          product={selectedProduct}
          onClose={handleModalClose}
          onSubmit={handleProductSaved}
        />
      )}

      {showScanner && (
        <QRScanner
          onScanSuccess={handleScanSuccess}
          onScanFailure={handleScanFailure}
          onClose={() => setShowScanner(false)}
        />
      )}

      {activeReceipt && (
        <div className="receipt-overlay">
          <div className="receipt-modal">
            <div className="receipt-header">
              <span className="receipt-icon">🌿</span>
              <h2>TOKO HIJAU</h2>
              <p>Struk Pembayaran Penjualan</p>
              <div className="receipt-date">{activeReceipt.date.toLocaleString('id-ID')}</div>
            </div>
            
            <div className="receipt-body">
              <div className="receipt-info-row">
                <span className="label">No. Transaksi:</span>
                <span className="value">{activeReceipt.transactionNumber}</span>
              </div>
              <div className="receipt-info-row">
                <span className="label">Metode Pembayaran:</span>
                <span className="value">
                  {activeReceipt.paymentMethod === 'cash' ? '💵 Tunai' : '💳 Kartu'}
                </span>
              </div>

              <div className="receipt-divider"></div>

              <div className="receipt-items">
                {activeReceipt.items.map((item, idx) => (
                  <div key={idx} className="receipt-item-row">
                    <div className="item-name">{item.name}</div>
                    <div className="item-details">
                      {item.quantity} x Rp {item.price.toLocaleString('id-ID')}
                    </div>
                    <div className="item-subtotal">
                      Rp {item.subtotal.toLocaleString('id-ID')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="receipt-divider"></div>

              <div className="receipt-summary-row">
                <span className="label">Total Belanja:</span>
                <span className="value">Rp {activeReceipt.totalAmount.toLocaleString('id-ID')}</span>
              </div>
              <div className="receipt-summary-row">
                <span className="label">Uang Diterima:</span>
                <span className="value">Rp {activeReceipt.amountPaid.toLocaleString('id-ID')}</span>
              </div>
              <div className="receipt-summary-row change">
                <span className="label">Kembalian:</span>
                <span className="value">Rp {activeReceipt.changeAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="receipt-footer">
              <p>Terima kasih atas kunjungan Anda!</p>
              <button 
                className="btn btn-primary receipt-close-btn"
                onClick={() => setActiveReceipt(null)}
              >
                Tutup & Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPage