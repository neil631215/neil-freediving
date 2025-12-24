#!/bin/bash

# Neil Freediving 自動備份到 GitHub 腳本
# 此腳本會自動提交所有變更並推送到 GitHub

set -e  # 遇到錯誤立即停止

# 顏色定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Neil Freediving GitHub 自動備份${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# 切換到專案目錄
cd /home/ubuntu/neil_freediving_restored

# 檢查是否有 Git 儲存庫
if [ ! -d ".git" ]; then
    echo -e "${RED}❌ 錯誤：此目錄不是 Git 儲存庫${NC}"
    exit 1
fi

# 檢查是否有遠端儲存庫
if ! git remote get-url origin > /dev/null 2>&1; then
    echo -e "${RED}❌ 錯誤：尚未設定 GitHub 遠端儲存庫${NC}"
    echo -e "${YELLOW}請先執行：git remote add origin <your-github-repo-url>${NC}"
    exit 1
fi

# 顯示當前狀態
echo -e "${YELLOW}📊 檢查變更狀態...${NC}"
git status --short

# 檢查是否有變更
if [ -z "$(git status --porcelain)" ]; then
    echo -e "${GREEN}✅ 沒有需要提交的變更${NC}"
    exit 0
fi

# 添加所有變更
echo -e "${YELLOW}📦 添加所有變更...${NC}"
git add .

# 建立提交訊息（使用時間戳記）
COMMIT_MESSAGE="Auto backup: $(date '+%Y-%m-%d %H:%M:%S')"
echo -e "${YELLOW}💾 建立提交：${COMMIT_MESSAGE}${NC}"
git commit -m "$COMMIT_MESSAGE"

# 推送到 GitHub
echo -e "${YELLOW}🚀 推送到 GitHub...${NC}"
if git push origin main; then
    echo ""
    echo -e "${GREEN}✅ 成功備份到 GitHub！${NC}"
    echo -e "${GREEN}   提交訊息：${COMMIT_MESSAGE}${NC}"
    echo -e "${GREEN}   遠端儲存庫：$(git remote get-url origin)${NC}"
else
    echo ""
    echo -e "${RED}❌ 推送失敗${NC}"
    echo -e "${YELLOW}可能的原因：${NC}"
    echo -e "  1. 網路連線問題"
    echo -e "  2. GitHub 認證失敗"
    echo -e "  3. 遠端儲存庫不存在"
    echo -e "  4. 分支名稱錯誤（請確認是 'main' 或 'master'）"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================${NC}"
