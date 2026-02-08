const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const web3Service = require('./src/services/web3Service');
const ipfsService = require('./src/services/ipfsService');
const routes = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 5000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（用于IPFS模拟模式）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API路由
app.use('/api', routes);

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('错误:', err);
  res.status(500).json({ 
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 初始化服务并启动服务器
async function startServer() {
  try {
    console.log('🚀 正在启动服务器...\n');

    // 初始化Web3服务
    console.log('📡 初始化Web3服务...');
    await web3Service.initialize();

    // 初始化IPFS服务
    console.log('📦 初始化IPFS服务...');
    await ipfsService.initialize();

    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log('\n✅ 服务器启动成功！');
      console.log(`📍 服务器地址: http://localhost:${PORT}`);
      console.log(`🌐 API文档: http://localhost:${PORT}/api/health`);
      console.log(`\n环境: ${process.env.NODE_ENV || 'development'}`);
      console.log('按 Ctrl+C 停止服务器\n');
    });

  } catch (error) {
    console.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
}

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('\n收到SIGTERM信号，正在关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n收到SIGINT信号，正在关闭服务器...');
  process.exit(0);
});

// 启动服务器
startServer();
