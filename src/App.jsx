import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Web3Provider } from './contexts/Web3Context'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Categories from './pages/Categories'
import Sell from './pages/Sell'
import Messages from './pages/Messages'
import ProductDetail from './pages/ProductDetail'
import Profile from './pages/Profile'
import Transactions from './pages/Transactions'
import TransactionDetail from './pages/TransactionDetail'
import MyProducts from './pages/MyProducts'
import CreateDispute from './pages/CreateDispute'
import Disputes from './pages/Disputes'
import DisputeDetail from './pages/DisputeDetail'
import CompleteRegistration from './pages/CompleteRegistration'
import AdminDisputes from './pages/AdminDisputes'
import './App.css'

function App() {
  return (
    <Web3Provider>
      <Router>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:category" element={<Categories />} />
              <Route path="/sell" element={<Sell />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/transactions/:id" element={<TransactionDetail />} />
              <Route path="/my-products" element={<MyProducts />} />
              <Route path="/disputes" element={<Disputes />} />
              <Route path="/disputes/create" element={<CreateDispute />} />
              <Route path="/disputes/:id" element={<DisputeDetail />} />
              <Route path="/complete-registration" element={<CompleteRegistration />} />
              <Route path="/admin/disputes" element={<AdminDisputes />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </Web3Provider>
  )
}

export default App
