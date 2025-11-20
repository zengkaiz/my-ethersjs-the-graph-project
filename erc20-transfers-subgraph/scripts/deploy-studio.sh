#!/bin/bash

# ERC20 Transfers Subgraph - Studio 部署脚本

set -e

echo "🚀 开始部署 Subgraph 到 The Graph Studio..."
echo ""

# 检查是否设置了部署密钥
if [ -z "$GRAPH_DEPLOY_KEY" ]; then
    echo "❌ 错误: 未设置 GRAPH_DEPLOY_KEY 环境变量"
    echo "请先设置: export GRAPH_DEPLOY_KEY=your_key"
    exit 1
fi

# 检查是否设置了 Subgraph 名称
SUBGRAPH_NAME=${SUBGRAPH_NAME:-"erc20-transfers"}

echo "📦 步骤 1/5: 安装依赖..."
npm install

echo ""
echo "🔧 步骤 2/5: 生成代码..."
npm run codegen

echo ""
echo "🏗️  步骤 3/5: 构建 Subgraph..."
npm run build

echo ""
echo "🔐 步骤 4/5: 认证..."
graph auth --studio $GRAPH_DEPLOY_KEY

echo ""
echo "🚢 步骤 5/5: 部署到 Studio..."
graph deploy --studio $SUBGRAPH_NAME

echo ""
echo "✅ 部署完成！"
echo ""
echo "🌐 访问你的 Subgraph："
echo "   https://thegraph.com/studio/subgraph/$SUBGRAPH_NAME/"
echo ""
echo "📊 查询端点将在部署完成后显示"

