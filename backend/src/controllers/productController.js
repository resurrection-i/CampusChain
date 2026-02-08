const db = require('../config/database');
const web3Service = require('../services/web3Service');
const ipfsService = require('../services/ipfsService');
const { generateMockTxHash, generateMockChainId } = require('../utils/mockChain');

// 发布商品
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, category, location, condition_type, image_urls } = req.body;
    const seller_address = req.user.address;

    // 验证必填字段
    if (!title || !price) {
      return res.status(400).json({ error: '标题和价格不能为空' });
    }

    console.log('接收到的商品数据:', { title, price, image_urls });

    // 上传商品详情到IPFS
    const productData = {
      title,
      description,
      category,
      location,
      condition_type,
      timestamp: Date.now()
    };

    const ipfsResult = await ipfsService.uploadJSON(productData);
    
    if (!ipfsResult.success) {
      return res.status(500).json({ error: 'IPFS上传失败' });
    }

    const ipfsHash = ipfsResult.hash;

    // 尝试在区块链上发布商品（可选）
    let chainResult = null;
    let chainProductId = null;
    let transactionHash = null;

    try {
      chainResult = await web3Service.listProduct(seller_address, ipfsHash, price);
      if (chainResult.success) {
        chainProductId = chainResult.productId;
        transactionHash = chainResult.transactionHash;
        console.log('✅ 商品已上链，链上ID:', chainProductId, '交易哈希:', transactionHash);
      }
    } catch (chainError) {
      console.log('⚠️ 链上发布失败，使用数据库模式:', chainError.message);
      // 生成模拟的链上数据
      chainProductId = generateMockChainId();
      transactionHash = generateMockTxHash({ seller_address, title, price, timestamp: Date.now() });
      console.log('📝 生成模拟交易哈希:', transactionHash);
    }

    // 保存到数据库（包含图片URLs）
    const [result] = await db.query(
      `INSERT INTO products_cache 
       (chain_id, title, description, price, seller_address, category, location, condition_type, status, ipfs_hash, image_urls) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [chainProductId, title, description, price, seller_address, category, location, condition_type, 'active', ipfsHash, image_urls]
    );

    console.log('✅ 商品保存成功，数据库ID:', result.insertId, '链上ID:', chainProductId);

    res.json({
      success: true,
      productId: result.insertId,
      chainProductId: chainProductId ? chainProductId.toString() : null,
      transactionHash: transactionHash,
      ipfsHash
    });
  } catch (error) {
    console.error('创建商品失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取商品列表
exports.getProducts = async (req, res) => {
  try {
    const { category, status, seller, search, page = 1, limit = 12, exclude_sold } = req.query;
    
    console.log('📊 获取商品列表参数:', { category, status, seller, search, page, limit, exclude_sold });
    
    let query = 'SELECT p.*, u.nickname as seller_nickname, u.reputation as seller_reputation FROM products_cache p LEFT JOIN users u ON p.seller_address = u.address WHERE 1=1';
    const params = [];

    if (category) {
      query += ' AND p.category = ?';
      params.push(category);
    }

    // 如果明确指定了 status，则按 status 过滤
    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }
    // 如果指定了 exclude_sold=true，则排除已售出商品
    else if (exclude_sold === 'true') {
      query += ' AND p.status != ?';
      params.push('sold');
    }

    if (seller) {
      query += ' AND p.seller_address = ?';
      params.push(seller);
    }

    if (search) {
      query += ' AND (p.title LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // 分页
    const offset = (page - 1) * limit;
    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    console.log('🔍 SQL查询:', query);
    console.log('📋 查询参数:', params);

    const [products] = await db.query(query, params);

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM products_cache WHERE 1=1';
    const countParams = [];

    if (category) {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }

    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }

    if (seller) {
      countQuery += ' AND seller_address = ?';
      countParams.push(seller);
    }

    if (search) {
      countQuery += ' AND (title LIKE ? OR description LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const [countResult] = await db.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取商品列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 获取商品详情
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await db.query(
      `SELECT p.*, u.nickname as seller_nickname, u.reputation as seller_reputation, u.email as seller_email 
       FROM products_cache p 
       LEFT JOIN users u ON p.seller_address = u.address 
       WHERE p.id = ?`,
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: '商品不存在' });
    }

    const product = products[0];

    // 增加浏览次数
    await db.query('UPDATE products_cache SET views = views + 1 WHERE id = ?', [id]);

    res.json({
      success: true,
      product: {
        ...product
      }
    });
  } catch (error) {
    console.error('获取商品详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 更新商品
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, category, location, condition_type, status } = req.body;
    const seller_address = req.user.address;

    // 检查商品是否存在且属于当前用户
    const [products] = await db.query(
      'SELECT * FROM products_cache WHERE id = ? AND seller_address = ?',
      [id, seller_address]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: '商品不存在或无权限' });
    }

    const updates = [];
    const values = [];

    if (title) {
      updates.push('title = ?');
      values.push(title);
    }

    if (description) {
      updates.push('description = ?');
      values.push(description);
    }

    if (price) {
      updates.push('price = ?');
      values.push(price);
    }

    if (category) {
      updates.push('category = ?');
      values.push(category);
    }

    if (location) {
      updates.push('location = ?');
      values.push(location);
    }

    if (condition_type) {
      updates.push('condition_type = ?');
      values.push(condition_type);
    }

    if (status) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的内容' });
    }

    values.push(id);

    await db.query(
      `UPDATE products_cache SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: '商品更新成功'
    });
  } catch (error) {
    console.error('更新商品失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 删除商品
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const seller_address = req.user.address;

    // 检查商品是否存在且属于当前用户
    const [products] = await db.query(
      'SELECT * FROM products_cache WHERE id = ? AND seller_address = ?',
      [id, seller_address]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: '商品不存在或无权限' });
    }

    // 检查是否有进行中的交易
    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE product_id = ? AND status = ?',
      [id, 'pending']
    );

    if (transactions.length > 0) {
      return res.status(400).json({ error: '商品有进行中的交易，无法删除' });
    }

    await db.query('DELETE FROM products_cache WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '商品删除成功'
    });
  } catch (error) {
    console.error('删除商品失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 下架商品
exports.delistProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const seller_address = req.user.address.toLowerCase();

    // 检查商品是否存在且属于当前用户
    const [products] = await db.query(
      'SELECT * FROM products_cache WHERE id = ? AND LOWER(seller_address) = ?',
      [id, seller_address]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: '商品不存在或无权限' });
    }

    const product = products[0];

    // 检查商品状态
    if (product.status === 'sold') {
      return res.status(400).json({ error: '已售出的商品无法下架' });
    }

    if (product.status === 'inactive') {
      return res.status(400).json({ error: '商品已经下架' });
    }

    // 检查是否有进行中的交易
    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE product_id = ? AND status IN (?, ?)',
      [id, 'pending', 'shipped']
    );

    if (transactions.length > 0) {
      return res.status(400).json({ error: '商品有进行中的交易，无法下架' });
    }

    // 更新商品状态为 inactive
    await db.query(
      'UPDATE products_cache SET status = ? WHERE id = ?',
      ['inactive', id]
    );

    res.json({
      success: true,
      message: '商品已下架'
    });
  } catch (error) {
    console.error('下架商品失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 重新上架商品
exports.relistProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const seller_address = req.user.address.toLowerCase();

    // 检查商品是否存在且属于当前用户
    const [products] = await db.query(
      'SELECT * FROM products_cache WHERE id = ? AND LOWER(seller_address) = ?',
      [id, seller_address]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: '商品不存在或无权限' });
    }

    const product = products[0];

    if (product.status !== 'inactive') {
      return res.status(400).json({ error: '只能重新上架已下架的商品' });
    }

    // 更新商品状态为 active
    await db.query(
      'UPDATE products_cache SET status = ? WHERE id = ?',
      ['active', id]
    );

    res.json({
      success: true,
      message: '商品已重新上架'
    });
  } catch (error) {
    console.error('重新上架商品失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 上传商品图片
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const result = await ipfsService.uploadFile(req.file.buffer, req.file.originalname);

    if (!result.success) {
      return res.status(500).json({ error: 'IPFS上传失败' });
    }

    // 使用本地服务器URL而不是IPFS网关URL
    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const imageUrl = `${baseUrl}/uploads/${result.hash}`;

    res.json({
      success: true,
      hash: result.hash,
      url: imageUrl
    });
  } catch (error) {
    console.error('上传图片失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
