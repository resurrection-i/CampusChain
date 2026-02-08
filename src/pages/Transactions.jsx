import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { transactionAPI } from '../services/api'
import './Transactions.css'

const Transactions = () => {
  const navigate = useNavigate()
  const { isConnected, account } = useWeb3()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, buy, sell
  const [confirmingId, setConfirmingId] = useState(null)

  useEffect(() => {
    if (isConnected) {
      fetchTransactions()
    }
  }, [isConnected, filter])

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const params = filter === 'all' ? {} : { type: filter }
      const response = await transactionAPI.getTransactions(params)
      setTransactions(response.transactions || [])
    } catch (error) {
      console.error('获取交易记录失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmReceipt = async (transactionId) => {
    const confirmed = window.confirm('确认已收到商品？确认后资金将转给卖家。')
    if (!confirmed) return

    try {
      setConfirmingId(transactionId)
      const response = await transactionAPI.confirmReceipt(transactionId)
      alert('确认收货成功！')
      fetchTransactions()
    } catch (error) {
      console.error('确认收货失败:', error)
      alert('确认收货失败')
    } finally {
      setConfirmingId(null)
    }
  }

  const handleShipProduct = async (transactionId) => {
    const confirmed = window.confirm('确认已发货？')
    if (!confirmed) return

    try {
      setConfirmingId(transactionId)
      await transactionAPI.shipProduct(transactionId)
      alert('发货成功！')
      fetchTransactions()
    } catch (error) {
      console.error('发货失败:', error)
      alert('发货失败')
    } finally {
      setConfirmingId(null)
    }
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { text: '待确认', class: 'status-pending' },
      reserved: { text: '已预订', class: 'status-reserved' },
      shipped: { text: '已发货', class: 'status-shipped' },
      completed: { text: '已完成', class: 'status-completed' },
      disputed: { text: '纠纷中', class: 'status-disputed' },
      cancelled: { text: '已取消', class: 'status-cancelled' }
    }
    const statusInfo = statusMap[status] || { text: status, class: '' }
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>
  }

  if (!isConnected) {
    return (
      <div className="transactions-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可查看交易记录</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="transactions-page">
      <div className="container">
        <div className="page-header">
          <h1>交易记录</h1>
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              全部
            </button>
            <button
              className={`filter-tab ${filter === 'buy' ? 'active' : ''}`}
              onClick={() => setFilter('buy')}
            >
              买入
            </button>
            <button
              className={`filter-tab ${filter === 'sell' ? 'active' : ''}`}
              onClick={() => setFilter('sell')}
            >
              卖出
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
            <p>加载中...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-receipt" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>暂无交易记录</h2>
            <p>去首页逛逛，发现心仪的商品吧</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              去首页
            </button>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-card">
                <div className="transaction-header">
                  {getStatusBadge(transaction.status)}
                </div>

                <div className="transaction-body">
                  <div className="product-info">
                    <img 
                      src={transaction.product_images ? JSON.parse(transaction.product_images)[0] : 'https://via.placeholder.com/80'} 
                      alt={transaction.product_title}
                      className="product-thumbnail"
                    />
                    <div className="product-details">
                      <h3>{transaction.product_title}</h3>
                      <div className="transaction-meta">
                        <span>
                          <i className="fas fa-user"></i>
                          {transaction.buyer_address === account ? (
                            <>卖家: {transaction.seller_nickname || '匿名'}</>
                          ) : (
                            <>买家: {transaction.buyer_nickname || '匿名'}</>
                          )}
                        </span>
                        <span>
                          <i className="fas fa-calendar"></i>
                          {new Date(transaction.created_at).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="transaction-amount">
                    <div className="amount-label">交易金额</div>
                    <div className="amount-value">¥{transaction.amount}</div>
                  </div>
                </div>

                <div className="transaction-footer">
                  <div className="transaction-actions">
                    {/* 卖家：待发货状态显示发货按钮 */}
                    {transaction.status === 'pending' && transaction.seller_address === account && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleShipProduct(transaction.id)}
                        disabled={confirmingId === transaction.id}
                      >
                        {confirmingId === transaction.id ? (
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
                    
                    {/* 买家：已发货状态显示确认收货按钮 */}
                    {transaction.status === 'shipped' && transaction.buyer_address === account && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleConfirmReceipt(transaction.id)}
                        disabled={confirmingId === transaction.id}
                      >
                        {confirmingId === transaction.id ? (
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
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/disputes/create?transaction=${transaction.id}`)}
                      >
                        <i className="fas fa-exclamation-triangle"></i>
                        发起纠纷
                      </button>
                    )}
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => navigate(`/transactions/${transaction.id}`)}
                    >
                      <i className="fas fa-info-circle"></i>
                      查看详情
                    </button>
                  </div>
                  {transaction.tx_hash && (
                    <div className="tx-hash">
                      <i className="fas fa-link"></i>
                      交易哈希: {transaction.tx_hash.substring(0, 10)}...{transaction.tx_hash.substring(56)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Transactions
