const crypto = require('crypto');

/**
 * 生成模拟的以太坊交易哈希
 * 格式: 0x + 64位十六进制字符
 */
function generateMockTxHash(data) {
  const hash = crypto.createHash('sha256')
    .update(JSON.stringify(data) + Date.now() + Math.random())
    .digest('hex');
  return '0x' + hash;
}

/**
 * 生成模拟的链上商品ID
 * 使用时间戳确保唯一性
 */
function generateMockChainId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

/**
 * 生成模拟的链上交易ID
 */
function generateMockTransactionId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

module.exports = {
  generateMockTxHash,
  generateMockChainId,
  generateMockTransactionId
};
