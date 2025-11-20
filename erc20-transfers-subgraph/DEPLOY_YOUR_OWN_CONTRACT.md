# 🚀 部署自己的 ERC20 合约并用 Subgraph 索引

完整流程：部署合约 → 更新配置 → 部署 Subgraph → 查询数据

---

## 📋 前置准备

- ✅ MetaMask 钱包（已连接 Sepolia 测试网）
- ✅ Sepolia 测试网 ETH（用于支付 Gas）
- ✅ 已完成之前的 Subgraph 部署（可以复用配置）

---

## 🎯 方案 A：使用 Remix 部署（推荐 - 最简单）

### 步骤 1: 准备合约代码

1. **访问 Remix IDE**
   ```
   https://remix.ethereum.org/
   ```

2. **创建新文件** `MyTestToken.sol`

3. **复制以下合约代码：**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// 简化版 ERC20，不需要 import OpenZeppelin
contract MyTestToken {
    string public name = "My Test Token";
    string public symbol = "MTT";
    uint8 public decimals = 18;
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor() {
        // 初始铸造 1,000,000 个代币给部署者
        _mint(msg.sender, 1_000_000 * 10 ** decimals);
    }

    function transfer(address to, uint256 value) public returns (bool) {
        require(balanceOf[msg.sender] >= value, "Insufficient balance");
        balanceOf[msg.sender] -= value;
        balanceOf[to] += value;
        emit Transfer(msg.sender, to, value);
        return true;
    }

    function approve(address spender, uint256 value) public returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) public returns (bool) {
        require(balanceOf[from] >= value, "Insufficient balance");
        require(allowance[from][msg.sender] >= value, "Insufficient allowance");
        balanceOf[from] -= value;
        balanceOf[to] += value;
        allowance[from][msg.sender] -= value;
        emit Transfer(from, to, value);
        return true;
    }

    // 任何人都可以铸造（仅用于测试）
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }

    function _mint(address to, uint256 amount) internal {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }
}
```

### 步骤 2: 编译合约

1. 点击左侧的 **"Solidity Compiler"** 图标（📝）
2. 选择编译器版本：**0.8.20** 或更高
3. 点击 **"Compile MyTestToken.sol"** 按钮
4. 确保没有错误

### 步骤 3: 部署合约

1. 点击左侧的 **"Deploy & Run Transactions"** 图标（🚀）

2. **配置部署环境：**
   - Environment: 选择 **"Injected Provider - MetaMask"**
   - Account: 确认是你的钱包地址
   - Contract: 选择 **"MyTestToken"**

3. **连接 MetaMask：**
   - MetaMask 会弹出，点击 "连接"
   - **确保 MetaMask 切换到 Sepolia 测试网**

4. **部署：**
   - 点击橙色的 **"Deploy"** 按钮
   - MetaMask 弹出交易确认，点击 **"确认"**
   - 等待交易确认（约 12-15 秒）

5. **复制合约地址：**
   - 部署成功后，在 "Deployed Contracts" 下面会显示你的合约
   - 点击复制图标，复制合约地址
   - 例如：`0x1234567890abcdef1234567890abcdef12345678`

### 步骤 4: 在 Etherscan 查看合约

1. 访问 Sepolia Etherscan：
   ```
   https://sepolia.etherscan.io/
   ```

2. 搜索你的合约地址

3. 记录以下信息：
   - ✅ **合约地址**：`0x...`
   - ✅ **部署区块号**：在 "Contract Creation" 部分查看
   - ✅ **部署交易哈希**：点击交易查看详情

---

## 🔧 步骤 5: 更新 Subgraph 配置

### 5.1 修改 `subgraph.yaml`

打开 `subgraph.yaml`，修改以下内容：

```yaml
dataSources:
  - kind: ethereum
    name: ERC20
    network: sepolia
    source:
      # ⚠️ 修改为你的合约地址
      address: '0xYourContractAddress'
      abi: ERC20
      # ⚠️ 修改为你的部署区块号
      startBlock: 5577000  # 改为你的合约部署区块号
    mapping:
      # ... 其他配置保持不变
```

**示例：**

```yaml
dataSources:
  - kind: ethereum
    name: ERC20
    network: sepolia
    source:
      address: '0x1234567890abcdef1234567890abcdef12345678'
      abi: ERC20
      startBlock: 5577123
```

---

## 📦 步骤 6: 重新部署 Subgraph

### 6.1 重新生成代码和构建

```bash
cd erc20-transfers-subgraph

# 重新生成代码
pnpm run codegen

# 重新构建
pnpm run build
```

### 6.2 部署新版本

```bash
# 部署到 The Graph Studio（使用新的版本号）
graph deploy erc-20-transfers-sepolia \
  --node https://api.studio.thegraph.com/deploy/ \
  --version-label v0.0.2
