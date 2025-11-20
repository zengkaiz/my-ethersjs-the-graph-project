# 🚀 Subgraph 部署完整指南

## 📋 前置准备

### 1. 安装必要工具

```bash
# 安装 Node.js (v16 或更高版本)
# 从 https://nodejs.org/ 下载安装

# 全局安装 Graph CLI
npm install -g @graphprotocol/graph-cli

# 验证安装
graph --version
```

### 2. 准备信息

在开始部署前，准备以下信息：

- ✅ **代币合约地址**：你要监听的 ERC20 代币合约地址
- ✅ **网络名称**：mainnet, sepolia, polygon, arbitrum 等
- ✅ **起始区块号**：合约部署的区块号（可在区块浏览器查询）
- ✅ **RPC 节点**：如果本地部署，需要节点 RPC URL

## 🎯 部署方式选择

### 方式 A：The Graph Studio（推荐用于生产环境）

**优点：**

- ✅ 官方托管，稳定可靠
- ✅ 免费额度充足
- ✅ 支持去中心化网络
- ✅ 有详细的监控面板

**适合：** 正式项目、长期运行的应用

### 方式 B：本地部署（推荐用于开发测试）

**优点：**

- ✅ 完全控制
- ✅ 快速迭代测试
- ✅ 无需注册账户
- ✅ 免费使用

**适合：** 开发阶段、快速原型

---

## 📦 方式 A：部署到 The Graph Studio

### 步骤 1：安装依赖

```bash
cd erc20-transfers-subgraph
npm install
```

### 步骤 2：配置 Subgraph

编辑 `subgraph.yaml`：

```yaml
dataSources:
  - kind: ethereum
    name: ERC20
    network: sepolia # 改为你的网络
    source:
      address: '0xYourTokenContractAddress' # ⚠️ 修改这里
      abi: ERC20
      startBlock: 1234567 # ⚠️ 修改这里
```

### 步骤 3：生成代码

```bash
npm run codegen
```

成功后会看到：

```
✔ Generate types for data source templates
✔ Generate types for data sources
✔ Load GraphQL schema from schema.graphql
✔ Write types to generated/schema.ts
✔ Write types to generated/ERC20/ERC20.ts
```

### 步骤 4：构建 Subgraph

```bash
npm run build
```

成功后会看到：

```
✔ Compile subgraph
  Build completed: build/subgraph.yaml
```

### 步骤 5：创建 Subgraph（在 Studio 中）

