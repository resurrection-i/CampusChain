const mysql = require('mysql2/promise');
require('dotenv').config();

// 校园二手市场真实商品数据模板
const productTemplates = {
  books: [
    { title: '高等数学（第七版）上册', priceRange: [15, 35], desc: '同济大学版，九成新，笔记清晰，适合大一新生' },
    { title: '线性代数（第五版）', priceRange: [12, 28], desc: '课本无破损，有少量笔记，考试重点已标注' },
    { title: '大学英语综合教程1-4册', priceRange: [40, 80], desc: '全套四册，基本全新，配套练习册齐全' },
    { title: 'C语言程序设计（第三版）', priceRange: [18, 35], desc: '谭浩强版，经典教材，有详细笔记和习题答案' },
    { title: 'Java核心技术卷I', priceRange: [35, 65], desc: '原版书籍，适合Java入门，内容详实' },
    { title: '数据结构与算法分析', priceRange: [25, 50], desc: 'C语言描述版，考研必备，八成新' },
    { title: '概率论与数理统计', priceRange: [15, 30], desc: '浙大版，课后习题有详解，适合自学' },
    { title: '计算机网络（第七版）', priceRange: [20, 40], desc: '谢希仁版，网络工程必修课教材' },
    { title: '操作系统概念（第九版）', priceRange: [30, 55], desc: '恐龙书，操作系统经典教材，英文版' },
    { title: '数据库系统概论（第五版）', priceRange: [18, 38], desc: '王珊版，数据库课程指定教材' }
  ],
  electronics: [
    { title: 'iPad Air 4 64G WiFi版', priceRange: [2800, 3500], desc: '九成新，无磕碰，配原装充电器和保护壳，学习办公两用' },
    { title: 'AirPods Pro 2代', priceRange: [1200, 1500], desc: '使用半年，功能完好，降噪效果极佳，配原装充电盒' },
    { title: '小米手环7 NFC版', priceRange: [150, 220], desc: '全新未拆封，支持门禁卡模拟，运动健康监测' },
    { title: 'Kindle Paperwhite 4', priceRange: [400, 650], desc: '8G版本，九成新，护眼阅读神器，适合看文献' },
    { title: '罗技MX Master 3鼠标', priceRange: [350, 500], desc: '办公神器，人体工学设计，支持多设备切换' },
    { title: 'HHKB Professional 2键盘', priceRange: [800, 1200], desc: '程序员最爱，静电容轴，手感极佳' },
    { title: '索尼WH-1000XM4耳机', priceRange: [1400, 1800], desc: '降噪王者，音质出色，适合学习和通勤' },
    { title: '华为MatePad 11英寸', priceRange: [1600, 2200], desc: '配M-Pencil手写笔，适合做笔记和绘画' },
    { title: '小米充电宝20000mAh', priceRange: [80, 120], desc: '双向快充，三口输出，出门必备' },
    { title: '飞利浦台灯护眼灯', priceRange: [150, 280], desc: '无频闪，亮度可调，宿舍学习必备' }
  ],
  daily: [
    { title: '宜家书桌椅套装', priceRange: [200, 400], desc: '简约风格，八成新，宿舍学习必备，可送货' },
    { title: '美的电热水壶1.5L', priceRange: [40, 80], desc: '304不锈钢，自动断电，宿舍烧水神器' },
    { title: '小米电风扇落地扇', priceRange: [100, 180], desc: '静音设计，遥控操作，夏天必备' },
    { title: '收纳箱塑料整理箱3个', priceRange: [30, 60], desc: '大容量，可叠加，宿舍收纳神器' },
    { title: '晾衣架落地折叠', priceRange: [35, 70], desc: '不锈钢材质，可折叠，节省空间' },
    { title: '床上书桌笔记本电脑桌', priceRange: [45, 90], desc: '可折叠，高度可调，躺着也能学习' },
    { title: '护眼台灯LED充电式', priceRange: [60, 120], desc: '三档调光，USB充电，宿舍必备' },
    { title: '保温杯不锈钢水杯', priceRange: [25, 55], desc: '500ml容量，保温12小时，上课带水方便' },
    { title: '衣架塑料防滑30个装', priceRange: [15, 30], desc: '加厚款，防滑设计，宿舍晾衣必备' },
    { title: '垃圾桶创意家用', priceRange: [20, 45], desc: '带盖设计，容量大，宿舍卫生必备' }
  ],
  sports: [
    { title: '耐克Air Zoom运动鞋', priceRange: [280, 450], desc: '42码，八成新，透气舒适，适合跑步健身' },
    { title: '李宁羽毛球拍双拍', priceRange: [150, 280], desc: '碳素材质，配3个羽毛球，适合初学者' },
    { title: '迪卡侬瑜伽垫加厚', priceRange: [60, 120], desc: '10mm厚度，防滑耐用，宿舍健身必备' },
    { title: 'Adidas运动背包', priceRange: [120, 200], desc: '大容量，多隔层，上课运动两用' },
    { title: '哑铃可调节20kg一对', priceRange: [150, 280], desc: '可拆卸调节重量，宿舍健身神器' },
    { title: '跳绳计数专业健身', priceRange: [25, 50], desc: '轴承设计，不打结，减肥必备' },
    { title: '篮球斯伯丁7号球', priceRange: [80, 150], desc: '室外专用，耐磨防滑，手感好' },
    { title: '乒乓球拍红双喜成品拍', priceRange: [60, 120], desc: '双面反胶，适合进阶选手' },
    { title: '游泳装备套装', priceRange: [80, 150], desc: '含泳镜泳帽耳塞，防雾防水' },
    { title: '运动水壶大容量2L', priceRange: [35, 70], desc: '便携提手，刻度显示，健身必备' }
  ],
  clothing: [
    { title: 'Uniqlo优衣库羽绒服', priceRange: [200, 380], desc: 'M码，九成新，轻薄保暖，冬天必备' },
    { title: 'Nike运动卫衣连帽', priceRange: [150, 280], desc: 'L码，纯棉材质，休闲舒适' },
    { title: 'Levi\'s牛仔裤501经典款', priceRange: [180, 320], desc: '30腰，九成新，百搭款式' },
    { title: 'Adidas三叶草T恤', priceRange: [80, 150], desc: 'M码，纯棉透气，经典款' },
    { title: 'The North Face冲锋衣', priceRange: [400, 700], desc: 'L码，防风防水，户外必备' },
    { title: 'Converse帆布鞋经典款', priceRange: [150, 250], desc: '42码，八成新，百搭休闲' },
    { title: 'MUJI无印良品衬衫', priceRange: [80, 150], desc: 'M码，简约风格，面试必备' },
    { title: 'Zara风衣外套', priceRange: [200, 350], desc: 'S码，九成新，春秋必备' },
    { title: 'H&M休闲裤', priceRange: [60, 120], desc: 'M码，舒适百搭，日常穿着' },
    { title: 'New Balance运动鞋574', priceRange: [280, 450], desc: '41码，复古风格，舒适耐穿' }
  ],
  other: [
    { title: '自行车山地车26寸', priceRange: [300, 600], desc: '21速变速，八成新，校园代步神器' },
    { title: '吉他民谣木吉他41寸', priceRange: [250, 500], desc: '音色纯正，适合初学者，配调音器' },
    { title: '化妆品套装护肤品', priceRange: [150, 350], desc: '大牌小样，全新未开封，适合学生党' },
    { title: '手表卡西欧电子表', priceRange: [180, 320], desc: '防水防震，多功能，考试可用' },
    { title: '香水迪奥小样套装', priceRange: [120, 250], desc: '5支装，多种香型，送礼自用' },
    { title: '乐高积木星球大战', priceRange: [200, 400], desc: '全新未拆，收藏送礼两相宜' },
    { title: '拍立得相机mini9', priceRange: [280, 450], desc: '粉色款，九成新，记录美好瞬间' },
    { title: '桌游狼人杀卡牌', priceRange: [30, 60], desc: '豪华版，聚会必备，锻炼逻辑' },
    { title: '多肉植物盆栽5盆', priceRange: [40, 80], desc: '好养活，装饰宿舍，净化空气' },
    { title: '挂画装饰画北欧风', priceRange: [50, 120], desc: '3幅套装，宿舍装饰必备' }
  ]
};

