import { createContext, useContext, useState, useEffect } from 'react'
import Web3 from 'web3'
import { authAPI, setToken, clearToken } from '../services/api'

const Web3Context = createContext()

export const useWeb3 = () => {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider')
  }
  return context
}

export const Web3Provider = ({ children }) => {
  const [web3, setWeb3] = useState(null)
  const [account, setAccount] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)

  // 页面加载时尝试恢复用户信息
  useEffect(() => {
    const initUser = async () => {
      const token = localStorage.getItem('token')
      if (token && window.ethereum) {
        try {
          // 获取当前账户
          const accounts = await window.ethereum.request({ method: 'eth_accounts' })
          if (accounts.length > 0) {
            const web3Instance = new Web3(window.ethereum)
            setWeb3(web3Instance)
            setAccount(accounts[0])
            
            // 获取用户信息
            const profile = await authAPI.getProfile()
            setUser(profile.user)
            console.log('恢复用户信息:', profile.user)
          }
        } catch (err) {
          console.error('恢复用户信息失败:', err)
        }
      }
    }
    
    initUser()
  }, [])

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum.removeListener('chainChanged', handleChainChanged)
      }
    }
  }, [account, user])

  const handleAccountsChanged = async (accounts) => {
    console.log('检测到账户变化:', accounts)
    
    if (accounts.length === 0) {
      // 用户断开了所有账户
      console.log('用户断开钱包连接')
      setAccount(null)
      setWeb3(null)
      setUser(null)
      clearToken()
    } else if (accounts[0].toLowerCase() !== account?.toLowerCase()) {
      // 账户切换了
      const newAccount = accounts[0]
      console.log('账户从', account, '切换到', newAccount)
      
      // 更新 Web3 和账户
      const web3Instance = new Web3(window.ethereum)
      setWeb3(web3Instance)
      setAccount(newAccount)
      
      // 尝试自动登录新账户
      try {
        const response = await authAPI.connectWallet(newAccount)
        setUser(response.user)
        console.log('✅ 自动登录成功:', response.user.nickname || newAccount)
        
        // 显示友好提示
        if (response.user.nickname) {
          alert(`已切换到账户: ${response.user.nickname}\n角色: ${response.user.role === 2 ? '管理员' : response.user.role === 1 ? '已认证用户' : '普通用户'}`)
        }
      } catch (error) {
        console.log('自动登录失败，可能是新账户:', error.message)
        setUser(null)
        clearToken()
        
        // 提示用户需要注册或登录
        const shouldRegister = window.confirm(
          '检测到新账户，是否进行注册？\n' +
          '点击"确定"跳转到个人中心完成注册\n' +
          '点击"取消"继续浏览'
        )
        
        if (shouldRegister) {
          window.location.href = '/profile'
        }
      }
    }
  }

  const handleChainChanged = (chainId) => {
    console.log('检测到链切换:', chainId)
    setChainId(chainId)
    // 链切换时刷新页面以确保状态一致
    window.location.reload()
  }

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('请安装 MetaMask 钱包扩展')
      return false
    }

    try {
      setIsConnecting(true)
      setError(null)

      const web3Instance = new Web3(window.ethereum)
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      const chainId = await web3Instance.eth.getChainId()

      setWeb3(web3Instance)
      setAccount(accounts[0])
      setChainId(chainId)

      // 调用后端API登录
      try {
        const response = await authAPI.connectWallet(accounts[0])
        setUser(response.user)
        console.log('后端登录成功:', response.user)
        
        // 返回注册状态信息
        setIsConnecting(false)
        return {
          success: true,
          needsRegistration: response.needsRegistration,
          isNewUser: response.isNewUser,
          user: response.user
        }
      } catch (apiError) {
        console.error('后端登录失败:', apiError)
        setIsConnecting(false)
        // 即使后端登录失败，也允许钱包连接
        return { success: true, needsRegistration: false }
      }
    } catch (err) {
      console.error('连接钱包失败:', err)
      setError(err.message || '连接钱包失败')
      setIsConnecting(false)
      return false
    }
  }

  const disconnectWallet = () => {
    setWeb3(null)
    setAccount(null)
    setChainId(null)
    setUser(null)
    clearToken()
  }

  const getBalance = async (address) => {
    if (!web3) return '0'
    try {
      const balance = await web3.eth.getBalance(address || account)
      return web3.utils.fromWei(balance, 'ether')
    } catch (err) {
      console.error('获取余额失败:', err)
      return '0'
    }
  }

  const sendTransaction = async (to, value) => {
    if (!web3 || !account) {
      throw new Error('请先连接钱包')
    }

    try {
      const valueInWei = web3.utils.toWei(value.toString(), 'ether')
      const tx = await web3.eth.sendTransaction({
        from: account,
        to: to,
        value: valueInWei
      })
      return tx
    } catch (err) {
      console.error('交易失败:', err)
      throw err
    }
  }

  const value = {
    web3,
    account,
    chainId,
    isConnecting,
    error,
    user,
    userInfo: user, // 添加userInfo别名，方便组件使用
    connectWallet,
    disconnectWallet,
    getBalance,
    sendTransaction,
    isConnected: !!account
  }

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>
}
