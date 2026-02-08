import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/mockData'
import { productAPI } from '../services/api'
import './Categories.css'

const Categories = () => {
  const { category } = useParams()
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('search')
  const [selectedCategory, setSelectedCategory] = useState(category || 'all')
  const [filteredProducts, setFilteredProducts] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryCounts, setCategoryCounts] = useState({})

  useEffect(() => {
    if (category) {
      setSelectedCategory(category)
    }
  }, [category])

  useEffect(() => {
    fetchProducts()
  }, [selectedCategory, searchQuery])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      
      // 获取所有active商品（不设limit或设置很大的limit）
      const params = { status: 'active', limit: 10000 }
      console.log('📡 前端发送请求参数:', params)
      const allResponse = await productAPI.getProducts(params)
      const allProds = allResponse.products || []
      console.log('✅ 获取到的商品总数:', allProds.length)
      console.log('📊 API返回的total:', allResponse.total)
      setAllProducts(allProds)
      
      // 计算各分类数量
      const counts = {}
      categories.forEach(cat => {
        counts[cat.id] = allProds.filter(p => p.category === cat.id).length
      })
      console.log('分类商品数量:', counts)
      setCategoryCounts(counts)
      
      // 筛选商品
      let filtered = allProds
      
      // 按分类筛选
      if (selectedCategory !== 'all') {
        filtered = filtered.filter(p => p.category === selectedCategory)
      }
      
      // 按搜索关键词筛选
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim()
        filtered = filtered.filter(p => {
          const titleMatch = p.title?.toLowerCase().includes(query)
          const descMatch = p.description?.toLowerCase().includes(query)
          const categoryMatch = (() => {
            const cat = categories.find(c => c.id === p.category)
            return cat?.name?.toLowerCase().includes(query)
          })()
          return titleMatch || descMatch || categoryMatch
        })
      }
      
      console.log('筛选后的商品数量:', filtered.length)
      setFilteredProducts(filtered)
    } catch (error) {
      console.error('获取商品失败:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="categories-page">
      <div className="container">
        <h1 className="page-title">商品分类</h1>

        <div className="categories-layout">
          <aside className="categories-sidebar">
            <div className="category-list">
              <button
                className={`category-item ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                <i className="fas fa-th"></i>
                <span>全部分类</span>
                <span className="count">{allProducts.length}</span>
              </button>
              {categories.map((cat) => {
                const count = categoryCounts[cat.id] || 0
                return (
                  <button
                    key={cat.id}
                    className={`category-item ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    <i className={`fas ${cat.icon}`}></i>
                    <span>{cat.name}</span>
                    <span className="count">{count}</span>
                  </button>
                )
              })}
            </div>
          </aside>

          <main className="categories-content">
            <div className="content-header">
              <h2>
                {searchQuery ? `搜索结果: "${searchQuery}"` : 
                  selectedCategory === 'all'
                  ? '全部商品'
                  : categories.find((c) => c.id === selectedCategory)?.name}
              </h2>
              <p className="result-count">共 {filteredProducts.length} 件商品</p>
            </div>

            {loading ? (
              <div className="loading-state">
                <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', color: 'var(--primary-color)' }}></i>
                <p>加载中...</p>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-box-open"></i>
                <p>该分类暂无商品</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default Categories
