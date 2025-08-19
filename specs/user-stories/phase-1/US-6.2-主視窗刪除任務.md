# US-6.2: 刪除任務

## 基本資訊
- **Story ID**: US-6.2
- **Epic**: Epic 6 - 進階任務管理
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 3
- **相依性**: US-6.1

## 使用者故事

**身為** 使用者  
**我想要** 刪除不再需要的任務  
**以保持** 任務列表整潔

## 驗收標準

### 條件 1：刪除觸發
- **Given** 任務存在於主視窗中
- **When** 我點擊刪除按鈕（垃圾桶圖示）
- **Then** 應顯示確認對話框

### 條件 2：刪除確認
- **Given** 刪除確認對話框已顯示
- **When** 我確認刪除
- **Then** 應該：
  - 以動畫效果刪除任務（淡出動畫 300ms）
  - 從所有檢視中移除任務
  - 顯示撤銷選項 5 秒鐘

### 條件 3：取消刪除
- **Given** 刪除確認對話框已顯示
- **When** 我取消刪除
- **Then** 任務應保持不變

### 條件 4：撤銷刪除
- **Given** 任務已被刪除且撤銷選項可見
- **When** 我點擊「撤銷」
- **Then** 任務應恢復到原位置

## 技術規格

### 實作要點
- 實作軟刪除機制以支援撤銷功能
- 添加淡出動畫效果（300ms）
- 撤銷選項在 5 秒後自動消失

### 程式碼位置
- 刪除確認對話框：`src/renderer/components/DeleteConfirmDialog.tsx`
- 撤銷通知：`src/renderer/components/UndoNotification.tsx`
- 任務刪除服務：`src/main/services/TaskService.ts`

### API 使用
```typescript
interface DeleteTaskOptions {
  taskId: string;
  softDelete?: boolean;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onDelete }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showUndoNotification, setShowUndoNotification] = useState(false);

  const handleDelete = async () => {
    await taskService.deleteTask(task.id, { softDelete: true });
    setShowDeleteConfirm(false);
    setShowUndoNotification(true);
    
    // 5秒後永久刪除
    setTimeout(() => {
      taskService.permanentDelete(task.id);
      setShowUndoNotification(false);
    }, 5000);
  };

  const handleUndo = async () => {
    await taskService.restoreTask(task.id);
    setShowUndoNotification(false);
  };
};
```

## 測試案例

### 單元測試
1. 測試刪除確認對話框顯示
2. 測試軟刪除功能
3. 測試撤銷機制
4. 測試動畫效果

### 整合測試
1. 測試完整的刪除流程
2. 測試跨檢視的任務移除
3. 測試撤銷後的任務恢復
4. 測試永久刪除時機

### E2E 測試
1. 測試使用者完整的刪除任務體驗
2. 測試刪除確認和取消流程
3. 測試撤銷功能的時機限制
4. 測試刪除後清單的更新

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (任務動作區域)
- 確認對話框規格：
  - 尺寸：400px 寬
  - 標題：16px 粗體
  - 說明文字：14px 正常
  - 按鈕：取消 (次要) 和 刪除 (危險/紅色)
  - 動畫：shake 動畫提示重要性
- 通知樣式規格：
  - 位置：右上角
  - 尺寸：最大 320px 寬
  - 背景：成功(綠色), 錯誤(紅色)
  - 自動消失：3秒
  - 動畫：slide-in-right + fade-in

## 完成定義
- [ ] 刪除按鈕正確觸發確認對話框
- [ ] 確認對話框正確顯示和運作
- [ ] 刪除動畫效果流暢
- [ ] 任務從所有檢視中正確移除
- [ ] 撤銷選項正確顯示 5 秒
- [ ] 撤銷功能正確恢復任務
- [ ] 永久刪除在適當時機執行
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保刪除操作的可存取性
- 提供清晰的視覺回饋和確認訊息
- 處理網路延遲對刪除操作的影響
- 考慮批次刪除的未來需求
- 確保軟刪除不影響應用程式效能