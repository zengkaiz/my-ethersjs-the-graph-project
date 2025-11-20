// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title MyTestToken
 * @dev 简单的测试代币，用于 Subgraph 测试
 *
 * 特点：
 * - 任何人都可以铸造代币（仅用于测试）
 * - 总供应量无上限
 * - 完全兼容 ERC20 标准
 */
contract MyTestToken is ERC20 {

    constructor() ERC20("My Test Token", "MTT") {
        // 给部署者铸造初始供应量：1,000,000 个代币
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }

    /**
     * @dev 铸造新代币（任何人都可以调用，仅用于测试）
     * @param to 接收地址
     * @param amount 铸造数量
     */
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }

    /**
     * @dev 便捷函数：铸造指定数量的代币给自己
     * @param amount 铸造数量（不需要乘以 decimals）
     */
    function mintToMe(uint256 amount) public {
        _mint(msg.sender, amount * 10 ** decimals());
    }
}
