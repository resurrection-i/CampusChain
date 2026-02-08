const { execSync } = require('child_process');

const port = 5000;

try {
  // Windows 系统
  if (process.platform === 'win32') {
    // 查找占用端口的进程
    const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const lines = result.split('\n').filter(line => line.includes('LISTENING'));
    
    if (lines.length > 0) {
      const pids = new Set();
      lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && !isNaN(pid)) {
          pids.add(pid);
        }
      });
      
      pids.forEach(pid => {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
          console.log(`✅ 已终止占用端口 ${port} 的进程 (PID: ${pid})`);
        } catch (e) {
          // 忽略错误
        }
      });
    }
  }
} catch (error) {
  // 端口未被占用，忽略错误
}
