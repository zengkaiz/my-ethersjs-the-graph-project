/**
 * The Graph 服务封装 - 历史数据查询场景
 * 功能：ERC20转账记录、NFT持有者列表、DeFi协议历史数据
 */

class TheGraphService {
  constructor() {
    // 使用模拟数据模式（避免 CORS 问题）
    this.USE_MOCK_DATA = false; // 设置为 false 尝试真实查询

    // ⚠️ 重要：将下面的 YOUR_API_KEY 替换为你的 The Graph API Key
    // 获取地址：https://thegraph.com/studio/
    this.API_KEY = '6ff7bce19452cd5a12cc99a04f1fe27b';

    // The Graph Gateway 端点（使用 API Key 避免 CORS）
    // Uniswap V3 子图 ID
    this.UNISWAP_SUBGRAPH = `https://gateway-arbitrum.network.thegraph.com/api/${this.API_KEY}/subgraphs/id/5zvR82QoaXYFyDEKLZ9t6v9adgnptxYpKpSbxtgVENFV`;
    this.AAVE_SUBGRAPH = `https://gateway-arbitrum.network.thegraph.com/api/${this.API_KEY}/subgraphs/id/YOUR_AAVE_SUBGRAPH_ID`;

    // 如果需要查询其他子图，请在 https://thegraph.com/explorer 搜索并替换对应的 subgraph ID
    // 使用你自己部署的 Sepolia 测试网 ERC20 Subgraph（无需 API Key）
    // this.ERC20_SUBGRAPH = `https://api.studio.thegraph.com/query/1715990/erc-20-transfers-sepolia/v0.0.1`;
    // 自己部署的合约 MMT
    this.ERC20_SUBGRAPH = `https://api.studio.thegraph.com/query/1715990/erc-20-transfers-sepolia/v0.0.2`;
  }

  /**
   * 通用 GraphQL 查询方法
   * @param {string} endpoint - 子图 API 端点
   * @param {string} query - GraphQL 查询语句
   * @param {object} variables - 查询变量
   */
  async query(endpoint, query, variables = {}) {
    try {
      const requestBody = {
        query,
        variables
      };

      console.log('🔍 GraphQL 请求:', {
        endpoint,
        query: query.substring(0, 200) + '...',
        variables
      });

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      console.log('📦 GraphQL 响应:', data);

      if (data.errors) {
        console.error('❌ GraphQL 错误:', data.errors);
        throw new Error(data.errors[0].message);
      }

      return data.data;
    } catch (error) {
      throw new Error(`GraphQL 查询失败: ${error.message}`);
    }
  }

  /**
   * 查询某地址的 ERC20 转账记录
   * @param {string} address - 钱包地址
   * @param {number} first - 返回数量
   */
  async getERC20Transfers(address, first = 10) {
    // 检查是否配置了有效的子图 ID
    if (!this.ERC20_SUBGRAPH || this.ERC20_SUBGRAPH.includes('YOUR_ERC20_SUBGRAPH_ID')) {
      console.warn('⚠️ ERC20 子图未配置，使用模拟数据。请在 The Graph Explorer 中搜索合适的子图。');
      return this.getMockERC20Transfers(address);
    }

    const query = `
      query GetTransfers($address: String!, $first: Int!) {
        transfers(
          first: $first
          orderBy: timestamp
          orderDirection: desc
          where: {
            or: [
              { from: $address }
              { to: $address }
            ]
          }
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
          blockNumber
          token {
            id
            symbol
            name
            decimals
          }
          transaction {
            id
          }
        }
      }
    `;

    try {
      const data = await this.query(this.ERC20_SUBGRAPH, query, {
        address: address.toLowerCase(),
        first
      });

      return data.transfers.map(transfer => ({
        txHash: transfer.transaction.id,
        from: transfer.from.id,
        to: transfer.to.id,
        value: transfer.valueDecimal || this.formatTokenAmount(transfer.value, transfer.token.decimals),
        token: {
          symbol: transfer.token.symbol,
          name: transfer.token.name,
          address: transfer.token.id
        },
        timestamp: new Date(parseInt(transfer.timestamp) * 1000).toLocaleString(),
        type: transfer.from.id.toLowerCase() === address.toLowerCase() ? 'send' : 'receive'
      }));
    } catch (error) {
      console.error('ERC20 转账查询失败，使用模拟数据:', error);
      return this.getMockERC20Transfers(address);
    }
  }

  /**
   * 查询 Uniswap V3 的交易历史
   * @param {string} poolAddress - 池子地址（可选）
   * @param {number} first - 返回数量
   */
  async getUniswapSwaps(poolAddress = null, first = 10) {
    const whereClause = poolAddress
      ? `where: { pool: "${poolAddress.toLowerCase()}" }`
      : '';

    const query = `
      query GetSwaps($first: Int!) {
        swaps(
          first: $first
          orderBy: timestamp
          orderDirection: desc
          ${whereClause}
        ) {
          id
          timestamp
          sender
          recipient
          amount0
          amount1
          amountUSD
          pool {
            token0 {
              symbol
              name
            }
            token1 {
              symbol
              name
            }
          }
          transaction {
            id
          }
        }
      }
    `;

    try {
      const data = await this.query(this.UNISWAP_SUBGRAPH, query, { first });

      return data.swaps.map(swap => ({
        txHash: swap.transaction.id,
        timestamp: new Date(parseInt(swap.timestamp) * 1000).toLocaleString(),
        sender: swap.sender,
        recipient: swap.recipient,
        token0: swap.pool.token0.symbol,
        token1: swap.pool.token1.symbol,
        amount0: parseFloat(swap.amount0).toFixed(4),
        amount1: parseFloat(swap.amount1).toFixed(4),
        amountUSD: parseFloat(swap.amountUSD).toFixed(2)
      }));
    } catch (error) {
      console.error('Uniswap 交易查询失败，使用模拟数据:', error);
      return this.getMockUniswapSwaps();
    }
  }

