const db = require('../config/database');

// 获取会话列表
exports.getConversations = async (req, res) => {
  try {
    const user_address = req.user.address;

    const [conversations] = await db.query(
      `SELECT c.*, 
              p.title as product_title,
              p.image_urls as product_images,
              p.price as product_price,
              buyer.nickname as buyer_nickname,
              seller.nickname as seller_nickname,
              CASE 
                WHEN c.buyer_address = ? THEN c.buyer_unread
                ELSE c.seller_unread
              END as unread_count,
              CASE 
                WHEN c.seller_address = 'system' THEN '系统通知'
                WHEN c.buyer_address = ? THEN seller.nickname
                ELSE buyer.nickname
              END as other_user_nickname,
              CASE 
                WHEN c.buyer_address = ? THEN c.seller_address
                ELSE c.buyer_address
              END as other_user_address,
              (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
              (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_at
       FROM conversations c
       LEFT JOIN products_cache p ON c.product_id = p.id
       LEFT JOIN users buyer ON c.buyer_address = buyer.address
       LEFT JOIN users seller ON c.seller_address = seller.address
       WHERE c.buyer_address = ? OR c.seller_address = ?
       ORDER BY c.updated_at DESC`,
      [user_address, user_address, user_address, user_address, user_address]
    );

    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    console.error('获取会话列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取会话消息
exports.getConversationMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const user_address = req.user.address;
    const { page = 1, limit = 50 } = req.query;

    // 验证用户是否是会话参与者
    const [conversations] = await db.query(
      'SELECT * FROM conversations WHERE id = ? AND (buyer_address = ? OR seller_address = ?)',
      [id, user_address, user_address]
    );

    if (conversations.length === 0) {
      return res.status(404).json({ error: '会话不存在或无权限' });
    }

    const offset = (page - 1) * limit;
    const [messages] = await db.query(
      `SELECT m.*,
              sender.nickname as sender_nickname,
              receiver.nickname as receiver_nickname
       FROM messages m
       LEFT JOIN users sender ON m.sender_address = sender.address
       LEFT JOIN users receiver ON m.receiver_address = receiver.address
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC
       LIMIT ? OFFSET ?`,
      [id, parseInt(limit), parseInt(offset)]
    );

    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('获取会话消息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 发送消息
exports.sendMessage = async (req, res) => {
  try {
    const { conversation_id, product_id, to_address, content } = req.body;
    const sender_address = req.user.address;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: '消息内容不能为空' });
    }

    let conversationId = conversation_id;

    // 如果没有 conversation_id，尝试创建新会话
    if (!conversationId && product_id && to_address) {
      // 获取商品信息确定买卖双方
      const [products] = await db.query(
        'SELECT seller_address FROM products_cache WHERE id = ?',
        [product_id]
      );

      if (products.length === 0) {
        return res.status(404).json({ error: '商品不存在' });
      }

      const seller_address = products[0].seller_address;
      const buyer_address = sender_address === seller_address ? to_address : sender_address;

      // 检查会话是否已存在
      const [existing] = await db.query(
        'SELECT id FROM conversations WHERE product_id = ? AND buyer_address = ? AND seller_address = ?',
        [product_id, buyer_address, seller_address]
      );

      if (existing.length > 0) {
        conversationId = existing[0].id;
      } else {
        // 创建新会话
        const [result] = await db.query(
          `INSERT INTO conversations (product_id, buyer_address, seller_address, last_message, last_message_at)
           VALUES (?, ?, ?, ?, NOW())`,
          [product_id, buyer_address, seller_address, content]
        );
        conversationId = result.insertId;
      }
    }

    if (!conversationId) {
      return res.status(400).json({ error: '缺少会话ID或商品信息' });
    }

    // 获取会话信息确定接收者
    const [conversations] = await db.query(
      'SELECT * FROM conversations WHERE id = ?',
      [conversationId]
    );

    if (conversations.length === 0) {
      return res.status(404).json({ error: '会话不存在' });
    }

    const conversation = conversations[0];
    const receiver_address = sender_address === conversation.buyer_address 
      ? conversation.seller_address 
      : conversation.buyer_address;

    // 插入消息
    const [messageResult] = await db.query(
      `INSERT INTO messages (conversation_id, sender_address, receiver_address, product_id, content)
       VALUES (?, ?, ?, ?, ?)`,
      [conversationId, sender_address, receiver_address, conversation.product_id, content]
    );

    // 更新会话的最后消息和未读数
    const unreadField = sender_address === conversation.buyer_address ? 'seller_unread' : 'buyer_unread';
    await db.query(
      `UPDATE conversations 
       SET last_message = ?, 
           last_message_at = NOW(), 
           ${unreadField} = ${unreadField} + 1,
           updated_at = NOW()
       WHERE id = ?`,
      [content, conversationId]
    );

    res.json({
      success: true,
      message_id: messageResult.insertId,
      conversation_id: conversationId
    });
  } catch (error) {
    console.error('发送消息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 标记会话已读
exports.markConversationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const user_address = req.user.address;

    // 获取会话信息
    const [conversations] = await db.query(
      'SELECT * FROM conversations WHERE id = ? AND (buyer_address = ? OR seller_address = ?)',
      [id, user_address, user_address]
    );

    if (conversations.length === 0) {
      return res.status(404).json({ error: '会话不存在或无权限' });
    }

    const conversation = conversations[0];
    const unreadField = user_address === conversation.buyer_address ? 'buyer_unread' : 'seller_unread';

    // 清零未读数
    await db.query(
      `UPDATE conversations SET ${unreadField} = 0 WHERE id = ?`,
      [id]
    );

    // 标记该会话中接收的消息为已读
    await db.query(
      'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND receiver_address = ?',
      [id, user_address]
    );

    res.json({
      success: true,
      message: '已标记为已读'
    });
  } catch (error) {
    console.error('标记已读失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
