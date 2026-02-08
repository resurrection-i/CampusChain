const db = require('../src/config/database');
const bcrypt = require('bcryptjs');

// 10个 Hardhat 测试账户
const TEST_ACCOUNTS = [
  { address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', role: 2, nickname: '系统管理员', email: 'admin@campus.com' },
  { address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', role: 1, nickname: '卖家小王', email: 'seller1@campus.com' },
  { address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', role: 1, nickname: '卖家小李', email: 'seller2@campus.com' },
  { address: '0x90F79bf6EB2c4f870365E785982E1f101E93b906', role: 1, nickname: '卖家小张', email: 'seller3@campus.com' },
  { address: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65', role: 1, nickname: '买家小陈', email: 'buyer1@campus.com' },
  { address: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc', role: 1, nickname: '买家小刘', email: 'buyer2@campus.com' },
  { address: '0x976EA74026E726554dB657fA54763abd0C3a0aa9', role: 1, nickname: '买家小赵', email: 'buyer3@campus.com' },
  { address: '0x14dC79964da2C08b23698B3D3cc7Ca32193d9955', role: 1, nickname: '买家小孙', email: 'buyer4@campus.com' },
  { address: '0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f', role: 1, nickname: '买家小周', email: 'buyer5@campus.com' },
  { address: '0xa0Ee7A142d267C1f36714E4a8F75612F20a79720', role: 1, nickname: '买家小吴', email: 'buyer6@campus.com' }
];

async function initUsers() {
  console.log('\n📝 初始化用户数据...');
  
  for (const account of TEST_ACCOUNTS) {
    try {
      // 检查用户是否已存在
      const [existing] = await db.query(
        'SELECT id FROM users WHERE address = ?',
        [account.address]
      );

      if (existing.length > 0) {
        // 更新现有用户
        await db.query(
          `UPDATE users SET nickname = ?, email = ?, role = ?, registration_completed = 1 
           WHERE address = ?`,
          [account.nickname, account.email, account.role, account.address]
        );
        console.log(`✅ 更新用户: ${account.nickname} (${account.address.substring(0, 10)}...)`);
      } else {
        // 创建新用户
        await db.query(
          `INSERT INTO users (address, nickname, email, role, registration_completed) 
           VALUES (?, ?, ?, ?, 1)`,
          [account.address, account.nickname, account.email, account.role]
        );
        console.log(`✅ 创建用户: ${account.nickname} (${account.address.substring(0, 10)}...)`);
      }
    } catch (error) {
      console.error(`❌ 处理用户 ${account.nickname} 失败:`, error.message);
    }
  }
}

async function clearOldData() {
  console.log('\n🗑️  清理旧数据...');
  
  try {
    await db.query('DELETE FROM dispute_messages');
    await db.query('DELETE FROM dispute_actions');
    await db.query('DELETE FROM dispute_solutions');
    await db.query('DELETE FROM disputes');
    await db.query('DELETE FROM messages');
    await db.query('DELETE FROM transactions');
    await db.query('DELETE FROM products_cache');
    
    console.log('✅ 旧数据清理完成');
  } catch (error) {
    console.error('❌ 清理数据失败:', error.message);
  }
}

async function main() {
  try {
    console.log('========================================');
    console.log('  测试数据初始化脚本');
    console.log('========================================');

    // 清理旧数据
    await clearOldData();

    // 初始化用户
    await initUsers();

    console.log('\n========================================');
    console.log('✅ 测试数据初始化完成！');
    console.log('========================================');
    console.log('\n📋 测试账户列表:');
    console.log('  账户 #0: 系统管理员 (Admin)');
    console.log('  账户 #1-3: 卖家 (Sellers)');
    console.log('  账户 #4-9: 买家 (Buyers)');
    console.log('\n💡 提示:');
    console.log('  - 在 MetaMask 中导入这些账户的私钥');
    console.log('  - 私钥可在 Hardhat 节点启动日志中查看');
    console.log('  - 每个账户初始有 10000 ETH');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ 初始化失败:', error);
    process.exit(1);
  }
}

main();
