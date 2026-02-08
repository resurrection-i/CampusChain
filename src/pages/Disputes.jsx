import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { disputeAPI } from '../services/api'
import './Disputes.css'

const Disputes = () => {
  const navigate = useNavigate()
  const { isConnected, account } = useWeb3()
  const [disputes, setDisputes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, pending, resolved

  useEffect(() => {
    if (isConnected) {
      fetchDisputes()
    }
  }, [isConnected, filter])

  const fetchDisputes = async () => {
    try {
      setLoading(true)
      const params = filter === 'all' ? {} : { status: filter }
      const response = await disputeAPI.getDisputes(params)
      setDisputes(response.disputes || [])
    } catch (error) {
      console.error('获取纠纷列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { text: '待处理', class: 'status-pending' },
      negotiating: { text: '协商中', class: 'status-negotiating' },
      escalated: { text: '平台介入', class: 'status-escalated' },
      resolved: { text: '已解决', class: 'status-resolved' },
      rejected: { text: '已驳回', class: 'status-rejected' }
    }
    const statusInfo = statusMap[status] || { text: status, class: '' }
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>
  }

  const getReasonIcon = (reason) => {
    const iconMap = {
      '未收到货': 'fa-box-open',
      '商品与描述不符': 'fa-exclamation-circle',
      '商品质量问题': 'fa-tools',
      '卖家未发货': 'fa-shipping-fast',
      '买家恶意退款': 'fa-ban',
      '其他': 'fa-question-circle'
    }
    return iconMap[reason] || 'fa-question-circle'
  }

  if (!isConnected) {
    return (
      <div className="disputes-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可查看纠纷记录</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="disputes-page">
      <div className="container">
        <div className="page-header">
          <h1>纠纷管理</h1>
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              全部
            </button>
            <button
              className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              待处理
            </button>
            <button
              className={`filter-tab ${filter === 'resolved' ? 'active' : ''}`}
              onClick={() => setFilter('resolved')}
            >
              已解决
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
            <p>加载中...</p>
          </div>
        ) : disputes.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-handshake" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>暂无纠纷记录</h2>
            <p>保持良好的交易习惯，避免产生纠纷</p>
            <button className="btn btn-primary" onClick={() => navigate('/transactions')}>
              查看交易记录
            </button>
          </div>
        ) : (
          <div className="disputes-list">
            {disputes.map((dispute) => (
              <div key={dispute.id} className="dispute-card">
                <div className="dispute-header">
                  {getStatusBadge(dispute.status)}
                </div>

                <div className="dispute-body">
                  <div className="dispute-info">
                    <div className="reason-section">
                      <i className={`fas ${getReasonIcon(dispute.reason)}`}></i>
                      <div>
                        <h3>{dispute.reason}</h3>
                        <p className="description">{dispute.description}</p>
                      </div>
                    </div>

                    <div className="transaction-info">
                      <div className="info-item">
                        <span className="label">商品:</span>
                        <span className="value">{dispute.product_title}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">金额:</span>
                        <span className="value">¥{dispute.amount}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">发起人:</span>
                        <span className="value">
                          {dispute.initiator_address === account ? '我' : dispute.initiator_nickname || '匿名'}
                        </span>
                      </div>
                      <div className="info-item">
                        <span className="label">发起时间:</span>
                        <span className="value">{new Date(dispute.created_at).toLocaleString()}</span>
                      </div>
                    </div>

                    {dispute.status === 'resolved' && dispute.resolution && (
                      <div className="resolution-section">
                        <h4>
                          <i className="fas fa-gavel"></i>
                          处理结果
                        </h4>
                        <p>{dispute.resolution}</p>
                        <div className="resolution-meta">
                          <span>
                            <i className="fas fa-trophy"></i>
                            胜诉方: {dispute.winner_address === account ? '我' : '对方'}
                          </span>
                          <span>
                            <i className="fas fa-calendar-check"></i>
                            处理时间: {new Date(dispute.resolved_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="dispute-footer">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => navigate(`/transactions/${dispute.transaction_id}`)}
                  >
                    <i className="fas fa-receipt"></i>
                    查看交易
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Disputes
