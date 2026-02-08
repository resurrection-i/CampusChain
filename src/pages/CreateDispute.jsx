import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { disputeAPI, transactionAPI } from '../services/api'
import CustomAlert from '../components/CustomAlert'
import Toast from '../components/Toast'
import { useCustomAlert } from '../hooks/useCustomAlert'
import { useToast } from '../hooks/useToast'
import './CreateDispute.css'

const CreateDispute = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isConnected, account } = useWeb3()
  const { alertState, hideAlert, showError, showConfirm } = useCustomAlert()
  const { toastState, hideToast, showSuccessToast } = useToast()
  const [transaction, setTransaction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    reason: '',
    description: '',
    evidence_urls: []
  })

  const transactionId = searchParams.get('transaction')

  useEffect(() => {
    if (isConnected && transactionId) {
      fetchTransaction()
    }
  }, [isConnected, transactionId])

  const fetchTransaction = async () => {
    try {
      setLoading(true)
      const response = await transactionAPI.getTransactionById(transactionId)
      setTransaction(response.transaction)
    } catch (error) {
      console.error('获取交易信息失败:', error)
      showError('获取交易信息失败: ' + error.message)
      setTimeout(() => navigate('/transactions'), 2000)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.reason.trim()) {
      showError('请选择纠纷原因')
      return
    }

    if (!formData.description.trim()) {
      showError('请填写详细说明')
      return
    }

    showConfirm(
      '确认发起纠纷？\n\n发起纠纷后，交易将被冻结，由平台管理员介入处理。',
      () => executeCreateDispute()
    )
  }

  const executeCreateDispute = async () => {

    try {
      setSubmitting(true)
      const response = await disputeAPI.createDispute({
        transaction_id: transactionId,
        reason: formData.reason,
        description: formData.description,
        evidence_urls: formData.evidence_urls
      })
      
      showSuccessToast('纠纷发起成功！')
      setTimeout(() => navigate('/disputes'), 1500)
    } catch (error) {
      console.error('发起纠纷失败:', error)
      showError('发起纠纷失败: ' + (error.message || '请重试'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  if (!isConnected) {
    return (
      <div className="create-dispute-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可发起纠纷</p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="create-dispute-page">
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
      <div className="create-dispute-page">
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

  return (
    <div className="create-dispute-page">
      <div className="container">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate('/transactions')}>
            <i className="fas fa-arrow-left"></i>
            返回
          </button>
          <h1>发起纠纷</h1>
        </div>

        <div className="dispute-form-container">
          <div className="transaction-info-card">
            <h3>交易信息</h3>
            <div className="info-row">
              <span className="label">交易ID:</span>
              <span className="value">#{transaction.id}</span>
            </div>
            <div className="info-row">
              <span className="label">商品:</span>
              <span className="value">{transaction.product_title}</span>
            </div>
            <div className="info-row">
              <span className="label">金额:</span>
              <span className="value">¥{transaction.amount}</span>
            </div>
            <div className="info-row">
              <span className="label">交易对方:</span>
              <span className="value">
                {transaction.buyer_address === account 
                  ? `卖家: ${transaction.seller_nickname || '匿名'}`
                  : `买家: ${transaction.buyer_nickname || '匿名'}`
                }
              </span>
            </div>
            <div className="info-row">
              <span className="label">交易时间:</span>
              <span className="value">{new Date(transaction.created_at).toLocaleString()}</span>
            </div>
          </div>

          <form className="dispute-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reason">
                纠纷原因 <span className="required">*</span>
              </label>
              <select
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
              >
                <option value="">请选择纠纷原因</option>
                <option value="未收到货">未收到货</option>
                <option value="商品与描述不符">商品与描述不符</option>
                <option value="商品质量问题">商品质量问题</option>
                <option value="卖家未发货">卖家未发货</option>
                <option value="买家恶意退款">买家恶意退款</option>
                <option value="其他">其他</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="description">
                详细说明 <span className="required">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="请详细描述纠纷情况，包括时间、经过等信息..."
                rows="6"
                required
              />
              <div className="form-hint">
                请尽可能详细地描述纠纷情况，这将有助于管理员更快地处理您的纠纷。
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="evidence">
                证据材料（可选）
              </label>
              <div className="evidence-upload">
                <i className="fas fa-cloud-upload-alt"></i>
                <p>支持上传图片、聊天记录截图等证据</p>
                <p className="hint">暂不支持上传，请在描述中说明</p>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/transactions')}
                disabled={submitting}
              >
                取消
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    提交中...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane"></i>
                    提交纠纷
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="dispute-notice">
            <i className="fas fa-info-circle"></i>
            <div>
              <h4>纠纷处理说明</h4>
              <ul>
                <li>发起纠纷后，交易将被冻结，资金由平台托管</li>
                <li>平台管理员将在3个工作日内介入处理</li>
                <li>请保持联系方式畅通，配合管理员调查</li>
                <li>恶意发起纠纷将影响您的信誉评分</li>
              </ul>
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

export default CreateDispute
