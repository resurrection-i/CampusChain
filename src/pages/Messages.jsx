import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { messageAPI, disputeAPI } from '../services/api'
import './Messages.css'

const Messages = () => {
  const navigate = useNavigate()
  const { isConnected } = useWeb3()
  const [activeTab, setActiveTab] = useState('chat') // 'chat' 或 'dispute'
  const [conversations, setConversations] = useState([])
  const [disputes, setDisputes] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)

  // 获取会话列表
  const fetchConversations = async () => {
    try {
      const response = await messageAPI.getConversations()
      setConversations(response.conversations || [])
    } catch (error) {
      console.error('获取会话列表失败:', error)
    }
  }

  // 获取纠纷列表
  const fetchDisputes = async () => {
    try {
      const response = await disputeAPI.getDisputes()
      setDisputes(response.disputes || [])
    } catch (error) {
      console.error('获取纠纷列表失败:', error)
    }
  }

  // 获取会话消息
  const fetchMessages = async (conversationId) => {
    try {
      const response = await messageAPI.getConversationMessages(conversationId)
      setMessages(response.messages || [])
      // 标记为已读
      await messageAPI.markConversationRead(conversationId)
      // 刷新会话列表（更新未读数）
      fetchConversations()
    } catch (error) {
      console.error('获取消息失败:', error)
    }
  }

  // 选择会话
  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation)
    fetchMessages(conversation.id)
  }

  // 发送消息
  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedConversation) return

    setLoading(true)
    try {
      await messageAPI.sendMessage({
        conversation_id: selectedConversation.id,
        content: replyText.trim()
      })
      setReplyText('')
      // 刷新消息列表
      fetchMessages(selectedConversation.id)
    } catch (error) {
      console.error('发送消息失败:', error)
      alert('发送失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理图片上传
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !selectedConversation) return

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件')
      return
    }

    // 检查文件大小（限制5MB）
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过5MB')
      return
    }

    setUploadingFile(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      })

      if (!response.ok) throw new Error('上传失败')

      const data = await response.json()
      
      // 发送图片消息
      await messageAPI.sendMessage({
        conversation_id: selectedConversation.id,
        content: `[图片] ${file.name}`,
        image_url: data.url
      })

      // 刷新消息列表
      fetchMessages(selectedConversation.id)
    } catch (error) {
      console.error('上传图片失败:', error)
      alert('上传失败')
    } finally {
      setUploadingFile(false)
      e.target.value = '' // 清空input
    }
  }

  // 处理文件上传
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !selectedConversation) return

    // 检查文件大小（限制10MB）
    if (file.size > 10 * 1024 * 1024) {
      alert('文件大小不能超过10MB')
      return
    }

    setUploadingFile(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      })

      if (!response.ok) throw new Error('上传失败')

      const data = await response.json()
      
      // 发送文件消息
      await messageAPI.sendMessage({
        conversation_id: selectedConversation.id,
        content: `[文件] ${file.name}`,
        file_url: data.url,
        file_name: file.name
      })

      // 刷新消息列表
      fetchMessages(selectedConversation.id)
    } catch (error) {
      console.error('上传文件失败:', error)
      alert('上传失败')
    } finally {
      setUploadingFile(false)
      e.target.value = '' // 清空input
    }
  }

  // 初始加载和轮询
  useEffect(() => {
    if (!isConnected) return

    fetchConversations()
    fetchDisputes()
    
    // 每10秒轮询一次
    const interval = setInterval(() => {
      fetchConversations()
      fetchDisputes()
      if (selectedConversation) {
        fetchMessages(selectedConversation.id)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [isConnected, selectedConversation])

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (!isConnected) {
    return (
      <div className="messages-page">
        <div className="container">
          <div className="empty-state">
            <i className="fas fa-wallet"></i>
            <h2>请先连接钱包</h2>
            <p>连接钱包后才能查看和发送消息</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="messages-page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 className="page-title">消息中心</h1>
          {disputes.length > 0 && (
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/transactions')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <i className="fas fa-gavel"></i>
              纠纷消息 ({disputes.filter(d => d.status === 'pending').length})
            </button>
          )}
        </div>

        <div className="messages-layout">
          <aside className="messages-list">
            <div className="list-header">
              <h3>对话列表</h3>
              <span className="unread-count">
                {conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0)} 条未读
              </span>
            </div>

            {conversations.length > 0 ? (
              <div className="message-items">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`message-item ${
                      selectedConversation?.id === conversation.id ? 'active' : ''
                    } ${conversation.unread_count > 0 ? 'unread' : ''}`}
                    onClick={() => handleSelectConversation(conversation)}
                  >
                    <div className="message-avatar">
                      {conversation.other_user_address === 'system' ? '系' : (conversation.other_user_nickname || '用户').charAt(0)}
                    </div>
                    <div className="message-info">
                      <div className="message-header">
                        <span className="sender-name">
                          {conversation.other_user_address === 'system' ? '系统通知' : (conversation.other_user_nickname || '匿名用户')}
                        </span>
                        <span className="message-time">
                          {conversation.last_message_at ? new Date(conversation.last_message_at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      <p className="message-preview">
                        {conversation.product_title && `[${conversation.product_title}] `}
                        {conversation.last_message || '开始对话...'}
                      </p>
                      <span className="message-address">
                        {formatAddress(conversation.other_user_address)}
                      </span>
                    </div>
                    {conversation.unread_count > 0 && <div className="unread-badge">{conversation.unread_count}</div>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-messages">
                <i className="fas fa-inbox"></i>
                <p>暂无消息</p>
              </div>
            )}
          </aside>

          <main className="message-content">
            {selectedConversation ? (
              <>
                <div className="content-header">
                  <div className="chat-user">
                    <div className="user-avatar">
                      {(selectedConversation.other_user_nickname || '用户').charAt(0)}
                    </div>
                    <div>
                      <h3>{selectedConversation.other_user_nickname || '匿名用户'}</h3>
                      <p className="user-address">
                        {formatAddress(selectedConversation.other_user_address)}
                      </p>
                      {selectedConversation.product_title && (
                        <p className="product-info">关于: {selectedConversation.product_title}</p>
                      )}
                    </div>
                  </div>
                  <div className="header-actions">
                    {selectedConversation.product_id && (
                      <button 
                        className="icon-btn" 
                        title="查看商品"
                        onClick={() => window.location.href = `/product/${selectedConversation.product_id}`}
                      >
                        <i className="fas fa-box"></i>
                      </button>
                    )}
                  </div>
                </div>

                <div className="chat-messages">
                  {messages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`message-bubble ${msg.sender_address === selectedConversation.other_user_address ? 'received' : 'sent'}`}
                    >
                      <p>{msg.content}</p>
                      <span className="time">
                        {new Date(msg.created_at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}

                  {messages.length === 0 && (
                    <div className="empty-chat-messages">
                      <p>还没有消息，开始对话吧</p>
                    </div>
                  )}
                </div>

                <div className="chat-input">
                  <textarea
                    placeholder="输入消息..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSendReply()
                      }
                    }}
                    rows="3"
                  ></textarea>
                  <div className="input-actions">
                    <label className="icon-btn" title="上传图片">
                      <i className="fas fa-image"></i>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ display: 'none' }}
                        disabled={uploadingFile}
                      />
                    </label>
                    <label className="icon-btn" title="上传文件">
                      <i className="fas fa-paperclip"></i>
                      <input
                        type="file"
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                        disabled={uploadingFile}
                      />
                    </label>
                    {uploadingFile && (
                      <span className="upload-status">
                        <i className="fas fa-spinner fa-spin"></i>
                        上传中...
                      </span>
                    )}
                    <button
                      className="btn btn-primary"
                      onClick={handleSendReply}
                      disabled={!replyText.trim() || loading || uploadingFile}
                    >
                      {loading ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          发送中...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane"></i>
                          发送
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-chat">
                <i className="fas fa-comments"></i>
                <p>选择一个对话开始聊天</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default Messages
