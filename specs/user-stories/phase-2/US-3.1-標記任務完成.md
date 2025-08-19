# US-3.1: 標記任務完成

## 基本資訊
- **Story ID**: US-3.1
- **Epic**: Epic 3 - 任務管理
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-2.2

## 使用者故事

**作為** 一位使用者  
**我希望** 透過點擊核取方塊來標記任務完成  
**以便** 我能追蹤我的進度

## 驗收標準

### 條件 1：基本完成功能
- **Given** 任務顯示在任何檢視中
- **When** 我點擊任務旁的核取方塊
- **Then** 核取方塊應顯示打勾記號，伴隨 300ms 動畫

### 條件 2：視覺狀態變化
- **Given** 任務被標記為完成
- **When** 狀態更新完成
- **Then** 應發生以下變化：
  - 任務文字應有刪除線
  - 任務透明度應降至 50%
  - 完成時間應被記錄

### 條件 3：立即儲存
- **Given** 任務被標記為完成
- **When** 狀態變更
- **Then** 完成狀態應立即儲存

### 條件 4：樂觀更新
- **Given** 使用者點擊核取方塊
- **When** UI 更新時
- **Then** 應實作樂觀 UI 更新（先顯示效果，再同步資料）

## 技術規格

### 實作要點
- 實作樂觀 UI 更新
- 使用 CSS 轉場實現平滑動畫
- 在資料模型中儲存完成時間戳

### 程式碼位置
- 任務項目：`src/renderer/components/TaskItem.tsx`
- 狀態管理：`src/renderer/context/TaskContext.tsx`
- 動畫樣式：`src/renderer/styles/animations.css`

### API 使用
```typescript
interface TaskItemProps {
  task: ToDoItem;
  onToggle: (id: string) => void;
}

// 完成狀態切換
const handleToggle = async (taskId: string) => {
  // 樂觀更新
  setTask(prev => ({
    ...prev,
    isCompleted: !prev.isCompleted,
    completedAt: new Date()
  }));
  
  // 同步到後端
  try {
    await window.api.toggleTask(taskId);
  } catch (error) {
    // 失敗時回滾
    setTask(prev => ({ ...prev, isCompleted: !prev.isCompleted }));
  }
};
```

## 測試案例

### 單元測試
1. 測試 TaskItem 元件渲染
2. 測試完成狀態切換邏輯
3. 測試動畫效果
4. 測試時間戳記錄

### 整合測試
1. 測試完整的任務完成流程
2. 測試樂觀更新功能
3. 測試資料持久化
4. 測試錯誤處理和回滾

### E2E 測試
1. 測試使用者完整的任務完成操作
2. 測試跨檢視的狀態同步
3. 測試動畫效果和使用者體驗

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (任務項目)
- 動畫規格：動畫規格：
  - 標記完成：checkbox 打勾動畫 300ms ease-out
  - 任務淡出：opacity 1→0.5, 300ms
  - 刪除線：width 0→100%, 200ms
  - 狀態切換：scale(0.8)→scale(1), 200ms bounce

## 完成定義
- [ ] 核取方塊點擊功能正常
- [ ] 視覺狀態變化正確
- [ ] 動畫效果流暢且符合設計規格
- [ ] 樂觀 UI 更新正常運作
- [ ] 資料持久化正確
- [ ] 完成時間正確記錄
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保動畫效能良好，不影響使用者體驗
- 實作適當的錯誤處理和回滾機制
- 確保無障礙功能，支援鍵盤操作
- 考慮觸控裝置上的使用者體驗