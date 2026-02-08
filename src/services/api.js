const API_BASE_URL = 'http://localhost:5000/api';

// 获取token
const getToken = () => {
  return localStorage.getItem('token');
};

// 设置token
export const setToken = (token) => {
  localStorage.setItem('token', token);
};

// 清除token
export const clearToken = () => {
  localStorage.removeItem('token');
};

// 通用请求方法
const request = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || '请求失败');
    }

    return data;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
};

// ==================== 认证相关 ====================
export const authAPI = {
  // 完善注册信息
  completeRegistration: (data) => request('/auth/complete-registration', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  // 连接钱包
  connectWallet: async (address) => {
    const data = await request('/auth/connect', {
      method: 'POST',
      body: JSON.stringify({ address }),
    });
    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  // 验证邮箱
  verifyEmail: async (email) => {
    return await request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // 获取用户信息
  getProfile: async () => {
    return await request('/auth/profile');
  },

  // 更新用户信息
  updateProfile: async (data) => {
    return await request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// ==================== 商品相关 ====================
export const productAPI = {
  // 获取商品列表
  getProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/products?${queryString}`);
  },

  // 获取商品详情
  getProductById: async (id) => {
    return await request(`/products/${id}`);
  },

  // 发布商品
  createProduct: async (productData) => {
    return await request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  // 更新商品
  updateProduct: async (id, productData) => {
    return await request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  // 删除商品
  deleteProduct: async (id) => {
    return await request(`/products/${id}`, {
      method: 'DELETE',
    });
  },

  // 下架商品
  delistProduct: async (id) => {
    return await request(`/products/${id}/delist`, {
      method: 'POST',
    });
  },

  // 重新上架商品
  relistProduct: async (id) => {
    return await request(`/products/${id}/relist`, {
      method: 'POST',
    });
  },

  // 上传图片
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/products/upload-image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || '上传失败');
    }
    return data;
  },
};

// ==================== 交易相关 ====================
export const transactionAPI = {
  // 购买商品
  buyProduct: async (product_id) => {
    return await request('/transactions/buy', {
      method: 'POST',
      body: JSON.stringify({ product_id }),
    });
  },

  // 卖家发货
  shipProduct: async (transaction_id) => {
    return await request('/transactions/ship', {
      method: 'POST',
      body: JSON.stringify({ transaction_id }),
    });
  },

  // 确认收货
  confirmReceipt: async (transaction_id) => {
    return await request('/transactions/confirm', {
      method: 'POST',
      body: JSON.stringify({ transaction_id }),
    });
  },

  // 获取交易列表
  getTransactions: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/transactions?${queryString}`);
  },

  // 获取交易详情
  getTransactionById: async (id) => {
    return await request(`/transactions/${id}`);
  },
};

// ==================== 消息相关 ====================
export const messageAPI = {
  // 获取会话列表
  getConversations: async () => {
    return await request('/messages/conversations');
  },

  // 获取会话消息
  getConversationMessages: async (id, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/messages/conversations/${id}?${queryString}`);
  },

  // 发送消息
  sendMessage: async (data) => {
    return await request('/messages/send', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 标记会话已读
  markConversationRead: async (id) => {
    return await request(`/messages/conversations/${id}/read`, {
      method: 'POST',
    });
  },
};

// ==================== 纠纷相关 ====================
export const disputeAPI = {
  // 发起纠纷
  createDispute: async (disputeData) => {
    return await request('/disputes', {
      method: 'POST',
      body: JSON.stringify(disputeData),
    });
  },

  // 获取纠纷列表
  getDisputes: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/disputes?${queryString}`);
  },

  // 处理纠纷（管理员）
  resolveDispute: async (id, resolution) => {
    return await request(`/disputes/${id}/resolve`, {
      method: 'PUT',
      body: JSON.stringify(resolution),
    });
  },

  // 获取纠纷详情（包含协商记录）
  getDisputeDetail: async (id) => {
    return await request(`/disputes/${id}/detail`);
  },

  // 提出解决方案
  proposeSolution: async (solutionData) => {
    return await request('/disputes/solutions/propose', {
      method: 'POST',
      body: JSON.stringify(solutionData),
    });
  },

  // 响应解决方案
  respondToSolution: async (solution_id, action) => {
    return await request('/disputes/solutions/respond', {
      method: 'POST',
      body: JSON.stringify({ solution_id, action }),
    });
  },

  // 取消纠纷
  cancelDispute: async (id) => {
    return await request(`/disputes/${id}/cancel`, {
      method: 'POST',
    });
  },

  // 申请平台介入
  escalateDispute: async (dispute_id) => {
    return await request('/disputes/escalate', {
      method: 'POST',
      body: JSON.stringify({ dispute_id }),
    });
  },

  // 发送协商消息
  sendNegotiationMessage: async (dispute_id, content) => {
    return await request('/disputes/messages', {
      method: 'POST',
      body: JSON.stringify({ dispute_id, content }),
    });
  },

  // 通知管理员处理纠纷
  notifyAdminForDispute: async (dispute_id) => {
    return await request('/disputes/notify-admin', {
      method: 'POST',
      body: JSON.stringify({ dispute_id }),
    });
  },
};

// ==================== 健康检查 ====================
export const healthCheck = async () => {
  return await request('/health');
};