// 用户数据模板
const userTemplates = [
  { nickname: '计算机学院-小张', college: '计算机学院', grade: '大三' },
  { nickname: '经管学院-李明', college: '经济管理学院', grade: '大二' },
  { nickname: '外语学院-王芳', college: '外国语学院', grade: '大四' },
  { nickname: '机械学院-刘强', college: '机械工程学院', grade: '研一' },
  { nickname: '数学学院-陈静', college: '数学学院', grade: '大一' },
  { nickname: '物理学院-赵伟', college: '物理学院', grade: '大三' },
  { nickname: '化学学院-孙丽', college: '化学学院', grade: '大二' },
  { nickname: '生物学院-周杰', college: '生命科学学院', grade: '研二' },
  { nickname: '文学院-吴敏', college: '文学院', grade: '大四' },
  { nickname: '法学院-郑浩', college: '法学院', grade: '大三' }
];

const locations = ['东校区', '西校区', '南校区', '北校区'];
const conditions = ['全新', '九成新', '八成新', '七成新'];

// 生成随机数
function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 随机选择数组元素
function randomChoice(arr) {
  return arr[random(0, arr.length - 1)];
}

// 生成模拟图片URL - 使用国内可访问的图片服务
function generateMockImageUrl(category, index) {
  // 方案1: 使用 Picsum Photos（国内可访问，速度快）
  // 每个类别使用不同的ID范围，让图片更有区分度
  const categoryIdRanges = {
    books: { start: 100, end: 150 },      // 书籍类
    electronics: { start: 200, end: 250 }, // 数码类
    daily: { start: 300, end: 350 },       // 生活类
    sports: { start: 400, end: 450 },      // 运动类
    clothing: { start: 500, end: 550 },    // 服装类
    other: { start: 600, end: 650 }        // 其他类
  };
  
  const range = categoryIdRanges[category] || categoryIdRanges.other;
  const imageId = range.start + (index % (range.end - range.start));
  
  // 使用 Picsum Photos API（国内访问快）
  // 格式: https://picsum.photos/id/图片ID/400/400
  return `https://picsum.photos/id/${imageId}/400/400`;
}

