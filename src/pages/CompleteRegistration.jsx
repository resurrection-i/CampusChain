import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { authAPI } from '../services/api'
import './CompleteRegistration.css'

const CompleteRegistration = () => {
  const navigate = useNavigate()
  const { account, isConnected } = useWeb3()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nickname: '',
    email: '',
    recovery_email: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.nickname.trim()) {
      alert('请输入昵称')
      return
    }

    if (!formData.email.trim()) {
      alert('请输入邮箱')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      alert('邮箱格式不正确')
      return
    }

    try {
      setLoading(true)
      await authAPI.completeRegistration({
        nickname: formData.nickname,
        email: formData.email,
        recovery_email: formData.recovery_email || formData.email
      })

      alert('注册信息完善成功！欢迎使用校园二手交易平台')
      navigate('/')
    } catch (error) {
      console.error('完善注册信息失败:', error)
      alert('完善注册信息失败: ' + (error.message || '请重试'))
    } finally {
      setLoading(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="complete-registration-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可完善注册信息</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="complete-registration-page">
      <div className="container">
        <div className="registration-card">
          <div className="card-header">
            <i className="fas fa-user-plus"></i>
            <h1>完善注册信息</h1>
            <p>欢迎加入校园二手交易平台！请完善您的个人信息</p>
          </div>

          <div className="wallet-info">
            <div className="info-label">
              <i className="fas fa-wallet"></i>
              已连接钱包
            </div>
            <div className="wallet-address">{account}</div>
          </div>

          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="nickname">
                昵称 <span className="required">*</span>
              </label>
              <input
                type="text"
                id="nickname"
                name="nickname"
                value={formData.nickname}
                onChange={handleChange}
                placeholder="请输入您的昵称"
                required
                maxLength={50}
              />
              <div className="form-hint">
                昵称将在平台上公开显示
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">
                校园邮箱 <span className="required">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.name@university.edu"
                required
              />
              <div className="form-hint">
                用于身份验证和账户恢复，请使用真实的校园邮箱
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="recovery_email">
                恢复邮箱（可选）
              </label>
              <input
                type="email"
                id="recovery_email"
                name="recovery_email"
                value={formData.recovery_email}
                onChange={handleChange}
                placeholder="backup@email.com"
              />
              <div className="form-hint">
                用于账户恢复，如果不填写将使用校园邮箱
              </div>
            </div>

            <div className="notice-box">
              <i className="fas fa-info-circle"></i>
              <div>
                <h4>重要提示</h4>
                <ul>
                  <li>一个钱包地址只能注册一个账户</li>
                  <li>邮箱用于身份验证，请确保可以接收邮件</li>
                  <li>如果钱包丢失，可通过邮箱恢复账户</li>
                  <li>完成注册后即可开始使用平台功能</li>
                </ul>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/')}
                disabled={loading}
              >
                稍后完善
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    提交中...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check"></i>
                    完成注册
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CompleteRegistration
