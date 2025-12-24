# GitHub 整合使用指南

本文件說明如何使用 Neil Freediving 專案的 GitHub 整合功能。

---

## 📋 目錄

1. [快速開始](#快速開始)
2. [設定 GitHub 儲存庫](#設定-github-儲存庫)
3. [推送程式碼到 GitHub](#推送程式碼到-github)
4. [使用自動備份腳本](#使用自動備份腳本)
5. [常見問題](#常見問題)

---

## 快速開始

### 前置條件

- ✅ Git 儲存庫已初始化
- ✅ .gitignore 檔案已設定
- ✅ 自動備份腳本已建立
- ⏳ 需要 GitHub 帳號和儲存庫

---

## 設定 GitHub 儲存庫

### 方法 1：使用 GitHub CLI（推薦）

GitHub CLI (`gh`) 已預裝在 Manus 環境中，這是最簡單的方法。

```bash
# 1. 登入 GitHub
gh auth login

# 按照提示選擇：
# - What account do you want to log into? → GitHub.com
# - What is your preferred protocol for Git operations? → HTTPS
# - Authenticate Git with your GitHub credentials? → Yes
# - How would you like to authenticate? → Login with a web browser
# 
# 複製顯示的一次性代碼，然後按 Enter 開啟瀏覽器完成認證

# 2. 建立新的 GitHub 儲存庫並設定遠端
cd /home/ubuntu/neil_freediving_restored
gh repo create neil-freediving --public --source=. --remote=origin

# 或者，如果您想要私人儲存庫
gh repo create neil-freediving --private --source=. --remote=origin
```

### 方法 2：手動設定（使用現有儲存庫）

如果您已經在 GitHub 上建立了儲存庫：

```bash
cd /home/ubuntu/neil_freediving_restored

# 添加遠端儲存庫
git remote add origin https://github.com/your-username/neil-freediving.git

# 驗證遠端設定
git remote -v
```

---

## 推送程式碼到 GitHub

### 首次推送

```bash
cd /home/ubuntu/neil_freediving_restored

# 1. 查看將要提交的檔案
git status

# 2. 添加所有檔案
git add .

# 3. 建立初始提交
git commit -m "Initial commit: Neil Freediving website v2.0"

# 4. 推送到 GitHub（首次需要設定上游分支）
git push -u origin main

# 如果您的預設分支是 master 而非 main
# git push -u origin master
```

### 後續推送

```bash
# 添加變更
git add .

# 建立提交
git commit -m "Update: 描述您的變更"

# 推送到 GitHub
git push
```

---

## 使用自動備份腳本

自動備份腳本 (`scripts/auto_backup_github.sh`) 會自動執行以下操作：
1. 檢查是否有變更
2. 添加所有變更
3. 建立帶有時間戳記的提交
4. 推送到 GitHub

### 執行自動備份

```bash
cd /home/ubuntu/neil_freediving_restored
./scripts/auto_backup_github.sh
```

**預期輸出**：
```
========================================
Neil Freediving GitHub 自動備份
========================================

📊 檢查變更狀態...
 M client/src/pages/Home.tsx
 M server/routers.ts

📦 添加所有變更...
💾 建立提交：Auto backup: 2025-12-17 22:30:15
🚀 推送到 GitHub...

✅ 成功備份到 GitHub！
   提交訊息：Auto backup: 2025-12-17 22:30:15
   遠端儲存庫：https://github.com/your-username/neil-freediving.git

========================================
```

### 設定定期自動備份（選用）

如果您想要定期自動備份，可以使用 cron job：

```bash
# 編輯 crontab
crontab -e

# 添加以下行（每天凌晨 2 點自動備份）
0 2 * * * /home/ubuntu/neil_freediving_restored/scripts/auto_backup_github.sh >> /home/ubuntu/backup.log 2>&1

# 或者每 6 小時備份一次
0 */6 * * * /home/ubuntu/neil_freediving_restored/scripts/auto_backup_github.sh >> /home/ubuntu/backup.log 2>&1
```

---

## 常見問題

### Q1: 推送時出現「Permission denied」錯誤

**原因**：GitHub 認證失敗。

**解決方法**：
```bash
# 重新登入 GitHub CLI
gh auth login

# 或者使用 Personal Access Token
# 1. 前往 GitHub Settings → Developer settings → Personal access tokens
# 2. 生成新的 token（勾選 repo 權限）
# 3. 使用 token 作為密碼推送
```

### Q2: 推送時出現「fatal: 'origin' does not appear to be a git repository」

**原因**：尚未設定遠端儲存庫。

**解決方法**：
```bash
git remote add origin https://github.com/your-username/neil-freediving.git
```

### Q3: 推送時出現「Updates were rejected because the remote contains work」

**原因**：遠端儲存庫有本地沒有的提交。

**解決方法**：
```bash
# 先拉取遠端變更
git pull origin main --rebase

# 然後再推送
git push origin main
```

### Q4: 如何更改遠端儲存庫 URL？

```bash
# 查看當前遠端 URL
git remote -v

# 更改遠端 URL
git remote set-url origin https://github.com/new-username/new-repo.git

# 驗證變更
git remote -v
```

### Q5: 如何查看提交歷史？

```bash
# 查看提交歷史
git log --oneline --graph --all

# 查看最近 10 筆提交
git log --oneline -10

# 查看特定檔案的變更歷史
git log --follow -- path/to/file
```

### Q6: 不小心提交了敏感資訊怎麼辦？

**立即行動**：
```bash
# 1. 從 Git 歷史中移除敏感檔案
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch path/to/sensitive/file" \
  --prune-empty --tag-name-filter cat -- --all

# 2. 強制推送（警告：這會重寫歷史）
git push origin --force --all

# 3. 立即更改洩露的密碼或金鑰
```

**預防措施**：
- 確保 `.env` 檔案在 `.gitignore` 中
- 使用環境變數而非硬編碼敏感資訊
- 定期檢查 `git status` 確認不會提交敏感檔案

---

## 最佳實踐

### 提交訊息規範

建議使用清晰的提交訊息格式：

```
類型: 簡短描述

詳細說明（選用）
```

**類型範例**：
- `feat`: 新功能
- `fix`: 錯誤修復
- `docs`: 文件更新
- `style`: 程式碼格式調整
- `refactor`: 程式碼重構
- `test`: 測試相關
- `chore`: 維護任務

**範例**：
```bash
git commit -m "feat: 新增部落格文章「自由潛水新手完全指南」"
git commit -m "fix: 修復課程頁面圖片顯示問題"
git commit -m "docs: 更新 README 安裝說明"
```

### 分支策略

建議使用簡單的分支策略：

```bash
# 主分支（生產環境）
main

# 開發分支
git checkout -b development

# 功能分支
git checkout -b feature/new-blog-post
git checkout -b fix/image-display-bug
```

### 定期備份

建議至少每週執行一次手動備份：

```bash
# 每週日執行
./scripts/auto_backup_github.sh
```

---

## 相關資源

- [GitHub 官方文件](https://docs.github.com/)
- [GitHub CLI 文件](https://cli.github.com/manual/)
- [Git 官方文件](https://git-scm.com/doc)
- [Pro Git 書籍（中文版）](https://git-scm.com/book/zh-tw/v2)

---

## 技術支援

如果遇到問題，請：

1. 查看本文件的「常見問題」章節
2. 檢查 Git 和 GitHub CLI 的版本
3. 查看錯誤訊息並搜尋解決方案
4. 聯絡技術支援

**聯絡資訊**：
- Email: neil.freediving@example.com
- LINE: @neilfreediving

---

**最後更新**: 2025年12月17日  
**版本**: 1.0
