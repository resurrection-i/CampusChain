import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { disputeAPI } from '../services/api'
import CustomAlert from '../components/CustomAlert'
import Toast from '../components/Toast'
import { useCustomAlert } from '../hooks/useCustomAlert'
import { useToast } from '../hooks/useToast'
import './AdminDisputes.css'

const AdminDisputes = () => {
  const navigate = useNavigate()
  const { isConnected, user } = useWeb3()
  const { alertState, hideAlert, showSuccess, showError, showWarning } = useCustomAlert()
  const { toastState, hideToast, showSuccessToast } = useToast()
  const [disputes, setDisputes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('pending') // 默认显示待处理的纠纷
  const [selectedDispute, setSelectedDispute] = useState(null)
  const [showResolveModal, setShowResolveModal] = useState(false)
  const [resolveForm, setResolveForm] = useState({
    winner_address: '',
    resolution: ''
  })

  useEffect(() => {
    if (isConnected) {
      // 检查是否是管理员
      if (user?.role !== 2) {
        showError('您没有管理员权限')
        navigate('/')
        return
      }
      fetchDisputes()
    }
  }, [isConnected, filter, user])

  const fetchDisputes = async () => {
    try {
      setLoading(true)
      // 如果 filter 是 'all'，不传 status 参数
      const params = filter === 'all' ? {} : { status: filter }
      const response = await disputeAPI.getDisputes(params)
      setDisputes(response.disputes || [])
    } catch (error) {
      console.error('获取纠纷列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = (dispute) => {
    navigate(`/disputes/${dispute.id}`)
  }

  const handleResolveClick = (dispute) => {
    setSelectedDispute(dispute)
    setResolveForm({
      winner_address: '',
      resolution: ''
    })
    setShowResolveModal(true)
  }

  const handleResolveSubmit = async (e) => {
    e.preventDefault()

    if (!resolveForm.winner_address) {
      showWarning('请选择胜诉方')
      return
    }

    if (!resolveForm.resolution.trim()) {
      showWarning('请填写处理结果')
      return
    }

    try {
      await disputeAPI.resolveDispute(selectedDispute.id, resolveForm)
      showSuccessToast('纠纷处理成功')
      setShowResolveModal(false)
      fetchDisputes()
    } catch (error) {
      console.error('处理纠纷失败:', error)
      showError('处理失败，请重试')
    }
  }

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { text: '待处理', class: 'status-pending', icon: 'fa-clock' },
      negotiating: { text: '协商中', class: 'status-negotiating', icon: 'fa-comments' },
      escalated: { text: '平台介入', class: 'status-escalated', icon: 'fa-gavel' },
      resolved: { text: '已解决', class: 'status-resolved', icon: 'fa-check-circle' },
      cancelled: { text: '已撤销', class: 'status-cancelled', icon: 'fa-times-circle' }
    }
    return statusMap[status] || { text: status, class: '', icon: 'fa-question-circle' }
  }

  const getReasonIcon = (reason) => {
    const reasonMap = {
      '商品与描述不符': 'fa-exclamation-triangle',
      '商品质量问题': 'fa-tools',
      '未收到商品': 'fa-box-open',
      '商品损坏': 'fa-heart-broken',
      '其他': 'fa-question-circle'
    }
    return reasonMap[reason] || 'fa-question-circle'
  }

  if (!isConnected) {
    return (
      <div className="admin-disputes-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet"></i>
            <h2>请先连接钱包</h2>
          </div>
        </div>
      </div>
    )
  }

  if (user?.role !== 2) {
    return (
      <div className="admin-disputes-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-shield-alt"></i>
            <h2>需要管理员权限</h2>
            <p>您没有权限访问此页面</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-disputes-page">
      <div className="container">
        <div className="page-header">
          <div className="header-left">
            <i className="fas fa-gavel"></i>
            <h1>纠纷管理</h1>
          </div>
          <div className="admin-badge">
            <i className="fas fa-shield-alt"></i>
            管理员
          </div>
        </div>

        {/* 筛选器 */}
        <div className="filter-section">
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'escalated' ? 'active' : ''}`}
              onClick={() => setFilter('escalated')}
            >
              <i className="fas fa-exclamation-circle"></i>
              待处理
            </button>
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              <i className="fas fa-list"></i>
              全部纠纷
            </button>
            <button
              className={`filter-tab ${filter === 'resolved' ? 'active' : ''}`}
              onClick={() => setFilter('resolved')}
            >
              <i className="fas fa-check-circle"></i>
              已处理
            </button>
          </div>
        </div>

        {/* 纠纷列表 */}
        {loading ? (
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin"></i>
            <p>加载中...</p>
          </div>
        ) : disputes.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-inbox"></i>
            <h2>暂无纠纷</h2>
            <p>当前没有需要处理的纠纷</p>
          </div>
        ) : (
          <div className="disputes-grid">
            {disputes.map((dispute) => {
              const statusInfo = getStatusInfo(dispute.status)
              return (
                <div key={dispute.id} className="dispute-card">
                  <div className="card-header">
                    <span className={`status-badge ${statusInfo.class}`}>
                      <i className={`fas ${statusInfo.icon}`}></i>
                      {statusInfo.text}
                    </span>
                  </div>

                  <div className="card-body">
                    <div className="dispute-reason">
                      <i className={`fas ${getReasonIcon(dispute.reason)}`}></i>
                      {dispute.reason}
                    </div>

                    <div className="dispute-info">
                      <div className="info-row">
                        <span className="label">商品:</span>
                        <span className="value">{dispute.product_title}</span>
                      </div>
                      <div className="info-row">
                        <span className="label">金额:</span>
                        <span className="value price">¥{dispute.amount}</span>
                      </div>
                      <div className="info-row">
                        <span className="label">发起人:</span>
                        <span className="value">{dispute.initiator_nickname}</span>
                      </div>
                      <div className="info-row">
                        <span className="label">发起时间:</span>
                        <span className="value">
                          {new Date(dispute.created_at).toLocaleString()}
                        </span>
                      </div>
                      {dispute.escalated_at && (
                        <div className="info-row">
                          <span className="label">升级时间:</span>
                          <span className="value highlight">
                            {new Date(dispute.escalated_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="dispute-description">
                      <p>{dispute.description}</p>
                    </div>
                  </div>

                  <div className="card-footer">
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => handleViewDetail(dispute)}
                    >
                      <i className="fas fa-eye"></i>
                      查看详情
                    </button>
                    {dispute.status === 'escalated' && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleResolveClick(dispute)}
                      >
                        <i className="fas fa-gavel"></i>
                        处理纠纷
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 处理纠纷模态框 */}
        {showResolveModal && selectedDispute && (
          <div className="modal-overlay" onClick={() => setShowResolveModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>处理纠纷</h3>
                <button className="modal-close" onClick={() => setShowResolveModal(false)}>
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <form onSubmit={handleResolveSubmit}>
                <div className="modal-body">
                  <div className="dispute-summary">
                    <h4>{selectedDispute.product_title}</h4>
                    <p className="reason">原因: {selectedDispute.reason}</p>
                    <p className="description">{selectedDispute.description}</p>
                  </div>

                  <div className="form-group">
                    <label>判决结果 *</label>
                    <div className="radio-group">
                      <label className="radio-label buyer-option">
                        <input
                          type="radio"
                          name="winner"
                          value={selectedDispute.buyer_address}
                          checked={resolveForm.winner_address === selectedDispute.buyer_address}
                          onChange={(e) => setResolveForm({ ...resolveForm, winner_address: e.target.value })}
                        />
                        <div className="option-content">
                          <i className="fas fa-user-check"></i>
                          <div>
                            <span className="option-title">支持买家</span>
                            <small className="option-subtitle">({selectedDispute.buyer_nickname})</small>
                            <div className="option-description">买家投诉成立，退款给买家</div>
                          </div>
                        </div>
                      </label>
                      <label className="radio-label seller-option">
                        <input
                          type="radio"
                          name="winner"
                          value={selectedDispute.seller_address}
                          checked={resolveForm.winner_address === selectedDispute.seller_address}
                          onChange={(e) => setResolveForm({ ...resolveForm, winner_address: e.target.value })}
                        />
                        <div className="option-content">
                          <i className="fas fa-store"></i>
                          <div>
                            <span className="option-title">支持卖家</span>
                            <small className="option-subtitle">({selectedDispute.seller_nickname})</small>
                            <div className="option-description">卖家无责任，维持原交易</div>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>处理说明 *</label>
                    <textarea
                      value={resolveForm.resolution}
                      onChange={(e) => setResolveForm({ ...resolveForm, resolution: e.target.value })}
                      placeholder="请详细说明处理结果和理由..."
                      rows="5"
                      required
                    />
                  </div>

                  <div className="warning-box">
                    <i className="fas fa-exclamation-triangle"></i>
                    <div>
                      <strong>重要提示</strong>
                      <p>处理结果将记录在区块链上，无法撤销。请仔细审核后再提交。</p>
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowResolveModal(false)}
                  >
                    取消
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="fas fa-gavel"></i>
                    确认处理
                  </button>
                </div>
              </form>
            </div>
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

export default AdminDisputes
