# 📊 ERC20 转账记录 Subgraph 完整实现指南

## 🎯 项目概述

这个项目提供了一个完整的 **The Graph Subgraph** 实现，用于索引和查询以太坊及其他 EVM 兼容链上的 ERC20 代币转账记录。

### ✨ 核心功能

- ✅ **追踪 ERC20 转账**：自动索引所有 Transfer 事件
- ✅ **用户统计**：记录每个地址的发送/接收总量和交易次数
- ✅ **代币信息**：存储代币元数据（名称、符号、小数位等）
- ✅ **交易关联**：关联完整的交易信息（Gas、区块等）
- ✅ **强大查询**：支持复杂的 GraphQL 查询和过滤

---

## 📁 项目结构

```
erc20-transfers-subgraph/
├── abis/
│   └── ERC20.json              # ERC20 标准 ABI
├── scripts/
│   ├── deploy-studio.sh        # Studio 部署脚本
│   ├── deploy-local.sh         # 本地部署脚本
│   └── update-config.sh        # 配置更新脚本
├── src/
│   └── mapping.ts              # 事件处理逻辑（AssemblyScript）
├── schema.graphql              # GraphQL 数据模型定义
├── subgraph.yaml              # Subgraph 配置文件
├── package.json               # 依赖管理
├── tsconfig.json              # TypeScript 配置
├── env.template               # 环境变量模板
├── README.md                  # 完整文档
├── DEPLOYMENT.md              # 详细部署指南
├── QUICKSTART.md              # 快速开始指南
└── queries.graphql            # 查询示例集合
```

---

## 📐 数据模型（Schema）

### Token（代币实体）

存储 ERC20 代币的基本信息和统计数据。

```graphql
type Token @entity {
  id: ID! # 代币合约地址
  symbol: String! # 代币符号（如 USDT）
  name: String! # 代币名称（如 Tether USD）
  decimals: Int! # 小数位数
  totalSupply: BigInt! # 总供应量
  transferCount: BigInt! # 转账次数统计
  transfers: [Transfer!]! # 所有转账记录
}
```

### Transfer（转账记录）

每笔 ERC20 转账的详细信息。

```graphql
type Transfer @entity {
  id: ID! # 交易哈希-日志索引
  token: Token! # 关联的代币
  from: User! # 发送方地址
  to: User! # 接收方地址
  value: BigInt! # 转账数量（原始值）
  valueDecimal: BigDecimal! # 转账数量（人类可读）
  timestamp: BigInt! # 区块时间戳
  blockNumber: BigInt! # 区块号
  transaction: Transaction! # 关联的交易
}
```

### User（用户实体）

用户地址的统计信息。

```graphql
type User @entity {
  id: ID! # 用户地址
  transfersFrom: [Transfer!]! # 所有转出记录
  transfersTo: [Transfer!]! # 所有转入记录
  totalSent: BigInt! # 总发送数量
  totalReceived: BigInt! # 总接收数量
  transactionCount: BigInt! # 交易次数
}
```

### Transaction（交易实体）

区块链交易的详细信息。

```graphql
type Transaction @entity {
  id: ID! # 交易哈希
  blockNumber: BigInt! # 区块号
  timestamp: BigInt! # 时间戳
  from: Bytes! # 交易发起方
  to: Bytes # 交易接收方
  gasPrice: BigInt! # Gas 价格
  gasUsed: BigInt # Gas 使用量
  transfers: [Transfer!]! # 此交易中的所有转账
}
```

---

## 🔧 核心实现（Mapping）

### 主要函数

#### `handleTransfer(event: TransferEvent)`

处理 ERC20 Transfer 事件的核心函数。

**功能流程：**

1. 获取或创建 Token 实体（包含代币元数据）
2. 获取或创建 User 实体（from 和 to）
3. 获取或创建 Transaction 实体
4. 创建 Transfer 实体并保存
5. 更新统计数据（代币转账次数、用户发送/接收总量）

**关键代码片段：**

```typescript
export function handleTransfer(event: TransferEvent): void {
  // 获取或创建实体
  let token = getOrCreateToken(event.address);
  let fromUser = getOrCreateUser(event.params.from);
  let toUser = getOrCreateUser(event.params.to);
  let transaction = getOrCreateTransaction(event);

  // 创建转账记录
  let transfer = new Transfer(transferId);
  transfer.token = token.id;
  transfer.from = fromUser.id;
  transfer.to = toUser.id;
  transfer.value = event.params.value;
  transfer.valueDecimal = convertToDecimal(event.params.value, token.decimals);
  transfer.save();

  // 更新统计
  token.transferCount = token.transferCount.plus(ONE_BI);
  fromUser.totalSent = fromUser.totalSent.plus(event.params.value);
  toUser.totalReceived = toUser.totalReceived.plus(event.params.value);
}
```

#### `getOrCreateToken(address: Address)`

获取或创建代币实体，自动从链上读取元数据。

**特性：**

- 使用 `try_` 函数安全调用合约（防止调用失败）
- 提供默认值（如果合约调用失败）
- 缓存代币信息（只在首次创建时调用）