  /**
   * 查询 Aave 协议的借贷历史
   * @param {string} userAddress - 用户地址（可选）
   * @param {number} first - 返回数量
   */
  async getAaveBorrows(userAddress = null, first = 10) {
    // 检查是否配置了有效的子图 ID
    if (!this.AAVE_SUBGRAPH || this.AAVE_SUBGRAPH.includes('YOUR_AAVE_SUBGRAPH_ID')) {
      console.warn('⚠️ Aave 子图未配置，使用模拟数据。请在 The Graph Explorer 中搜索 "aave v3" 并配置子图 ID。');
      return this.getMockAaveBorrows();
    }

    const whereClause = userAddress
      ? `where: { user: "${userAddress.toLowerCase()}" }`
      : '';

    const query = `
      query GetBorrows($first: Int!) {
        borrows(
          first: $first
          orderBy: timestamp
          orderDirection: desc
          ${whereClause}
        ) {
          id
          amount
          timestamp
          user {
            id
          }
          reserve {
            symbol
            name
          }
        }
      }
    `;

    try {
      const data = await this.query(this.AAVE_SUBGRAPH, query, { first });

      return data.borrows.map(borrow => ({
        id: borrow.id,
        user: borrow.user.id,
        amount: parseFloat(borrow.amount).toFixed(4),
        asset: borrow.reserve.symbol,
        assetName: borrow.reserve.name,
        timestamp: new Date(parseInt(borrow.timestamp) * 1000).toLocaleString()
      }));
    } catch (error) {
      console.error('Aave 借贷查询失败，使用模拟数据:', error);
      return this.getMockAaveBorrows();
    }
  }

  /**
   * 查询 NFT 持有者列表（使用通用 NFT 子图）
   * @param {string} contractAddress - NFT 合约地址
   * @param {number} first - 返回数量
   */
  async getNFTHolders(contractAddress, first = 10) {
    // 注意：需要使用支持 NFT 的子图，这里提供查询结构示例
    const query = `
      query GetNFTHolders($contract: String!, $first: Int!) {
        tokens(
          first: $first
          where: { contract: $contract }
          orderBy: tokenID
          orderDirection: asc
        ) {
          tokenID
          owner {
            id
          }
          tokenURI
        }
      }
    `;

    // 模拟数据（实际使用时需要连接真实的 NFT 子图）
    // return this.getMockNFTHolders(contractAddress);
  }

  /**
   * 格式化代币数量
   */
  formatTokenAmount(value, decimals) {
    const amount = parseFloat(value) / Math.pow(10, decimals);
    return amount.toFixed(4);
  }

  /**
   * 格式化地址
   */
  formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  // ========== 模拟数据方法（用于演示） ==========

  getMockERC20Transfers(address) {
    return [
      {
        txHash: '0x1234...5678',
        from: address,
        to: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        value: '100.0000',
        token: { symbol: 'USDT', name: 'Tether USD', address: '0xdac17f958d2ee523a2206206994597c13d831ec7' },
        timestamp: new Date(Date.now() - 3600000).toLocaleString(),
        type: 'send'
      },
      {
        txHash: '0xabcd...efgh',
        from: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        to: address,
        value: '50.5000',
        token: { symbol: 'USDC', name: 'USD Coin', address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' },
        timestamp: new Date(Date.now() - 7200000).toLocaleString(),
        type: 'receive'
      },
      {
        txHash: '0x9876...4321',
        from: address,
        to: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        value: '1.2345',
        token: { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x6b175474e89094c44da98b954eedeac495271d0f' },
        timestamp: new Date(Date.now() - 10800000).toLocaleString(),
        type: 'send'
      }
    ];
  }

  getMockUniswapSwaps() {
    return [
      {
        txHash: '0xswap1...1234',
        timestamp: new Date(Date.now() - 1800000).toLocaleString(),
        sender: '0x1234...5678',
        recipient: '0xabcd...efgh',
        token0: 'WETH',
        token1: 'USDC',
        amount0: '1.5000',
        amount1: '-2800.0000',
        amountUSD: '2800.00'
      },
      {
        txHash: '0xswap2...5678',
        timestamp: new Date(Date.now() - 3600000).toLocaleString(),
        sender: '0x5678...1234',
        recipient: '0xefgh...abcd',
        token0: 'USDT',
        token1: 'WETH',
        amount0: '5000.0000',
        amount1: '2.6800',
        amountUSD: '5000.00'
      }
    ];
  }

  getMockAaveBorrows() {
    return [
      {
        id: '0xborrow1...1234',
        user: '0x1234...5678',
        amount: '1000.0000',
        asset: 'USDC',
        assetName: 'USD Coin',
        timestamp: new Date(Date.now() - 7200000).toLocaleString()
      },
      {
        id: '0xborrow2...5678',
        user: '0x5678...1234',
        amount: '0.5000',
        asset: 'WETH',
        assetName: 'Wrapped Ether',
        timestamp: new Date(Date.now() - 14400000).toLocaleString()
      }
    ];
  }

  getMockNFTHolders(contractAddress) {
    return [
      {
        tokenID: '1',
        owner: '0x1234567890abcdef1234567890abcdef12345678',
        tokenURI: 'ipfs://QmExample1'
      },
      {
        tokenID: '2',
        owner: '0xabcdef1234567890abcdef1234567890abcdef12',
        tokenURI: 'ipfs://QmExample2'
      },
      {
        tokenID: '3',
        owner: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        tokenURI: 'ipfs://QmExample3'
      }
    ];
  }
}

// 导出实例
window.TheGraphService = TheGraphService;
