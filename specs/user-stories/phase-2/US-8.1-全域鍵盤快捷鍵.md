# US-8.1: 建立重複任務

## 基本資訊
- **Story ID**: US-8.1
- **Epic**: Epic 8 - 重複任務
- **Phase**: Phase 2 (進階功能)
- **優先級**: P1 (重要功能)
- **Story Points**: 5
- **相依性**: US-4.2

## 使用者故事

**作為** 一位使用者  
**我希望** 建立自動重複的任務  
**以便** 不用重複創建例行任務

## 驗收標準

### 條件 1：重複選項設置
- **Given** 我正在創建新任務
- **When** 我選擇重複選項（每日/每週/每月）
- **Then** 應根據設定的排程自動重新創建任務

### 條件 2：重複任務標示
- **Given** 重複任務已創建
- **When** 任務顯示在清單中
- **Then** 重複任務旁應顯示重複圖示

### 條件 3：獨立完成狀態
- **Given** 重複任務的某個實例存在
- **When** 我完成今天的實例
- **Then** 不應影響未來的實例

### 條件 4：每日重複邏輯
- **Given** 我創建了每日重複任務
- **When** 每天到來時
- **Then** 應創建該日的新實例

### 條件 5：每週重複邏輯
- **Given** 我創建了每週重複任務
- **When** 每週相同日期到來時
- **Then** 應創建該週的新實例

### 條件 6：每月重複邏輯
- **Given** 我創建了每月重複任務
- **When** 每月相同日期到來時
- **Then** 應創建該月的新實例（處理月末邊界情況）

### 條件 7：預生成實例
- **Given** 重複任務已設定
- **When** 系統運行時
- **Then** 應提前最多 30 天生成任務實例

## 技術規格

### 實作要點
- 實作強健的重複引擎
- 處理邊界情況（如 2月31日的月重複）
- 提前生成實例最多 30 天
- 優化重複任務的儲存和查詢效能

### 程式碼位置
- 重複引擎：`src/main/services/RecurrenceEngine.ts`
- 重複任務管理：`src/main/services/RecurringTaskService.ts`
- 重複任務UI：`src/renderer/components/RecurrenceSelector.tsx`

### API 使用
```typescript
interface RecurrenceRule {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number; // 例如：每2天、每3週
  endDate?: Date;
  maxOccurrences?: number;
}

interface RecurringTask extends ToDoItem {
  recurrenceRule: RecurrenceRule;
  parentId?: string; // 指向原始模板任務
  isTemplate: boolean; // 是否為模板任務
}

class RecurrenceEngine {
  generateInstances(
    template: RecurringTask, 
    startDate: Date, 
    endDate: Date
  ): ToDoItem[] {
    const instances: ToDoItem[] = [];
    const { type, interval } = template.recurrenceRule;
    
    let currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const instance: ToDoItem = {
        ...template,
        id: nanoid(),
        dueDate: new Date(currentDate),
        parentId: template.id,
        isTemplate: false,
        isCompleted: false,
        completedAt: undefined
      };
      
      instances.push(instance);
      currentDate = this.getNextOccurrence(currentDate, type, interval);
    }
    
    return instances;
  }

  private getNextOccurrence(
    currentDate: Date, 
    type: RecurrenceRule['type'], 
    interval: number
  ): Date {
    const nextDate = new Date(currentDate);
    
    switch (type) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + interval);
        break;
      
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + (interval * 7));
        break;
      
      case 'monthly':
        // 處理月末邊界情況
        const currentDay = currentDate.getDate();
        nextDate.setMonth(nextDate.getMonth() + interval);
        
        // 如果目標月份沒有原始日期，則使用該月的最後一天
        const lastDayOfTargetMonth = new Date(
          nextDate.getFullYear(), 
          nextDate.getMonth() + 1, 
          0
        ).getDate();
        
        nextDate.setDate(Math.min(currentDay, lastDayOfTargetMonth));
        break;
    }
    
    return nextDate;
  }
}

const useRecurringTasks = () => {
  const [recurrenceEngine] = useState(() => new RecurrenceEngine());
  
  const createRecurringTask = async (taskData: TaskFormData, recurrenceRule: RecurrenceRule) => {
    // 創建模板任務
    const template: RecurringTask = {
      ...createTaskFromFormData(taskData),
      recurrenceRule,
      isTemplate: true
    };
    
    await recurringTaskService.createTemplate(template);
    
    // 生成未來30天的實例
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);
    
    const instances = recurrenceEngine.generateInstances(
      template,
      new Date(),
      endDate
    );
    
    await Promise.all(
      instances.map(instance => taskService.createTask(instance))
    );
  };

  return {
    createRecurringTask
  };
};
```

## 測試案例

### 單元測試
1. 測試重複引擎的日期計算邏輯
2. 測試各種重複類型的正確性
3. 測試邊界情況處理（月末、閏年等）
4. 測試重複任務的創建和管理

### 整合測試
1. 測試重複任務的完整生命週期
2. 測試重複任務與一般任務的整合
3. 測試重複任務的數據持久化
4. 測試重複任務的效能

### E2E 測試
1. 測試使用者完整的重複任務創建體驗
2. 測試重複任務的顯示和管理
3. 測試重複任務的完成操作
4. 測試各種重複模式的正確執行

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (新增任務模態)
- 重複選擇器：重複選擇器規格：
  - 預設選項：每日/每週/每月/自訂
  - 自訂介面：展開式詳細設定
  - 週選擇：7個 checkbox
  - 月選擇：日期或星期幾
  - 結束條件：次數/日期/永不
- 重複任務圖示：圖示規格：
  - 尺寸：16x16pt (標準), 32x32px (@2x)
  - 風格：SF Symbols 或類似線條風格
  - 顏色：跟隨文字色或主色

## 完成定義
- [ ] 重複選項正確顯示在任務創建介面
- [ ] 各種重複類型邏輯正確運作
- [ ] 重複任務圖示正確顯示
- [ ] 重複實例獨立完成功能正常
- [ ] 邊界情況正確處理
- [ ] 預生成機制正常運作
- [ ] 重複任務效能符合要求
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保重複任務創建介面清晰易懂
- 處理時區變更對重複任務的影響
- 考慮重複任務的編輯和刪除邏輯
- 優化大量重複任務的效能
- 提供清晰的重複任務視覺區分