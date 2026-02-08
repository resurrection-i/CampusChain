const Web3 = require('web3');
const fs = require('fs');
const path = require('path');

async function main() {
  try {
    console.log('开始使用 Web3.js 部署合约...\n');
    
    // 连接到 Hardhat 节点
    const web3 = new Web3('http://127.0.0.1:8545');
    
    // 获取账户
    const accounts = await web3.eth.getAccounts();
    const deployer = accounts[0];
    
    console.log('部署账户:', deployer);
    const balance = await web3.eth.getBalance(deployer);
    console.log('账户余额:', web3.utils.fromWei(balance, 'ether'), 'ETH\n');
    
    // 读取编译后的合约
    const artifactPath = path.join(__dirname, '../artifacts/contracts/CampusMarket.sol/CampusMarket.json');
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    
    console.log('合约 ABI 和 Bytecode 加载成功');
    console.log('Bytecode 长度:', artifact.bytecode.length);
    
    // 创建合约实例
    const contract = new web3.eth.Contract(artifact.abi);
    
    // 部署合约
    console.log('\n开始部署合约...');
    const deployedContract = await contract.deploy({
      data: artifact.bytecode,
      arguments: []
    }).send({
      from: deployer,
      gas: 5000000,
      gasPrice: web3.utils.toWei('20', 'gwei')
    });
    
    const contractAddress = deployedContract.options.address;
    console.log('✅ 合约部署成功！');
    console.log('合约地址:', contractAddress);
    
    // 验证合约代码
    const code = await web3.eth.getCode(contractAddress);
    console.log('合约代码长度:', code.length);
    
    if (code === '0x' || code === '0x0') {
      throw new Error('合约部署失败：地址上没有代码');
    }
    
    // 保存部署信息
    const deploymentInfo = {
      contractAddress: contractAddress,
      deployer: deployer,
      network: 'localhost',
      deployedAt: new Date().toISOString()
    };
    
    const deploymentPath = path.join(__dirname, '../deployment.json');
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    console.log('\n部署信息已保存到:', deploymentPath);
    
    // 保存 ABI
    const abiPath = path.join(__dirname, '../abi/CampusMarket.json');
    fs.mkdirSync(path.dirname(abiPath), { recursive: true });
    fs.writeFileSync(abiPath, JSON.stringify(artifact.abi, null, 2));
    console.log('ABI 已保存到:', abiPath);
    
    // 设置测试用户角色
    console.log('\n设置测试用户角色...');
    const testUsers = [
      '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
      '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
    ];
    
    for (const user of testUsers) {
      await deployedContract.methods.setUserRole(user, 1).send({ from: deployer, gas: 100000 });
      console.log(`✅ 已设置 ${user} 为认证用户`);
    }
    
    // 测试合约调用
    console.log('\n测试合约调用...');
    const productCounter = await deployedContract.methods.productCounter().call();
    console.log('✅ productCounter:', productCounter);
    
    const admin = await deployedContract.methods.admin().call();
    console.log('✅ admin:', admin);
    
    console.log('\n🎉 部署完成！所有测试通过！');
    console.log('\n请将合约地址添加到 .env 文件中:');
    console.log(`CONTRACT_ADDRESS=${contractAddress}`);
    
  } catch (error) {
    console.error('\n❌ 部署失败:', error.message);
    console.error(error);
    process.exit(1);
  }
}

main();
