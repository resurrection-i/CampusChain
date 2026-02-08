import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { transactionAPI } from '../services/api'
import './TransactionDetail.css'

const TransactionDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isConnected, account } = useWeb3()
  const [transaction, setTransaction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (isConnected && id) {
      fetchTransactionDetail()
    }
  }, [isConnected, id])

  const fetchTransactionDetail = async () => {
    try {
      setLoading(true)
      const response = await transactionAPI.getTransactionById(id)
      setTransaction(response.transaction)
    } catch (error) {
      console.error('获取交易详情失败:', error)
      alert('获取交易详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleShipProduct = async () => {
    const confirmed = window.confirm('确认已发货？')
    if (!confirmed) return

    try {
      setActionLoading(true)
      await transactionAPI.shipProduct(transaction.id)
      alert('发货成功！')
      fetchTransactionDetail()
    } catch (error) {
      console.error('发货失败:', error)
      alert('发货失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmReceipt = async () => {
    const confirmed = window.confirm('确认已收到商品？确认后资金将转给卖家。')
    if (!confirmed) return

    try {
      setActionLoading(true)
      const response = await transactionAPI.confirmReceipt(transaction.id)
      alert('确认收货成功！')
      fetchTransactionDetail()
    } catch (error) {
      console.error('确认收货失败:', error)
      alert('确认收货失败')
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { text: '待确认', class: 'status-pending', icon: 'fa-clock' },
      reserved: { text: '已预订', class: 'status-reserved', icon: 'fa-handshake' },
      shipped: { text: '已发货', class: 'status-shipped', icon: 'fa-shipping-fast' },
      completed: { text: '已完成', class: 'status-completed', icon: 'fa-check-circle' },
      disputed: { text: '纠纷中', class: 'status-disputed', icon: 'fa-exclamation-triangle' },
      cancelled: { text: '已取消', class: 'status-cancelled', icon: 'fa-times-circle' }
    }
    return statusMap[status] || { text: status, class: '', icon: 'fa-question-circle' }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isBuyer = transaction && transaction.buyer_address?.toLowerCase() === account?.toLowerCase()
  const isSeller = transaction && transaction.seller_address?.toLowerCase() === account?.toLowerCase()

  if (!isConnected) {
    return (
      <div className="transaction-detail-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可查看交易详情</p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="transaction-detail-page">
        <div className="container">
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
            <p>加载中...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!transaction) {
    return (
      <div className="transaction-detail-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-exclamation-circle" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>交易不存在</h2>
            <button className="btn btn-primary" onClick={() => navigate('/transactions')}>
              返回交易列表
            </button>
          </div>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusInfo(transaction.status)
  const productImages = transaction.product_images ? JSON.parse(transaction.product_images) : []

  return (
    <div className="transaction-detail-page">
      <div className="container">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate('/transactions')}>
            <i className="fas fa-arrow-left"></i>
            返回
          </button>
          <h1>交易详情</h1>
        </div>

        <div className="detail-container">
          {/* 状态卡片 */}
          <div className="status-card">
            <div className="status-header">
              <i className={`fas ${statusInfo.icon}`}></i>
              <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>
            </div>
            {/* 移除交易编号显示 */}
          </div>

          {/* 商品信息 */}
          <div className="section-card">
            <h2 className="section-title">
              <i className="fas fa-box"></i>
              商品信息
            </h2>
            <div className="product-section">
              <div className="product-images">
                {productImages.length > 0 ? (
                  <img src={productImages[0]} alt={transaction.product_title} />
                ) : (
                  <div className="no-image">
                    <i className="fas fa-image"></i>
                  </div>
                )}
              </div>
              <div className="product-info">
                <h3>{transaction.product_title}</h3>
                <div className="product-meta">
                  <div className="meta-item">
                    <span className="label">价格:</span>
                    <span className="value price">¥{transaction.amount}</span>
                  </div>
                  {/* 移除商品ID显示 */}
                </div>
                <button 
                  className="btn btn-outline btn-sm"
                  onClick={() => navigate(`/product/${transaction.product_id}`)}
                >
                  <i className="fas fa-external-link-alt"></i>
                  查看商品
                </button>
              </div>
            </div>
          </div>

          {/* 交易双方 */}
          <div className="section-card">
            <h2 className="section-title">
              <i className="fas fa-users"></i>
              交易双方
            </h2>
            <div className="parties-section">
              <div className="party-card">
                <div className="party-header">
                  <i className="fas fa-shopping-cart"></i>
                  <span>买家</span>
                  {isBuyer && <span className="badge-me">我</span>}
                </div>
                <div className="party-info">
                  <div className="party-name">{transaction.buyer_nickname || '匿名用户'}</div>
                  <div className="party-address">{transaction.buyer_address}</div>
                </div>
              </div>
              <div className="arrow-divider">
                <i className="fas fa-exchange-alt"></i>
              </div>
              <div className="party-card">
                <div className="party-header">
                  <i className="fas fa-store"></i>
                  <span>卖家</span>
                  {isSeller && <span className="badge-me">我</span>}
                </div>
                <div className="party-info">
                  <div className="party-name">{transaction.seller_nickname || '匿名用户'}</div>
                  <div className="party-address">{transaction.seller_address}</div>
                </div>
              </div>
            </div>
          </div>

          {/* 交易时间线 */}
          <div className="section-card">
            <h2 className="section-title">
              <i className="fas fa-history"></i>
              交易时间线
            </h2>
            <div className="timeline">
              <div className="timeline-item completed">
                <div className="timeline-icon">
                  <i className="fas fa-shopping-cart"></i>
                </div>
                <div className="timeline-content">
                  <div className="timeline-title">创建订单</div>
                  <div className="timeline-time">{formatDate(transaction.created_at)}</div>
                </div>
              </div>

              {transaction.shipped_at && (
                <div className="timeline-item completed">
                  <div className="timeline-icon">
                    <i className="fas fa-shipping-fast"></i>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-title">卖家发货</div>
                    <div className="timeline-time">{formatDate(transaction.shipped_at)}</div>
                  </div>
                </div>
              )}

              {transaction.completed_at && (
                <div className="timeline-item completed">
                  <div className="timeline-icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-title">交易完成</div>
                    <div className="timeline-time">{formatDate(transaction.completed_at)}</div>
                  </div>
                </div>
              )}

              {transaction.status === 'pending' && (
                <div className="timeline-item pending">
                  <div className="timeline-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-title">等待发货</div>
                  </div>
                </div>
              )}

              {transaction.status === 'shipped' && (
                <div className="timeline-item pending">
                  <div className="timeline-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-title">等待确认收货</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 区块链信息 */}
          {transaction.tx_hash && (
            <div className="section-card">
              <h2 className="section-title">
                <i className="fas fa-link"></i>
                区块链信息
              </h2>
              <div className="blockchain-info">
                <div className="info-row">
                  <span className="label">交易哈希:</span>
                  <span className="value hash">{transaction.tx_hash}</span>
                </div>
                {transaction.chain_tx_id && (
                  <div className="info-row">
                    <span className="label">链上交易ID:</span>
                    <span className="value">#{transaction.chain_tx_id}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="action-section">
            {transaction.status === 'pending' && isSeller && (
              <button
                className="btn btn-primary"
                onClick={handleShipProduct}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    处理中...
                  </>
                ) : (
                  <>
                    <i className="fas fa-shipping-fast"></i>
                    确认发货
                  </>
                )}
              </button>
            )}

            {transaction.status === 'shipped' && isBuyer && (
              <button
                className="btn btn-primary"
                onClick={handleConfirmReceipt}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    处理中...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check"></i>
                    确认收货
                  </>
                )}
              </button>
            )}

            {(transaction.status === 'pending' || transaction.status === 'shipped') && (
              <button
                className="btn btn-secondary"
                onClick={() => navigate(`/disputes/create?transaction=${transaction.id}`)}
                disabled={actionLoading}
              >
                <i className="fas fa-exclamation-triangle"></i>
                发起纠纷
              </button>
            )}

            {transaction.status === 'disputed' && transaction.dispute_id && (
              <button
                className="btn btn-primary"
                onClick={() => navigate(`/disputes/${transaction.dispute_id}`)}
              >
                <i className="fas fa-gavel"></i>
                查看纠纷消息
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TransactionDetail
