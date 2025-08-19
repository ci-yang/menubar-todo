# US-5.3: 每日任務重置

## 基本資訊
- **Story ID**: US-5.3
- **Epic**: Epic 5 - 資料管理
- **Phase**: Phase 2 (增強功能)
- **優先級**: P2 (良好功能)
- **Story Points**: 3
- **相依性**: US-3.1, US-5.1

## 使用者故事

**身為** 使用者  
**我想要** 每天自動重置任務列表  
**以便** 每天有全新的開始

## 驗收標準

### 條件 1：自動重置觸發
- **Given** 系統到達新的一天（午夜 00:00）
- **When** 日期變更事件發生
- **Then** 應自動觸發任務重置流程
- **And** 記錄重置事件到日誌

### 條件 2：已完成任務處理
- **Given** 有昨日已完成的任務
- **When** 執行每日重置
- **Then** 應將已完成任務：
  - 移動到歷史記錄
  - 保留完成時間戳記
  - 從當日檢視中移除

### 條件 3：未完成任務處理
- **Given** 有昨日未完成的任務
- **When** 執行每日重置
- **Then** 應詢問使用者選擇：
  - 自動延期到今日
  - 保持原到期日（顯示為逾期）
  - 移至歷史（標記為未完成）

### 條件 4：重複任務處理
- **Given** 有設定每日重複的任務
- **When** 執行每日重置
- **Then** 應自動建立新的任務實例
- **And** 保持重複設定和內容
- **And** 更新到期日為今日

### 條件 5：手動重置
- **Given** 使用者想要手動觸發重置
- **When** 我在設定中選擇「重置今日任務」
- **Then** 應執行與自動重置相同的流程
- **And** 要求確認操作

## 技術規格

### 實作要點
- 實作日期變更偵測機制
- 設計任務重置策略引擎
- 處理時區變更的影響
- 提供重置選項設定

### 重置邏輯
```typescript
interface ResetOptions {
  handleOverdueTasks: 'extend' | 'keep' | 'archive';
  preserveCompletedHistory: boolean;
  autoCreateRecurringTasks: boolean;
  notifyBeforeReset: boolean;
}

interface ResetResult {
  archivedTasks: ToDoItem[];
  extendedTasks: ToDoItem[];
  createdRecurringTasks: ToDoItem[];
  timestamp: Date;
}

class DailyResetService {
  async performDailyReset(options: ResetOptions): Promise<ResetResult> {
    // 重置邏輯實作
  }
  
  scheduleNextReset(): void {
    // 排程下次重置
  }
}
```

### 程式碼位置
- 重置服務：`src/main/services/DailyResetService.ts`
- 排程器：`src/main/schedulers/ResetScheduler.ts`
- 設定 UI：`src/renderer/components/ResetSettings.tsx`

## 測試案例

### 單元測試
1. 測試日期變更偵測
2. 測試各種重置策略
3. 測試重複任務建立
4. 測試時區變更處理
5. 測試重置選項配置

### 整合測試
1. 測試完整的每日重置流程
2. 測試重置與資料持久化整合
3. 測試重置與通知系統整合
4. 測試手動重置功能

### E2E 測試
1. 測試跨日期的重置行為
2. 測試重置對使用者體驗的影響
3. 測試重置設定的配置流程
4. 測試重置歷史和恢復功能

## 設計參考
- 檔案：`/design-spec/wireframes/reset-options.html`
- 設定介面：設定介面規格：
  - 佈局：左側分類, 右側內容
  - 分類寬度：200px
  - 內容間距：24px
  - 群組間距：32px
  - 儲存按鈕：右下角固定

## 完成定義
- [ ] 自動日期變更偵測正常運作
- [ ] 已完成任務正確歸檔
- [ ] 未完成任務處理選項功能正常
- [ ] 重複任務自動建立功能正確
- [ ] 手動重置功能正常執行
- [ ] 重置選項設定介面完整
- [ ] 時區變更處理正確
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保重置操作不會導致資料遺失
- 提供重置前的備份機制
- 考慮用戶在不同時區的使用情境
- 實作重置失敗的恢復機制
- 提供清晰的重置狀態回饋