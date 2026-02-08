const jwt = require('jsonwebtoken');
const db = require('../config/database');
const web3Service = require('../services/web3Service');

// 连接钱包（登录/注册）
exports.connectWallet = async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.status(400).json({ error: '钱包地址不能为空' });
    }

    // 检查用户是否存在（忽略地址大小写）
    const [users] = await db.query('SELECT * FROM users WHERE LOWER(address) = LOWER(?)', [address]);

    let user;
    let isNewUser = false;
    
    if (users.length === 0) {
      // 新用户，创建账户（状态为 incomplete）
      // 检查是否是管理员账户
      const adminAddress = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
      const role = address.toLowerCase() === adminAddress.toLowerCase() ? 2 : 0;
      
      await db.query(
        'INSERT INTO users (address, role, nickname, account_status, registration_completed) VALUES (?, ?, ?, ?, ?)',
        [address, role, `用户${address.substring(0, 6)}`, 'incomplete', false]
      );

      const [newUsers] = await db.query('SELECT * FROM users WHERE LOWER(address) = LOWER(?)', [address]);
      user = newUsers[0];
      isNewUser = true;
    } else {
      user = users[0];
      
      // 更新最后登录时间
      await db.query('UPDATE users SET last_login = NOW() WHERE LOWER(address) = LOWER(?)', [address]);
    }

    // 生成JWT令牌
    const token = jwt.sign(
      { address: user.address, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );

    // 获取链上信誉数据
    let reputation = null;
    try {
      const chainData = await web3Service.getUserReputation(address);
      // 将 BigInt 转换为字符串以便 JSON 序列化
      if (chainData) {
        reputation = {
          totalSales: chainData.totalSales ? chainData.totalSales.toString() : '0',
          totalPurchases: chainData.totalPurchases ? chainData.totalPurchases.toString() : '0',
          reputationScore: chainData.reputationScore ? chainData.reputationScore.toString() : '0'
        };
      }
    } catch (error) {
      console.log('获取链上信誉失败:', error.message);
    }

    res.json({
      success: true,
      token,
      isNewUser,
      needsRegistration: !user.registration_completed,
      user: {
        address: user.address,
        role: user.role,
        nickname: user.nickname,
        email: user.email,
        avatar_url: user.avatar_url,
        reputation: user.reputation,
        is_verified: user.is_verified,
        account_status: user.account_status,
        registration_completed: user.registration_completed,
        chainReputation: reputation
      }
    });
  } catch (error) {
    console.error('连接钱包失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 验证邮箱
exports.verifyEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const address = req.user.address;

    // 简单的邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    // 检查邮箱是否已被使用
    const [existingUsers] = await db.query(
      'SELECT * FROM users WHERE email = ? AND address != ?',
      [email, address]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: '该邮箱已被使用' });
    }

    // 更新用户信息
    await db.query(
      'UPDATE users SET email = ?, is_verified = TRUE, role = 1 WHERE address = ?',
      [email, address]
    );

    // 在链上更新用户角色
    try {
      const accounts = await web3Service.getAccounts();
      const adminAddress = accounts[0]; // 第一个账户是管理员
      await web3Service.setUserRole(adminAddress, address, 1); // 1 = Verified
    } catch (error) {
      console.log('链上角色更新失败:', error.message);
    }

    res.json({
      success: true,
      message: '邮箱验证成功'
    });
  } catch (error) {
    console.error('邮箱验证失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取用户信息
exports.getProfile = async (req, res) => {
  try {
    const address = req.user.address;

    const [users] = await db.query('SELECT * FROM users WHERE address = ?', [address]);

    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const user = users[0];

    // 获取链上信誉
    let chainReputation = null;
    try {
      const rawChainData = await web3Service.getUserReputation(address);
      if (rawChainData) {
        chainReputation = {
          totalSales: rawChainData.totalSales ? rawChainData.totalSales.toString() : '0',
          totalPurchases: rawChainData.totalPurchases ? rawChainData.totalPurchases.toString() : '0',
          reputationScore: rawChainData.reputationScore ? rawChainData.reputationScore.toString() : '0'
        };
      }
    } catch (error) {
      console.log('获取链上信誉失败:', error.message);
    }

    res.json({
      success: true,
      user: {
        address: user.address,
        role: user.role,
        nickname: user.nickname,
        email: user.email,
        avatar_url: user.avatar_url,
        reputation: user.reputation,
        total_sales: user.total_sales,
        total_purchases: user.total_purchases,
        is_verified: user.is_verified,
        created_at: user.created_at,
        chainReputation
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 完善注册信息
exports.completeRegistration = async (req, res) => {
  try {
    const address = req.user.address;
    const { nickname, email, recovery_email } = req.body;

    // 验证必填字段
    if (!nickname || !email) {
      return res.status(400).json({ error: '昵称和邮箱为必填项' });
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    // 检查邮箱是否已被使用
    const [existingUsers] = await db.query(
      'SELECT * FROM users WHERE email = ? AND address != ?',
      [email, address]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: '该邮箱已被其他账户使用' });
    }

    // 更新用户信息
    await db.query(
      `UPDATE users SET 
        nickname = ?, 
        email = ?, 
        recovery_email = ?,
        account_status = 'active',
        registration_completed = TRUE,
        email_verified = TRUE,
        role = 1
      WHERE address = ?`,
      [nickname, email, recovery_email || email, address]
    );

    // 在链上更新用户角色
    try {
      const accounts = await web3Service.getAccounts();
      const adminAddress = accounts[0];
      await web3Service.setUserRole(adminAddress, address, 1);
    } catch (error) {
      console.log('链上角色更新失败:', error.message);
    }

    res.json({
      success: true,
      message: '注册信息完善成功'
    });
  } catch (error) {
    console.error('完善注册信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 更新用户信息
exports.updateProfile = async (req, res) => {
  try {
    const address = req.user.address;
    const { nickname, avatar_url } = req.body;

    const updates = [];
    const values = [];

    if (nickname) {
      updates.push('nickname = ?');
      values.push(nickname);
    }

    if (avatar_url) {
      updates.push('avatar_url = ?');
      values.push(avatar_url);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的内容' });
    }

    values.push(address);

    await db.query(
      `UPDATE users SET ${updates.join(', ')} WHERE address = ?`,
      values
    );

    res.json({
      success: true,
      message: '用户信息更新成功'
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
