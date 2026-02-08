import { Link } from 'react-router-dom'
import './ProductCard.css'

const ProductCard = ({ product }) => {
  // 使用 base64 编码的灰色占位图（1x1像素，CSS会拉伸）
  const placeholderImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7ml6Dlm77niYc8L3RleHQ+PC9zdmc+'
  
  // 适配后端数据结构
  let imageUrl = placeholderImage
  
  try {
    if (product.image_urls) {
      const urls = JSON.parse(product.image_urls)
      if (urls && urls.length > 0 && urls[0] !== '/placeholder.jpg') {
        imageUrl = urls[0]
      }
    } else if (product.image) {
      imageUrl = product.image
    }
  } catch (error) {
    // 静默处理错误
  }
  
  const sellerName = product.seller_nickname || product.seller || '匿名用户'
  const condition = product.condition_type || product.condition || '全新'
  
  return (
    <Link to={`/product/${product.id}`} className={`product-card ${product.status === 'sold' ? 'sold-out' : ''} ${product.status === 'inactive' ? 'inactive' : ''}`}>
      <div className="product-image-wrapper">
        <img 
          src={imageUrl} 
          alt={product.title} 
          className="product-image"
          onError={(e) => {
            e.target.src = placeholderImage
          }}
        />
        {product.status === 'sold' && (
          <div className="sold-badge">已售出</div>
        )}
        {product.status === 'inactive' && (
          <div className="sold-badge inactive-badge">已下架</div>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-title">{product.title}</h3>
        <div className="product-meta">
          <div className="product-price">
            <span className="product-price-unit">¥</span>{product.price}
          </div>
          <div className="product-condition">{condition}</div>
        </div>
        <div className="product-footer">
          <div className="product-seller">
            <div className="seller-avatar">{sellerName.charAt(0).toUpperCase()}</div>
            <span>{sellerName}</span>
          </div>
          {(product.verified || product.seller_reputation > 80) && (
            <div className="product-verified">
              <i className="fas fa-check-circle"></i>
              <span>已认证</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
