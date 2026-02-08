import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../contexts/Web3Context'
import { categories } from '../data/mockData'
import { productAPI } from '../services/api'
import './Sell.css'

const Sell = () => {
  const navigate = useNavigate()
  const { isConnected, account } = useWeb3()
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    category: 'books',
    condition: '九成新',
    location: '东校区',
    description: '',
    images: []
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadedImages, setUploadedImages] = useState([])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    
    try {
      const uploadPromises = files.map(file => productAPI.uploadImage(file))
      const results = await Promise.all(uploadPromises)
      
      const imageUrls = results.map(result => result.url || result.hash)
      setUploadedImages(prev => [...prev, ...imageUrls])
      
      console.log('图片上传成功:', imageUrls)
    } catch (error) {
      console.error('图片上传失败:', error)
      alert('图片上传失败，请重试')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isConnected) {
      alert('请先连接钱包')
      return
    }

    if (!formData.title || !formData.price || !formData.description) {
      alert('请填写完整信息')
      return
    }

    setIsSubmitting(true)

    try {
      // 准备商品数据
      const productData = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        location: formData.location,
        condition_type: formData.condition,
        image_urls: JSON.stringify(uploadedImages)
      }

      console.log('发布商品:', productData)
      console.log('卖家地址:', account)

      // 调用后端API发布商品
      const response = await productAPI.createProduct(productData)
      
      console.log('发布成功:', response)
      alert('商品发布成功！')
      navigate('/')
    } catch (error) {
      console.error('发布失败:', error)
      alert('发布失败，请重试')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="sell-page">
      <div className="container">
        <div className="sell-container">
          <h1 className="page-title">发布商品</h1>

          {!isConnected && (
            <div className="warning-box">
              <i className="fas fa-exclamation-triangle"></i>
              <p>请先连接钱包才能发布商品</p>
            </div>
          )}

          <form className="sell-form" onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>商品信息</h3>

              <div className="form-group">
                <label>商品标题 *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="请输入商品标题"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>价格 (元) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>分类 *</label>
                  <select name="category" value={formData.category} onChange={handleChange}>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>成色 *</label>
                  <select name="condition" value={formData.condition} onChange={handleChange}>
                    <option value="全新">全新</option>
                    <option value="九成新">九成新</option>
                    <option value="八成新">八成新</option>
                    <option value="七成新">七成新</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>所在校区 *</label>
                  <select name="location" value={formData.location} onChange={handleChange}>
                    <option value="东校区">东校区</option>
                    <option value="西校区">西校区</option>
                    <option value="南校区">南校区</option>
                    <option value="北校区">北校区</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>商品描述 *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="请详细描述商品的情况、购买时间、使用情况等"
                  rows="6"
                  required
                ></textarea>
              </div>
            </div>

            <div className="form-section">
              <h3>商品图片</h3>
              <div className="image-upload">
                <label className="upload-box">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <p>点击上传图片</p>
                  <span>支持 JPG、PNG 格式，最多 9 张</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                </label>
                
                {uploadedImages.length > 0 && (
                  <div className="image-preview-list">
                    {uploadedImages.map((url, index) => (
                      <div key={index} className="image-preview-item">
                        <img src={url} alt={`预览 ${index + 1}`} />
                        <button
                          type="button"
                          className="remove-image"
                          onClick={() => {
                            setUploadedImages(prev => prev.filter((_, i) => i !== index))
                          }}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="form-section blockchain-info">
              <h3>
                <i className="fas fa-shield-alt"></i>
                区块链保障
              </h3>
              <p>
                您的商品信息将通过智能合约存储在区块链上，确保信息不可篡改、公开透明。
                交易过程由智能合约自动执行，资金安全有保障。
              </p>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/')}
              >
                取消
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isConnected || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    发布中...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check"></i>
                    发布商品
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

export default Sell
