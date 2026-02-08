const Web3 = require('web3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class Web3Service {
  constructor() {
    this.web3 = null;
    this.contract = null;
    this.contractAddress = null;
  }

  async initialize() {
    try {
      // 连接到本地Hardhat网络
      const providerUrl = process.env.BLOCKCHAIN_URL || 'http://127.0.0.1:8545';
      this.web3 = new Web3(providerUrl);

      // 检查连接
      const isConnected = await this.web3.eth.net.isListening();
      if (!isConnected) {
        throw new Error('无法连接到区块链网络');
      }

      console.log('✅ Web3连接成功');

      // 加载合约
      await this.loadContract();

      return true;
    } catch (error) {
      console.error('❌ Web3初始化失败:', error.message);
      return false;
    }
  }

  async loadContract() {
    try {
      // 读取部署信息
      const deploymentPath = path.join(__dirname, '../../deployment.json');
      if (!fs.existsSync(deploymentPath)) {
        console.warn('⚠️ 合约尚未部署，请先运行部署脚本');
        return;
      }

      const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
      this.contractAddress = deployment.contractAddress;

      // 读取ABI
      const abiPath = path.join(__dirname, '../../abi/CampusMarket.json');
      const abi = JSON.parse(fs.readFileSync(abiPath, 'utf8'));

      // 创建合约实例
      this.contract = new this.web3.eth.Contract(abi, this.contractAddress);

      console.log('✅ 合约加载成功:', this.contractAddress);
    } catch (error) {
      console.error('❌ 合约加载失败:', error.message);
    }
  }

  // 获取账户列表
  async getAccounts() {
    return await this.web3.eth.getAccounts();
  }

  // 获取账户余额
  async getBalance(address) {
    const balance = await this.web3.eth.getBalance(address);
    return this.web3.utils.fromWei(balance, 'ether');
  }

  // 发布商品
  async listProduct(sellerAddress, ipfsHash, price) {
    try {
      const priceInWei = this.web3.utils.toWei(price.toString(), 'ether');
      
      // 发送交易，合约的 listProduct 函数会返回 productId
      const tx = await this.contract.methods
        .listProduct(ipfsHash, priceInWei)
        .send({ from: sellerAddress, gas: 500000 });

      console.log('📦 交易成功 transactionHash:', tx.transactionHash);
      console.log('📦 交易状态:', tx.status);

      let productId = null;

      // 方法1: 从事件中获取 productId
      if (tx.events && tx.events.ProductListed) {
        const event = tx.events.ProductListed;
        if (event.returnValues && event.returnValues.productId) {
          productId = parseInt(event.returnValues.productId.toString());
          console.log('✅ 从事件获取 productId:', productId);
        }
      }

      // 方法2: 从日志中解析 productId
      if (productId === null && tx.logs && tx.logs.length > 0) {
        for (const log of tx.logs) {
          // ProductListed 事件的第一个 indexed 参数是 productId
          if (log.topics && log.topics.length > 1) {
            try {
              productId = parseInt(this.web3.utils.hexToNumber(log.topics[1]).toString());
              console.log('✅ 从日志获取 productId:', productId);
              break;
            } catch (err) {
              console.warn('解析日志失败:', err.message);
            }
          }
        }
      }

      // 方法3: 交易成功后查询 productCounter，新商品的 ID 是 counter - 1
      if (productId === null) {
        try {
          const counter = await this.contract.methods.productCounter().call();
          productId = parseInt(counter.toString()) - 1;
          console.log('✅ 从 productCounter 推算 productId:', productId);
        } catch (err) {
          console.warn('⚠️ 无法查询 productCounter:', err.message);
        }
      }

      // 方法4: 从交易回执中获取返回值
      if (productId === null && tx.returnValues) {
        productId = parseInt(tx.returnValues.toString());
        console.log('✅ 从返回值获取 productId:', productId);
      }

      // 如果所有方法都失败，抛出错误
      if (productId === null) {
        throw new Error('无法获取商品ID，请检查合约部署和事件配置');
      }

      console.log('✅ 商品发布成功，链上ID:', productId, '交易哈希:', tx.transactionHash);

      return {
        success: true,
        transactionHash: tx.transactionHash,
        productId: productId
      };
    } catch (error) {
      console.error('发布商品失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 购买商品
  async buyProduct(buyerAddress, productId, price) {
    try {
      const priceInWei = this.web3.utils.toWei(price.toString(), 'ether');
      
      // 发送交易
      const tx = await this.contract.methods
        .buyProduct(productId)
        .send({ from: buyerAddress, value: priceInWei, gas: 500000 });

      console.log('📦 交易成功 transactionHash:', tx.transactionHash);

      let transactionId = null;

      // 方法1: 从事件中获取 transactionId
      if (tx.events && tx.events.ProductPurchased) {
        const event = tx.events.ProductPurchased;
        if (event.returnValues && event.returnValues.transactionId) {
          transactionId = parseInt(event.returnValues.transactionId.toString());
          console.log('✅ 从事件获取 transactionId:', transactionId);
        }
      }

      // 方法2: 从日志中解析 transactionId
      if (transactionId === null && tx.logs && tx.logs.length > 0) {
        for (const log of tx.logs) {
          if (log.topics && log.topics.length > 1) {
            try {
              transactionId = parseInt(this.web3.utils.hexToNumber(log.topics[1]).toString());
              console.log('✅ 从日志获取 transactionId:', transactionId);
              break;
            } catch (err) {
              console.warn('解析日志失败:', err.message);
            }
          }
        }
      }

      // 方法3: 交易成功后查询 transactionCounter
      if (transactionId === null) {
        try {
          const counter = await this.contract.methods.transactionCounter().call();
          transactionId = parseInt(counter.toString()) - 1;
          console.log('✅ 从 transactionCounter 推算 transactionId:', transactionId);
        } catch (err) {
          console.warn('⚠️ 无法查询 transactionCounter:', err.message);
        }
      }

      console.log('✅ 购买成功，交易ID:', transactionId, '交易哈希:', tx.transactionHash);

      return {
        success: true,
        transactionHash: tx.transactionHash,
        transactionId: transactionId
      };
    } catch (error) {
      console.error('购买商品失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 确认收货
  async confirmReceipt(buyerAddress, transactionId) {
    try {
      const tx = await this.contract.methods
        .confirmReceipt(transactionId)
        .send({ from: buyerAddress, gas: 300000 });

      return {
        success: true,
        transactionHash: tx.transactionHash
      };
    } catch (error) {
      console.error('确认收货失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 发起纠纷
  async raiseDispute(userAddress, transactionId) {
    try {
      const tx = await this.contract.methods
        .raiseDispute(transactionId)
        .send({ from: userAddress, gas: 300000 });

      return {
        success: true,
        transactionHash: tx.transactionHash
      };
    } catch (error) {
      console.error('发起纠纷失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 解决纠纷（管理员）
  async resolveDispute(adminAddress, transactionId, winnerAddress) {
    try {
      const tx = await this.contract.methods
        .resolveDispute(transactionId, winnerAddress)
        .send({ from: adminAddress, gas: 300000 });

      return {
        success: true,
        transactionHash: tx.transactionHash
      };
    } catch (error) {
      console.error('解决纠纷失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 设置用户角色
  async setUserRole(adminAddress, userAddress, role) {
    try {
      const tx = await this.contract.methods
        .setUserRole(userAddress, role)
        .send({ from: adminAddress, gas: 200000 });

      return {
        success: true,
        transactionHash: tx.transactionHash
      };
    } catch (error) {
      console.error('设置用户角色失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 获取商品信息
  async getProduct(productId) {
    try {
      const product = await this.contract.methods.getProduct(productId).call();
      return {
        id: product.id,
        seller: product.seller,
        ipfsHash: product.ipfsHash,
        price: this.web3.utils.fromWei(product.price, 'ether'),
        status: product.status,
        createdAt: product.createdAt
      };
    } catch (error) {
      console.error('获取商品信息失败:', error);
      return null;
    }
  }

  // 获取交易信息
  async getTransaction(transactionId) {
    try {
      const transaction = await this.contract.methods.getTransaction(transactionId).call();
      return {
        id: transaction.id,
        productId: transaction.productId,
        buyer: transaction.buyer,
        seller: transaction.seller,
        amount: this.web3.utils.fromWei(transaction.amount, 'ether'),
        status: transaction.status,
        createdAt: transaction.createdAt,
        completedAt: transaction.completedAt
      };
    } catch (error) {
      console.error('获取交易信息失败:', error);
      return null;
    }
  }

  // 获取用户信誉
  async getUserReputation(address) {
    try {
      const reputation = await this.contract.methods.getUserReputation(address).call();
      return {
        totalSales: reputation.totalSales,
        totalPurchases: reputation.totalPurchases,
        reputationScore: reputation.reputationScore,
        role: reputation.role
      };
    } catch (error) {
      console.error('获取用户信誉失败:', error);
      return null;
    }
  }
}

module.exports = new Web3Service();
