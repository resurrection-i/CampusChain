import './Footer.css'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>关于我们</h3>
            <p>基于区块链技术的去中心化校园二手交易平台</p>
          </div>
          <div className="footer-section">
            <h3>联系方式</h3>
            <p>Email: support@campus-market.com</p>
          </div>
          <div className="footer-section">
            <h3>关注我们</h3>
            <div className="social-links">
              <a href="#"><i className="fab fa-weixin"></i></a>
              <a href="#"><i className="fab fa-weibo"></i></a>
              <a href="#"><i className="fab fa-qq"></i></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 校园二手市场. 基于区块链的去中心化平台</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
