# Ethers.js & The Graph Demo

一个展示 Ethers.js 实时操作和 The Graph 历史数据查询的完整 Web3 Demo。

## 🎯 重要更新：完整 Subgraph 实现

本项目现在包含一个**生产级别的 ERC20 转账记录 Subgraph 完整实现**！

📦 **位置**：`erc20-transfers-subgraph/` 目录

🚀 **快速开始**：

```bash
cd erc20-transfers-subgraph
npm install
npm run codegen && npm run build
graph deploy --studio erc20-transfers
```

📚 **完整文档**：

- **[SUBGRAPH_GUIDE.md](SUBGRAPH_GUIDE.md)** - 完整实现指南（数据模型、核心代码、部署方案）
- **[erc20-transfers-subgraph/QUICKSTART.md](erc20-transfers-subgraph/QUICKSTART.md)** - 5 分钟快速开始
- **[erc20-transfers-subgraph/DEPLOYMENT.md](erc20-transfers-subgraph/DEPLOYMENT.md)** - 详细部署指南
- **[erc20-transfers-subgraph/queries.graphql](erc20-transfers-subgraph/queries.graphql)** - 30+ 查询示例

✨ **包含内容**：

- ✅ 完整的 Schema 定义（Token, Transfer, User, Transaction）
- ✅ AssemblyScript Mapping 实现
- ✅ Subgraph.yaml 配置
- ✅ 一键部署脚本（Studio + 本地）
- ✅ 详细文档和示例
- ✅ 100+ 查询示例

---

## 🚀 快速开始

1. 在浏览器中打开 `index.html`
2. 点击右上角"连接 MetaMask"按钮
3. 开始体验 Web3 功能

## 📋 功能特性

### ⚡ Ethers.js 实时操作

- 钱包余额查询（实时）
- 发送交易并监听状态
- 交易确认数跟踪（1-3 个确认）
- 实时监听新区块
- 获取 Gas 价格
- 网络切换

### 📊 The Graph 历史数据查询

- ERC20 转账记录查询
- Uniswap V3 交易历史
- Aave 协议借贷历史
- 支持自定义 GraphQL 查询

## 🔧 The Graph 真实数据查询配置

### 问题说明

由于浏览器的同源策略限制，直接从前端请求 The Graph 的公共 API 端点会遇到 CORS 跨域错误。

### 解决方案：使用 The Graph Gateway + API Key

#### 步骤 1：获取 API Key

1. 访问 [The Graph Studio](https://thegraph.com/studio/)
2. 点击 "Connect Wallet" 使用 MetaMask 连接
3. 在 Dashboard 中找到你的 **API Key**（自动生成，免费使用）

#### 步骤 2：找到子图 ID

1. 访问 [The Graph Explorer](https://thegraph.com/explorer)
2. 搜索你需要的子图（例如：uniswap-v3）
3. 点击子图，复制 **Subgraph ID**

常用子图示例：

- **Uniswap V3**: `5zvR82QoaXYFyDEKLZ9t6v9adgnptxYpKpSbxtgVENFV`
- **Aave V3**: 在 Explorer 中搜索 "aave v3"
- **ERC20**: 在 Explorer 中搜索对应的 token 子图

#### 步骤 3：配置 thegraph-service.js

打开 `thegraph-service.js`，修改以下配置：

```javascript
constructor() {
  this.USE_MOCK_DATA = false; // 设置为 false 使用真实数据

  // 替换为你的 API Key
  this.API_KEY = 'your-api-key-here';

  // Uniswap V3 端点（已配置好子图ID）
  this.UNISWAP_SUBGRAPH = `https://gateway-arbitrum.network.thegraph.com/api/${this.API_KEY}/subgraphs/id/5zvR82QoaXYFyDEKLZ9t6v9adgnptxYpKpSbxtgVENFV`;

  // 其他子图：从 Explorer 获取 ID 后替换
  this.ERC20_SUBGRAPH = `https://gateway-arbitrum.network.thegraph.com/api/${this.API_KEY}/subgraphs/id/YOUR_SUBGRAPH_ID`;
}
```

#### 步骤 4：刷新页面测试

配置完成后，刷新浏览器页面，现在可以查询真实的链上数据了！

#### 方案 3：使用代理服务器

在本地或云端部署一个代理服务器来转发 The Graph API 请求：

```javascript
// 示例：Node.js 代理服务器
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/graph', async (req, res) => {
  const response = await fetch('https://api.thegraph.com/subgraphs/name/...', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req.body),
  });
  const data = await response.json();
  res.json(data);
});

app.listen(3000);
```

#### 方案 4：使用浏览器扩展（仅用于开发测试）

安装 CORS 解除扩展（如 "CORS Unblock"），但**仅限于本地开发测试**，不要在生产环境使用。

## 🎨 主题特性

- 🌑 酷黑科技风格
- 💜 紫色渐变和发光效果
- 🔆 微妙的光晕背景动画
- 📱 响应式设计

## 🌐 支持的网络

- Ethereum 主网
- Sepolia 测试网
- Polygon 主网/测试网
- BSC 主网/测试网
- Arbitrum One/Sepolia

## 📝 使用说明

### Ethers.js 实时操作（左侧）

**余额查询：**

- 自动填充当前连接地址
- 显示 ETH 余额和 Gas 价格

**发送交易：**

- 输入接收地址和金额
- 实时显示交易状态：Pending → 1 确认 → 2 确认 → 3 确认

**实时监听：**

- 点击"开始监听"按钮
- 实时显示新区块信息（区块高度、交易数量、时间戳）

### The Graph 历史数据（右侧）

**ERC20 转账：**

- 查询地址的所有 ERC20 代币转账历史
- 区分发送/接收类型
- 表格化展示数据

**Uniswap 交易：**

- 查询最近的 Uniswap V3 交易记录
- 显示交易对、数量、USD 价值

**Aave 借贷：**

- 查询 Aave 协议的借贷历史
- 显示用户、资产、借贷数量

## ⚙️ 配置选项

### ethers-service.js

```javascript
class EthersService {
  // 提供实时区块链交互功能
  // 自动处理网络切换和 provider 刷新
}
```

### thegraph-service.js

```javascript
class TheGraphService {
  constructor() {
    // 设置为 true 使用模拟数据（避免 CORS）
    this.USE_MOCK_DATA = true;

    // 设置为 false 使用真实 API（需要配置端点）
    // this.USE_MOCK_DATA = false;
  }
}
```

## 🔑 核心区别展示

### Ethers.js（实时）

- ⚡ 直接与区块链节点交互
- 🔄 实时响应，监听事件
- 💰 适合钱包操作、交易发送
- ⛽ 需要 Gas 费用

### The Graph（历史）

- 📊 从索引数据库查询
- 🚀 快速查询大量历史数据
- 📈 适合数据分析、统计展示
- 🆓 免费查询，无 Gas 费用

## 💡 注意事项

1. **网络要求：** 建议连接测试网（如 Sepolia）进行测试
2. **The Graph 查询：** 默认使用模拟数据，如需真实数据请参考上述配置方案
3. **交易发送：** 请确保钱包有足够的 ETH 余额和 Gas 费用
4. **浏览器兼容：** 建议使用 Chrome、Firefox 或 Brave 浏览器

## 📚 相关资源

- [Ethers.js 文档](https://docs.ethers.org/)
- [The Graph 文档](https://thegraph.com/docs/)
- [MetaMask 官网](https://metamask.io/)
- [The Graph Studio](https://thegraph.com/studio/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