#### `convertToDecimal(amount: BigInt, decimals: i32)`

将原始代币数量转换为人类可读的十进制格式。

**示例：**

- 输入：`1000000000000000000`（18 decimals）
- 输出：`1.0`（BigDecimal）

---

## 🚀 部署方式

### 方式一：The Graph Studio（推荐）

**适用场景：**

- 生产环境
- 公开访问的应用
- 需要高可用性

**部署步骤：**

```bash
# 1. 安装依赖
cd erc20-transfers-subgraph
npm install

# 2. 修改配置（subgraph.yaml）
# - network: 你的网络（mainnet, sepolia 等）
# - address: 代币合约地址
# - startBlock: 起始区块号

# 3. 生成和构建
npm run codegen
npm run build

# 4. 认证（从 Studio 获取 Deploy Key）
graph auth --studio <YOUR_DEPLOY_KEY>

# 5. 部署
graph deploy --studio erc20-transfers
```

**或使用脚本：**

```bash
export GRAPH_DEPLOY_KEY=your_key
export SUBGRAPH_NAME=erc20-transfers
./scripts/deploy-studio.sh
```

### 方式二：本地部署

**适用场景：**

- 开发测试
- 快速迭代
- 私有部署

**部署步骤：**

```bash
# 1. 启动 Graph Node（Docker）
git clone https://github.com/graphprotocol/graph-node/
cd graph-node/docker
# 编辑 docker-compose.yml 配置 RPC 节点
docker-compose up

# 2. 部署 Subgraph
cd erc20-transfers-subgraph
npm install
npm run codegen
npm run build

# 3. 创建和部署
graph create --node http://localhost:8020/ erc20-transfers-subgraph
graph deploy --node http://localhost:8020/ --ipfs http://localhost:5001 erc20-transfers-subgraph
```

**或使用脚本：**

```bash
./scripts/deploy-local.sh
```

---

## 📊 使用示例

### 1. 查询用户的所有转账记录

```graphql
query GetUserTransfers($address: ID!) {
  user(id: $address) {
    id
    totalSent
    totalReceived
    transactionCount

    # 转出记录
    transfersFrom(first: 10, orderBy: timestamp, orderDirection: desc) {
      id
      to {
        id
      }
      value
      valueDecimal
      timestamp
      token {
        symbol
        name
      }
    }

    # 转入记录
    transfersTo(first: 10, orderBy: timestamp, orderDirection: desc) {
      id
      from {
        id
      }
      value
      valueDecimal
      timestamp
      token {
        symbol
        name
      }
    }
  }
}
```

**变量：**

```json
{
  "address": "0x742d35cc6634c0532925a3b844bc9e7595f0beb"
}
```

### 2. 查询特定代币的最近转账

```graphql
query GetTokenTransfers($tokenAddress: ID!, $first: Int!) {
  token(id: $tokenAddress) {
    name
    symbol
    decimals
    transferCount

    transfers(first: $first, orderBy: timestamp, orderDirection: desc) {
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
      transaction {
        id
        gasPrice
      }
    }
  }
}
```

### 3. 查询大额转账

```graphql
query GetWhaleTransfers {
  transfers(
    first: 100
    where: { value_gt: "1000000000000000000000" } # > 1000 tokens
    orderBy: value
    orderDirection: desc
  ) {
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
    token {
      symbol
      name
    }
  }
}
```

### 4. 查询时间范围内的转账

```graphql
query GetTransfersByTime($startTime: BigInt!, $endTime: BigInt!) {
  transfers(
    first: 100
    where: { timestamp_gte: $startTime, timestamp_lte: $endTime }
    orderBy: timestamp
    orderDirection: desc
  ) {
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
    token {
      symbol
    }
  }
}
```

**变量：**

```json
{
  "startTime": "1700000000",
  "endTime": "1700100000"
}
```

---

## 🔌 集成到前端

### 使用 JavaScript/TypeScript

```typescript
import { ApolloClient, InMemoryCache, gql } from '@apollo/client';

// 创建 Apollo Client
const client = new ApolloClient({
  uri: 'https://api.studio.thegraph.com/query/<ID>/erc20-transfers/<VERSION>',
  cache: new InMemoryCache(),
});

// 查询用户转账记录
async function getUserTransfers(address: string) {
  const { data } = await client.query({
    query: gql`
      query GetUserTransfers($address: ID!) {
        user(id: $address) {
          totalSent
          totalReceived
          transactionCount
          transfersFrom(first: 10, orderBy: timestamp, orderDirection: desc) {
            value
            valueDecimal
            to {
              id
            }
            token {
              symbol
            }
            timestamp
          }
        }
      }
    `,
    variables: { address: address.toLowerCase() },
  });

  return data.user;
}

// 使用示例
getUserTransfers('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb').then((user) => {
  console.log('总发送:', user.totalSent);
  console.log('总接收:', user.totalReceived);
  console.log('交易次数:', user.transactionCount);
  console.log('最近转账:', user.transfersFrom);
});
```

