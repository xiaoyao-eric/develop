#!/bin/bash
# Open Design 启动脚本
# 启动 daemon 服务并连接到 Claude Code

export PATH="/opt/homebrew/opt/node@24/bin:$PATH"

OD_DIR="/Users/xiaoyao/open-design"
DAEMON="$OD_DIR/apps/daemon/dist/cli.js"

echo "🚀 启动 Open Design daemon..."
cd "$OD_DIR"
node "$DAEMON" --port 7456 --no-open
