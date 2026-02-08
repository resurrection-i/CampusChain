import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { authAPI } from '../services/api'
import './Profile.css'

const Profile = () => {
  const navigate = useNavigate()
  const { isConnected, account, user } = useWeb3()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    nickname: '',
    email: ''
  })
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    if (isConnected) {
      fetchProfile()
    }
  }, [isConnected])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await authAPI.getProfile()
      setProfile(response.user)
      setFormData({
        nickname: response.user.nickname || '',
        email: response.user.email || ''
      })
    } catch (error) {
      console.error('获取用户信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleUpdateProfile = async () => {
    try {
      await authAPI.updateProfile(formData)
      alert('更新成功')
      setIsEditing(false)
      fetchProfile()
    } catch (error) {
      console.error('更新失败:', error)
      alert('更新失败')
    }
  }

  const handleVerifyEmail = async () => {
    if (!formData.email) {
      alert('请先输入邮箱')
      return
    }

    const confirmed = window.confirm(`确认使用邮箱 ${formData.email} 进行认证？\n认证后将升级为认证用户。`)
    if (!confirmed) return

    try {
      setIsVerifying(true)
      await authAPI.verifyEmail(formData.email)
      alert('邮箱验证成功！')
      fetchProfile()
    } catch (error) {
      console.error('邮箱验证失败:', error)
      alert('邮箱验证失败')
    } finally {
      setIsVerifying(false)
    }
  }

  const getRoleBadge = (role) => {
    const roleMap = {
      0: { text: '普通用户', class: 'role-user', icon: 'fa-user' },
      1: { text: '认证用户', class: 'role-verified', icon: 'fa-check-circle' },
      2: { text: '管理员', class: 'role-admin', icon: 'fa-shield-alt' }
    }
    const roleInfo = roleMap[role] || roleMap[0]
    return (
      <span className={`role-badge ${roleInfo.class}`}>
        <i className={`fas ${roleInfo.icon}`}></i>
        {roleInfo.text}
      </span>
    )
  }

  if (!isConnected) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet" style={{ fontSize: '64px', color: 'var(--text-secondary)' }}></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后即可查看个人信息</p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
            <p>加载中...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          {/* 左侧：用户信息卡片 */}
          <div className="profile-sidebar">
            <div className="profile-card">
              <div className="profile-avatar">
                {user?.nickname ? user.nickname.charAt(0).toUpperCase() : (profile?.nickname ? profile.nickname.charAt(0).toUpperCase() : 'U')}
              </div>
              <h2 className="profile-name">{user?.nickname || profile?.nickname || '未设置昵称'}</h2>
              {getRoleBadge(profile?.role || 0)}
              
              <div className="profile-address">
                <i className="fas fa-wallet"></i>
                <span>{account?.substring(0, 6)}...{account?.substring(38)}</span>
              </div>

              <div className="profile-stats">
                <div className="stat-item">
                  <div className="stat-value">{profile?.total_sales || 0}</div>
                  <div className="stat-label">总销售</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{profile?.total_purchases || 0}</div>
                  <div className="stat-label">总购买</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{profile?.reputation || 100}</div>
                  <div className="stat-label">信誉积分</div>
                </div>
              </div>

              <div className="profile-actions">
                <button className="btn btn-primary btn-block" onClick={() => navigate('/my-products')}>
                  <i className="fas fa-box"></i>
                  我的商品
                </button>
                <button className="btn btn-secondary btn-block" onClick={() => navigate('/transactions')}>
                  <i className="fas fa-receipt"></i>
                  交易记录
                </button>
              </div>
            </div>
          </div>

          {/* 右侧：详细信息 */}
          <div className="profile-main">
            <div className="info-section">
              <div className="section-header">
                <h3>基本信息</h3>
                {!isEditing ? (
                  <button className="btn btn-outline btn-sm" onClick={() => setIsEditing(true)}>
                    <i className="fas fa-edit"></i>
                    编辑
                  </button>
                ) : (
                  <div className="edit-actions">
                    <button className="btn btn-primary btn-sm" onClick={handleUpdateProfile}>
                      <i className="fas fa-save"></i>
                      保存
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>
                      取消
                    </button>
                  </div>
                )}
              </div>

              <div className="info-grid">
                <div className="info-item">
                  <label>昵称</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="nickname"
                      value={formData.nickname}
                      onChange={handleChange}
                      placeholder="请输入昵称"
                      className="form-input"
                    />
                  ) : (
                    <div className="info-value">{profile?.nickname || '未设置'}</div>
                  )}
                </div>

                <div className="info-item">
                  <label>钱包地址</label>
                  <div className="info-value address-value">
                    {account}
                    <button 
                      className="copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(account)
                        alert('已复制到剪贴板')
                      }}
                    >
                      <i className="fas fa-copy"></i>
                    </button>
                  </div>
                </div>

                <div className="info-item">
                  <label>校园邮箱</label>
                  {isEditing ? (
                    <div className="email-input-group">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="请输入校园邮箱"
                        className="form-input"
                      />
                      {!profile?.is_verified && formData.email && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={handleVerifyEmail}
                          disabled={isVerifying}
                        >
                          {isVerifying ? '验证中...' : '验证邮箱'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="info-value">
                      {profile?.email || '未绑定'}
                      {profile?.is_verified && (
                        <span className="verified-badge">
                          <i className="fas fa-check-circle"></i>
                          已验证
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="info-item">
                  <label>注册时间</label>
                  <div className="info-value">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '-'}
                  </div>
                </div>
              </div>
            </div>

            {/* 链上数据 */}
            {profile?.chainReputation && (
              <div className="info-section">
                <div className="section-header">
                  <h3>
                    <i className="fas fa-link"></i>
                    链上数据
                  </h3>
                </div>
                <div className="chain-data">
                  <div className="chain-item">
                    <span className="chain-label">链上销售次数</span>
                    <span className="chain-value">{profile.chainReputation.totalSales}</span>
                  </div>
                  <div className="chain-item">
                    <span className="chain-label">链上购买次数</span>
                    <span className="chain-value">{profile.chainReputation.totalPurchases}</span>
                  </div>
                  <div className="chain-item">
                    <span className="chain-label">链上信誉积分</span>
                    <span className="chain-value">{profile.chainReputation.reputationScore}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 认证提示 */}
            {!profile?.is_verified && (
              <div className="info-section verification-tip">
                <div className="tip-icon">
                  <i className="fas fa-info-circle"></i>
                </div>
                <div className="tip-content">
                  <h4>完成邮箱认证，升级为认证用户</h4>
                  <p>认证用户享有更高的信誉权重，商品优先展示，参与纠纷投票等特权。</p>
                  <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                    立即认证
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
