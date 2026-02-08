// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CampusMarket {
    // 用户角色枚举
    enum UserRole { User, Verified, Admin }
    
    // 商品状态枚举
    enum ProductStatus { Active, Sold, Disputed, Cancelled }
    
    // 交易状态枚举
    enum TransactionStatus { Pending, Completed, Disputed, Cancelled }
    
    // 商品结构
    struct Product {
        uint256 id;
        address seller;
        string ipfsHash;
        uint256 price;
        ProductStatus status;
        uint256 createdAt;
    }
    
    // 交易结构
    struct Transaction {
        uint256 id;
        uint256 productId;
        address buyer;
        address seller;
        uint256 amount;
        TransactionStatus status;
        uint256 createdAt;
        uint256 completedAt;
    }
    
    // 用户信誉结构
    struct UserReputation {
        uint256 totalSales;
        uint256 totalPurchases;
        uint256 reputationScore;
        UserRole role;
    }
    
    // 状态变量
    address public admin;
    uint256 public productCounter;
    uint256 public transactionCounter;
    
    // 映射
    mapping(uint256 => Product) public products;
    mapping(uint256 => Transaction) public transactions;
    mapping(address => UserReputation) public userReputations;
    mapping(address => UserRole) public userRoles;
    
    // 事件
    event ProductListed(uint256 indexed productId, address indexed seller, uint256 price);
    event ProductPurchased(uint256 indexed transactionId, uint256 indexed productId, address indexed buyer);
    event TransactionCompleted(uint256 indexed transactionId);
    event DisputeRaised(uint256 indexed transactionId);
    event DisputeResolved(uint256 indexed transactionId, address winner);
    event UserRoleUpdated(address indexed user, UserRole role);
    
    // 修饰符
    modifier onlyAdmin() {
        require(userRoles[msg.sender] == UserRole.Admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyVerified() {
        require(userRoles[msg.sender] >= UserRole.Verified, "Only verified users can perform this action");
        _;
    }
    
    modifier productExists(uint256 _productId) {
        require(_productId < productCounter, "Product does not exist");
        _;
    }
    
    modifier transactionExists(uint256 _transactionId) {
        require(_transactionId < transactionCounter, "Transaction does not exist");
        _;
    }
    
    // 构造函数
    constructor() {
        admin = msg.sender;
        userRoles[msg.sender] = UserRole.Admin;
        userReputations[msg.sender] = UserReputation(0, 0, 100, UserRole.Admin);
    }
    
    // 发布商品
    function listProduct(string memory _ipfsHash, uint256 _price) external returns (uint256) {
        require(_price > 0, "Price must be greater than 0");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        uint256 productId = productCounter++;
        
        products[productId] = Product({
            id: productId,
            seller: msg.sender,
            ipfsHash: _ipfsHash,
            price: _price,
            status: ProductStatus.Active,
            createdAt: block.timestamp
        });
        
        emit ProductListed(productId, msg.sender, _price);
        return productId;
    }
    
    // 购买商品（资金托管）
    function buyProduct(uint256 _productId) 
        external 
        payable 
        productExists(_productId) 
        returns (uint256) 
    {
        Product storage product = products[_productId];
        
        require(product.status == ProductStatus.Active, "Product is not available");
        require(msg.sender != product.seller, "Cannot buy your own product");
        require(msg.value >= product.price, "Insufficient payment");
        
        uint256 transactionId = transactionCounter++;
        
        transactions[transactionId] = Transaction({
            id: transactionId,
            productId: _productId,
            buyer: msg.sender,
            seller: product.seller,
            amount: msg.value,
            status: TransactionStatus.Pending,
            createdAt: block.timestamp,
            completedAt: 0
        });
        
        product.status = ProductStatus.Sold;
        
        emit ProductPurchased(transactionId, _productId, msg.sender);
        return transactionId;
    }
    
    // 确认收货（释放资金给卖家）
    function confirmReceipt(uint256 _transactionId) 
        external 
        transactionExists(_transactionId) 
    {
        Transaction storage transaction = transactions[_transactionId];
        
        require(transaction.buyer == msg.sender, "Only buyer can confirm receipt");
        require(transaction.status == TransactionStatus.Pending, "Transaction is not pending");
        
        transaction.status = TransactionStatus.Completed;
        transaction.completedAt = block.timestamp;
        
        // 转账给卖家
        payable(transaction.seller).transfer(transaction.amount);
        
        // 更新信誉
        userReputations[transaction.seller].totalSales++;
        userReputations[transaction.buyer].totalPurchases++;
        
        emit TransactionCompleted(_transactionId);
    }
    
    // 发起纠纷
    function raiseDispute(uint256 _transactionId) 
        external 
        transactionExists(_transactionId) 
    {
        Transaction storage transaction = transactions[_transactionId];
        
        require(
            transaction.buyer == msg.sender || transaction.seller == msg.sender,
            "Only buyer or seller can raise dispute"
        );
        require(transaction.status == TransactionStatus.Pending, "Transaction is not pending");
        
        transaction.status = TransactionStatus.Disputed;
        products[transaction.productId].status = ProductStatus.Disputed;
        
        emit DisputeRaised(_transactionId);
    }
    
    // 管理员解决纠纷
    function resolveDispute(uint256 _transactionId, address _winner) 
        external 
        onlyAdmin 
        transactionExists(_transactionId) 
    {
        Transaction storage transaction = transactions[_transactionId];
        
        require(transaction.status == TransactionStatus.Disputed, "Transaction is not disputed");
        require(
            _winner == transaction.buyer || _winner == transaction.seller,
            "Winner must be buyer or seller"
        );
        
        transaction.status = TransactionStatus.Completed;
        transaction.completedAt = block.timestamp;
        
        // 将资金转给胜诉方
        payable(_winner).transfer(transaction.amount);
        
        emit DisputeResolved(_transactionId, _winner);
    }
    
    // 取消交易（仅在特定情况下）
    function cancelTransaction(uint256 _transactionId) 
        external 
        transactionExists(_transactionId) 
    {
        Transaction storage transaction = transactions[_transactionId];
        
        require(transaction.buyer == msg.sender, "Only buyer can cancel");
        require(transaction.status == TransactionStatus.Pending, "Can only cancel pending transactions");
        require(block.timestamp < transaction.createdAt + 24 hours, "Cancellation period expired");
        
        transaction.status = TransactionStatus.Cancelled;
        products[transaction.productId].status = ProductStatus.Active;
        
        // 退款给买家
        payable(transaction.buyer).transfer(transaction.amount);
    }
    
    // 设置用户角色（仅管理员）
    function setUserRole(address _user, UserRole _role) external onlyAdmin {
        userRoles[_user] = _role;
        userReputations[_user].role = _role;
        emit UserRoleUpdated(_user, _role);
    }
    
    // 获取商品信息
    function getProduct(uint256 _productId) 
        external 
        view 
        productExists(_productId) 
        returns (Product memory) 
    {
        return products[_productId];
    }
    
    // 获取交易信息
    function getTransaction(uint256 _transactionId) 
        external 
        view 
        transactionExists(_transactionId) 
        returns (Transaction memory) 
    {
        return transactions[_transactionId];
    }
    
    // 获取用户信誉
    function getUserReputation(address _user) 
        external 
        view 
        returns (UserReputation memory) 
    {
        return userReputations[_user];
    }
    
    // 获取用户角色
    function getUserRole(address _user) external view returns (UserRole) {
        return userRoles[_user];
    }
}
