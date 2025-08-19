# US-9.3: 任務統計

## 基本資訊
- **Story ID**: US-9.3
- **Epic**: Epic 9 - 使用者體驗增強
- **Phase**: Phase 2 (進階功能)
- **優先級**: P2 (希望有的功能)
- **Story Points**: 3
- **相依性**: US-5.1

## 使用者故事

**作為** 一位使用者  
**我希望** 查看我的任務完成統計  
**以便** 追蹤我的生產力

## 驗收標準

### 條件 1：統計顯示區域
- **Given** 主視窗側邊欄已顯示
- **When** 我查看統計區域
- **Then** 應顯示以下統計資訊：
  - 今天已完成的任務數
  - 本週已完成的任務數
  - 目前完成連續天數
  - 完成百分比

### 條件 2：即時統計更新
- **Given** 統計資料已顯示
- **When** 我完成或取消完成任務
- **Then** 統計應即時更新

### 條件 3：完成連續天數計算
- **Given** 我已連續多天完成任務
- **When** 統計顯示
- **Then** 應正確計算連續完成任務的天數

### 條件 4：完成百分比計算
- **Given** 我有進行中和已完成的任務
- **When** 統計顯示
- **Then** 應顯示正確的完成百分比（已完成/總任務數）

### 條件 5：歷史趨勢顯示
- **Given** 我使用應用程式已有一段時間
- **When** 我查看統計區域
- **Then** 可選擇顯示簡單的趨勢圖表（如每週完成數量）

## 技術規格

### 實作要點
- 高效計算統計數據
- 為效能考量快取計算結果
- 處理跨日期邊界的統計計算

### 程式碼位置
- 統計元件：`src/renderer/components/TaskStats.tsx`
- 統計計算：`src/renderer/utils/statsCalculator.ts`
- 統計Hooks：`src/renderer/hooks/useTaskStats.ts`

### API 使用
```typescript
interface TaskStats {
  today: {
    completed: number;
    total: number;
    percentage: number;
  };
  thisWeek: {
    completed: number;
    total: number;
    percentage: number;
  };
  streak: {
    current: number;
    best: number;
  };
  overall: {
    completed: number;
    total: number;
    percentage: number;
  };
}

const useTaskStats = () => {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const calculateStats = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const allTasks = await taskService.getAllTasks();
      const calculatedStats = statsCalculator.calculate(allTasks);
      setStats(calculatedStats);
    } catch (error) {
      console.error('Failed to calculate stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    calculateStats();
    
    // 監聽任務變更以更新統計
    const unsubscribe = taskService.onTaskChange(() => {
      calculateStats();
    });
    
    return unsubscribe;
  }, [calculateStats]);

  return {
    stats,
    isLoading,
    refresh: calculateStats
  };
};

class StatsCalculator {
  calculate(tasks: ToDoItem[]): TaskStats {
    const today = this.getTodayStats(tasks);
    const thisWeek = this.getThisWeekStats(tasks);
    const streak = this.getStreakStats(tasks);
    const overall = this.getOverallStats(tasks);

    return {
      today,
      thisWeek,
      streak,
      overall
    };
  }

  private getTodayStats(tasks: ToDoItem[]) {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(task => 
      new Date(task.dueDate).toDateString() === today
    );
    
    const completed = todayTasks.filter(task => task.isCompleted).length;
    const total = todayTasks.length;
    
    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  private getThisWeekStats(tasks: ToDoItem[]) {
    const startOfWeek = this.getStartOfWeek(new Date());
    const endOfWeek = this.getEndOfWeek(new Date());
    
    const weekTasks = tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      return taskDate >= startOfWeek && taskDate <= endOfWeek;
    });
    
    const completed = weekTasks.filter(task => task.isCompleted).length;
    const total = weekTasks.length;
    
    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  private getStreakStats(tasks: ToDoItem[]) {
    const completionDates = this.getCompletionDates(tasks);
    const currentStreak = this.calculateCurrentStreak(completionDates);
    const bestStreak = this.calculateBestStreak(completionDates);
    
    return {
      current: currentStreak,
      best: bestStreak
    };
  }

  private getOverallStats(tasks: ToDoItem[]) {
    const completed = tasks.filter(task => task.isCompleted).length;
    const total = tasks.length;
    
    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  private calculateCurrentStreak(completionDates: string[]): number {
    let streak = 0;
    let checkDate = new Date();
    
    while (true) {
      const dateString = checkDate.toDateString();
      
      if (completionDates.includes(dateString)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  }

  private getCompletionDates(tasks: ToDoItem[]): string[] {
    const completedTasks = tasks.filter(task => task.isCompleted && task.completedAt);
    const uniqueDates = new Set<string>();
    
    completedTasks.forEach(task => {
      if (task.completedAt) {
        uniqueDates.add(new Date(task.completedAt).toDateString());
      }
    });
    
    return Array.from(uniqueDates);
  }
}

const TaskStats: React.FC = () => {
  const { stats, isLoading } = useTaskStats();

  if (isLoading) {
    return <div className="stats-loading">載入統計中...</div>;
  }

  if (!stats) {
    return <div className="stats-error">無法載入統計資料</div>;
  }

  return (
    <div className="task-stats">
      <h3>統計</h3>
      
      <div className="stat-item">
        <span className="stat-label">今天完成</span>
        <span className="stat-value">{stats.today.completed}/{stats.today.total}</span>
      </div>
      
      <div className="stat-item">
        <span className="stat-label">本週完成</span>
        <span className="stat-value">{stats.thisWeek.completed}/{stats.thisWeek.total}</span>
      </div>
      
      <div className="stat-item">
        <span className="stat-label">連續天數</span>
        <span className="stat-value">{stats.streak.current} 天</span>
      </div>
      
      <div className="stat-item">
        <span className="stat-label">完成率</span>
        <span className="stat-value">{stats.overall.percentage}%</span>
      </div>
    </div>
  );
};
```

## 測試案例

### 單元測試
1. 測試各種統計計算的正確性
2. 測試連續天數計算邏輯
3. 測試百分比計算
4. 測試邊界情況處理

### 整合測試
1. 測試統計與任務資料的整合
2. 測試統計的即時更新
3. 測試統計快取機制
4. 測試統計顯示效能

### E2E 測試
1. 測試使用者完整的統計查看體驗
2. 測試統計隨任務操作的更新
3. 測試不同時間範圍的統計準確性
4. 測試統計載入和錯誤狀態

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (側邊欄統計區域)
- 統計元件：統計元件規格：
  - 卡片式佈局：邊框+陰影
  - 數字：36px 粗體
  - 標題：14px 次要色
  - 趨勢箭頭：綠(上)/紅(下)
  - 更新頻率：即時或每小時
- 數據視覺化：數據視覺化規格：
  - 圖表庫：Chart.js 或 D3.js
  - 主題色彩：使用系統主色
  - 動畫：入場 500ms
  - 互動：hover 顯示數值
  - 響應式：自動調整大小

## 完成定義
- [ ] 統計區域正確顯示在側邊欄
- [ ] 所有統計數據計算準確
- [ ] 統計即時更新功能正常
- [ ] 連續天數計算邏輯正確
- [ ] 完成百分比顯示準確
- [ ] 統計載入狀態處理正常
- [ ] 統計計算效能良好（< 200ms）
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保統計計算在大量任務下仍有良好效能
- 提供清晰的統計資料解釋
- 處理沒有任務時的空狀態顯示
- 考慮時區對統計計算的影響
- 為未來的進階統計功能留出擴展空間