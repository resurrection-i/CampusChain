const db = require('../config/database');

// 提出解决方案
exports.proposeSolution = async (req, res) => {
  try {
    const { dispute_id, solution_type, amount, description } = req.body;
    const proposer_address = req.user.address;

    // 验证必填字段
    if (!dispute_id || !solution_type) {
      return res.status(400).json({ error: '纠纷ID和解决方案类型为必填项' });
    }

    // 获取纠纷信息
    const [disputes] = await db.query(
      `SELECT d.*, t.buyer_address, t.seller_address 
       FROM disputes d
       JOIN transactions t ON d.transaction_id = t.id
       WHERE d.id = ?`,
      [dispute_id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 验证权限（只有买家或卖家可以提出方案）
    if (proposer_address !== dispute.buyer_address && proposer_address !== dispute.seller_address) {
      return res.status(403).json({ error: '无权限操作此纠纷' });
    }

    // 验证纠纷状态
    if (dispute.status !== 'pending' && dispute.status !== 'negotiating') {
      return res.status(400).json({ error: '当前纠纷状态不允许提出解决方案' });
    }

    // 撤回之前未处理的方案
    await db.query(
      `UPDATE dispute_solutions 
       SET status = 'withdrawn' 
       WHERE dispute_id = ? AND status = 'proposed'`,
      [dispute_id]
    );

    // 创建新方案
    const [result] = await db.query(
      `INSERT INTO dispute_solutions 
       (dispute_id, proposer_address, solution_type, amount, description, status)
       VALUES (?, ?, ?, ?, ?, 'proposed')`,
      [dispute_id, proposer_address, solution_type, amount || null, description]
    );

    // 更新纠纷状态为协商中
    await db.query(
      `UPDATE disputes 
       SET status = 'negotiating', current_solution_id = ?
       WHERE id = ?`,
      [result.insertId, dispute_id]
    );

    // 记录操作
    await db.query(
      `INSERT INTO dispute_actions 
       (dispute_id, actor_address, actor_role, action_type, content)
       VALUES (?, ?, ?, 'proposed_solution', ?)`,
      [
        dispute_id,
        proposer_address,
        proposer_address === dispute.buyer_address ? 'buyer' : 'seller',
        `提出${getSolutionTypeName(solution_type)}方案`
      ]
    );

    res.json({
      success: true,
      solutionId: result.insertId,
      message: '解决方案已提出'
    });
  } catch (error) {
    console.error('提出解决方案失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 响应解决方案（接受或拒绝）
exports.respondToSolution = async (req, res) => {
  try {
    const { solution_id, action } = req.body; // action: 'accept' or 'reject'
    const user_address = req.user.address;

    if (!solution_id || !action) {
      return res.status(400).json({ error: '方案ID和操作类型为必填项' });
    }

    if (action !== 'accept' && action !== 'reject') {
      return res.status(400).json({ error: '无效的操作类型' });
    }

    // 获取方案信息
    const [solutions] = await db.query(
      `SELECT s.*, d.transaction_id, t.buyer_address, t.seller_address
       FROM dispute_solutions s
       JOIN disputes d ON s.dispute_id = d.id
       JOIN transactions t ON d.transaction_id = t.id
       WHERE s.id = ?`,
      [solution_id]
    );

    if (solutions.length === 0) {
      return res.status(404).json({ error: '解决方案不存在' });
    }

    const solution = solutions[0];

    // 验证权限（不能响应自己的方案）
    if (user_address === solution.proposer_address) {
      return res.status(403).json({ error: '不能响应自己提出的方案' });
    }

    // 验证是否是交易参与方
    if (user_address !== solution.buyer_address && user_address !== solution.seller_address) {
      return res.status(403).json({ error: '无权限操作此方案' });
    }

    // 验证方案状态
    if (solution.status !== 'proposed') {
      return res.status(400).json({ error: '该方案已被处理' });
    }

    const newStatus = action === 'accept' ? 'accepted' : 'rejected';

    // 更新方案状态
    await db.query(
      `UPDATE dispute_solutions 
       SET status = ?, responded_at = NOW()
       WHERE id = ?`,
      [newStatus, solution_id]
    );

    // 记录操作
    await db.query(
      `INSERT INTO dispute_actions 
       (dispute_id, actor_address, actor_role, action_type, content, related_solution_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        solution.dispute_id,
        user_address,
        user_address === solution.buyer_address ? 'buyer' : 'seller',
        action === 'accept' ? 'accepted_solution' : 'rejected_solution',
        action === 'accept' ? '接受了解决方案' : '拒绝了解决方案',
        solution_id
      ]
    );

    if (action === 'accept') {
      // 双方达成一致，关闭纠纷
      await db.query(
        `UPDATE disputes 
         SET status = 'resolved', resolved_at = NOW(), resolution = ?
         WHERE id = ?`,
        [`双方协商一致：${getSolutionTypeName(solution.solution_type)}`, solution.dispute_id]
      );

      // 更新交易状态
      await db.query(
        `UPDATE transactions 
         SET status = 'completed', completed_at = NOW()
         WHERE id = ?`,
        [solution.transaction_id]
      );

    } else {
      // 拒绝方案，继续协商
      await db.query(
        `UPDATE disputes SET current_solution_id = NULL WHERE id = ?`,
        [solution.dispute_id]
      );

    }

    res.json({
      success: true,
      message: action === 'accept' ? '方案已接受，纠纷已解决' : '方案已拒绝'
    });
  } catch (error) {
    console.error('响应解决方案失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 撤销纠纷
exports.cancelDispute = async (req, res) => {
  try {
    const { dispute_id } = req.body;
    const user_address = req.user.address;

    // 获取纠纷信息
    const [disputes] = await db.query(
      'SELECT * FROM disputes WHERE id = ?',
      [dispute_id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 验证权限（只有发起人可以撤销）
    if (user_address !== dispute.initiator_address) {
      return res.status(403).json({ error: '只有发起人可以撤销纠纷' });
    }

    // 验证状态
    if (dispute.status !== 'pending' && dispute.status !== 'negotiating') {
      return res.status(400).json({ error: '当前状态不允许撤销纠纷' });
    }

    // 更新纠纷状态
    await db.query(
      `UPDATE disputes SET status = 'cancelled', resolved_at = NOW() WHERE id = ?`,
      [dispute_id]
    );

    // 恢复交易状态
    await db.query(
      `UPDATE transactions SET status = 'pending' WHERE id = ?`,
      [dispute.transaction_id]
    );

    // 记录操作
    await db.query(
      `INSERT INTO dispute_actions 
       (dispute_id, actor_address, actor_role, action_type, content)
       VALUES (?, ?, ?, 'cancelled', '撤销了纠纷')`,
      [dispute_id, user_address, 'buyer']
    );

    res.json({
      success: true,
      message: '纠纷已撤销'
    });
  } catch (error) {
    console.error('撤销纠纷失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 申请平台介入
exports.escalateDispute = async (req, res) => {
  try {
    const { dispute_id } = req.body;
    const user_address = req.user.address;

    // 获取纠纷信息
    const [disputes] = await db.query(
      `SELECT d.*, t.buyer_address, t.seller_address
       FROM disputes d
       JOIN transactions t ON d.transaction_id = t.id
       WHERE d.id = ?`,
      [dispute_id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 验证权限
    if (user_address !== dispute.buyer_address && user_address !== dispute.seller_address) {
      return res.status(403).json({ error: '无权限操作此纠纷' });
    }

    // 验证状态
    if (dispute.status === 'escalated') {
      return res.status(400).json({ error: '纠纷已升级，请等待管理员处理' });
    }

    if (dispute.status !== 'pending' && dispute.status !== 'negotiating') {
      return res.status(400).json({ error: '当前状态不允许申请平台介入' });
    }

    // 更新纠纷状态
    await db.query(
      `UPDATE disputes 
       SET status = 'escalated', escalated_at = NOW(), escalated_by = ?
       WHERE id = ?`,
      [user_address, dispute_id]
    );

    // 记录操作
    await db.query(
      `INSERT INTO dispute_actions 
       (dispute_id, actor_address, actor_role, action_type, content)
       VALUES (?, ?, ?, 'escalated', '申请平台介入')`,
      [
        dispute_id,
        user_address,
        user_address === dispute.buyer_address ? 'buyer' : 'seller'
      ]
    );

    res.json({
      success: true,
      message: '已申请平台介入，请等待管理员处理'
    });
  } catch (error) {
    console.error('申请平台介入失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取纠纷详情（包含协商记录）
exports.getDisputeDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const user_address = req.user.address;

    // 获取纠纷基本信息
    const [disputes] = await db.query(
      `SELECT d.*, 
              t.id as transaction_id, t.amount, t.buyer_address, t.seller_address,
              p.title as product_title, p.image_urls as product_images,
              initiator.nickname as initiator_nickname,
              buyer.nickname as buyer_nickname,
              seller.nickname as seller_nickname
       FROM disputes d
       JOIN transactions t ON d.transaction_id = t.id
       JOIN products_cache p ON t.product_id = p.id
       LEFT JOIN users initiator ON d.initiator_address = initiator.address
       LEFT JOIN users buyer ON t.buyer_address = buyer.address
       LEFT JOIN users seller ON t.seller_address = seller.address
       WHERE d.id = ?`,
      [id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 验证权限
    const isAdmin = req.user.role === 2;
    const isParticipant = user_address === dispute.buyer_address || user_address === dispute.seller_address;

    if (!isAdmin && !isParticipant) {
      return res.status(403).json({ error: '无权限查看此纠纷' });
    }

    // 获取解决方案列表
    const [solutions] = await db.query(
      `SELECT s.*, u.nickname as proposer_nickname
       FROM dispute_solutions s
       LEFT JOIN users u ON s.proposer_address = u.address
       WHERE s.dispute_id = ?
       ORDER BY s.created_at DESC`,
      [id]
    );

    // 获取操作历史
    const [actions] = await db.query(
      `SELECT a.*, u.nickname as actor_nickname
       FROM dispute_actions a
       LEFT JOIN users u ON a.actor_address = u.address
       WHERE a.dispute_id = ?
       ORDER BY a.created_at ASC`,
      [id]
    );

    // 获取协商消息（包括管理员消息）
    const [messages] = await db.query(
      `SELECT m.*, 
              CASE 
                WHEN m.sender_role = 'admin' THEN '管理员'
                ELSE u.nickname
              END as sender_nickname
       FROM dispute_messages m
       LEFT JOIN users u ON LOWER(m.sender_address) = LOWER(u.address)
       WHERE m.dispute_id = ?
       ORDER BY m.created_at ASC`,
      [id]
    );

    res.json({
      success: true,
      dispute: {
        ...dispute,
        solutions,
        actions,
        messages
      }
    });
  } catch (error) {
    console.error('获取纠纷详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 发送协商消息
exports.sendNegotiationMessage = async (req, res) => {
  try {
    const { dispute_id, content } = req.body;
    const sender_address = req.user.address;

    if (!dispute_id || !content) {
      return res.status(400).json({ error: '纠纷ID和消息内容为必填项' });
    }

    // 获取纠纷信息
    const [disputes] = await db.query(
      `SELECT d.*, t.buyer_address, t.seller_address
       FROM disputes d
       JOIN transactions t ON d.transaction_id = t.id
       WHERE d.id = ?`,
      [dispute_id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 验证权限
    const isAdmin = req.user.role === 2;
    const isParticipant = sender_address === dispute.buyer_address || sender_address === dispute.seller_address;

    if (!isAdmin && !isParticipant) {
      return res.status(403).json({ error: '无权限发送消息' });
    }

    // 确定发送者角色
    let sender_role;
    if (isAdmin) {
      sender_role = 'admin';
    } else if (sender_address === dispute.buyer_address) {
      sender_role = 'buyer';
    } else {
      sender_role = 'seller';
    }

    // 插入消息
    const [result] = await db.query(
      `INSERT INTO dispute_messages 
       (dispute_id, sender_address, sender_role, content)
       VALUES (?, ?, ?, ?)`,
      [dispute_id, sender_address, sender_role, content]
    );

    // 记录操作
    await db.query(
      `INSERT INTO dispute_actions 
       (dispute_id, actor_address, actor_role, action_type, content)
       VALUES (?, ?, ?, 'message_sent', ?)`,
      [dispute_id, sender_address, sender_role, content.substring(0, 100)]
    );

    res.json({
      success: true,
      messageId: result.insertId
    });
  } catch (error) {
    console.error('发送协商消息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 通知管理员处理纠纷
exports.notifyAdmin = async (req, res) => {
  try {
    const { dispute_id } = req.body;
    const user_address = req.user.address;

    console.log('📢 开始通知管理员，纠纷ID:', dispute_id);

    // 获取纠纷信息
    const [disputes] = await db.query(
      `SELECT d.*, p.title as product_title, t.amount
       FROM disputes d
       JOIN transactions t ON d.transaction_id = t.id
       JOIN products_cache p ON t.product_id = p.id
       WHERE d.id = ?`,
      [dispute_id]
    );

    if (disputes.length === 0) {
      return res.status(404).json({ error: '纠纷不存在' });
    }

    const dispute = disputes[0];

    // 获取所有管理员
    const [admins] = await db.query(
      'SELECT address FROM users WHERE role = 2'
    );

    console.log('👥 找到管理员数量:', admins.length);

    if (admins.length === 0) {
      return res.json({ success: true, message: '暂无管理员' });
    }

    // 向所有管理员发送系统通知消息
    const notificationContent = `您收到了新的纠纷申请平台介入通知！\n\n纠纷原因：${dispute.reason}\n商品：${dispute.product_title}\n金额：¥${dispute.amount}\n\n请前往"纠纷管理"页面查看详情并及时处理。`;

    // 为每个管理员创建系统通知（使用conversations表）
    for (const admin of admins) {
      // 创建或获取系统通知会话
      const [existingConv] = await db.query(
        `SELECT id FROM conversations 
         WHERE product_id IS NULL 
         AND buyer_address = ? 
         AND seller_address = 'system'`,
        [admin.address]
      );

      let conversationId;
      if (existingConv.length > 0) {
        conversationId = existingConv[0].id;
        // 更新会话时间和未读数
        await db.query(
          `UPDATE conversations 
           SET buyer_unread = buyer_unread + 1, updated_at = NOW()
           WHERE id = ?`,
          [conversationId]
        );
      } else {
        // 创建新的系统通知会话
        const [result] = await db.query(
          `INSERT INTO conversations (product_id, buyer_address, seller_address, buyer_unread, seller_unread)
           VALUES (NULL, ?, 'system', 1, 0)`,
          [admin.address]
        );
        conversationId = result.insertId;
      }

      // 发送系统消息
      await db.query(
        `INSERT INTO messages (conversation_id, sender_address, receiver_address, content, is_read)
         VALUES (?, 'system', ?, ?, FALSE)`,
        [conversationId, admin.address, notificationContent]
      );
      
      console.log('✅ 已向管理员发送通知:', admin.address.substring(0, 10) + '...');
    }

    console.log('🎉 所有管理员通知发送完成');

    res.json({
      success: true,
      message: '已通知管理员'
    });
  } catch (error) {
    console.error('通知管理员失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 辅助函数：获取解决方案类型名称
function getSolutionTypeName(type) {
  const typeMap = {
    'refund_only': '仅退款',
    'return_refund': '退货退款',
    'partial_refund': '部分退款',
    'resend': '重新发货',
    'compensation': '补偿',
    'cancel': '取消交易'
  };
  return typeMap[type] || type;
}

module.exports = exports;
