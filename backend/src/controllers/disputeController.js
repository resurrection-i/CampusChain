const db = require('../config/database');
const web3Service = require('../services/web3Service');
const { generateMockTxHash } = require('../utils/mockChain');

// 发起纠纷
exports.createDispute = async (req, res) => {
  try {
    const { transaction_id, reason, description, evidence_urls } = req.body;
    const initiator_address = req.user.address;

    // 获取交易信息
    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE id = ?',
      [transaction_id]
    );

    if (transactions.length === 0) {
      return res.status(404).json({ error: '交易不存在' });
    }

    const transaction = transactions[0];

    // 验证权限
    if (transaction.buyer_address !== initiator_address && 
        transaction.seller_address !== initiator_address) {
      return res.status(403).json({ error: '无权限发起纠纷' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ error: '只能对待确认的交易发起纠纷' });
    }

    // 尝试在区块链上发起纠纷（可选）
    let transactionHash = null;
    try {
      if (transaction.chain_tx_id !== null && transaction.chain_tx_id !== undefined) {
        const chainResult = await web3Service.raiseDispute(
          initiator_address,
          transaction.chain_tx_id
        );
        if (chainResult.success) {
          transactionHash = chainResult.transactionHash;
          console.log('✅ 纠纷已上链，交易哈希:', transactionHash);
        }
      }
    } catch (chainError) {
      console.log('⚠️ 链上发起纠纷失败，使用数据库模式:', chainError.message);
    }
    
    // 如果没有链上哈希，生成模拟哈希
    if (!transactionHash) {
      transactionHash = generateMockTxHash({ transaction_id, initiator_address, reason, timestamp: Date.now() });
      console.log('📝 生成模拟交易哈希:', transactionHash);
    }

    // 保存纠纷记录
    const [result] = await db.query(
      `INSERT INTO disputes 
       (transaction_id, initiator_address, reason, description, evidence_urls, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        transaction_id,
        initiator_address,
        reason,
        description,
        JSON.stringify(evidence_urls || []),
        'pending'
      ]
    );

    // 更新交易状态
    await db.query(
      'UPDATE transactions SET status = ? WHERE id = ?',
      ['disputed', transaction_id]
    );

    // 更新商品状态
    await db.query(
      'UPDATE products_cache SET status = ? WHERE id = ?',
      ['disputed', transaction.product_id]
    );

    res.json({
      success: true,
      disputeId: result.insertId,
      transactionHash: transactionHash
    });
  } catch (error) {
    console.error('发起纠纷失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取纠纷列表
exports.getDisputes = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const user_address = req.user.address.toLowerCase();
    const is_admin = req.userInfo.role === 2;

    let query = `
      SELECT d.*, 
             t.product_id,
             t.buyer_address,
             t.seller_address,
             t.amount,
             p.title as product_title,
             initiator.nickname as initiator_nickname
      FROM disputes d
      LEFT JOIN transactions t ON d.transaction_id = t.id
      LEFT JOIN products_cache p ON t.product_id = p.id
      LEFT JOIN users initiator ON LOWER(d.initiator_address) = LOWER(initiator.address)
      WHERE 1=1
    `;
    const params = [];

    // 非管理员只能看到自己相关的纠纷
    if (!is_admin) {
      query += ' AND (LOWER(t.buyer_address) = ? OR LOWER(t.seller_address) = ?)';
      params.push(user_address, user_address);
    }

    if (status) {
      query += ' AND d.status = ?';
      params.push(status);
    }

    const offset = (page - 1) * limit;
    query += ' ORDER BY d.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [disputes] = await db.query(query, params);

    res.json({
      success: true,
      disputes
    });
  } catch (error) {
    console.error('获取纠纷列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 处理纠纷（管理员）
exports.resolveDispute = async (req, res) => {
  try {
    const { id } = req.params;
    const { winner_address, resolution } = req.body;
    const admin_address = req.user.address;

    // 获取纠纷信息
    const [disputes] = await db.query(
      `SELECT d.*, t.chain_tx_id, t.buyer_address, t.seller_address
       FROM disputes d
       LEFT JOIN transactions t ON d.transaction_id = t.id
       WHERE d.id = ?`,
      [id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 只有未解决的纠纷可以被处理
    if (dispute.status === 'resolved' || dispute.status === 'cancelled') {
      return res.status(400).json({ error: '纠纷已处理' });
    }

    // 验证胜诉方
    if (winner_address !== dispute.buyer_address && 
        winner_address !== dispute.seller_address) {
      return res.status(400).json({ error: '胜诉方必须是买家或卖家' });
    }

    // 尝试在区块链上解决纠纷（可选）
    let transactionHash = null;
    try {
      if (dispute.chain_tx_id !== null && dispute.chain_tx_id !== undefined) {
        const chainResult = await web3Service.resolveDispute(
          admin_address,
          dispute.chain_tx_id,
          winner_address
        );
        if (chainResult.success) {
          transactionHash = chainResult.transactionHash;
          console.log('✅ 纠纷解决已上链，交易哈希:', transactionHash);
        }
      }
    } catch (chainError) {
      console.log('⚠️ 链上解决纠纷失败，使用数据库模式:', chainError.message);
    }
    
    // 如果没有链上哈希，生成模拟哈希
    if (!transactionHash) {
      transactionHash = generateMockTxHash({ dispute_id: id, winner_address, admin_address, timestamp: Date.now() });
      console.log('📝 生成模拟交易哈希:', transactionHash);
    }

    // 更新纠纷状态
    await db.query(
      `UPDATE disputes 
       SET status = ?, resolution = ?, winner_address = ?, resolved_by = ?, resolved_at = NOW() 
       WHERE id = ?`,
      ['resolved', resolution, winner_address, admin_address, id]
    );

    // 更新交易状态
    await db.query(
      'UPDATE transactions SET status = ?, completed_at = NOW() WHERE id = ?',
      ['completed', dispute.transaction_id]
    );

    res.json({
      success: true,
      message: '纠纷处理成功',
      transactionHash: transactionHash
    });
  } catch (error) {
    console.error('处理纠纷失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 取消纠纷
exports.cancelDispute = async (req, res) => {
  try {
    const { id } = req.params;
    const user_address = req.user.address.toLowerCase();

    // 获取纠纷信息
    const [disputes] = await db.query(
      `SELECT d.*, t.buyer_address, t.seller_address
       FROM disputes d
       LEFT JOIN transactions t ON d.transaction_id = t.id
       WHERE d.id = ?`,
      [id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 验证权限：只有发起人可以取消
    if (dispute.initiator_address.toLowerCase() !== user_address) {
      return res.status(403).json({ error: '只有发起人可以取消纠纷' });
    }

    // 只能取消待处理的纠纷
    if (dispute.status !== 'pending') {
      return res.status(400).json({ error: '只能取消待处理的纠纷' });
    }

    // 更新纠纷状态为已取消
    await db.query(
      `UPDATE disputes SET status = ?, resolved_at = NOW() WHERE id = ?`,
      ['cancelled', id]
    );

    // 恢复交易状态为待发货
    await db.query(
      'UPDATE transactions SET status = ? WHERE id = ?',
      ['pending', dispute.transaction_id]
    );

    res.json({
      success: true,
      message: '纠纷已取消'
    });
  } catch (error) {
    console.error('取消纠纷失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
