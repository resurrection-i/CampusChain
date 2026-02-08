import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { disputeAPI } from '../services/api'
import CustomAlert from '../components/CustomAlert'
import CustomPrompt from '../components/CustomPrompt'
import Toast from '../components/Toast'
import { useCustomAlert } from '../hooks/useCustomAlert'
import { useToast } from '../hooks/useToast'
import './DisputeDetail.css'

const DisputeDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isConnected, account, userInfo } = useWeb3()
  const { alertState, hideAlert, showSuccess, showError, showWarning, showConfirm } = useCustomAlert()
  const { toastState, hideToast, showSuccessToast, showErrorToast } = useToast()
  const [dispute, setDispute] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [showSolutionModal, setShowSolutionModal] = useState(false)
  const [showResolveModal, setShowResolveModal] = useState(false)
  const [resolveStep, setResolveStep] = useState(1) // 1: 输入处理结果, 2: 选择胜诉方
  const [resolveData, setResolveData] = useState({ resolution: '', winner_address: '' })
  const resolveResolutionRef = useRef('') // 使用ref存储resolution避免异步state问题
  const [message, setMessage] = useState('')
  const [solutionForm, setSolutionForm] = useState({
    solution_type: 'partial_refund',
    amount: '',
    description: ''
  })

  useEffect(() => {
    if (isConnected && id) {
      fetchDisputeDetail(true) // 首次加载显示 loading
      
      // 设置自动刷新，每10秒获取最新数据
      const intervalId = setInterval(() => {
        fetchDisputeDetail(false) // 轮询时不显示 loading
      }, 10000) // 10秒
      
      // 清理定时器
      return () => clearInterval(intervalId)
    }
  }, [isConnected, id])

  const fetchDisputeDetail = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true)
      }
      const response = await disputeAPI.getDisputeDetail(id)
      setDispute(response.dispute)
    } catch (error) {
      console.error('获取纠纷详情失败:', error)
      if (showLoading) {
        showError('获取纠纷详情失败')
      }
    } finally {
      if (showLoading) {
        setLoading(false)
      }
    }
  }

  const handleProposeSolution = async (e) => {
    e.preventDefault()

    if (!solutionForm.description.trim()) {
      showWarning('请填写解决方案说明')
      return
    }

    if (['partial_refund', 'compensation'].includes(solutionForm.solution_type) && !solutionForm.amount) {
      showWarning('请填写金额')
      return
    }

    try {
      setActionLoading(true)
      await disputeAPI.proposeSolution({
        dispute_id: parseInt(id),
        solution_type: solutionForm.solution_type,
        amount: solutionForm.amount ? parseFloat(solutionForm.amount) : null,
        description: solutionForm.description
      })

      showSuccessToast('解决方案已提出')
      setShowSolutionModal(false)
      setSolutionForm({
        solution_type: 'partial_refund',
        amount: '',
        description: ''
      })
      fetchDisputeDetail()
    } catch (error) {
      console.error('提出解决方案失败:', error)
      showError('提出解决方案失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleRespondToSolution = async (solutionId, action) => {
    const actionText = action === 'accept' ? '接受' : '拒绝'
    
    showConfirm(
      `确认${actionText}此解决方案？`,
      async () => {
        await executeRespondToSolution(solutionId, action, actionText)
      }
    )
  }

  const executeRespondToSolution = async (solutionId, action, actionText) => {

    try {
      setActionLoading(true)
      await disputeAPI.respondToSolution(solutionId, action)
      showSuccessToast(`已${actionText}解决方案`)
      fetchDisputeDetail()
    } catch (error) {
      console.error('响应解决方案失败:', error)
      showError('操作失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim()) {
      showWarning('请输入消息内容')
      return
    }

    try {
      setActionLoading(true)
      await disputeAPI.sendNegotiationMessage(parseInt(id), message)
      setMessage('')
      fetchDisputeDetail()
    } catch (error) {
      console.error('发送消息失败:', error)
      showError('发送消息失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancelDispute = () => {
    showConfirm(
      '确认撤销纠纷？撤销后交易将恢复正常状态。',
      async () => {
        await executeCancelDispute()
      }
    )
  }

  const executeCancelDispute = async () => {

    try {
      setActionLoading(true)
      await disputeAPI.cancelDispute(parseInt(id))
      showSuccessToast('纠纷已撤销')
      setTimeout(() => navigate('/disputes'), 1000)
    } catch (error) {
      console.error('撤销纠纷失败:', error)
      showError('撤销失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleEscalate = () => {
    showConfirm(
      '确认申请平台介入？\n\n申请后将由管理员审核处理，双方将无法自行协商。',
      async () => {
        await executeEscalate()
      }
    )
  }

  const executeEscalate = async () => {

    try {
      setActionLoading(true)
      await disputeAPI.escalateDispute(parseInt(id))
      
      // 自动通知管理员
      try {
        await disputeAPI.notifyAdminForDispute(parseInt(id))
      } catch (notifyError) {
        console.error('通知管理员失败:', notifyError)
        // 即使通知失败，申请仍然成功
      }
      
      showSuccessToast('已申请平台介入，管理员将收到通知')
      fetchDisputeDetail()
    } catch (error) {
      console.error('申请平台介入失败:', error)
      showError('操作失败')
    } finally {
      setActionLoading(false)
    }
  }

  const handleResolveDispute = () => {
    setResolveStep(1)
    setResolveData({ resolution: '', winner_address: '' })
    resolveResolutionRef.current = ''
    setShowResolveModal(true)
  }

  const handleResolveStepConfirm = (value) => {
    console.log('步骤:', resolveStep, '输入值:', value)
    
    if (resolveStep === 1) {
      // 第一步：输入处理结果，使用ref存储
      if (!value || !value.trim()) {
        showWarning('请输入处理结果')
        return
      }
      
      resolveResolutionRef.current = value
      setResolveData(prev => ({ ...prev, resolution: value }))
      console.log('已保存处理结果到ref:', value)
      
      // 关闭当前弹窗，然后打开第二步
      setShowResolveModal(false)
      setTimeout(() => {
        setResolveStep(2)
        setShowResolveModal(true)
      }, 100)
    } else if (resolveStep === 2) {
      // 第二步：选择胜诉方
      if (!value) {
        showWarning('请选择胜诉方')
        return
      }
      
      const winner_address = value === 'buyer' ? dispute.buyer_address : dispute.seller_address
      console.log('将提交纠纷解决:', { resolution: resolveResolutionRef.current, winner_address })
      setShowResolveModal(false)
      
      // 执行解决纠纷，使用ref中存储的resolution值
      executeResolveDispute(resolveResolutionRef.current, winner_address)
    }
  }

  const executeResolveDispute = async (resolution, winner_address) => {
    try {
      setActionLoading(true)
      await disputeAPI.resolveDispute(parseInt(id), {
        resolution: resolution.trim(),
        winner_address
      })
      showSuccessToast('纠纷已解决')
      setTimeout(() => navigate('/disputes'), 1000)
    } catch (error) {
      console.error('解决纠纷失败:', error)
      showError('解决失败，请重试')
    } finally {
      setActionLoading(false)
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
    // 如果状态在映射表中，返回映射值；否则返回状态本身（确保不显示英文）
    if (statusMap[status]) {
      return statusMap[status]
    }
    // 对于未知状态，返回默认值
    return { text: '未知状态', class: '', icon: 'fa-question-circle' }
  }

  const getSolutionTypeName = (type) => {
    const typeMap = {
      'refund_only': '仅退款',
      'return_refund': '退货退款',
      'partial_refund': '部分退款',
      'resend': '重新发货',
      'compensation': '补偿',
      'cancel': '取消交易'
    }
    return typeMap[type] || type
  }

  const isBuyer = dispute && dispute.buyer_address?.toLowerCase() === account?.toLowerCase()
  const isSeller = dispute && dispute.seller_address?.toLowerCase() === account?.toLowerCase()
  const isInitiator = dispute && dispute.initiator_address?.toLowerCase() === account?.toLowerCase()
  const isAdmin = userInfo?.role === 2 // 管理员角色为2

  if (!isConnected) {
    return (
      <div className="dispute-detail-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet"></i>
            <h2>请先连接钱包</h2>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="dispute-detail-page">
        <div className="container">
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin"></i>
            <p>加载中...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!dispute) {
    return (
      <div className="dispute-detail-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-exclamation-circle"></i>
            <h2>纠纷不存在</h2>
            <button className="btn btn-primary" onClick={() => navigate('/disputes')}>
              返回纠纷列表
            </button>
          </div>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusInfo(dispute.status)
  const currentSolution = dispute.solutions?.find(s => s.status === 'proposed')
  const canProposeSolution = (dispute.status === 'pending' || dispute.status === 'negotiating') && (isBuyer || isSeller)
  const canRespondToSolution = currentSolution && currentSolution.proposer_address !== account && (isBuyer || isSeller)
  const canCancel = isInitiator && (dispute.status === 'pending' || dispute.status === 'negotiating')
  const canEscalate = (isBuyer || isSeller) && (dispute.status === 'pending' || dispute.status === 'negotiating')
  const canResolve = isAdmin && (dispute.status === 'pending' || dispute.status === 'negotiating' || dispute.status === 'escalated')

  // 调试日志
  console.log('🔍 纠纷详情页调试信息:')
  console.log('- 用户角色:', userInfo?.role)
  console.log('- 是否管理员:', isAdmin)
  console.log('- 纠纷状态:', dispute.status)
  console.log('- 可以解决纠纷:', canResolve)

  return (
    <div className="dispute-detail-page">
      <div className="container">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate('/disputes')}>
            <i className="fas fa-arrow-left"></i>
            返回
          </button>
          <h1>纠纷详情</h1>
        </div>

        {/* 状态卡片 */}
        <div className="status-card">
          <div className="status-header">
            <i className={`fas ${statusInfo.icon}`}></i>
            <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>
          </div>
          {/* 移除纠纷编号显示 */}
        </div>

        {/* 基本信息 */}
        <div className="section-card">
          <h2 className="section-title">
            <i className="fas fa-info-circle"></i>
            基本信息
          </h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">纠纷原因:</span>
              <span className="value">{dispute.reason}</span>
            </div>
            <div className="info-item">
              <span className="label">详细说明:</span>
              <span className="value">{dispute.description}</span>
            </div>
            <div className="info-item">
              <span className="label">商品:</span>
              <span className="value">{dispute.product_title}</span>
            </div>
            <div className="info-item">
              <span className="label">交易金额:</span>
              <span className="value price">¥{dispute.amount}</span>
            </div>
            <div className="info-item">
              <span className="label">发起时间:</span>
              <span className="value">{new Date(dispute.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* 当前解决方案 */}
        {currentSolution && (
          <div className="section-card solution-card">
            <h2 className="section-title">
              <i className="fas fa-lightbulb"></i>
              当前解决方案
            </h2>
            <div className="solution-content">
              <div className="solution-header">
                <span className="solution-type">{getSolutionTypeName(currentSolution.solution_type)}</span>
                {currentSolution.amount && (
                  <span className="solution-amount">¥{currentSolution.amount}</span>
                )}
              </div>
              <p className="solution-description">{currentSolution.description}</p>
              <div className="solution-meta">
                <span>提出方: {currentSolution.proposer_nickname || '匿名'}</span>
                <span>提出时间: {new Date(currentSolution.created_at).toLocaleString()}</span>
              </div>

              {canRespondToSolution && (
                <div className="solution-actions">
                  <button
                    className="btn btn-success"
                    onClick={() => handleRespondToSolution(currentSolution.id, 'accept')}
                    disabled={actionLoading}
                  >
                    <i className="fas fa-check"></i>
                    接受方案
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleRespondToSolution(currentSolution.id, 'reject')}
                    disabled={actionLoading}
                  >
                    <i className="fas fa-times"></i>
                    拒绝方案
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 协商记录 */}
        {dispute.messages && dispute.messages.length > 0 && (
          <div className="section-card">
            <h2 className="section-title">
              <i className="fas fa-comments"></i>
              协商记录
            </h2>
            <div className="messages-list">
              {dispute.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message-item ${msg.sender_address === account ? 'own' : 'other'}`}
                >
                  <div className="message-header">
                    <span className="sender">
                      {msg.sender_role === 'admin' ? '管理员' : msg.sender_nickname || '匿名'}
                    </span>
                    <span className="time">{new Date(msg.created_at).toLocaleString()}</span>
                  </div>
                  <div className="message-content">{msg.content}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 发送消息 */}
        {(dispute.status === 'pending' || dispute.status === 'negotiating' || dispute.status === 'escalated') && (
          <div className="section-card">
            <h2 className="section-title">
              <i className="fas fa-paper-plane"></i>
              发送消息
            </h2>
            <div className="message-input-area">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="输入协商消息..."
                rows="3"
              />
              <button
                className="btn btn-primary"
                onClick={handleSendMessage}
                disabled={actionLoading || !message.trim()}
              >
                <i className="fas fa-paper-plane"></i>
                发送
              </button>
            </div>
          </div>
        )}

        {/* 操作历史 */}
        {dispute.actions && dispute.actions.length > 0 && (
          <div className="section-card">
            <h2 className="section-title">
              <i className="fas fa-history"></i>
              操作历史
            </h2>
            <div className="timeline">
              {dispute.actions.map((action) => (
                <div key={action.id} className="timeline-item">
                  <div className="timeline-icon">
                    <i className="fas fa-circle"></i>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-title">
                      {action.actor_nickname || '匿名'} - {action.content}
                    </div>
                    <div className="timeline-time">
                      {new Date(action.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="action-section">
          {canProposeSolution && (
            <button
              className="btn btn-primary"
              onClick={() => setShowSolutionModal(true)}
              disabled={actionLoading}
            >
              <i className="fas fa-lightbulb"></i>
              提出解决方案
            </button>
          )}

          {canCancel && (
            <button
              className="btn btn-outline"
              onClick={handleCancelDispute}
              disabled={actionLoading}
            >
              <i className="fas fa-times"></i>
              撤销纠纷
            </button>
          )}

          {canEscalate && (
            <button
              className="btn btn-warning"
              onClick={handleEscalate}
              disabled={actionLoading}
            >
              <i className="fas fa-gavel"></i>
              申请平台介入
            </button>
          )}

          {canResolve && (
            <button
              className="btn btn-success"
              onClick={handleResolveDispute}
              disabled={actionLoading}
            >
              <i className="fas fa-check-circle"></i>
              解决纠纷
            </button>
          )}
        </div>

        {/* 提出方案模态框 */}
        {showSolutionModal && (
          <div className="modal-overlay" onClick={() => setShowSolutionModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>提出解决方案</h3>
                <button className="modal-close" onClick={() => setShowSolutionModal(false)}>
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <form onSubmit={handleProposeSolution}>
                <div className="form-group">
                  <label>方案类型</label>
                  <select
                    value={solutionForm.solution_type}
                    onChange={(e) => setSolutionForm({ ...solutionForm, solution_type: e.target.value })}
                  >
                    <option value="partial_refund">部分退款</option>
                    <option value="refund_only">仅退款</option>
                    <option value="return_refund">退货退款</option>
                    <option value="compensation">补偿</option>
                    <option value="resend">重新发货</option>
                    <option value="cancel">取消交易</option>
                  </select>
                </div>

                {['partial_refund', 'compensation'].includes(solutionForm.solution_type) && (
                  <div className="form-group">
                    <label>金额</label>
                    <input
                      type="number"
                      value={solutionForm.amount}
                      onChange={(e) => setSolutionForm({ ...solutionForm, amount: e.target.value })}
                      placeholder="请输入金额"
                      min="0"
                      step="0.01"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>方案说明</label>
                  <textarea
                    value={solutionForm.description}
                    onChange={(e) => setSolutionForm({ ...solutionForm, description: e.target.value })}
                    placeholder="请详细说明解决方案..."
                    rows="4"
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowSolutionModal(false)}
                  >
                    取消
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                    {actionLoading ? '提交中...' : '提交方案'}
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

        {/* 解决纠纷弹窗 */}
        <CustomPrompt
          key={`resolve-step-${resolveStep}`}
          isOpen={showResolveModal}
          onClose={() => setShowResolveModal(false)}
          onConfirm={handleResolveStepConfirm}
          title={resolveStep === 1 ? '输入处理结果' : '选择胜诉方'}
          message={resolveStep === 1 ? '请详细说明纠纷的处理结果和理由：' : '请选择纠纷的胜诉方：'}
          placeholder={resolveStep === 1 ? '请输入处理结果...' : '请选择胜诉方'}
          type={resolveStep === 1 ? 'textarea' : 'select'}
          options={resolveStep === 2 ? [
            { value: 'buyer', label: `支持买家 (${dispute?.buyer_nickname || '买家'})` },
            { value: 'seller', label: `支持卖家 (${dispute?.seller_nickname || '卖家'})` }
          ] : []}
          required={true}
          maxLength={resolveStep === 1 ? 500 : null}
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

export default DisputeDetail
