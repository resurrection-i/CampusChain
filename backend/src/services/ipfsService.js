const fs = require('fs');
const path = require('path');

class IPFSService {
  constructor() {
    this.client = null;
    this.uploadDir = path.join(__dirname, '../../uploads');
  }

  async initialize() {
    try {
      console.log('ℹ️  使用本地存储模式（IPFS模拟）');
      
      if (!fs.existsSync(this.uploadDir)) {
        fs.mkdirSync(this.uploadDir, { recursive: true });
      }
      
      console.log('✅ IPFS服务初始化成功（本地模式）');
      return true;
    } catch (error) {
      console.error('❌ IPFS初始化失败:', error.message);
      return false;
    }
  }

  async uploadFile(fileBuffer, filename) {
    try {
      const hash = 'Qm' + Buffer.from(filename + Date.now()).toString('base64').substring(0, 44);
      const filepath = path.join(this.uploadDir, hash);
      
      fs.writeFileSync(filepath, fileBuffer);
      
      console.log('📁 文件已保存到本地:', filepath);

      return {
        success: true,
        hash: hash,
        path: filename,
        size: fileBuffer.length,
        mock: true
      };
    } catch (error) {
      console.error('文件上传失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async uploadJSON(data) {
    try {
      const jsonString = JSON.stringify(data);
      const buffer = Buffer.from(jsonString);
      const hash = 'Qm' + Buffer.from('json' + Date.now()).toString('base64').substring(0, 44);
      const filepath = path.join(this.uploadDir, hash);
      
      fs.writeFileSync(filepath, buffer);

      return {
        success: true,
        hash: hash,
        size: buffer.length,
        mock: true
      };
    } catch (error) {
      console.error('JSON上传失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getFile(hash) {
    try {
      const filepath = path.join(this.uploadDir, hash);
      
      if (fs.existsSync(filepath)) {
        const data = fs.readFileSync(filepath);
        return { 
          success: true, 
          data: data,
          mock: true 
        };
      }
      
      return { 
        success: false, 
        error: 'File not found' 
      };
    } catch (error) {
      console.error('获取文件失败:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  getGatewayUrl(hash) {
    return `https://ipfs.io/ipfs/${hash}`;
  }
}

module.exports = new IPFSService();
