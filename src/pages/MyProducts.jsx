import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { productAPI } from '../services/api'
import ProductCard from '../components/ProductCard'
import CustomAlert from '../components/CustomAlert'
import Toast from '../components/Toast'
import { useCustomAlert } from '../hooks/useCustomAlert'
import { useToast } from '../hooks/useToast'
import './MyProducts.css'

const MyProducts = () => {
  const navigate = useNavigate()
  const { isConnected, account } = useWeb3()
  const { alertState, hideAlert, showConfirm } = useCustomAlert()
  const { toastState, hideToast, showSuccessToast, showErrorToast } = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, active, sold

  useEffect(() => {
    if (isConnected && account) {
      fetchMyProducts()
    }
  }, [isConnected, account, filter])

  const fetchMyProducts = async () => {
    try {
      setLoading(true)
      const params = { seller: account }
      if (filter !== 'all') {
        params.status = filter
      }
      const response = await productAPI.getProducts(params)
      setProducts(response.products || [])
    } catch (error) {
      console.error('获取商品失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = (productId) => {
    showConfirm(
      '确定要删除这个商品吗？',
      async () => {
        try {
          await productAPI.deleteProduct(productId)
          showSuccessToast('删除成功')
          fetchMyProducts()
        } catch (error) {
          console.error('删除失败:', error)
          showErrorToast('删除失败')
        }
      }
    )
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      active: { text: '在售', class: 'status-active' },
      reserved: { text: '已预订', class: 'status-reserved' },
      shipped: { text: '已发货', class: 'status-shipped' },
      sold: { text: '已售', class: 'status-sold' },
      disputed: { text: '纠纷', class: 'status-disputed' },
      inactive: { text: '已下架', class: 'status-inactive' }
    }
    const statusInfo = statusMap[status] || { text: status, class: '' }
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>
  }

  if (!isConnected) {
    return (
      <div className="my-products-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可查看我的商品</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="my-products-page">
      <div className="container">
        <div className="page-header">
          <h1>我的商品</h1>
          <div className="header-actions">
            <div className="filter-tabs">
              <button
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                全部
              </button>
              <button
                className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
                onClick={() => setFilter('active')}
              >
                在售中
              </button>
              <button
                className={`filter-tab ${filter === 'sold' ? 'active' : ''}`}
                onClick={() => setFilter('sold')}
              >
                已售出
              </button>
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/sell')}>
              <i className="fas fa-plus"></i>
              发布新商品
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
            <p>加载中...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-box-open" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>还没有发布商品</h2>
            <p>发布你的第一个商品，开始交易吧</p>
            <button className="btn btn-primary" onClick={() => navigate('/sell')}>
              <i className="fas fa-plus"></i>
              发布商品
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-item">
                <div className="product-status-badge">
                  {getStatusBadge(product.status)}
                </div>
                <ProductCard product={product} />
                <div className="product-actions">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <i className="fas fa-eye"></i>
                    查看
                  </button>
                  {product.status === 'active' && (
                    <>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/sell?edit=${product.id}`)}
                      >
                        <i className="fas fa-edit"></i>
                        编辑
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(product.id)}
                      >
                        <i className="fas fa-trash"></i>
                        删除
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 自定义弹窗 */}
        <CustomAlert
          isOpen={alertState.isOpen}
          onClose={hideAlert}
          title={alertState.title}
          message={alertState.message}
          type={alertState.type}
          confirmText={alertState.confirmText}
          cancelText={alertState.cancelText}
          showCancel={alertState.showCancel}
          onConfirm={alertState.onConfirm}
        />

        {/* Toast消息提示 */}
        <Toast
          isOpen={toastState.isOpen}
          message={toastState.message}
          type={toastState.type}
          duration={toastState.duration}
          onClose={hideToast}
        />
      </div>
    </div>
  )
}

export default MyProducts
