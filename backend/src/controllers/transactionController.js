const db = require('../config/database');
const web3Service = require('../services/web3Service');
const { generateMockTxHash, generateMockTransactionId } = require('../utils/mockChain');

// 购买商品
exports.buyProduct = async (req, res) => {
  try {
    const { product_id } = req.body;
    const buyer_address = req.user.address;

    // 获取商品信息
    const [products] = await db.query(
      'SELECT * FROM products_cache WHERE id = ?',
      [product_id]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: '商品不存在' });
    }

    const product = products[0];

    if (product.status !== 'active') {
      return res.status(400).json({ error: '商品不可购买' });
    }

    if (product.seller_address === buyer_address) {
      return res.status(400).json({ error: '不能购买自己的商品' });
    }

    // 尝试在区块链上执行购买（可选）
    let chainTransactionId = null;
    let transactionHash = null;

    try {
      const chainResult = await web3Service.buyProduct(
        buyer_address,
        product.chain_id,
        product.price
      );
      if (chainResult.success) {
        chainTransactionId = chainResult.transactionId;
        transactionHash = chainResult.transactionHash;
        console.log('✅ 购买交易已上链，交易ID:', chainTransactionId, '哈希:', transactionHash);
      }
    } catch (chainError) {
      console.log('⚠️ 链上购买失败，使用数据库模式:', chainError.message);
      // 生成模拟的链上数据
      chainTransactionId = generateMockTransactionId();
      transactionHash = generateMockTxHash({ buyer_address, product_id, amount: product.price, timestamp: Date.now() });
      console.log('📝 生成模拟交易哈希:', transactionHash);
    }

    // 保存交易记录
    const [result] = await db.query(
      `INSERT INTO transactions 
       (chain_tx_id, product_id, buyer_address, seller_address, amount, status, tx_hash) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        chainTransactionId,
        product_id,
        buyer_address,
        product.seller_address,
        product.price,
        'pending',
        transactionHash
      ]
    );

    // 更新商品状态为已预订（等待发货）
    await db.query(
      'UPDATE products_cache SET status = ? WHERE id = ?',
      ['reserved', product_id]
    );

    console.log('✅ 购买成功，数据库交易ID:', result.insertId, '链上交易ID:', chainTransactionId);

    res.json({
      success: true,
      transactionId: result.insertId,
      chainTransactionId: chainTransactionId ? chainTransactionId.toString() : null,
      transactionHash: transactionHash
    });
  } catch (error) {
    console.error('购买商品失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 卖家发货
exports.shipProduct = async (req, res) => {
  try {
    const { transaction_id } = req.body;
    const seller_address = req.user.address;

    // 获取交易信息（忽略地址大小写）
    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE id = ? AND LOWER(seller_address) = LOWER(?)',
      [transaction_id, seller_address]
    );

    if (transactions.length === 0) {
      return res.status(404).json({ error: '交易不存在或无权限' });
    }

    const transaction = transactions[0];

    if (transaction.status !== 'pending') {
      return res.status(400).json({ error: '交易状态不正确' });
    }

    // 更新交易状态
    await db.query(
      'UPDATE transactions SET status = ?, shipped_at = NOW() WHERE id = ?',
      ['shipped', transaction_id]
    );

    // 更新商品状态
    await db.query(
      'UPDATE products_cache SET status = ? WHERE id = ?',
      ['shipped', transaction.product_id]
    );

    res.json({
      success: true,
      message: '发货成功'
    });
  } catch (error) {
    console.error('发货失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 确认收货
exports.confirmReceipt = async (req, res) => {
  try {
    const { transaction_id } = req.body;
    const buyer_address = req.user.address;

    // 获取交易信息（忽略地址大小写）
    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE id = ? AND LOWER(buyer_address) = LOWER(?)',
      [transaction_id, buyer_address]
    );

    if (transactions.length === 0) {
      return res.status(404).json({ error: '交易不存在或无权限' });
    }

    const transaction = transactions[0];

    // 校内当面交易：允许 pending 或 shipped 状态确认完成
    if (transaction.status !== 'pending' && transaction.status !== 'shipped') {
      return res.status(400).json({ error: '该订单状态无法确认完成' });
    }

    // 尝试在区块链上确认收货（可选）
    try {
      const chainResult = await web3Service.confirmReceipt(
        buyer_address,
        transaction.chain_tx_id
      );
      if (chainResult.success) {
        console.log('✅ 确认收货已上链，交易哈希:', chainResult.transactionHash);
      }
    } catch (chainError) {
      console.log('⚠️ 链上确认收货失败，继续使用数据库模式:', chainError.message);
    }

    // 更新交易状态
    await db.query(
      'UPDATE transactions SET status = ?, completed_at = NOW() WHERE id = ?',
      ['completed', transaction_id]
    );

    // 更新商品状态为已完成
    await db.query(
      'UPDATE products_cache SET status = ? WHERE id = ?',
      ['completed', transaction.product_id]
    );

    // 更新用户统计
    await db.query(
      'UPDATE users SET total_sales = total_sales + 1 WHERE address = ?',
      [transaction.seller_address]
    );

    await db.query(
      'UPDATE users SET total_purchases = total_purchases + 1 WHERE address = ?',
      [buyer_address]
    );

    res.json({
      success: true,
      message: '确认收货成功'
    });
  } catch (error) {
    console.error('确认收货失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取交易列表
exports.getTransactions = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;
    const user_address = req.user.address.toLowerCase();

    let query = `
      SELECT t.*, 
             p.title as product_title, 
             p.image_urls as product_images,
             buyer.nickname as buyer_nickname,
             seller.nickname as seller_nickname
      FROM transactions t
      LEFT JOIN products_cache p ON t.product_id = p.id
      LEFT JOIN users buyer ON LOWER(t.buyer_address) = LOWER(buyer.address)
      LEFT JOIN users seller ON LOWER(t.seller_address) = LOWER(seller.address)
      WHERE 1=1
    `;
    const params = [];

    if (type === 'buy') {
      query += ' AND LOWER(t.buyer_address) = ?';
      params.push(user_address);
    } else if (type === 'sell') {
      query += ' AND LOWER(t.seller_address) = ?';
      params.push(user_address);
    } else {
      query += ' AND (LOWER(t.buyer_address) = ? OR LOWER(t.seller_address) = ?)';
      params.push(user_address, user_address);
    }

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    const offset = (page - 1) * limit;
    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [transactions] = await db.query(query, params);

    res.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('获取交易列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取交易详情
exports.getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_address = req.user.address.toLowerCase();
    const is_admin = req.userInfo.role === 2;

    let query = `SELECT t.*, 
              p.title as product_title, 
              p.description as product_description,
              p.image_urls as product_images,
              buyer.nickname as buyer_nickname,
              buyer.email as buyer_email,
              seller.nickname as seller_nickname,
              seller.email as seller_email,
              d.id as dispute_id
       FROM transactions t
       LEFT JOIN products_cache p ON t.product_id = p.id
       LEFT JOIN users buyer ON LOWER(t.buyer_address) = LOWER(buyer.address)
       LEFT JOIN users seller ON LOWER(t.seller_address) = LOWER(seller.address)
       LEFT JOIN disputes d ON d.transaction_id = t.id AND d.status != 'cancelled'
       WHERE t.id = ?`;
    
    const params = [id];
    
    // 非管理员只能查看自己相关的交易
    if (!is_admin) {
      query += ' AND (LOWER(t.buyer_address) = ? OR LOWER(t.seller_address) = ?)';
      params.push(user_address, user_address);
    }

    const [transactions] = await db.query(query, params);

    if (transactions.length === 0) {
      return res.status(404).json({ error: '交易不存在或无权限' });
    }

    const transaction = transactions[0];

    // 获取链上数据
    let chainData = null;
    if (transaction.chain_tx_id !== null) {
      try {
        const rawChainData = await web3Service.getTransaction(transaction.chain_tx_id);
        // 转换BigInt为字符串
        if (rawChainData) {
          chainData = JSON.parse(JSON.stringify(rawChainData, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
          ));
        }
      } catch (error) {
        console.log('获取链上数据失败:', error.message);
      }
    }

    res.json({
      success: true,
      transaction: {
        ...transaction,
        chainData
      }
    });
  } catch (error) {
    console.error('获取交易详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
