const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("开始部署 CampusMarket 合约...");

  // 获取部署账户
  const [deployer] = await hre.ethers.getSigners();
  console.log("部署账户:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("账户余额:", hre.ethers.formatEther(balance), "ETH");

  // 部署合约
  const CampusMarket = await hre.ethers.getContractFactory("CampusMarket");
  const campusMarket = await CampusMarket.deploy();
  await campusMarket.waitForDeployment();

  const contractAddress = await campusMarket.getAddress();
  console.log("CampusMarket 合约已部署到:", contractAddress);

  // 保存合约地址和ABI
  const deploymentInfo = {
    contractAddress: contractAddress,
    deployer: deployer.address,
    network: hre.network.name,
    deployedAt: new Date().toISOString()
  };

  // 保存到文件
  const deploymentPath = path.join(__dirname, "../deployment.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("部署信息已保存到:", deploymentPath);

  // 保存ABI
  const artifactPath = path.join(__dirname, "../artifacts/contracts/CampusMarket.sol/CampusMarket.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  
  const abiPath = path.join(__dirname, "../abi/CampusMarket.json");
  fs.mkdirSync(path.dirname(abiPath), { recursive: true });
  fs.writeFileSync(abiPath, JSON.stringify(artifact.abi, null, 2));
  console.log("ABI已保存到:", abiPath);

  // 设置一些测试用户为认证用户
  const testUsers = [
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
  ];

  console.log("\n设置测试用户角色...");
  for (const user of testUsers) {
    await campusMarket.setUserRole(user, 1); // 1 = Verified
    console.log(`已设置 ${user} 为认证用户`);
  }

  console.log("\n部署完成！");
  console.log("合约地址:", contractAddress);
  console.log("\n请将合约地址添加到 .env 文件中:");
  console.log(`CONTRACT_ADDRESS=${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
