# CampusChain 🎓⛓️

<div align="center">

![CampusChain Logo](https://img.shields.io/badge/CampusChain-Blockchain-blue?style=for-the-badge)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?style=for-the-badge&logo=solidity)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)

**基于区块链技术的去中心化校园二手交易平台**

[English](README_EN.md) | 简体中文

</div>

---

## 📋 项目简介

CampusChain 是一个基于以太坊区块链技术的校园二手物品交易平台。通过智能合约实现资金托管、自动化交易流程和去中心化纠纷仲裁，为校园二手交易提供安全、透明、可信的解决方案。

### 🎯 核心价值

- **🔒 资金安全**：智能合约托管，买卖双方资金安全有保障
- **⛓️ 交易透明**：所有交易记录上链，公开透明不可篡改
- **🤝 信任机制**：去中心化仲裁，公平解决交易纠纷
- **💰 零手续费**：点对点交易，无中间商赚差价
- **🚀 高效便捷**：自动化流程，交易体验流畅

---

## ✨ 核心功能

### 👥 用户系统
- 🔐 MetaMask钱包登录，无需传统注册
- 👤 用户信息管理与认证
- ⭐ 信用评价体系
- 📧 邮箱绑定与账户恢复

### 🛍️ 商品管理
- 📝 商品发布与编辑
- 🖼️ 图片上传（IPFS分布式存储）
- 🏷️ 分类管理与搜索
- 📊 商品状态追踪

### 💳 交易流程
- 🔒 智能合约资金托管
- 📦 发货确认机制
- ✅ 收货确认与资金释放
- ⏰ 超时自动处理
- 💬 买卖双方实时沟通

### ⚖️ 纠纷处理
- 🆘 发起纠纷申请
- 📋 证据提交与展示
- 👨‍⚖️ 管理员仲裁
- 💰 自动执行裁决结果

### 💬 消息系统
- 📨 实时聊天功能
- 🔔 未读消息提醒
- 📜 历史记录查询

---

## 🏗️ 技术架构

### 前端技术栈
- **框架**：React 18.2.0
- **路由**：React Router 6.20.0
- **Web3集成**：Web3.js 4.9.0
- **HTTP客户端**：Axios 1.6.2
- **构建工具**：Vite 5.0.8
- **样式**：CSS3 + FontAwesome

### 后端技术栈
- **运行时**：Node.js 18.x
- **框架**：Express.js
- **数据库**：MySQL 8.0
- **认证**：JWT (JSON Web Token)
- **文件上传**：Multer

### 区块链技术栈
- **智能合约**：Solidity 0.8.19
- **开发框架**：Hardhat
- **测试网络**：Hardhat Network
- **钱包集成**：MetaMask
- **标准库**：OpenZeppelin Contracts

### 存储方案
- **分布式存储**：IPFS（本地模拟）
- **数据库**：MySQL
- **文件存储**：本地文件系统

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- MySQL >= 8.0
- MetaMask 浏览器扩展
- Git

### 安装步骤

#### 1. 克隆项目

```bash
git clone https://github.com/resurrection-i/CampusChain.git
cd CampusChain
```

#### 2. 安装依赖

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd backend
npm install
cd ..
```

#### 3. 配置数据库

创建MySQL数据库：

```sql
CREATE DATABASE campus_market DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

导入数据库结构：

```bash
mysql -u root -p campus_market < database/campus_market.sql
```

#### 4. 配置环境变量

复制环境变量模板：

```bash
cd backend
cp .env.example .env
```

编辑 `.env` 文件，修改以下配置：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=campus_market

# JWT密钥（建议生成随机密钥）
JWT_SECRET=your_jwt_secret_key_here

# 区块链配置
BLOCKCHAIN_URL=http://127.0.0.1:8545
```

#### 5. 启动项目

**方式一：使用启动脚本（Windows）**

```bash
# 双击运行
START-PROJECT.bat
```

**方式二：手动启动**

```bash
# 终端1：启动Hardhat节点
cd backend
npx hardhat node

# 终端2：部署智能合约
cd backend
npx hardhat run scripts/deploy.js --network localhost

# 终端3：启动后端服务
cd backend
npm start

# 终端4：启动前端
npm run dev
```

#### 6. 配置MetaMask

1. 打开MetaMask，添加本地网络：
   - 网络名称：Hardhat Local
   - RPC URL：http://127.0.0.1:8545
   - 链ID：31337
   - 货币符号：ETH

2. 导入测试账户（使用Hardhat提供的测试私钥）：
   ```
   管理员账户：0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   测试账户1：0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
   测试账户2：0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
   ```

3. 访问 http://localhost:3000

---

## 📖 使用指南

### 基本流程

1. **连接钱包**：使用MetaMask连接到应用
2. **完善信息**：首次登录需要完善用户信息
3. **浏览商品**：在首页或分类页面浏览商品
4. **发布商品**：点击"发布商品"上架自己的物品
5. **购买商品**：选择心仪商品，点击"立即购买"
6. **确认收货**：收到商品后确认收货，资金自动释放给卖家
7. **评价交易**：完成交易后可以互相评价

### 纠纷处理

如果交易出现问题：

1. 在订单详情页点击"发起纠纷"
2. 填写纠纷原因和证据
3. 等待管理员介入处理
4. 系统自动执行仲裁结果

---

## 🔐 安全说明

### 重要提示

⚠️ **本项目仅用于学习和演示目的**

- 项目中的私钥是Hardhat默认测试私钥，仅用于本地开发
- 不要在主网使用这些私钥，它们不包含真实资金
- 生产环境请使用强密码和随机JWT密钥
- 不要将 `.env` 文件提交到版本控制

### 测试私钥说明

项目中使用的私钥来自Hardhat的标准测试账户，这些是公开的测试密钥：
- 仅用于本地Hardhat网络
- 不包含任何真实资金
- 可以安全地用于开发和测试

### 生产环境部署

如果要部署到测试网或主网：

1. 生成新的安全私钥
2. 使用环境变量管理敏感信息
3. 配置真实的IPFS节点
4. 进行完整的安全审计
5. 使用专业的密钥管理服务

---

## 🏛️ 智能合约

### 合约地址

本地开发环境合约地址会在部署时动态生成，查看 `backend/deployment.json`

### 主要功能

```solidity
// 商品上架
function listProduct(string memory ipfsHash, uint256 price) external

// 购买商品
function purchaseProduct(uint256 productId) external payable

// 确认发货
function confirmShipment(uint256 productId) external

// 确认收货
function confirmReceipt(uint256 productId) external

// 发起纠纷
function createDispute(uint256 productId, string memory reason) external

// 解决纠纷（管理员）
function resolveDispute(uint256 disputeId, address winner, string memory resolution) external
```

### 合约测试

```bash
cd backend
npx hardhat test
npx hardhat coverage
```

---

## 📁 项目结构

```
CampusChain/
├── backend/                    # 后端服务
│   ├── contracts/             # 智能合约
│   │   └── CampusMarket.sol  # 主合约
│   ├── scripts/               # 部署脚本
│   ├── src/
│   │   ├── config/           # 配置文件
│   │   ├── controllers/      # 控制器
│   │   ├── middleware/       # 中间件
│   │   ├── routes/           # 路由
│   │   ├── services/         # 服务层
│   │   └── utils/            # 工具函数
│   ├── hardhat.config.js     # Hardhat配置
│   ├── package.json
│   └── server.js             # 服务入口
├── src/                       # 前端源码
│   ├── components/           # 组件
│   ├── contexts/             # Context
│   ├── hooks/                # 自定义Hooks
│   ├── pages/                # 页面
│   ├── services/             # API服务
│   ├── App.jsx               # 应用入口
│   └── main.jsx              # 主入口
├── database/                  # 数据库文件
│   └── campus_market.sql     # 数据库结构
├── docs/                      # 文档
│   ├── 答辩文稿.md
│   └── GitHub上传前安全检查清单.md
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## 🎨 界面预览

### 首页
- 商品列表展示
- 分类导航
- 搜索功能

### 商品详情
- 商品信息展示
- 卖家信息
- 购买按钮
- 联系卖家

### 个人中心
- 我的商品
- 我的订单
- 我的纠纷
- 个人信息

### 管理后台
- 纠纷管理
- 用户管理
- 分类管理

---

## 🧪 测试

### 运行测试

```bash
# 智能合约测试
cd backend
npx hardhat test

# 测试覆盖率
npx hardhat coverage

# Gas报告
REPORT_GAS=true npx hardhat test
```

### 测试账户

项目提供了10个测试账户，每个账户初始余额为10000 ETH：

| 角色 | 地址 | 私钥 |
|------|------|------|
| 管理员 | 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 | 0xac0974... |
| 测试用户1 | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 0x59c6995... |
| 测试用户2 | 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC | 0x5de4111... |

---

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

### 贡献流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交Pull Request

### 代码规范

- 遵循ESLint配置
- 使用有意义的变量和函数名
- 添加必要的注释
- 编写单元测试

---

## 📝 开发日志

### v1.0.0 (2026-02-08)

**核心功能**
- ✅ 用户认证系统
- ✅ 商品发布与管理
- ✅ 智能合约交易流程
- ✅ 纠纷仲裁机制
- ✅ 实时消息系统
- ✅ 信用评价体系

**技术实现**
- ✅ React前端框架
- ✅ Express后端服务
- ✅ Solidity智能合约
- ✅ MySQL数据库
- ✅ IPFS存储方案

---

## 🔮 未来规划

### 短期计划
- [ ] 移动端适配
- [ ] 商品推荐算法
- [ ] 更多支付方式
- [ ] 多语言支持

### 长期计划
- [ ] 部署到以太坊测试网
- [ ] 接入真实IPFS网络
- [ ] Layer2扩容方案
- [ ] DAO治理机制
- [ ] NFT商品支持

---

## ❓ 常见问题

### Q: 为什么使用本地IPFS模拟？
A: 考虑到Hardhat本地网络的临时性和演示需求，采用本地存储模拟IPFS。系统架构完全支持迁移到真实IPFS网络。

### Q: 如何重置系统？
A: 重启Hardhat节点，重新部署合约，清空数据库即可。

### Q: 支持哪些浏览器？
A: 推荐使用Chrome、Firefox、Edge等现代浏览器，需要安装MetaMask扩展。

### Q: 可以部署到主网吗？
A: 可以，但需要进行完整的安全审计、使用真实IPFS、配置生产环境参数。

---

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

---

## 👨‍💻 作者

**CampusChain Team**

- GitHub: [@resurrection-i](https://github.com/resurrection-i)
- 项目地址: [CampusChain](https://github.com/resurrection-i/CampusChain)

---

## 🙏 致谢

感谢以下开源项目：

- [Hardhat](https://hardhat.org/) - 以太坊开发环境
- [OpenZeppelin](https://openzeppelin.com/) - 智能合约库
- [React](https://reactjs.org/) - 前端框架
- [Web3.js](https://web3js.org/) - 以太坊JavaScript API
- [Express](https://expressjs.com/) - Node.js Web框架

---

## 📞 联系我们

如有问题或建议，欢迎通过以下方式联系：

- 提交 [Issue](https://github.com/resurrection-i/CampusChain/issues)
- 发起 [Discussion](https://github.com/resurrection-i/CampusChain/discussions)

---

<div align="center">

**⭐ 如果这个项目对你有帮助，请给一个Star！⭐**

Made with ❤️ by CampusChain Team

</div>