1. 访问 [https://thegraph.com/studio/](https://thegraph.com/studio/)
2. 连接你的钱包（MetaMask 等）
3. 点击 **"Create a Subgraph"**
4. 输入名称，例如：`erc-20-transfers`
5. 选择网络
6. 点击创建

### 步骤 6：认证

在 Studio 页面找到你的 **Deploy Key**，然后运行：

```bash
graph auth --studio <YOUR_DEPLOY_KEY>
```

例如：

```bash
graph auth --studio 1234567890abcdef1234567890abcdef
```

### 步骤 7：部署

```bash
graph deploy --studio erc20-transfers
```

系统会询问版本标签，输入如：`v0.0.1`

部署完成后，你会看到：

```
✔ Version Label (e.g. v0.0.1) · v0.0.1
  Deploying to Subgraph Studio

✔ Upload subgraph to IPFS

Build completed: QmABC123...

Deployed to https://thegraph.com/studio/subgraph/erc20-transfers/

Subgraph endpoints:
Queries (HTTP):     https://api.studio.thegraph.com/query/12345/erc20-transfers/v0.0.1
```

### 步骤 8：测试 Subgraph

访问提供的 Playground URL，尝试查询：

```graphql
{
  transfers(first: 5) {
    id
    value
    from {
      id
    }
    to {
      id
    }
  }
}
```

### 步骤 9：发布到去中心化网络（可选）

在 Studio 测试通过后：

1. 点击 **"Publish"** 按钮
2. 需要一些 GRT 代币作为 Gas 费
3. 确认交易
4. 等待发布完成

---

## 🖥️ 方式 B：本地部署

### 步骤 1：启动本地 Graph Node

#### 使用 Docker（推荐）

1. **克隆 Graph Node 仓库**

```bash
git clone https://github.com/graphprotocol/graph-node/
cd graph-node/docker
```

2. **配置 Ethereum 节点**

编辑 `docker-compose.yml`，找到 `graph-node` 服务：

```yaml
graph-node:
  # ...
  environment:
    # 修改这行，指向你的 Ethereum RPC 节点
    ethereum: 'mainnet:https://mainnet.infura.io/v3/YOUR_INFURA_KEY'
    # 或使用本地节点
    # ethereum: 'mainnet:http://host.docker.internal:8545'
```

常用节点选项：

- Infura: `https://mainnet.infura.io/v3/YOUR_KEY`
- Alchemy: `https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY`
- 本地节点: `http://localhost:8545`

3. **启动服务**

```bash
docker-compose up
```

等待服务启动，你会看到：

```
graph-node_1    | Starting JSON-RPC admin server at: http://localhost:8020
graph-node_1    | Starting GraphQL HTTP server at: http://localhost:8000
```

### 步骤 2：准备 Subgraph

在另一个终端窗口：

```bash
cd erc20-transfers-subgraph
npm install
npm run codegen
npm run build
```

### 步骤 3：创建本地 Subgraph

```bash
graph create --node http://localhost:8020/ erc20-transfers-subgraph
```

### 步骤 4：部署到本地节点

```bash
graph deploy --node http://localhost:8020/ --ipfs http://localhost:5001 erc20-transfers-subgraph
```

系统会询问版本标签，输入如：`v0.0.1`

### 步骤 5：访问 GraphQL Playground

打开浏览器访问：

```
http://localhost:8000/subgraphs/name/erc20-transfers-subgraph/graphql
```

尝试查询：

```graphql
{
  transfers(first: 5, orderBy: timestamp, orderDirection: desc) {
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

---

## 🔄 更新 Subgraph

### 修改代码后重新部署

```bash
# 1. 重新生成代码（如果修改了 schema 或 ABI）
npm run codegen

# 2. 重新构建
npm run build

# 3. 部署新版本
# Studio 方式：
graph deploy --studio erc20-transfers

# 本地方式：
graph deploy --node http://localhost:8020/ --ipfs http://localhost:5001 erc20-transfers-subgraph
```

### 版本管理

每次部署时使用递增的版本号：

- `v0.0.1` - 初始版本
- `v0.0.2` - 修复 bug
- `v0.1.0` - 新功能
- `v1.0.0` - 正式版本

---

## 🐛 常见问题排查

### 问题 1：codegen 失败

**错误信息：**

```
✖ Failed to generate types from ABI: ...
```

**解决方案：**

```bash
# 检查 ABI 文件格式
cat abis/ERC20.json | jq .

# 确保 subgraph.yaml 中的路径正确
# 重新安装依赖
rm -rf node_modules package-lock.json
npm install
```

### 问题 2：部署失败 - 网络错误

**错误信息：**

```
✖ Failed to deploy to Graph node http://...: Network error
```

**解决方案：**

```bash
# 检查 Graph Node 是否运行
curl http://localhost:8020/

# 检查网络配置
ping localhost

# 重启 Docker 服务
docker-compose down
docker-compose up
```

### 问题 3：同步缓慢

**原因：**

- startBlock 设置太早
- 网络拥堵
- RPC 节点限流

**解决方案：**

```yaml
# 在 subgraph.yaml 中设置更晚的 startBlock
startBlock: 18000000 # 设置为接近当前的区块号
```

### 问题 4：查询返回空数据

**排查步骤：**

1. 检查同步状态：

```graphql
{
  _meta {
    block {
      number
      hash
    }
    deployment
    hasIndexingErrors
  }
}
```

2. 查看日志（Docker）：

```bash
docker logs graph-node_graph-node_1 --tail 100
```

3. 验证合约地址：

```bash
# 使用区块浏览器检查合约是否存在
# 检查是否有 Transfer 事件
```

### 问题 5：Gas 费用过高

**部署到去中心化网络时：**

- 在 Gas 费用低的时段部署（周末、夜间）
- 使用 Layer 2 网络（Polygon、Arbitrum）
- 在 Studio 中充分测试后再发布

---

## 📊 监控和维护

### Studio 监控面板

在 The Graph Studio 中可以查看：

- **查询数量**：每日/每周查询统计
- **索引状态**：当前同步到的区块
- **错误日志**：索引过程中的错误
- **性能指标**：查询响应时间

### 本地监控

```bash
# 查看 Graph Node 日志
docker logs -f graph-node_graph-node_1

# 查看 IPFS 状态
docker logs -f graph-node_ipfs_1

# 查看 PostgreSQL 状态
docker logs -f graph-node_postgres_1
```

### 性能优化

1. **优化查询**：

   - 使用分页（first, skip）
   - 添加必要的过滤条件
   - 避免深层嵌套查询

2. **优化索引**：
   - 合理设置 startBlock
   - 减少不必要的实体关系
   - 使用索引字段

---

## 🎓 最佳实践

### 1. 版本控制

```bash
# 使用 Git 管理代码
git init
git add .
git commit -m "Initial subgraph implementation"
```

### 2. 环境配置

创建 `.env` 文件（不要提交到 Git）：

```bash
GRAPH_DEPLOY_KEY=your_deploy_key_here
ETHEREUM_RPC=https://mainnet.infura.io/v3/YOUR_KEY
```

### 3. 测试流程

```
开发 → 本地测试 → Studio 测试 → 发布到去中心化网络
```

### 4. 文档维护

- 记录每次部署的变更
- 更新查询示例
- 记录已知问题和解决方案

---

## 📞 获取帮助

- **官方文档**: https://thegraph.com/docs/
- **Discord 社区**: https://discord.gg/graphprotocol
- **GitHub Issues**: https://github.com/graphprotocol/graph-node/issues
- **Stack Overflow**: 使用 `the-graph` 标签

---

## ✅ 部署检查清单

部署前确认：

- [ ] 已安装所有依赖
- [ ] subgraph.yaml 配置正确（地址、网络、startBlock）
- [ ] 运行 `npm run codegen` 无错误
- [ ] 运行 `npm run build` 无错误
- [ ] 合约地址已验证
- [ ] startBlock 设置合理
- [ ] 准备好部署密钥（Studio）或本地节点已启动

部署后确认：

- [ ] Subgraph 开始同步
- [ ] 查询返回预期数据
- [ ] 无索引错误
- [ ] 性能满足要求

---

祝你部署顺利！🎉
