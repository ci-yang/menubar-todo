# US-2.4: 顯示每月任務

## 基本資訊
- **Story ID**: US-2.4
- **Epic**: Epic 2 - 任務檢視
- **Phase**: Phase 1 (MVP)
- **優先級**: P1 (重要功能)
- **Story Points**: 3
- **相依性**: US-2.1

## 使用者故事

**作為** 一位使用者  
**我希望** 看到本月的所有任務  
**以便** 我能檢視較長期的承諾

## 驗收標準

### 條件 1：月份標題顯示
- **Given** 我選擇了每月檢視
- **When** 檢視載入時
- **Then** 我應看到目前月份和年份作為標題

### 條件 2：任務分組顯示
- **Given** 每月檢視已載入
- **When** 顯示任務時
- **Then** 我應看到：
  - 任務按週分組
  - 每個任務顯示：核取方塊、標題和日期
  - 已完成任務有刪除線

### 條件 3：空狀態處理
- **Given** 本月沒有任務
- **When** 檢視載入
- **Then** 應顯示空狀態，包含圖示和訊息

### 條件 4：效能考慮
- **Given** 月任務數量較多
- **When** 載入每月檢視
- **Then** 應考慮分頁顯示或虛擬捲動

## 技術規格

### 實作要點
- 考慮分頁功能以處理大量任務
- 最佳化渲染效能
- 正確處理月份邊界

### 程式碼位置
- 渲染程序：`src/renderer/components/MonthlyView.tsx`
- 空狀態：`src/renderer/components/EmptyState.tsx`
- 效能最佳化：`src/renderer/hooks/useVirtualScroll.ts`

### API 使用
```typescript
interface MonthlyViewProps {
  tasks: ToDoItem[];
  onTaskToggle: (id: string) => void;
}

// 月任務過濾
const monthTasks = tasks.filter(task => {
  const taskDate = new Date(task.dueDate);
  return isWithinMonth(taskDate, currentMonth);
});

// 按週分組
const groupedByWeek = groupBy(monthTasks, task => {
  const weekOfMonth = getWeekOfMonth(task.dueDate);
  return `Week ${weekOfMonth}`;
});
```

## 測試案例

### 單元測試
1. 測試月份計算邏輯
2. 測試任務分組功能
3. 測試空狀態處理
4. 測試效能最佳化

### 整合測試
1. 測試每月檢視完整渲染
2. 測試大量任務的效能
3. 測試跨月邊界處理
4. 測試空狀態顯示

### E2E 測試
1. 測試使用者完整的每月檢視體驗
2. 測試月間切換功能
3. 測試滿載任務時的使用者體驗

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (每月檢視和空狀態)
- 空狀態規格：空狀態規格：
  - 圖示：64x64px, 中央對齊
  - 標題：16px 粗體
  - 說明文字：14px 次要文字色
  - 動作按鈕：主色按鈕, 中央對齊
  - 整體對齊：垂直中央

## 完成定義
- [ ] 月份標題正確顯示
- [ ] 任務正確按週分組
- [ ] 空狀態正確顯示
- [ ] 效能符合要求
- [ ] 跨月邊界處理正確
- [ ] 大量任務時的效能最佳化
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 考慮使用虛擬捲動或懶載入技術
- 確保時區處理正確
- 實作適當的載入狀態指示
- 確保無障礙功能支援
- 設計直覺的空狀態介面