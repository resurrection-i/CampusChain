const express = require('express');
const router = express.Router();
const multer = require('multer');

// 配置文件上传
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB限制
});

// 导入控制器
const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const transactionController = require('../controllers/transactionController');
const disputeController = require('../controllers/disputeController');
const disputeNegotiationController = require('../controllers/disputeNegotiationController');
const messageController = require('../controllers/messageController');

// 导入中间件
const { verifyToken, verifyAdmin } = require('../middleware/auth');

// ==================== 认证路由 ====================
router.post('/auth/connect', authController.connectWallet);
router.post('/auth/complete-registration', verifyToken, authController.completeRegistration);
router.post('/auth/verify-email', verifyToken, authController.verifyEmail);
router.get('/auth/profile', verifyToken, authController.getProfile);
router.put('/auth/profile', verifyToken, authController.updateProfile);

// ==================== 商品路由 ====================
router.post('/products', verifyToken, productController.createProduct);
router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProductById);
router.put('/products/:id', verifyToken, productController.updateProduct);
router.delete('/products/:id', verifyToken, productController.deleteProduct);
router.post('/products/:id/delist', verifyToken, productController.delistProduct);
router.post('/products/:id/relist', verifyToken, productController.relistProduct);
router.post('/products/upload-image', verifyToken, upload.single('image'), productController.uploadImage);

// ==================== 交易路由 ====================
router.post('/transactions/buy', verifyToken, transactionController.buyProduct);
router.post('/transactions/ship', verifyToken, transactionController.shipProduct);
router.post('/transactions/confirm', verifyToken, transactionController.confirmReceipt);
router.get('/transactions', verifyToken, transactionController.getTransactions);
router.get('/transactions/:id', verifyToken, transactionController.getTransactionById);

// ==================== 消息路由 ====================
router.get('/messages/conversations', verifyToken, messageController.getConversations);
router.get('/messages/conversations/:id', verifyToken, messageController.getConversationMessages);
router.post('/messages/send', verifyToken, messageController.sendMessage);
router.post('/messages/conversations/:id/read', verifyToken, messageController.markConversationRead);

// ==================== 纠纷路由 ====================
router.post('/disputes', verifyToken, disputeController.createDispute);
router.get('/disputes', verifyToken, disputeController.getDisputes);
router.get('/disputes/:id/detail', verifyToken, disputeNegotiationController.getDisputeDetail);
router.put('/disputes/:id/resolve', verifyToken, verifyAdmin, disputeController.resolveDispute);
router.post('/disputes/:id/cancel', verifyToken, disputeController.cancelDispute);

// 纠纷协商
router.post('/disputes/solutions/propose', verifyToken, disputeNegotiationController.proposeSolution);
router.post('/disputes/solutions/respond', verifyToken, disputeNegotiationController.respondToSolution);
router.post('/disputes/cancel', verifyToken, disputeNegotiationController.cancelDispute);
router.post('/disputes/escalate', verifyToken, disputeNegotiationController.escalateDispute);
router.post('/disputes/messages', verifyToken, disputeNegotiationController.sendNegotiationMessage);
router.post('/disputes/notify-admin', verifyToken, disputeNegotiationController.notifyAdmin);

// ==================== 健康检查 ====================
router.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: '服务运行正常',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
