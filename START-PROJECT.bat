@echo off
chcp 65001 >nul
echo ========================================
echo   去中心化校园二手交易平台
echo   一键启动脚本
echo ========================================
echo.

echo [1/5] 检查环境...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 未安装 Node.js，请先安装
    pause
    exit /b 1
)
echo ✅ Node.js 已安装

echo.
echo [2/5] 启动 Hardhat 节点...
start "Hardhat Node" cmd /k "cd backend && npx hardhat node"
echo ⏳ 等待 Hardhat 节点启动...
timeout /t 10 /nobreak >nul

echo.
echo [3/5] 部署智能合约...
cd backend
call node scripts\deploy-web3.js
if %errorlevel% neq 0 (
    echo ❌ 合约部署失败
    pause
    exit /b 1
)
echo ✅ 合约部署成功

echo.
echo [4/5] 初始化测试数据...
call node scripts\init-data.js
if %errorlevel% neq 0 (
    echo ⚠️ 测试数据初始化失败，但可以继续
)

echo.
echo [5/5] 启动服务...
start "后端服务" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul
cd ..
start "前端服务" cmd /k "npm run dev"

echo.
echo ========================================
echo ✅ 所有服务已启动！
echo.
echo 📍 前端地址: http://localhost:3000
echo 📍 后端地址: http://localhost:5000
echo 📍 Hardhat: http://127.0.0.1:8545
echo.
echo 💡 测试账户已初始化（10个用户）
echo 💡 按 Ctrl+C 可停止各个服务
echo ========================================
pause
