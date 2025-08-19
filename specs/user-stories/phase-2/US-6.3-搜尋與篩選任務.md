# US-6.3: 搜尋與篩選任務

## 基本資訊
- **Story ID**: US-6.3
- **Epic**: Epic 6 - 進階任務管理
- **Phase**: Phase 2 (進階功能)
- **優先級**: P1 (重要功能)
- **Story Points**: 3
- **相依性**: US-4.1

## 使用者故事

**作為** 一位使用者  
**我希望** 在主視窗中搜尋和篩選我的任務  
**以便** 快速找到特定項目

## 驗收標準

### 條件 1：即時搜尋功能
- **Given** 主視窗已開啟
- **When** 我在搜尋欄位中輸入
- **Then** 應該：
  - 即時篩選任務
  - 搜尋任務標題（不區分大小寫）
  - 隱藏不符合的任務
  - 顯示清除按鈕以重置搜尋

### 條件 2：狀態篩選
- **Given** 主視窗已開啟
- **When** 我選擇狀態篩選
- **Then** 可以篩選：
  - 全部任務
  - 進行中任務
  - 已完成任務

### 條件 3：分類篩選
- **Given** 主視窗已開啟  
- **When** 我選擇分類篩選
- **Then** 可以按分類篩選任務

### 條件 4：日期範圍篩選
- **Given** 主視窗已開啟
- **When** 我選擇日期範圍
- **Then** 可以篩選特定日期範圍的任務

### 條件 5：複合篩選
- **Given** 多個篩選條件已設定
- **When** 任務清單顯示
- **Then** 應只顯示符合所有條件的任務

## 技術規格

### 實作要點
- 實作高效的搜尋演算法
- 為搜尋輸入添加防抖機制（300ms）
- 優化大量任務的篩選效能

### 程式碼位置
- 搜尋元件：`src/renderer/components/SearchBar.tsx`
- 篩選元件：`src/renderer/components/FilterPanel.tsx`
- 搜尋邏輯：`src/renderer/hooks/useTaskSearch.ts`
- 篩選服務：`src/renderer/utils/taskFilters.ts`

### API 使用
```typescript
interface SearchFilters {
  searchTerm: string;
  status: 'all' | 'active' | 'completed';
  category?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

const useTaskSearch = () => {
  const [filters, setFilters] = useState<SearchFilters>({
    searchTerm: '',
    status: 'all'
  });
  
  const [debouncedSearchTerm] = useDebounce(filters.searchTerm, 300);
  
  const filteredTasks = useMemo(() => {
    return applyFilters(tasks, {
      ...filters,
      searchTerm: debouncedSearchTerm
    });
  }, [tasks, filters, debouncedSearchTerm]);

  return {
    filteredTasks,
    filters,
    setFilters,
    clearFilters: () => setFilters({ searchTerm: '', status: 'all' })
  };
};

const applyFilters = (tasks: ToDoItem[], filters: SearchFilters): ToDoItem[] => {
  return tasks.filter(task => {
    // 搜尋詞篩選
    if (filters.searchTerm && 
        !task.title.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
      return false;
    }
    
    // 狀態篩選
    if (filters.status === 'active' && task.isCompleted) return false;
    if (filters.status === 'completed' && !task.isCompleted) return false;
    
    // 分類篩選
    if (filters.category && task.category !== filters.category) return false;
    
    // 日期範圍篩選
    if (filters.dateRange) {
      const taskDate = new Date(task.dueDate);
      if (taskDate < filters.dateRange.start || taskDate > filters.dateRange.end) {
        return false;
      }
    }
    
    return true;
  });
};
```

## 測試案例

### 單元測試
1. 測試搜尋演算法正確性
2. 測試各種篩選條件
3. 測試防抖機制
4. 測試複合篩選邏輯

### 整合測試
1. 測試搜尋與UI元件的整合
2. 測試篩選狀態的持久化
3. 測試大量資料的效能
4. 測試篩選結果的顯示

### E2E 測試
1. 測試使用者完整的搜尋體驗
2. 測試各種篩選組合
3. 測試搜尋結果的準確性
4. 測試清除篩選功能

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (工具列區域)
- 搜尋欄位：搜尋規格：
  - 搜尋框：高度 36px, 左側放大鏡圖示
  - 即時搜尋：輸入後 300ms 延遲
  - 結果高亮：黃色背景
  - 搜尋歷史：下拉選單顯示
  - 清除按鈕：右側 X 圖示
- 篩選控制項：篩選器規格：
  - 下拉選單：高度 32px
  - 多選：checkbox 列表
  - 標籤：藥丸形狀, 可移除
  - 清除按鈕：右側對齊
  - 篩選計數：顯示在標題旁

## 完成定義
- [ ] 搜尋欄位正確顯示和運作
- [ ] 即時搜尋功能正常
- [ ] 所有篩選選項正確運作
- [ ] 複合篩選邏輯正確
- [ ] 清除篩選功能正常
- [ ] 防抖機制正確實作
- [ ] 效能符合要求（< 100ms 篩選時間）
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保搜尋功能支援鍵盤導航
- 提供清晰的視覺指示說明當前篩選狀態
- 處理空搜尋結果的顯示
- 優化大量任務時的搜尋效能
- 考慮未來添加進階搜尋語法的可能性