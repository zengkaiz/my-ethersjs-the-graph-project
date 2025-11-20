# 🚀 快速开始指南

## 5 分钟部署你的 Subgraph

### 📋 开始前准备

1. **安装 Node.js** (v16+)

   ```bash
   node --version  # 确保 >= v16
   ```

2. **安装 Graph CLI**

   ```bash
   npm install -g @graphprotocol/graph-cli
   ```

3. **准备信息**
   - ERC20 代币合约地址
   - 合约部署的区块号（在区块浏览器查询）
   - 目标网络（mainnet, sepolia 等）

---

## 🎯 选择你的部署方式

### 方式 A：部署到 The Graph Studio（推荐 - 5 分钟）

#### 步骤 1：安装依赖

```bash
cd erc20-transfers-subgraph
npm install
```

#### 步骤 2：修改配置

编辑 `subgraph.yaml`，修改这 3 个地方：

```yaml
network: sepolia # ← 改成你的网络
address: '0xYourTokenAddress' # ← 改成你的代币地址
startBlock: 1234567 # ← 改成合约部署区块号
```

#### 步骤 3：生成和构建

```bash
npm run codegen
npm run build
```

#### 步骤 4：在 Studio 创建 Subgraph

1. 访问 https://thegraph.com/studio/
2. 连接钱包
3. 点击 "Create a Subgraph"
4. 输入名称（如：erc20-transfers）
5. 复制你的 Deploy Key

#### 步骤 5：认证并部署

```bash
# 认证（使用你的 Deploy Key）
graph auth --studio <你的_DEPLOY_KEY>

# 部署
graph deploy --studio erc20-transfers
```

#### 步骤 6：测试

等待几分钟让 Subgraph 开始同步，然后在 Studio 的 Playground 中测试：

```graphql
{
  transfers(first: 5) {
    id
    from {
      id
    }
    to {
      id
    }
    value
    token {
      symbol
    }
  }
}
```

✅ **完成！** 你的 Subgraph 已经部署成功！

---

### 方式 B：本地部署（推荐用于开发测试）

#### 步骤 1：启动 Graph Node

```bash
# 克隆 Graph Node
git clone https://github.com/graphprotocol/graph-node/
cd graph-node/docker

# 编辑 docker-compose.yml，修改 ethereum 配置
# ethereum: 'mainnet:https://mainnet.infura.io/v3/YOUR_KEY'

# 启动
docker-compose up
```

#### 步骤 2：准备 Subgraph

在新终端窗口：

```bash
cd erc20-transfers-subgraph
npm install

# 修改 subgraph.yaml（同方式 A）

npm run codegen
npm run build
```

#### 步骤 3：部署到本地

```bash
# 创建
graph create --node http://localhost:8020/ erc20-transfers-subgraph

# 部署
graph deploy --node http://localhost:8020/ --ipfs http://localhost:5001 erc20-transfers-subgraph
```

#### 步骤 4：测试

访问 http://localhost:8000/subgraphs/name/erc20-transfers-subgraph/graphql

✅ **完成！** 本地 Subgraph 已运行！

---

## 🔧 使用辅助脚本（可选）

我们提供了便捷的部署脚本：

### 部署到 Studio

```bash
# 设置环境变量
export GRAPH_DEPLOY_KEY=your_key_here
export SUBGRAPH_NAME=erc20-transfers

# 执行脚本
chmod +x scripts/deploy-studio.sh
./scripts/deploy-studio.sh
```

### 部署到本地

```bash
chmod +x scripts/deploy-local.sh
./scripts/deploy-local.sh
```

### 更新配置

```bash
chmod +x scripts/update-config.sh
./scripts/update-config.sh
```

---

## 📊 常用查询示例

### 查询用户的转账记录

```graphql
{
  user(id: "0x你的地址") {
    totalSent
    totalReceived
    transactionCount
    transfersFrom(first: 10, orderBy: timestamp, orderDirection: desc) {
      value
      to {
        id
      }
      timestamp
      token {
        symbol
      }
    }
  }
}
```

### 查询最近的转账

```graphql
{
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
    token {
      symbol
      name
    }
  }
}
```

### 查询代币信息

```graphql
{
  token(id: "0x代币地址") {
    name
    symbol
    decimals
    transferCount
    transfers(first: 10) {
      id
      value
      timestamp
    }
  }
}
```

更多查询示例请查看 `queries.graphql` 文件！

---

## 🆘 遇到问题？

### 问题 1：codegen 失败

```bash
# 清理重试
rm -rf generated build node_modules
npm install
npm run codegen
```

### 问题 2：部署失败

- 检查网络名称是否正确（mainnet, sepolia 等）
- 确认合约地址格式正确（0x 开头）
- 验证 startBlock 是有效的区块号

### 问题 3：查询返回空数据

- 等待 Subgraph 同步（可能需要几分钟）
- 检查 startBlock 是否在转账事件之前
- 在 Studio 查看同步状态

### 问题 4：本地 Graph Node 连接失败

```bash
# 确认 Docker 正在运行
docker ps

# 重启服务
cd graph-node/docker
docker-compose down
docker-compose up
```

---

## 📚 下一步

- 📖 阅读详细的 [部署指南](DEPLOYMENT.md)
- 🔍 查看更多 [查询示例](queries.graphql)
- 📘 访问 [官方文档](https://thegraph.com/docs/)
- 💬 加入 [Discord 社区](https://discord.gg/graphprotocol)

---

## ✅ 检查清单

部署前：

- [ ] 已安装 Node.js 和 Graph CLI
- [ ] 已修改 subgraph.yaml 配置
- [ ] codegen 和 build 成功
- [ ] 准备好部署密钥或本地节点已启动

部署后：

- [ ] Subgraph 开始同步
- [ ] 测试查询返回数据
- [ ] 无索引错误

---

🎉 **恭喜！你已经成功部署了 ERC20 转账记录 Subgraph！**

如有问题，请查看 [DEPLOYMENT.md](DEPLOYMENT.md) 获取更详细的说明。
