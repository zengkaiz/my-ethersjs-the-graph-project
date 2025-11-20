# ERC20 转账记录 Subgraph

这个 Subgraph 用于追踪和查询 ERC20 代币的转账记录，包括用户地址的发送和接收历史。

## 📋 功能特性

- ✅ 追踪 ERC20 代币的所有转账事件
- ✅ 记录用户的发送和接收统计
- ✅ 存储代币的元数据（名称、符号、小数位）
- ✅ 关联交易信息（区块号、时间戳、Gas 等）
- ✅ 支持查询特定地址的所有转账记录

## 📦 目录结构

```
erc20-transfers-subgraph/
├── abis/
│   └── ERC20.json          # ERC20 合约 ABI
├── src/
│   └── mapping.ts          # 事件处理逻辑
├── schema.graphql          # GraphQL 数据模型
├── subgraph.yaml          # Subgraph 配置文件
├── package.json           # 依赖配置
└── README.md             # 本文档
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd erc20-transfers-subgraph
npm install
```

或使用 yarn:

```bash
yarn install
```

### 2. 配置 Subgraph

编辑 `subgraph.yaml` 文件，修改以下配置：

```yaml
dataSources:
  - kind: ethereum
    name: ERC20
    network: mainnet # 修改为你的目标网络：mainnet, sepolia, polygon 等
    source:
      address: '0xYourTokenAddress' # 修改为你要监听的代币合约地址
      startBlock: 1234567 # 修改为合约部署的区块号
```

### 3. 生成代码

```bash
npm run codegen
# 或
yarn codegen
```

这会根据 ABI 和 schema 生成 TypeScript 类型定义。

### 4. 构建 Subgraph

```bash
npm run build
# 或
yarn build
```

## 🌐 部署方式

### 方式一：部署到 The Graph Studio（推荐）

1. **访问 The Graph Studio**

   前往 [https://thegraph.com/studio/](https://thegraph.com/studio/)

2. **连接钱包并创建 Subgraph**

   - 点击 "Create a Subgraph"
   - 输入 Subgraph 名称
   - 选择网络

3. **获取部署密钥**

   ```bash
   graph auth --studio <DEPLOY_KEY>
   ```

4. **部署**

   ```bash
   npm run deploy
   # 或使用完整命令
   graph deploy --studio erc20-transfers-subgraph
   ```

5. **发布到去中心化网络**

   在 Studio 中测试通过后，点击 "Publish" 发布到去中心化网络。

### 方式二：本地部署（开发测试）

1. **启动本地 Graph Node**

首先需要安装并运行本地 Graph Node：

```bash
# 克隆 Graph Node 仓库
git clone https://github.com/graphprotocol/graph-node/
cd graph-node/docker

# 修改 docker-compose.yml 中的 ethereum 配置
# 将 'ethereum: ...' 改为你的节点 RPC URL

# 启动服务
docker-compose up
```

2. **创建并部署本地 Subgraph**

```bash
# 创建本地 subgraph
npm run create-local

# 部署到本地节点
npm run deploy-local
```

3. **访问本地 GraphQL Playground**

打开浏览器访问：`http://localhost:8000/subgraphs/name/erc20-transfers-subgraph/graphql`

## 📊 查询示例

### 查询特定地址的所有转入记录

```graphql
query GetUserTransfers {
  user(id: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb") {
    id
    totalReceived
    totalSent
    transactionCount
    transfersTo(first: 10, orderBy: timestamp, orderDirection: desc) {
      id
      value
      valueDecimal
      from {
        id
      }
      timestamp
      blockNumber
      token {
        symbol
        name
      }
    }
  }
}
```

### 查询特定代币的最近转账

```graphql
query GetTokenTransfers {
  token(id: "0xdAC17F958D2ee523a2206206994597C13D831ec7") {
    id
    name
    symbol
    decimals
    transferCount
    transfers(first: 20, orderBy: timestamp, orderDirection: desc) {
      id
      from {
        id
      }
      to {
        id
      }
      value
      valueDecimal
      timestamp
      blockNumber
    }
  }
}
```

### 查询最近的所有转账

```graphql
query GetRecentTransfers {
  transfers(first: 50, orderBy: timestamp, orderDirection: desc) {
    id
    from {
      id
    }
    to {
      id
    }
    value
    valueDecimal
    timestamp
    blockNumber
    token {
      symbol
      name
    }
    transaction {
      id
      gasPrice
      gasUsed
    }
  }
}
```

### 查询特定交易的所有转账

```graphql
query GetTransactionTransfers {
  transaction(id: "0x123...") {
    id
    blockNumber
    timestamp
    from
    to
    gasPrice
    gasUsed
    transfers {
      id
      token {
        symbol
      }
      from {
        id
      }
      to {
        id
      }
      value
      valueDecimal
    }
  }
}
```

### 查询大额转账（过滤）

```graphql
query GetLargeTransfers {
  transfers(
    first: 100
    where: { value_gt: "1000000000000000000000" }
    orderBy: value
    orderDirection: desc
  ) {
    id
    value
    valueDecimal
    from {
      id
    }
    to {
      id
    }
    token {
      symbol
      decimals
    }
    timestamp
  }
}
```

## 🔧 高级配置

### 监听多个代币

在 `subgraph.yaml` 中添加多个 dataSources：

```yaml
dataSources:
  - kind: ethereum
    name: USDT
    source:
      address: '0xdAC17F958D2ee523a2206206994597C13D831ec7'
      # ...
  - kind: ethereum
    name: USDC
    source:
      address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'
      # ...
```

### 优化索引性能

1. **设置合理的 startBlock**：设置为合约部署或你感兴趣的区块号
2. **减少不必要的字段**：如果不需要某些数据，可以从 schema 中移除
3. **使用索引字段**：在 schema 中标记常用查询字段

## 🐛 故障排除

### 问题：代码生成失败

```bash
# 确保已安装依赖
npm install

# 清理并重新生成
rm -rf generated build
npm run codegen
```

### 问题：部署失败

1. 检查网络配置是否正确
2. 确认合约地址和 startBlock 有效
3. 验证 ABI 文件完整性
4. 检查认证密钥是否正确

### 问题：查询返回空数据

1. 等待 Subgraph 同步（可能需要几分钟到几小时）
2. 检查 startBlock 是否在转账事件之前
3. 验证合约地址是否正确

## 📚 资源链接

- [The Graph 官方文档](https://thegraph.com/docs/)
- [AssemblyScript 文档](https://www.assemblyscript.org/)
- [Graph Studio](https://thegraph.com/studio/)
- [Graph Explorer](https://thegraph.com/explorer)

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
