# 🧪 Subgraph 测试指南

## 📋 测试准备

合约：

### 当前配置

- **网络**: Sepolia 测试网
- **代币合约**: `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238` (USDC 测试代币)
- **起始区块**: 4000000

## 🎯 推荐的测试代币（Sepolia 测试网）

### 方案 1: 使用现有的测试代币（推荐）

| 代币名称 | 合约地址 | 说明 |
|---------|---------|------|
| **USDC (Circle)** | `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238` | ✅ 当前配置，推荐使用 |
| **DAI** | `0x68194a729C2450ad26072b3D33ADaCbcef39D574` | Maker 的稳定币测试版 |
| **LINK** | `0x779877A7B0D9E8603169DdbD7836e478b4624789` | Chainlink 代币测试版 |

### 方案 2: 部署自己的测试代币

如果你想完全控制测试环境，可以部署一个简单的 ERC20 合约。

## 🚀 完整测试流程

### 步骤 1: 获取 Sepolia 测试网 ETH

你需要一些测试网 ETH 来支付 Gas 费用。访问这些水龙头：

1. **Alchemy Sepolia 水龙头** (推荐)
   - 网址: https://sepoliafaucet.com/
   - 需要 Alchemy 账号
   - 每天可领取 0.5 ETH

2. **Chainlink Sepolia 水龙头**
   - 网址: https://faucets.chain.link/sepolia
   - 需要 GitHub 账号
   - 每天可领取 0.1 ETH

3. **Infura 水龙头**
   - 网址: https://www.infura.io/faucet/sepolia
   - 需要 Infura 账号

**操作步骤:**
```
1. 访问水龙头网站
2. 连接你的 MetaMask 钱包（确保切换到 Sepolia 网络）
3. 输入你的钱包地址
4. 点击领取
5. 等待 1-2 分钟，ETH 会到账
```

### 步骤 2: 添加测试代币到 MetaMask

1. 打开 MetaMask，确保在 **Sepolia 测试网**
2. 点击 "导入代币"
3. 输入代币合约地址: `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`
4. 代币符号和小数位会自动填充
5. 点击 "添加"

### 步骤 3: 获取测试代币

对于 USDC 测试代币，有几种方式：

#### 方式 A: 使用 Circle 的水龙头（如果有）

访问 Circle 的测试代币水龙头页面（需要查看最新文档）

#### 方式 B: 使用 Uniswap Sepolia 测试网

1. 访问 https://app.uniswap.org/
2. 切换到 Sepolia 测试网
3. 将 ETH 兑换为 USDC

#### 方式 C: 部署自己的 ERC20 合约（见下文）

### 步骤 4: 进行转账测试

一旦你有了测试代币，就可以开始转账了：

#### 使用 MetaMask 转账

1. 打开 MetaMask
2. 选择你添加的 USDC 代币
3. 点击 "发送"
4. 输入接收地址（可以是你的另一个钱包地址）
5. 输入金额（例如 1 USDC）
6. 确认交易
7. 等待交易确认（约 12-15 秒）

#### 使用 Etherscan 查看交易

1. 访问 https://sepolia.etherscan.io/
2. 搜索代币合约地址: `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`
3. 查看 "Transfers" 标签页
4. 确认你的转账记录已上链

### 步骤 5: 部署 Subgraph

#### 重新生成代码和构建

```bash
cd erc20-transfers-subgraph

# 重新生成代码（因为改了配置）
pnpm run codegen

# 构建
pnpm run build
```

#### 部署到 The Graph Studio

```bash
# 1. 创建 subgraph（在 Studio 网站上）
# 访问: https://thegraph.com/studio/

# 2. 认证（使用你的 Deploy Key）
graph auth --studio <YOUR_DEPLOY_KEY>

# 3. 部署
graph deploy --studio <YOUR_SUBGRAPH_NAME>
```

### 步骤 6: 等待同步

部署后，Subgraph 需要时间同步区块数据：

1. 在 Studio 页面查看同步进度
2. 从 `startBlock: 4000000` 开始索引
3. 根据网络速度，可能需要 5-30 分钟

### 步骤 7: 查询你的转账记录

