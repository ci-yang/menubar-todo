# US-2.2: 顯示每日任務

## 基本資訊
- **Story ID**: US-2.2
- **Epic**: Epic 2 - 任務檢視
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-4.1

## 使用者故事

**身為** 使用者  
**我想要** 在主視窗看到今日所有任務  
**以便** 專注於當天需要完成的事項

## 驗收標準

### 條件 1：日期標題顯示
- **Given** 我選擇了每日檢視
- **When** 檢視載入時
- **Then** 我應看到今天的日期作為標題（格式：「今天 - 1月8日」）

### 條件 2：任務分組顯示
- **Given** 每日檢視已載入
- **When** 顯示任務時
- **Then** 我應看到：
  - 今天到期的任務群組在一起
  - 逾期任務在獨立的「逾期」區塊
  - 任務排序：未完成優先，然後按到期時間排序

### 條件 3：任務資訊顯示
- **Given** 任務顯示在每日檢視
- **When** 我查看每個任務
- **Then** 每個任務應顯示：
  - 核取方塊
  - 任務標題
  - 時間（如有設定）

### 條件 4：已完成任務顯示
- **Given** 任務已標記為完成
- **When** 在每日檢視中顯示
- **Then** 已完成任務應有刪除線和降低的透明度

## 技術規格

### 實作要點
- 使用系統地區設定進行日期格式化
- 實作有效率的排序演算法
- 快取今日任務以提升效能
- 正確處理時區問題

### 程式碼位置
- 渲染程序：`src/renderer/components/DailyView.tsx`
- 任務項目：`src/renderer/components/TaskItem.tsx`
- 資料處理：`src/renderer/utils/taskFilters.ts`

### API 使用
```typescript
interface DailyViewProps {
  tasks: ToDoItem[];
  onTaskToggle: (id: string) => void;
}

// 任務過濾和排序
const todayTasks = tasks.filter(task => 
  isToday(task.dueDate) && !task.isCompleted
);

const overdueTasks = tasks.filter(task => 
  isPast(task.dueDate) && !task.isCompleted
);

const sortedTasks = sortBy(todayTasks, ['isCompleted', 'dueDate']);
```

## 測試案例

### 單元測試
1. 測試日期格式化功能
2. 測試任務過濾邏輯
3. 測試排序演算法
4. 測試任務狀態顯示

### 整合測試
1. 測試每日檢視完整渲染
2. 測試任務資料載入
3. 測試逾期任務分組
4. 測試完成狀態切換

### E2E 測試
1. 測試使用者完整的每日檢視體驗
2. 測試不同時間點的任務顯示
3. 測試跨日期的任務更新

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (每日檢視)
- 任務項目規格：
  - 高度：48px (最小高度), 64px (包含備註)
  - 內距：12px 左右, 8px 上下
  - 核取方塊：20x20px, 左邊界 12px
  - 任務文字：14px, -apple-system 字體
  - 時間文字：12px, 次要文字色
  - 分隔線：1px, 邊框色
  - Hover 狀態：背景色加深 5%

## 完成定義
- [ ] 日期標題正確顯示
- [ ] 任務正確分組和排序
- [ ] 任務資訊完整顯示
- [ ] 已完成任務視覺狀態正確
- [ ] 逾期任務正確標示
- [ ] 效能符合要求（< 200ms 載入時間）
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保時區處理正確，特別是跨日期邊界時
- 考慮效能最佳化，特別是大量任務時
- 實作適當的載入狀態指示
- 確保無障礙功能，支援螢幕閱讀器
- 處理空狀態，當沒有今日任務時