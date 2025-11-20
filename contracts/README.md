# 📝 合约源代码

这个文件夹包含智能合约的 Solidity 源代码。

## 📁 文件说明

- `MyTestToken.sol` - 简单的 ERC20 测试代币合约

## 🚀 如何使用

### 方式 1: 使用 Remix（推荐）

1. 访问 https://remix.ethereum.org/
2. 复制合约代码
3. 编译并部署

### 方式 2: 使用 Hardhat

```bash
# 安装依赖
npm install --save-dev hardhat @openzeppelin/contracts

# 编译
npx hardhat compile

# 部署
npx hardhat run scripts/deploy.js --network sepolia
```

## 📝 注意事项

- 这些合约仅用于测试和学习
- 部署到主网前请进行充分测试和审计
- 不要在合约中存储真实资金

## 🔗 相关文档

- [Subgraph 部署指南](../DEPLOY_YOUR_OWN_CONTRACT.md)
- [测试指南](../TESTING.md)
