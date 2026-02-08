import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { mockProducts, categories } from '../data/mockData'
import { productAPI } from '../services/api'
import './Home.css'

const Home = () => {
  const [filter, setFilter] = useState('all')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const productsPerPage = 9

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async (page = 1) => {
    try {
      setLoading(true)
      const response = await productAPI.getProducts({ limit: 100 })
      const allProducts = response.products || []
      
      // 计算总页数
      const total = Math.ceil(allProducts.length / productsPerPage)
      setTotalPages(total)
      
      // 获取当前页的商品
      const startIndex = (page - 1) * productsPerPage
      const endIndex = startIndex + productsPerPage
      setProducts(allProducts.slice(startIndex, endIndex))
      setCurrentPage(page)
    } catch (error) {
      console.error('获取商品失败:', error)
      // 降级使用模拟数据
      const total = Math.ceil(mockProducts.length / productsPerPage)
      setTotalPages(total)
      const startIndex = (page - 1) * productsPerPage
      const endIndex = startIndex + productsPerPage
      setProducts(mockProducts.slice(startIndex, endIndex))
      setCurrentPage(page)
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = async (filterType) => {
    setFilter(filterType)
    setCurrentPage(1)
    
    try {
      let params = { limit: 100 }
      
      // 后端API暂不支持排序，先在前端排序
      const response = await productAPI.getProducts(params)
      let filtered = response.products || []

      switch (filterType) {
        case 'new':
          filtered = filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          break
        case 'hot':
          filtered = filtered.sort((a, b) => (b.views || 0) - (a.views || 0))
          break
        case 'price-low':
          filtered = filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
          break
        default:
          break
      }

      // 计算总页数
      const total = Math.ceil(filtered.length / productsPerPage)
      setTotalPages(total)
      
      // 显示第一页
      setProducts(filtered.slice(0, productsPerPage))
    } catch (error) {
      console.error('筛选商品失败:', error)
    }
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    fetchProducts(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="home-page">
      <div className="container">
        <section className="hero">
          <div className="hero-content">
            <h1>去中心化校园二手交易</h1>
            <p>安全、透明、无中介费用的校园交易平台</p>
            <div className="hero-features">
              <div className="feature-tag">
                <i className="fas fa-shield-alt"></i>
                <span>区块链保障</span>
              </div>
              <div className="feature-tag">
                <i className="fas fa-university"></i>
                <span>校园认证</span>
              </div>
              <div className="feature-tag">
                <i className="fas fa-coins"></i>
                <span>零手续费</span>
              </div>
            </div>
          </div>
        </section>

        <section className="categories-section">
          <h2 className="section-title">热门分类</h2>
          <div className="category-grid">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/categories/${category.id}`}
                className="category-card"
              >
                <i className={`fas ${category.icon}`}></i>
                <span>{category.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="products-section">
          <div className="products-header">
            <h2 className="section-title">最新商品</h2>
            <div className="filter-tabs">
              <button
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => handleFilter('all')}
              >
                全部
              </button>
              <button
                className={`filter-tab ${filter === 'new' ? 'active' : ''}`}
                onClick={() => handleFilter('new')}
              >
                最新
              </button>
              <button
                className={`filter-tab ${filter === 'hot' ? 'active' : ''}`}
                onClick={() => handleFilter('hot')}
              >
                热门
              </button>
              <button
                className={`filter-tab ${filter === 'price-low' ? 'active' : ''}`}
                onClick={() => handleFilter('price-low')}
              >
                价格低到高
              </button>
            </div>
          </div>
          <div className="product-grid">
            {loading ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: 'var(--primary-color)' }}></i>
                <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>加载中...</p>
              </div>
            ) : products.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                <i className="fas fa-box-open" style={{ fontSize: '48px', color: 'var(--text-secondary)' }}></i>
                <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>暂无商品</p>
              </div>
            ) : (
              products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
          
          {/* 分页 */}
          {!loading && products.length > 0 && totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <i className="fas fa-chevron-left"></i>
                上一页
              </button>
              
              <div className="pagination-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`pagination-number ${currentPage === page ? 'active' : ''}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>
              
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                下一页
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Home