### 使用 React Hook

```typescript
import { useQuery } from '@apollo/client';
import { gql } from '@apollo/client';

const GET_USER_TRANSFERS = gql`
  query GetUserTransfers($address: ID!) {
    user(id: $address) {
      totalSent
      totalReceived
      transfersFrom(first: 10, orderBy: timestamp, orderDirection: desc) {
        value
        valueDecimal
        to {
          id
        }
        token {
          symbol
        }
        timestamp
      }
    }
  }
`;

function UserTransfers({ address }) {
  const { loading, error, data } = useQuery(GET_USER_TRANSFERS, {
    variables: { address: address.toLowerCase() },
  });

  if (loading) return <p>加载中...</p>;
  if (error) return <p>错误: {error.message}</p>;

  return (
    <div>
      <h3>用户转账记录</h3>
      <p>总发送: {data.user.totalSent}</p>
      <p>总接收: {data.user.totalReceived}</p>
      <ul>
        {data.user.transfersFrom.map((transfer) => (
          <li key={transfer.id}>
            {transfer.valueDecimal} {transfer.token.symbol}→ {transfer.to.id}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 🎯 常见使用场景

### 1. 钱包应用

显示用户的完整转账历史和统计信息。

### 2. 区块浏览器

提供代币转账查询和搜索功能。

### 3. DeFi 仪表板

追踪大额转账和鲸鱼活动。

### 4. 税务工具

生成用户的转账报告用于税务申报。

### 5. 分析平台

分析代币流动性和用户行为模式。

---

## ⚙️ 配置参数

### subgraph.yaml 关键配置

```yaml
network: mainnet # 网络选择
address: '0x...' # 代币合约地址
startBlock: 4634748 # 起始区块号（建议设为合约部署区块）
```

### 支持的网络

- **以太坊**：mainnet, sepolia, goerli
- **Polygon**：polygon, mumbai
- **Arbitrum**：arbitrum-one, arbitrum-goerli
- **Optimism**：optimism, optimism-goerli
- **BSC**：bsc, chapel
- **Avalanche**：avalanche, fuji
- **Celo**：celo, celo-alfajores

---

## 🔧 高级功能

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

### 动态添加代币（Template）

subgraph.yaml 中已包含 Template 配置，可以在运行时动态添加新的代币合约。

### 自定义索引逻辑

编辑 `src/mapping.ts` 添加自定义处理逻辑：

```typescript
export function handleTransfer(event: TransferEvent): void {
  // 现有逻辑...

  // 添加自定义逻辑
  if (event.params.value.gt(BigInt.fromString('1000000000000000000000'))) {
    // 大额转账特殊处理
  }
}
```

---

## 📈 性能优化

### 1. 合理设置 startBlock

设置为合约部署区块号或你关心的起始区块，避免索引无用数据。

### 2. 使用分页查询

始终使用 `first` 和 `skip` 进行分页：

```graphql
{
  transfers(first: 50, skip: 0) { ... }
}
```

### 3. 避免深层嵌套

限制查询的嵌套深度，使用多次查询代替深层嵌套。

### 4. 使用字段过滤

只查询需要的字段，减少数据传输量。

---

## 🐛 故障排查

### 问题 1：Subgraph 同步缓慢

- 检查 startBlock 设置
- 验证 RPC 节点性能
- 查看 Graph Node 日志

### 问题 2：查询返回空数据

- 确认 Subgraph 已同步
- 检查地址格式（小写）
- 验证时间戳/区块号范围

### 问题 3：索引错误

- 查看 Studio 错误日志
- 检查合约 ABI 正确性
- 验证合约地址有效性

---

## 📚 相关文档

- [README.md](erc20-transfers-subgraph/README.md) - 项目说明
- [QUICKSTART.md](erc20-transfers-subgraph/QUICKSTART.md) - 5 分钟快速开始
- [DEPLOYMENT.md](erc20-transfers-subgraph/DEPLOYMENT.md) - 详细部署指南
- [queries.graphql](erc20-transfers-subgraph/queries.graphql) - 查询示例集合

---

## 🤝 贡献和反馈

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 项目
2. 创建特性分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

---

## 📄 许可证

MIT License - 详见 LICENSE 文件

---

## 🎉 总结

这个 Subgraph 提供了：

✅ **完整的数据模型** - Token, Transfer, User, Transaction  
✅ **强大的查询能力** - 支持各种复杂查询和过滤  
✅ **多种部署方式** - Studio 或本地部署  
✅ **详细的文档** - 从快速开始到高级配置  
✅ **实用的脚本** - 自动化部署和配置更新  
✅ **丰富的示例** - 涵盖常见使用场景

现在你可以开始使用这个 Subgraph 来查询 ERC20 代币的转账记录了！

---

📞 **需要帮助？**

- 查看官方文档：https://thegraph.com/docs/
- 加入 Discord：https://discord.gg/graphprotocol
- GitHub Issues：报告问题和建议

祝你使用愉快！🚀
