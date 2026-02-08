import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { productAPI, transactionAPI, messageAPI } from '../services/api'
import { categories } from '../data/mockData'
import CustomAlert from '../components/CustomAlert'
import Toast from '../components/Toast'
import { useCustomAlert } from '../hooks/useCustomAlert'
import { useToast } from '../hooks/useToast'
import './ProductDetail.css'

const ProductDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isConnected, account } = useWeb3()
  const { alertState, hideAlert, showError, showConfirm, showWarning } = useCustomAlert()
  const { toastState, hideToast, showSuccessToast, showErrorToast } = useToast()
  const [product, setProduct] = useState(null)
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isDelisting, setIsDelisting] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [images, setImages] = useState([])

  useEffect(() => {
    fetchProductDetail()
  }, [id])

  const fetchProductDetail = async () => {
    try {
      setLoading(true)
      console.log('正在获取商品详情，ID:', id)
      const response = await productAPI.getProductById(id)
      console.log('商品详情响应:', response)
      
      if (response && response.product) {
        setProduct(response.product)
        
        // 解析图片URLs
        try {
          if (response.product.image_urls) {
            const urls = JSON.parse(response.product.image_urls)
            if (urls && urls.length > 0) {
              setImages(urls.filter(url => url !== '/placeholder.jpg'))
            }
          }
        } catch (error) {
          console.error('解析图片URLs失败:', error)
        }
      } else {
        throw new Error('商品数据格式错误')
      }
    } catch (error) {
      console.error('获取商品详情失败:', error)
      showError('商品不存在')
      setTimeout(() => navigate('/'), 2000)
    } finally {
      setLoading(false)
    }
  }

  const handleContactSeller = async () => {
    if (!isConnected) {
      showConfirm(
        '您还未登录，无法联系卖家。\n\n是否立即连接钱包登录？',
        () => {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      )
      return
    }

    if (!product) return

    try {
      // 发送初始消息创建会话
      const { messageAPI } = await import('../services/api')
      await messageAPI.sendMessage({
        product_id: product.id,
        to_address: product.seller_address,
        content: `你好，我对你的商品"${product.title}"感兴趣，请问还在吗？`
      })
      
      // 跳转到消息中心
      navigate('/messages')
    } catch (error) {
      console.error('创建会话失败:', error)
      showErrorToast('联系卖家失败')
    }
  }

  const handleDelistProduct = () => {
    if (!product) return

    showConfirm(
      '确认下架该商品？\n\n下架后商品将不再显示在商品列表中，但可以随时重新上架。',
      async () => {
        setIsDelisting(true)
        try {
          await productAPI.delistProduct(product.id)
          showSuccessToast('商品已下架')
          fetchProductDetail()
        } catch (error) {
          console.error('下架失败:', error)
          showErrorToast('下架失败')
        } finally {
          setIsDelisting(false)
        }
      }
    )
  }

  const handleRelistProduct = () => {
    if (!product) return

    showConfirm(
      '确认重新上架该商品？\n\n商品将重新显示在商品列表中。',
      async () => {
        setIsDelisting(true)
        try {
          await productAPI.relistProduct(product.id)
          showSuccessToast('商品已重新上架')
          fetchProductDetail()
        } catch (error) {
          console.error('重新上架失败:', error)
          showErrorToast('重新上架失败')
        } finally {
          setIsDelisting(false)
        }
      }
    )
  }

  const handlePurchase = async () => {
    if (!isConnected) {
      showConfirm(
        '您还未登录，无法购买商品。\n\n请先连接钱包登录后再进行购买。\n\n是否立即前往登录？',
        () => {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      )
      return
    }

    if (!product) return

    if (product.seller_address === account) {
      showWarning('不能购买自己的商品')
      return
    }

    if (product.status !== 'active') {
      showWarning('商品已下架或已售出')
      return
    }

    showConfirm(
      `确认购买商品：${product.title}\n价格：￥${product.price}\n\n交易将通过智能合约进行，资金将被托管直到确认收货。`,
      () => executePurchase()
    )
  }

  const executePurchase = async () => {

    setIsPurchasing(true)

    try {
      console.log('发起购买交易...')
      console.log('买家:', account)
      console.log('卖家:', product.seller_address)
      console.log('金额:', product.price)

      const response = await transactionAPI.buyProduct(product.id)

      // 自动发送消息通知卖家
      try {
        await messageAPI.sendMessage({
          product_id: product.id,
          to_address: product.seller_address,
          content: `你好，我已经购买了你的商品"${product.title}"，请确认并安排交易。`
        })
      } catch (msgError) {
        console.error('发送通知消息失败:', msgError)
        // 即使消息发送失败，购买仍然成功
      }

      showSuccessToast('购买成功！请等待卖家发货。')
      setTimeout(() => navigate('/transactions'), 1500)
    } catch (error) {
      console.error('购买失败:', error)
      showError('购买失败，请重试')
    } finally {
      setIsPurchasing(false)
    }
  }

  if (loading) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
            <p style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>加载中...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <i className="fas fa-box-open" style={{ fontSize: '48px', color: 'var(--text-secondary)' }}></i>
            <p style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>商品不存在</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="product-detail-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left"></i>
          返回
        </button>

        <div className="detail-layout">
          <div className="detail-images">
            <div className="image-carousel">
              {images.length > 0 ? (
                <>
                  <img 
                    src={images[currentImageIndex]} 
                    alt={product.title} 
                    className="main-image"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7ml6Dlm77niYc8L3RleHQ+PC9zdmc+'
                    }}
                  />
                  
                  {images.length > 1 && (
                    <>
                      <button 
                        className="carousel-btn carousel-btn-prev"
                        onClick={() => setCurrentImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1)}
                      >
                        <i className="fas fa-chevron-left"></i>
                      </button>
                      <button 
                        className="carousel-btn carousel-btn-next"
                        onClick={() => setCurrentImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1)}
                      >
                        <i className="fas fa-chevron-right"></i>
                      </button>
                      
                      <div className="carousel-indicators">
                        {images.map((_, index) => (
                          <button
                            key={index}
                            className={`indicator ${index === currentImageIndex ? 'active' : ''}`}
                            onClick={() => setCurrentImageIndex(index)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <img 
                  src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7ml6Dlm77niYc8L3RleHQ+PC9zdmc+" 
                  alt="无图片" 
                  className="main-image"
                />
              )}
            </div>
          </div>

          <div className="detail-info">
            <h1 className="product-title">{product.title}</h1>

            <div className="price-section">
              <div className="product-price">
                <span className="price-unit">¥</span>
                <span className="price-value">{product.price}</span>
              </div>
              <div className="product-condition">{product.condition_type || '九成新'}</div>
            </div>

            <div className="info-grid">
              <div className="info-item">
                <i className="fas fa-map-marker-alt"></i>
                <div>
                  <span className="label">位置</span>
                  <span className="value">{product.location || '校园'}</span>
                </div>
              </div>
              <div className="info-item">
                <i className="fas fa-eye"></i>
                <div>
                  <span className="label">浏览</span>
                  <span className="value">{product.views || 0} 次</span>
                </div>
              </div>
              <div className="info-item">
                <i className="fas fa-calendar"></i>
                <div>
                  <span className="label">发布时间</span>
                  <span className="value">{new Date(product.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="info-item">
                <i className="fas fa-tag"></i>
                <div>
                  <span className="label">分类</span>
                  <span className="value">
                    {(() => {
                      const category = categories.find(c => c.id === product.category)
                      return category ? category.name : (product.category || '其他')
                    })()}
                  </span>
                </div>
              </div>
            </div>

            <div className="seller-section">
              <div className="seller-info">
                <div className="seller-avatar">
                  {product.seller_nickname ? product.seller_nickname.charAt(0) : 'U'}
                </div>
                <div>
                  <div className="seller-name">
                    {product.seller_nickname || '匿名用户'}
                    <i className="fas fa-check-circle verified-icon"></i>
                  </div>
                  <div className="seller-address">
                    {product.seller_address ? `${product.seller_address.substring(0, 6)}...${product.seller_address.substring(38)}` : ''}
                  </div>
                  <div className="seller-reputation">
                    信誉: {product.seller_reputation || 100} 分
                  </div>
                </div>
              </div>
            </div>

            <div className="blockchain-badge">
              <i className="fas fa-shield-alt"></i>
              <div>
                <strong>区块链保障</strong>
                <p>交易通过智能合约执行，资金安全有保障</p>
              </div>
            </div>

            <div className="action-buttons">
              {/* 如果是卖家本人，显示下架/重新上架按钮 */}
              {isConnected && product.seller_address?.toLowerCase() === account?.toLowerCase() ? (
                <>
                  {product.status === 'active' ? (
                    <button
                      className="btn btn-danger"
                      onClick={handleDelistProduct}
                      disabled={isDelisting}
                    >
                      {isDelisting ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          处理中...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-archive"></i>
                          下架商品
                        </>
                      )}
                    </button>
                  ) : product.status === 'inactive' ? (
                    <button
                      className="btn btn-success"
                      onClick={handleRelistProduct}
                      disabled={isDelisting}
                    >
                      {isDelisting ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          处理中...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-redo"></i>
                          重新上架
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="status-badge status-{product.status}">
                      {product.status === 'sold' ? '已售出' : product.status === 'disputed' ? '纠纷中' : product.status === 'reserved' ? '已预订' : product.status === 'shipped' ? '已发货' : product.status}
                    </div>
                  )}
                </>
              ) : (
                /* 如果不是卖家，显示购买和联系按钮 */
                <>
                  {product.status === 'active' && (
                    <button
                      className="btn btn-secondary"
                      onClick={handleContactSeller}
                    >
                      <i className="fas fa-comment"></i>
                      联系卖家
                    </button>
                  )}
                  {product.status === 'active' ? (
                    <button
                      className="btn btn-primary"
                      onClick={handlePurchase}
                      disabled={isPurchasing || !isConnected}
                    >
                      {isPurchasing ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          处理中...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-shopping-cart"></i>
                          立即购买
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="status-badge-large">
                      {product.status === 'sold' && '该商品已售出'}
                      {product.status === 'inactive' && '该商品已下架'}
                      {product.status === 'disputed' && '该商品纠纷中'}
                      {product.status === 'reserved' && '该商品已预订'}
                      {product.status === 'shipped' && '该商品已发货'}
                      {product.status === 'completed' && '该商品已完成交易'}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="detail-description">
          <h2>商品描述</h2>
          <p>{product.description}</p>
        </div>

        <div className="transaction-info">
          <h2>交易说明</h2>
          <div className="info-cards">
            <div className="info-card">
              <i className="fas fa-lock"></i>
              <h3>资金托管</h3>
              <p>买家付款后，资金将由智能合约托管，确保交易安全</p>
            </div>
            <div className="info-card">
              <i className="fas fa-handshake"></i>
              <h3>确认收货</h3>
              <p>买家收到商品并确认后，资金自动转给卖家</p>
            </div>
            <div className="info-card">
              <i className="fas fa-gavel"></i>
              <h3>纠纷处理</h3>
              <p>如有纠纷，可申请去中心化仲裁，公平公正</p>
            </div>
          </div>
        </div>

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

export default ProductDetail