一旦同步完成，在 GraphQL Playground 中查询：

```graphql
# 查询最近的转账记录
{
  transfers(
    first: 10
    orderBy: timestamp
    orderDirection: desc
  ) {
    id
    from {
      id
      address
    }
    to {
      id
      address
    }
    value
    valueDecimal
    timestamp
    token {
      id
      symbol
      name
      decimals
    }
    transaction {
      id
      blockNumber
    }
  }
}
```

```graphql
# 查询你钱包地址的转账记录
{
  transfers(
    where: {
      or: [
        { from: "0xYourWalletAddress" }
        { to: "0xYourWalletAddress" }
      ]
    }
    orderBy: timestamp
    orderDirection: desc
  ) {
    id
    from {
      address
    }
    to {
      address
    }
    valueDecimal
    timestamp
  }
}
```

```graphql
# 查询特定用户的统计
{
  user(id: "0xYourWalletAddress") {
    id
    address
    transfersSent {
      id
      valueDecimal
    }
    transfersReceived {
      id
      valueDecimal
    }
  }
}
```

## 🔧 方案 3: 部署自己的 ERC20 测试合约

如果你想完全控制测试环境，可以部署一个简单的 ERC20 合约：

### 简单的 ERC20 合约示例

创建 `TestToken.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract TestToken is ERC20 {
    constructor() ERC20("Test Token", "TEST") {
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }

    // 任何人都可以铸造（仅用于测试）
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }
}
```

### 使用 Remix 部署

1. 访问 https://remix.ethereum.org/
2. 创建新文件 `TestToken.sol`，粘贴上面的代码
3. 编译合约
4. 切换到 "Deploy & Run Transactions"
5. Environment 选择 "Injected Provider - MetaMask"
6. 确保 MetaMask 在 Sepolia 网络
7. 部署合约
8. 复制合约地址
9. 更新 `subgraph.yaml` 中的 `address` 字段

### 使用新合约地址

获取合约部署的区块号（在 Sepolia Etherscan 查看），然后更新配置：

```yaml
source:
  address: '0xYourNewContractAddress'
  abi: ERC20
  startBlock: YourDeploymentBlockNumber
```

## 🎯 测试用钱包地址建议

为了更好地测试，建议准备 2-3 个测试钱包地址：

```
钱包 A (主钱包) → 钱包 B (测试接收)
钱包 A → 钱包 C (测试接收)
钱包 B → 钱包 C (测试转账)
```

这样可以测试：
- 单向转账
- 多方转账
- 用户余额统计
- 交易历史记录

## 📊 验证测试结果

### 对比数据源

确保数据准确：

1. **Etherscan 查询**
   ```
   https://sepolia.etherscan.io/address/0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238
   ```

2. **Subgraph 查询**
   ```
   在 GraphQL Playground 中查询
   ```

3. **对比结果**
   - 转账数量是否一致
   - 地址是否正确
   - 时间戳是否准确
   - 金额是否正确（注意 decimals）

## 🐛 常见问题

### Q: 没有测试代币怎么办？

A:
1. 部署自己的 ERC20 合约（最简单）
2. 使用其他测试网（如 Mumbai for Polygon）
3. 加入 Discord/Telegram 社区寻求帮助

### Q: Subgraph 同步很慢？

A:
1. 将 `startBlock` 设置为更接近当前区块
2. 等待更长时间
3. 检查 Graph Node 日志

### Q: 查询返回空数据？

A:
1. 检查同步状态（查询 `_meta`）
2. 确认转账已在链上确认
3. 验证合约地址是否正确
4. 查看 Subgraph 是否有索引错误

## 🎉 测试成功标志

当你能够：

- ✅ 在测试网上进行 ERC20 代币转账
- ✅ Subgraph 成功索引你的转账
- ✅ 通过 GraphQL 查询到转账记录
- ✅ 数据与 Etherscan 一致

恭喜！你的 Subgraph 已经可以正常工作了！

## 📚 下一步

1. 尝试更复杂的查询
2. 添加更多代币合约
3. 优化 schema 和 mapping
4. 部署到主网（需要真实资金）

---

如有问题，欢迎查看官方文档：https://thegraph.com/docs/
