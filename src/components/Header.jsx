import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import './Header.css'

const Header = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { account, isConnecting, connectWallet, disconnectWallet, isConnected, user } = useWeb3()
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isActive = (path) => location.pathname === path

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/categories?search=${searchQuery}`)
    }
  }

  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const handleMenuClick = (path) => {
    navigate(path)
    setShowUserMenu(false)
  }

  const handleDisconnect = () => {
    disconnectWallet()
    setShowUserMenu(false)
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <i className="fas fa-graduation-cap"></i>
            <span>校园二手市场</span>
          </Link>

          <nav className="nav">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              首页
            </Link>
            <Link to="/categories" className={`nav-link ${isActive('/categories') ? 'active' : ''}`}>
              分类
            </Link>
            <Link to="/sell" className={`nav-link ${isActive('/sell') ? 'active' : ''}`}>
              我要卖
            </Link>
            <Link to="/messages" className={`nav-link ${isActive('/messages') ? 'active' : ''}`}>
              消息
            </Link>
          </nav>

          <div className="header-actions">
            <form className="search-box" onSubmit={handleSearch}>
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="搜索校园好物..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            {isConnected ? (
              <div className="user-menu-wrapper" ref={menuRef}>
                <div className="wallet-info" onClick={() => setShowUserMenu(!showUserMenu)}>
                  <div className="user-avatar">
                    {user?.nickname ? user.nickname.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span>{formatAddress(account)}</span>
                  <i className={`fas fa-chevron-down ${showUserMenu ? 'rotate' : ''}`}></i>
                </div>
                
                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <div className="user-avatar-large">
                        {user?.nickname ? user.nickname.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="user-info">
                        <div className="user-name">
                          {user?.nickname || '未设置昵称'}
                          {user?.role === 2 && <span className="role-badge-admin">管理员</span>}
                        </div>
                        <div className="user-address">{formatAddress(account)}</div>
                      </div>
                    </div>
                    
                    <div className="dropdown-divider"></div>
                    
                    <div className="dropdown-menu">
                      <button className="menu-item" onClick={() => handleMenuClick('/profile')}>
                        <i className="fas fa-user"></i>
                        <span>个人中心</span>
                      </button>
                      <button className="menu-item" onClick={() => handleMenuClick('/my-products')}>
                        <i className="fas fa-box"></i>
                        <span>我的商品</span>
                      </button>
                      <button className="menu-item" onClick={() => handleMenuClick('/transactions')}>
                        <i className="fas fa-receipt"></i>
                        <span>交易记录</span>
                      </button>
                      <button className="menu-item" onClick={() => handleMenuClick('/messages')}>
                        <i className="fas fa-envelope"></i>
                        <span>我的消息</span>
                      </button>
                      {user?.role === 2 && (
                        <>
                          <div className="dropdown-divider"></div>
                          <button className="menu-item admin-item" onClick={() => handleMenuClick('/admin/disputes')}>
                            <i className="fas fa-gavel"></i>
                            <span>纠纷管理</span>
                            <span className="admin-badge-small">管理员</span>
                          </button>
                        </>
                      )}
                    </div>
                    
                    <div className="dropdown-divider"></div>
                    
                    <button className="menu-item disconnect" onClick={handleDisconnect}>
                      <i className="fas fa-sign-out-alt"></i>
                      <span>断开连接</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="btn-wallet"
                onClick={async () => {
                  const result = await connectWallet()
                  if (result && result.needsRegistration) {
                    navigate('/complete-registration')
                  }
                }}
                disabled={isConnecting}
              >
                <i className={`fas ${isConnecting ? 'fa-spinner fa-spin' : 'fa-wallet'}`}></i>
                <span>{isConnecting ? '连接中...' : '连接钱包'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
