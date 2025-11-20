#!/bin/bash

# ERC20 Transfers Subgraph - 本地部署脚本

set -e

echo "🚀 开始部署 Subgraph 到本地 Graph Node..."
echo ""

# 配置
GRAPH_NODE=${GRAPH_NODE:-"http://localhost:8020/"}
IPFS_NODE=${IPFS_NODE:-"http://localhost:5001"}
SUBGRAPH_NAME=${SUBGRAPH_NAME:-"erc20-transfers-subgraph"}

# 检查 Graph Node 是否运行
echo "🔍 检查 Graph Node 连接..."
if ! curl -f -s $GRAPH_NODE > /dev/null; then
    echo "❌ 错误: 无法连接到 Graph Node ($GRAPH_NODE)"
    echo ""
    echo "请确保 Graph Node 正在运行："
    echo "  cd graph-node/docker"
    echo "  docker-compose up"
    exit 1
fi
echo "✅ Graph Node 连接成功"

# 检查 IPFS 是否运行
echo "🔍 检查 IPFS 连接..."
if ! curl -f -s $IPFS_NODE > /dev/null; then
    echo "⚠️  警告: 无法连接到 IPFS ($IPFS_NODE)"
    echo "将使用 Graph Node 的默认 IPFS"
fi

echo ""
echo "📦 步骤 1/6: 安装依赖..."
npm install

echo ""
echo "🔧 步骤 2/6: 生成代码..."
npm run codegen

echo ""
echo "🏗️  步骤 3/6: 构建 Subgraph..."
npm run build

echo ""
echo "🗑️  步骤 4/6: 删除旧版本（如果存在）..."
graph remove --node $GRAPH_NODE $SUBGRAPH_NAME 2>/dev/null || echo "   (没有旧版本)"

echo ""
echo "📝 步骤 5/6: 创建 Subgraph..."
graph create --node $GRAPH_NODE $SUBGRAPH_NAME

echo ""
echo "🚢 步骤 6/6: 部署 Subgraph..."
graph deploy --node $GRAPH_NODE --ipfs $IPFS_NODE $SUBGRAPH_NAME

echo ""
echo "✅ 部署完成！"
echo ""
echo "🌐 GraphQL Playground："
echo "   http://localhost:8000/subgraphs/name/$SUBGRAPH_NAME/graphql"
echo ""
echo "📊 试试这个查询："
echo ""
echo "   {"
echo "     transfers(first: 5, orderBy: timestamp, orderDirection: desc) {"
echo "       id"
echo "       from { id }"
echo "       to { id }"
echo "       value"
echo "       token { symbol }"
echo "     }"
echo "   }"