async function main() {
  console.log('🚀 开始生成测试数据...\n');

  // 连接数据库
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
    database: process.env.DB_NAME || 'campus_market'
  });

  console.log('✅ 数据库连接成功\n');

  try {
    // 1. 生成用户数据
    console.log('📝 生成用户数据...');
    const userAddresses = [];
    
    for (let i = 0; i < userTemplates.length; i++) {
      const template = userTemplates[i];
      // 使用Hardhat本地测试账户地址
      const address = `0x${(i + 1).toString(16).padStart(40, '0')}`;
      userAddresses.push(address);
      
      const reputation = random(60, 100);
      
      await connection.query(
        `INSERT INTO users (address, nickname, email, reputation, role, is_verified) 
         VALUES (?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE nickname = VALUES(nickname)`,
        [
          address,
          template.nickname,
          `user${i + 1}@campus.edu.cn`,
          reputation,
          0,
          reputation > 80 ? 1 : 0
        ]
      );
    }
    console.log(`✅ 生成了 ${userTemplates.length} 个用户\n`);

    // 2. 生成商品数据
    console.log('📦 生成商品数据...');
    let totalProducts = 0;

    for (const [category, templates] of Object.entries(productTemplates)) {
      console.log(`  - 生成 ${category} 类商品...`);
      
      for (const template of templates) {
        const sellerAddress = randomChoice(userAddresses);
        const price = random(template.priceRange[0], template.priceRange[1]);
        const condition = randomChoice(conditions);
        const location = randomChoice(locations);
        
        // 生成1-3张图片
        const imageCount = random(1, 3);
        const imageUrls = [];
        for (let i = 0; i < imageCount; i++) {
          imageUrls.push(generateMockImageUrl(category, totalProducts + i));
        }
        
        await connection.query(
          `INSERT INTO products_cache 
           (title, description, price, seller_address, category, location, condition_type, status, image_urls, views) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            template.title,
            template.desc,
            price,
            sellerAddress,
            category,
            location,
            condition,
            'active',
            JSON.stringify(imageUrls),
            random(10, 500)
          ]
        );
        
        totalProducts++;
      }
    }
    console.log(`✅ 生成了 ${totalProducts} 个商品\n`);

    // 3. 生成一些交易记录
    console.log('💰 生成交易记录...');
    const [products] = await connection.query('SELECT id, seller_address, price FROM products_cache LIMIT 20');
    
    let transactionCount = 0;
    for (const product of products) {
      // 30%的概率生成交易
      if (Math.random() < 0.3) {
        const buyerAddress = randomChoice(userAddresses.filter(addr => addr !== product.seller_address));
        const status = randomChoice(['pending', 'completed', 'completed']);
        
        await connection.query(
          `INSERT INTO transactions 
           (product_id, buyer_address, seller_address, amount, status) 
           VALUES (?, ?, ?, ?, ?)`,
          [product.id, buyerAddress, product.seller_address, product.price, status]
        );
        
        if (status === 'completed') {
          await connection.query(
            'UPDATE products_cache SET status = ? WHERE id = ?',
            ['sold', product.id]
          );
        }
        
        transactionCount++;
      }
    }
    console.log(`✅ 生成了 ${transactionCount} 条交易记录\n`);

    // 4. 统计信息
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products_cache');
    const [txCount] = await connection.query('SELECT COUNT(*) as count FROM transactions');

    console.log('📊 数据生成完成！统计信息：');
    console.log(`   - 用户数量: ${userCount[0].count}`);
    console.log(`   - 商品数量: ${productCount[0].count}`);
    console.log(`   - 交易记录: ${txCount[0].count}`);
    console.log('\n🎉 所有测试数据生成成功！可以开始展示你的毕设项目了！\n');

  } catch (error) {
    console.error('❌ 生成数据失败:', error);
  } finally {
    await connection.end();
  }
}

main().catch(console.error);
