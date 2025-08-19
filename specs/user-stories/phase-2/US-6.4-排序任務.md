# US-6.4: 排序任務

## 基本資訊
- **Story ID**: US-6.4
- **Epic**: Epic 6 - 進階任務管理
- **Phase**: Phase 2 (進階功能)
- **優先級**: P2 (希望有的功能)
- **Story Points**: 2
- **相依性**: US-4.1

## 使用者故事

**作為** 一位使用者  
**我希望** 按不同標準排序任務  
**以便** 根據我的偏好來組織任務

## 驗收標準

### 條件 1：排序選項
- **Given** 任務顯示在主視窗中
- **When** 我從下拉選單選擇排序選項
- **Then** 任務應按以下標準重新排序：
  - 到期日（預設）
  - 標題（字母順序）
  - 優先順序（逾期 > 今天 > 未來）
  - 創建日期

### 條件 2：排序動畫
- **Given** 我選擇了新的排序標準
- **When** 任務重新排序
- **Then** 應顯示平滑的重新排序動畫

### 條件 3：排序偏好記憶
- **Given** 我設定了排序偏好
- **When** 我重新開啟應用程式
- **Then** 應記住並套用我的排序偏好

### 條件 4：升序降序切換
- **Given** 選擇了排序標準
- **When** 我再次點擊相同的排序選項
- **Then** 排序順序應在升序和降序間切換

## 技術規格

### 實作要點
- 實作穩定排序演算法
- 為重新排序添加動畫效果以提升使用者體驗
- 將排序偏好儲存在使用者設定中

### 程式碼位置
- 排序選單：`src/renderer/components/SortDropdown.tsx`
- 排序邏輯：`src/renderer/utils/taskSorting.ts`
- 排序動畫：`src/renderer/components/AnimatedTaskList.tsx`

### API 使用
```typescript
type SortCriteria = 'dueDate' | 'title' | 'priority' | 'createdAt';
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  criteria: SortCriteria;
  direction: SortDirection;
}

const useTaskSorting = (tasks: ToDoItem[]) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    criteria: 'dueDate',
    direction: 'asc'
  });

  const sortedTasks = useMemo(() => {
    return sortTasks(tasks, sortConfig);
  }, [tasks, sortConfig]);

  const handleSort = (criteria: SortCriteria) => {
    setSortConfig(prev => ({
      criteria,
      direction: prev.criteria === criteria && prev.direction === 'asc' 
        ? 'desc' 
        : 'asc'
    }));
  };

  return {
    sortedTasks,
    sortConfig,
    handleSort
  };
};

const sortTasks = (tasks: ToDoItem[], config: SortConfig): ToDoItem[] => {
  const { criteria, direction } = config;
  
  const sortedArray = [...tasks].sort((a, b) => {
    let comparison = 0;
    
    switch (criteria) {
      case 'dueDate':
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        break;
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'priority':
        comparison = getPriorityValue(a) - getPriorityValue(b);
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }
    
    return direction === 'desc' ? -comparison : comparison;
  });
  
  return sortedArray;
};

const getPriorityValue = (task: ToDoItem): number => {
  const today = new Date().toDateString();
  const taskDate = new Date(task.dueDate).toDateString();
  
  if (new Date(task.dueDate) < new Date(today)) return 1; // 逾期
  if (taskDate === today) return 2; // 今天
  return 3; // 未來
};
```

## 測試案例

### 單元測試
1. 測試各種排序標準的正確性
2. 測試升序和降序排序
3. 測試排序演算法的穩定性
4. 測試優先順序計算邏輯

### 整合測試
1. 測試排序與任務清單的整合
2. 測試排序偏好的持久化
3. 測試排序動畫效果
4. 測試排序與篩選的組合使用

### E2E 測試
1. 測試使用者完整的排序體驗
2. 測試各種排序選項的切換
3. 測試排序偏好的記憶功能
4. 測試排序動畫的流暢性

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (工具列區域)
- 下拉選單：下拉選單規格：
  - 觸發器：高度 36px, 右側箭頭
  - 選單：最大高度 200px, 滾動
  - 選項：高度 32px, hover 背景
  - 分隔線：1px 邊框色
  - 動畫：slide-down 150ms
- 動畫效果：動畫規格：
  - 標記完成：checkbox 打勾動畫 300ms ease-out
  - 任務淡出：opacity 1→0.5, 300ms
  - 刪除線：width 0→100%, 200ms
  - 狀態切換：scale(0.8)→scale(1), 200ms bounce

## 完成定義
- [ ] 排序下拉選單正確顯示
- [ ] 所有排序選項正常運作
- [ ] 升序降序切換功能正常
- [ ] 排序動畫效果流暢
- [ ] 排序偏好正確儲存和載入
- [ ] 排序演算法穩定且高效
- [ ] 排序與篩選功能正常整合
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保排序功能支援鍵盤操作
- 提供清晰的視覺指示目前的排序狀態
- 優化大量任務時的排序效能
- 考慮不同地區的排序規則（如中文排序）
- 確保排序在任務更新時保持一致性