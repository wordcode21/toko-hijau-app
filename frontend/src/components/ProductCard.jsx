import { productAPI } from '../services/endpoints'
import '../styles/ProductCard.css'

const ProductCard = ({ product, onEdit, onDelete, onRefresh }) => {
  const handleDelete = async () => {
    if (window.confirm(`Delete ${product.name}?`)) {
      try {
        await productAPI.delete(product.id)
        onRefresh()
      } catch (error) {
        alert('Error deleting product: ' + error.response?.data?.message)
      }
    }
  }

  return (
    <div className="product-card">
      <div className="product-image-container">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="product-image" />
        ) : (
          <div className="product-image-placeholder">
            <span>{product.name.charAt(0).toUpperCase()}</span>
          </div>
        )}
        {product.qr_code && (
          <div className="product-card-qr" title={`QR: ${product.sku}`}>
            <img src={product.qr_code} alt={`QR-${product.sku}`} />
          </div>
        )}
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="sku">SKU: {product.sku}</p>
        <p className="category">{product.category}</p>
        
        {product.description && (
          <p className="description">{product.description}</p>
        )}

        <div className="product-meta">
          <div className="price">
            <span className="label">Price:</span>
            <span className="value">Rp {parseFloat(product.price).toLocaleString('id-ID')}</span>
          </div>
          <div className="stock">
            <span className="label">Stock:</span>
            <span className={`value ${product.quantity_in_stock < 5 ? 'low-stock' : ''}`}>
              {product.quantity_in_stock}
            </span>
          </div>
        </div>
      </div>

      <div className="product-actions">
        <button className="btn btn-secondary" onClick={() => onEdit(product)}>
          Edit
        </button>
        <button className="btn btn-danger" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  )
}

export default ProductCard
