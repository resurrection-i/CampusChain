const jwt = require('jsonwebtoken');
const db = require('../config/database');

// 验证JWT令牌
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: '未提供认证令牌' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    req.user = decoded;

    // 从数据库获取用户信息
    const [users] = await db.query('SELECT * FROM users WHERE address = ?', [decoded.address]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    req.userInfo = users[0];
    next();
  } catch (error) {
    return res.status(401).json({ error: '无效的令牌' });
  }
};

// 验证管理员权限
const verifyAdmin = async (req, res, next) => {
  if (req.userInfo.role !== 2) {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  next();
};

// 验证认证用户
const verifyVerified = async (req, res, next) => {
  if (req.userInfo.role < 1) {
    return res.status(403).json({ error: '需要认证用户权限' });
  }
  next();
};

module.exports = {
  verifyToken,
  verifyAdmin,
  verifyVerified
};
