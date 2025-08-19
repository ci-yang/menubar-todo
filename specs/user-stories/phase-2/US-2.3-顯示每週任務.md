# US-2.3: 顯示每週任務

## 基本資訊
- **Story ID**: US-2.3
- **Epic**: Epic 2 - 任務檢視
- **Phase**: Phase 1 (MVP)
- **優先級**: P1 (重要功能)
- **Story Points**: 3
- **相依性**: US-2.1

## 使用者故事

**作為** 一位使用者  
**我希望** 看到本週的所有任務  
**以便** 我能有效規劃我的週程

## 驗收標準

### 條件 1：週期標題顯示
- **Given** 我選擇了每週檢視
- **When** 檢視載入時
- **Then** 我應看到週期日期範圍作為標題（例如：「本週 - 1月6-12日」）

### 條件 2：任務分組顯示
- **Given** 每週檢視已載入
- **When** 顯示任務時
- **Then** 我應看到：
  - 任務按日期分組
  - 每個任務顯示：核取方塊、標題和日期名稱
  - 已完成任務有刪除線

### 條件 3：週開始日設定
- **Given** 系統設定
- **When** 顯示每週檢視
- **Then** 週應從週一開始（可在設定中調整）

### 條件 4：任務排序
- **Given** 週任務已載入
- **When** 顯示任務清單
- **Then** 任務應依日期順序排列

## 技術規格

### 實作要點
- 週開始日應可設定
- 有效率地按日期分組任務
- 處理跨週邊界的任務

### 程式碼位置
- 渲染程序：`src/renderer/components/WeeklyView.tsx`
- 日期工具：`src/renderer/utils/dateUtils.ts`
- 設定管理：`src/renderer/context/SettingsContext.tsx`

### API 使用
```typescript
interface WeeklyViewProps {
  tasks: ToDoItem[];
  weekStartDay: 0 | 1; // 0=Sunday, 1=Monday
  onTaskToggle: (id: string) => void;
}

// 週任務過濾
const weekTasks = tasks.filter(task => {
  const taskDate = new Date(task.dueDate);
  return isWithinWeek(taskDate, currentWeek, weekStartDay);
});

// 按日期分組
const groupedTasks = groupBy(weekTasks, task => 
  format(task.dueDate, 'yyyy-MM-dd')
);
```

## 測試案例

### 單元測試
1. 測試週期計算邏輯
2. 測試任務分組功能
3. 測試週開始日設定
4. 測試日期格式化

### 整合測試
1. 測試每週檢視完整渲染
2. 測試任務資料載入
3. 測試跨週邊界處理
4. 測試設定變更響應

### E2E 測試
1. 測試使用者完整的每週檢視體驗
2. 測試週間切換功能
3. 測試不同週開始日設定

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (每週檢視)
- 分組元件規格：分組列表規格：
  - 分組標題：16px 粗體, 上下間距 12px
  - 分組間距：24px
  - 分組分隔線：1px 邊框色
  - 展開/收合動畫：height 動畫 200ms
  - 空分組：顯示「無任務」提示

## 完成定義
- [ ] 週期標題正確顯示
- [ ] 任務正確按日期分組
- [ ] 週開始日設定功能正常
- [ ] 任務排序正確
- [ ] 跨週邊界處理正確
- [ ] 效能符合要求
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保時區處理正確
- 考慮不同地區的週開始日慣例
- 實作適當的空狀態處理
- 確保無障礙功能支援
- 最佳化大量任務時的效能