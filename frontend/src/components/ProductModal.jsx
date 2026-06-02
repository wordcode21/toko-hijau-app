import { useState } from 'react'
import { productAPI } from '../services/endpoints'
import QRScanner from './QRScanner'
import '../styles/ProductModal.css'

const ProductModal = ({ product, onClose, onSubmit }) => {
  const [formData, setFormData] = useState(product || {
    name: '',
    sku: '',
    description: '',
    category: '',
    price: 0,
    cost: 0,
    quantity_in_stock: 0,
    image_url: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showScanner, setShowScanner] = useState(false)

  const handleScanSuccess = (sku) => {
    setFormData(prev => ({ ...prev, sku }))
    setShowScanner(false)
  }

  const handleScanFailure = (error) => {
    // Quietly ignore scan failures during continuous scan
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('price') || name.includes('quantity') || name.includes('cost')
        ? parseFloat(value) || 0
        : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (product?.id) {
        await productAPI.update(product.id, formData)
      } else {
        await productAPI.create(formData)
      }
      onSubmit()
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product?.id ? 'Edit Product' : 'Add Product'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="image_url">Product Image URL</label>
            <input
              type="text"
              id="image_url"
              name="image_url"
              value={formData.image_url || ''}
              onChange={handleChange}
              placeholder="https://example.com/product-image.jpg"
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sku">SKU</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  disabled={loading}
                  style={{ flex: 1, marginBottom: 0 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowScanner(true)}
                  style={{ padding: '0 12px', whiteSpace: 'nowrap' }}
                  disabled={loading}
                >
                  📷 Scan
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <input
                type="text"
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price *</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="cost">Cost</label>
              <input
                type="number"
                id="cost"
                name="cost"
                value={formData.cost}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="quantity_in_stock">Stock</label>
              <input
                type="number"
                id="quantity_in_stock"
                name="quantity_in_stock"
                value={formData.quantity_in_stock}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
      {showScanner && (
        <QRScanner
          onScanSuccess={handleScanSuccess}
          onScanFailure={handleScanFailure}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  )
}

export default ProductModal
