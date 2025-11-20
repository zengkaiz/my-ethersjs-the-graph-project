/**
 * Ethers.js 服务封装 - 实时操作场景
 * 功能：钱包余额查询、交易发送、交易监听
 */

class EthersService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.account = null;
  }

  /**
   * 刷新 provider 和 signer（解决网络切换问题）
   */
  async refreshProvider() {
    if (!window.ethereum) {
      throw new Error('请安装 MetaMask 钱包');
    }

    try {
      // 重新创建 provider 和 signer
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();

      // 更新账户地址
      const accounts = await window.ethereum.request({
        method: 'eth_accounts'
      });
      if (accounts.length > 0) {
        this.account = accounts[0];
      }
    } catch (error) {
      console.error('刷新 provider 失败:', error);
    }
  }

  /**
   * 连接 MetaMask 钱包
   */
  async connectWallet() {
    if (!window.ethereum) {
      throw new Error('请安装 MetaMask 钱包');
    }

    try {
      // 请求账户访问权限
      await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      // 创建 provider 和 signer
      await this.refreshProvider();

      return {
        account: this.account,
        network: await this.getNetwork()
      };
    } catch (error) {
      throw new Error(`连接钱包失败: ${error.message}`);
    }
  }

  /**
   * 获取当前网络信息
   */
  async getNetwork() {
    if (!this.provider) {
      throw new Error('请先连接钱包');
    }

    const network = await this.provider.getNetwork();
    return {
      chainId: Number(network.chainId),
      name: network.name
    };
  }

  /**
   * 查询钱包余额
   * @param {string} address - 钱包地址
   */
  async getBalance(address) {
    if (!this.provider) {
      throw new Error('请先连接钱包');
    }

    try {
      const balance = await this.provider.getBalance(address);
      return {
        wei: balance.toString(),
        eth: ethers.formatEther(balance)
      };
    } catch (error) {
      throw new Error(`查询余额失败: ${error.message}`);
    }
  }

  /**
   * 发送交易
   * @param {string} to - 接收地址
   * @param {string} amount - 金额（ETH）
   */
  async sendTransaction(to, amount) {
    if (!this.signer) {
      throw new Error('请先连接钱包');
    }

    try {
      // 发送交易
      const tx = await this.signer.sendTransaction({
        to: to,
        value: ethers.parseEther(amount)
      });

      return {
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: ethers.formatEther(tx.value),
        tx: tx
      };
    } catch (error) {
      throw new Error(`发送交易失败: ${error.message}`);
    }
  }

  /**
   * 发送 ERC20 代币
   * @param {string} tokenAddress - ERC20 代币合约地址
   * @param {string} to - 接收地址
   * @param {string} amount - 金额（代币数量）
   */
  async sendERC20(tokenAddress, to, amount) {
    if (!this.signer) {
      throw new Error('请先连接钱包');
    }

    try {
      // ERC20 ABI（只需要 transfer 和 decimals 方法）
      const erc20Abi = [
        'function transfer(address to, uint256 amount) public returns (bool)',
        'function decimals() public view returns (uint8)',
        'function symbol() public view returns (string)',
        'function balanceOf(address account) public view returns (uint256)'
      ];

      // 创建合约实例
      const tokenContract = new ethers.Contract(tokenAddress, erc20Abi, this.signer);

      // 获取代币精度
      const decimals = await tokenContract.decimals();
      const symbol = await tokenContract.symbol();

      // 检查余额
      const balance = await tokenContract.balanceOf(this.account);
      const parsedAmount = ethers.parseUnits(amount, decimals);

      if (balance < parsedAmount) {
        throw new Error(`余额不足。当前余额: ${ethers.formatUnits(balance, decimals)} ${symbol}`);
      }

      // 发送代币
      const tx = await tokenContract.transfer(to, parsedAmount);

      return {
        hash: tx.hash,
        from: tx.from,
        to: to,
        value: `${amount} ${symbol}`,
        tokenAddress: tokenAddress,
        tx: tx
      };
    } catch (error) {
      // 处理常见错误
      if (error.message.includes('insufficient funds')) {
        throw new Error('ETH 余额不足以支付 Gas 费用');
      } else if (error.message.includes('user rejected')) {
        throw new Error('用户取消了交易');
      } else {
        throw new Error(`发送 ERC20 代币失败: ${error.message}`);
      }
    }
  }

  /**
   * 监听交易的 pending 状态
   * @param {string} txHash - 交易哈希
   * @param {function} onUpdate - 状态更新回调
   */
  async waitForTransaction(txHash, onUpdate) {
    if (!this.provider) {
      throw new Error('请先连接钱包');
    }

    try {
      // 获取交易对象
      onUpdate({ status: 'pending', message: '交易已提交，等待打包...' });

      // 等待 1 个确认
      const receipt = await this.provider.waitForTransaction(txHash, 1);

      onUpdate({
        status: 'confirmed',
        confirmations: 1,
        message: '交易已确认（1个区块）',
        receipt: receipt
      });

      // 继续监听更多确认
      for (let i = 2; i <= 3; i++) {
        const txReceipt = await this.provider.waitForTransaction(txHash, i);
        onUpdate({
          status: 'confirmed',
          confirmations: i,
          message: `交易已确认（${i}个区块）`,
          receipt: txReceipt
        });
      }

      return receipt;
    } catch (error) {
      onUpdate({
        status: 'failed',
        message: `交易失败: ${error.message}`
      });
      throw error;
    }
  }

  /**
   * 监听新区块
   * @param {function} callback - 新区块回调
   */
  async watchBlocks(callback) {
    if (!this.provider) {
      throw new Error('请先连接钱包');
    }

    this.provider.on('block', async (blockNumber) => {
      const block = await this.provider.getBlock(blockNumber);
      callback({
        number: blockNumber,
        timestamp: block.timestamp,
        transactions: block.transactions.length,
        hash: block.hash
      });
    });
  }

  /**
   * 监听 pending 交易
   * @param {function} callback - pending 交易回调
   */
  async watchPendingTransactions(callback) {
    if (!this.provider) {
      throw new Error('请先连接钱包');
    }

    // 注意：pending 交易监听在某些网络上可能不可用
    this.provider.on('pending', (txHash) => {
      callback({ txHash, status: 'pending' });
    });
  }

  /**
   * 停止所有监听
   */
  stopWatching() {
    if (this.provider) {
      this.provider.removeAllListeners();
    }
  }

  /**
   * 切换网络
   * @param {string} chainId - 链 ID（十六进制）
   */
  async switchNetwork(chainId) {
    if (!window.ethereum) {
      throw new Error('请安装 MetaMask 钱包');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainId }],
      });
    } catch (error) {
      throw new Error(`切换网络失败: ${error.message}`);
    }
  }

  /**
   * 格式化地址（显示前6位和后4位）
   */
  formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  /**
   * 获取 Gas 价格
   */
  async getGasPrice() {
    if (!this.provider) {
      throw new Error('请先连接钱包');
    }

    const feeData = await this.provider.getFeeData();
    return {
      gasPrice: feeData.gasPrice ? ethers.formatUnits(feeData.gasPrice, 'gwei') : null,
      maxFeePerGas: feeData.maxFeePerGas ? ethers.formatUnits(feeData.maxFeePerGas, 'gwei') : null,
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas ? ethers.formatUnits(feeData.maxPriorityFeePerGas, 'gwei') : null
    };
  }
}

// 导出实例
window.EthersService = EthersService;
