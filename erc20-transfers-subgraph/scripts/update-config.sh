#!/bin/bash

# 配置更新脚本 - 快速更新 subgraph.yaml 中的关键参数

set -e

echo "⚙️  Subgraph 配置更新工具"
echo ""

# 读取当前配置
CURRENT_NETWORK=$(grep "network:" subgraph.yaml | head -1 | awk '{print $2}' | tr -d ' ')
CURRENT_ADDRESS=$(grep "address:" subgraph.yaml | head -1 | awk '{print $2}' | tr -d '"' | tr -d ' ')
CURRENT_START_BLOCK=$(grep "startBlock:" subgraph.yaml | head -1 | awk '{print $2}' | tr -d ' ')

echo "当前配置："
echo "  网络: $CURRENT_NETWORK"
echo "  合约地址: $CURRENT_ADDRESS"
echo "  起始区块: $CURRENT_START_BLOCK"
echo ""

# 询问是否更新网络
read -p "是否更新网络? (y/n, 回车跳过): " UPDATE_NETWORK
if [ "$UPDATE_NETWORK" = "y" ]; then
    echo ""
    echo "可用网络："
    echo "  1) mainnet (以太坊主网)"
    echo "  2) sepolia (Sepolia 测试网)"
    echo "  3) goerli (Goerli 测试网)"
    echo "  4) polygon (Polygon 主网)"
    echo "  5) mumbai (Polygon 测试网)"
    echo "  6) arbitrum-one (Arbitrum One)"
    echo "  7) optimism (Optimism)"
    echo "  8) 自定义"
    echo ""
    read -p "选择网络 (1-8): " NETWORK_CHOICE
    
    case $NETWORK_CHOICE in
        1) NEW_NETWORK="mainnet" ;;
        2) NEW_NETWORK="sepolia" ;;
        3) NEW_NETWORK="goerli" ;;
        4) NEW_NETWORK="polygon" ;;
        5) NEW_NETWORK="mumbai" ;;
        6) NEW_NETWORK="arbitrum-one" ;;
        7) NEW_NETWORK="optimism" ;;
        8) read -p "输入网络名称: " NEW_NETWORK ;;
        *) NEW_NETWORK=$CURRENT_NETWORK ;;
    esac
    
    sed -i.bak "s/network: $CURRENT_NETWORK/network: $NEW_NETWORK/" subgraph.yaml
    echo "✅ 网络已更新为: $NEW_NETWORK"
fi

# 询问是否更新合约地址
read -p "是否更新合约地址? (y/n, 回车跳过): " UPDATE_ADDRESS
if [ "$UPDATE_ADDRESS" = "y" ]; then
    read -p "输入新的合约地址: " NEW_ADDRESS
    sed -i.bak "s/address: \"$CURRENT_ADDRESS\"/address: \"$NEW_ADDRESS\"/" subgraph.yaml
    echo "✅ 合约地址已更新为: $NEW_ADDRESS"
fi

# 询问是否更新起始区块
read -p "是否更新起始区块? (y/n, 回车跳过): " UPDATE_START_BLOCK
if [ "$UPDATE_START_BLOCK" = "y" ]; then
    read -p "输入新的起始区块号: " NEW_START_BLOCK
    sed -i.bak "s/startBlock: $CURRENT_START_BLOCK/startBlock: $NEW_START_BLOCK/" subgraph.yaml
    echo "✅ 起始区块已更新为: $NEW_START_BLOCK"
fi

# 删除备份文件
rm -f subgraph.yaml.bak

echo ""
echo "✅ 配置更新完成！"
echo ""
echo "更新后的配置："
cat subgraph.yaml | grep -A 3 "dataSources:"
echo ""
echo "💡 提示: 运行以下命令重新部署："
echo "   npm run codegen && npm run build && npm run deploy"