```

**或者创建新的 Subgraph（推荐）：**

1. 访问 https://thegraph.com/studio/
2. 创建新的 Subgraph，例如 `my-test-token-sepolia`
3. 部署：

```bash
graph deploy my-test-token-sepolia \
  --node https://api.studio.thegraph.com/deploy/ \
  --version-label v0.0.1
```

### 6.3 等待同步

- 访问 The Graph Studio 查看同步进度
- 因为你的合约是新部署的，同步会非常快（几分钟内）

---

## 🧪 步骤 7: 测试你的代币和 Subgraph

### 7.1 进行转账测试

**方式 1: 在 Remix 中调用函数**

1. 在 Remix 的 "Deployed Contracts" 中找到你的合约
2. 展开函数列表
3. 调用 `mint` 函数给自己铸造一些代币：
   ```
   to: 你的钱包地址
   amount: 1000000000000000000  # 1 个代币（18 位小数）
   ```
4. 调用 `transfer` 函数转账给别人：
   ```
   to: 另一个地址（可以是你的另一个钱包）
   value: 500000000000000000  # 0.5 个代币
   ```

**方式 2: 在 MetaMask 中操作**

1. 在 MetaMask 中添加你的代币：
   - 点击 "导入代币"
   - 输入合约地址：`0xYourContractAddress`
   - 代币符号和小数位会自动填充
   - 点击 "添加"

2. 转账：
   - 选择你的代币
   - 点击 "发送"
   - 输入接收地址和金额
   - 确认交易

### 7.2 查询 Subgraph 数据

**在 GraphQL Playground 中测试：**

访问你的 Subgraph 查询端点：
```
https://api.studio.thegraph.com/query/<YOUR_ID>/my-test-token-sepolia/v0.0.1
```

运行查询：

```graphql
{
  # 查询所有转账
  transfers(first: 10, orderBy: timestamp, orderDirection: desc) {
    id
    from {
      id
    }
    to {
      id
    }
    valueDecimal
    timestamp
    blockNumber
  }

  # 查询代币信息
  tokens {
    id
    name
    symbol
    decimals
    totalSupply
    transferCount
  }

  # 查询你的地址
  user(id: "0xYourAddress") {
    id
    transfersFrom {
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

### 7.3 在前端应用中查询

**更新 `thegraph-service.js`：**

```javascript
// 使用你的新 Subgraph 端点
this.ERC20_SUBGRAPH = `https://api.studio.thegraph.com/query/<YOUR_ID>/my-test-token-sepolia/v0.0.1`;
```

然后在 `index.html` 中点击 "查询 ERC20 转账" 就能看到你自己代币的转账记录了！

---

## 🎯 完整流程对比

### 你之前做的（使用现有合约）：
```
Circle 的 USDC 合约 (已存在)
    ↓
部署 Subgraph 监听它
    ↓
查询 USDC 转账数据
```

### 现在要做的（部署自己的合约）：
```
部署你自己的 ERC20 合约
    ↓
更新 Subgraph 配置（改地址和区块号）
    ↓
重新部署 Subgraph
    ↓
查询你自己代币的转账数据
```

---

## ✅ 成功标志

当你能够：

1. ✅ 在 Remix 成功部署合约
2. ✅ 在 Etherscan 看到你的合约
3. ✅ 更新 Subgraph 配置
4. ✅ 重新部署 Subgraph 成功
5. ✅ Subgraph 同步完成
6. ✅ 在 GraphQL Playground 查询到你的转账记录
7. ✅ 在前端应用中显示你的转账数据

恭喜！你已经掌握了完整的 **智能合约 + Subgraph 索引 + 前端查询** 的全栈开发流程！🎉

---

## 💡 进阶玩法

### 1. 监听多个代币

在 `subgraph.yaml` 中添加多个 `dataSources`：

```yaml
dataSources:
  - kind: ethereum
    name: MyTestToken
    network: sepolia
    source:
      address: '0xYourToken1Address'
      abi: ERC20
      startBlock: 5577123

  - kind: ethereum
    name: AnotherToken
    network: sepolia
    source:
      address: '0xYourToken2Address'
      abi: ERC20
      startBlock: 5577456
```

### 2. 添加更多事件监听

除了 `Transfer` 事件，还可以监听：
- `Approval` 事件
- 自定义事件

### 3. 部署到主网

测试完成后，可以：
1. 在主网部署合约
2. 创建主网 Subgraph
3. 发布到去中心化网络

---

## 📞 需要帮助？

如果在部署过程中遇到问题：

1. **合约部署失败**：检查 MetaMask 是否在 Sepolia 网络
2. **Subgraph 部署失败**：确认地址和区块号正确
3. **查询返回空**：等待 Subgraph 同步，或检查是否有转账记录

---

祝你部署顺利！🚀
