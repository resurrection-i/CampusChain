const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'campus_market',
  charset: 'utf8mb4'
};

// 设置管理员
async function setAdmin(address) {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔍 正在查询用户...');
    
    // 检查用户是否存在
    const [users] = await connection.query(
      'SELECT * FROM users WHERE address = ?',
      [address]
    );
    
    if (users.length === 0) {
      console.log('❌ 用户不存在，正在创建管理员账户...');
      
      // 创建管理员账户
      await connection.query(
        `INSERT INTO users (
          address, 
          role, 
          nickname, 
          email,
          account_status,
          registration_completed,
          email_verified,
          is_verified
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          address,
          2, // 管理员角色
          '系统管理员',
          'admin@campus-market.com',
          'active',
          true,
          true,
          true
        ]
      );
      
      console.log('✅ 管理员账户创建成功！');
    } else {
      const user = users[0];
      
      if (user.role === 2) {
        console.log('ℹ️  该用户已经是管理员');
        return;
      }
      
      console.log('📝 正在更新用户角色为管理员...');
      
      // 更新为管理员
      await connection.query(
        'UPDATE users SET role = 2 WHERE address = ?',
        [address]
      );
      
      console.log('✅ 用户已升级为管理员！');
    }
    
    // 显示管理员信息
    const [adminInfo] = await connection.query(
      'SELECT address, nickname, email, role FROM users WHERE address = ?',
      [address]
    );
    
    console.log('\n📋 管理员信息:');
    console.log('地址:', adminInfo[0].address);
    console.log('昵称:', adminInfo[0].nickname);
    console.log('邮箱:', adminInfo[0].email);
    console.log('角色:', adminInfo[0].role === 2 ? '管理员' : '其他');
    
  } catch (error) {
    console.error('❌ 设置管理员失败:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 列出所有管理员
async function listAdmins() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    
    const [admins] = await connection.query(
      'SELECT address, nickname, email, created_at FROM users WHERE role = 2'
    );
    
    if (admins.length === 0) {
      console.log('ℹ️  当前没有管理员账户');
      return;
    }
    
    console.log('\n👥 管理员列表:');
    console.log('='.repeat(80));
    
    admins.forEach((admin, index) => {
      console.log(`\n${index + 1}. ${admin.nickname}`);
      console.log(`   地址: ${admin.address}`);
      console.log(`   邮箱: ${admin.email}`);
      console.log(`   创建时间: ${admin.created_at}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log(`总计: ${admins.length} 个管理员`);
    
  } catch (error) {
    console.error('❌ 查询管理员失败:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 移除管理员权限
async function removeAdmin(address) {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    
    const [users] = await connection.query(
      'SELECT * FROM users WHERE address = ?',
      [address]
    );
    
    if (users.length === 0) {
      console.log('❌ 用户不存在');
      return;
    }
    
    if (users[0].role !== 2) {
      console.log('ℹ️  该用户不是管理员');
      return;
    }
    
    // 降级为认证用户
    await connection.query(
      'UPDATE users SET role = 1 WHERE address = ?',
      [address]
    );
    
    console.log('✅ 已移除管理员权限，降级为认证用户');
    
  } catch (error) {
    console.error('❌ 移除管理员失败:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 主函数
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const address = args[1];
  
  console.log('\n🔧 管理员账户管理工具\n');
  
  try {
    switch (command) {
      case 'set':
        if (!address) {
          console.log('❌ 请提供钱包地址');
          console.log('用法: node setAdmin.js set <钱包地址>');
          return;
        }
        await setAdmin(address);
        break;
        
      case 'list':
        await listAdmins();
        break;
        
      case 'remove':
        if (!address) {
          console.log('❌ 请提供钱包地址');
          console.log('用法: node setAdmin.js remove <钱包地址>');
          return;
        }
        await removeAdmin(address);
        break;
        
      default:
        console.log('用法:');
        console.log('  设置管理员:   node setAdmin.js set <钱包地址>');
        console.log('  列出管理员:   node setAdmin.js list');
        console.log('  移除管理员:   node setAdmin.js remove <钱包地址>');
        console.log('\n示例:');
        console.log('  node setAdmin.js set 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
        console.log('  node setAdmin.js list');
        console.log('  node setAdmin.js remove 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
    }
  } catch (error) {
    console.error('\n❌ 执行失败:', error.message);
    process.exit(1);
  }
}

// 运行
main();
