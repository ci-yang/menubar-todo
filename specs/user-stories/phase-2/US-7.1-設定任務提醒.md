# US-7.1: 設定任務提醒

## 基本資訊
- **Story ID**: US-7.1
- **Epic**: Epic 7 - 進階功能
- **Phase**: Phase 2 (增強功能)
- **優先級**: P2 (良好功能)
- **Story Points**: 5
- **相依性**: US-4.2, US-6.1

## 使用者故事

**身為** 使用者  
**我想要** 為任務設定提醒  
**以免** 忘記重要的截止時間

## 驗收標準

### 條件 1：提醒時間設定
- **Given** 我在建立或編輯任務時
- **When** 我選擇設定提醒
- **Then** 應提供提醒時間選項：
  - 到期時
  - 到期前 15 分鐘
  - 到期前 1 小時
  - 到期前 1 天
  - 自訂時間

### 條件 2：重複提醒設定
- **Given** 我設定任務提醒
- **When** 我選擇重複提醒選項
- **Then** 應支援：
  - 單次提醒
  - 每日重複
  - 每週重複
  - 直到完成為止

### 條件 3：提醒內容自訂
- **Given** 我設定任務提醒
- **When** 我配置提醒內容
- **Then** 應允許自訂：
  - 提醒標題
  - 提醒內容
  - 提醒聲音
  - 提醒優先級

### 條件 4：提醒排程管理
- **Given** 我有多個提醒設定
- **When** 我檢視提醒列表
- **Then** 應顯示：
  - 所有已排程的提醒
  - 提醒時間和內容
  - 啟用/停用狀態
  - 編輯和刪除選項

### 條件 5：提醒狀態指示
- **Given** 任務設有提醒
- **When** 我檢視任務列表
- **Then** 應在任務旁顯示提醒圖示
- **And** 滑鼠懸停時顯示提醒詳情

## 技術規格

### 實作要點
- 整合系統通知 API
- 實作提醒排程引擎
- 支援跨平台通知系統
- 處理系統時間變更

### 提醒資料模型
```typescript
interface TaskReminder {
  id: string;
  taskId: string;
  type: 'at_due' | 'before_due' | 'custom';
  triggerTime: Date;
  customOffset?: number; // 分鐘
  repeatType: 'none' | 'daily' | 'weekly' | 'until_complete';
  isEnabled: boolean;
  title?: string;
  message?: string;
  soundPath?: string;
  priority: 'low' | 'normal' | 'high';
  lastTriggered?: Date;
  nextTrigger?: Date;
}

interface ReminderScheduler {
  scheduleReminder(reminder: TaskReminder): void;
  cancelReminder(reminderId: string): void;
  updateReminder(reminder: TaskReminder): void;
  getScheduledReminders(): TaskReminder[];
}
```

### 程式碼位置
- 提醒服務：`src/main/services/ReminderService.ts`
- 提醒排程器：`src/main/schedulers/ReminderScheduler.ts`
- 提醒設定UI：`src/renderer/components/ReminderSettings.tsx`
- 通知管理：`src/main/managers/NotificationManager.ts`

## 測試案例

### 單元測試
1. 測試提醒時間計算邏輯
2. 測試提醒排程功能
3. 測試重複提醒機制
4. 測試提醒取消和更新
5. 測試時區變更處理

### 整合測試
1. 測試提醒與任務管理整合
2. 測試提醒與通知系統整合
3. 測試提醒持久化儲存
4. 測試提醒在應用重啟後的恢復

### E2E 測試
1. 測試完整的提醒設定流程
2. 測試提醒觸發和顯示
3. 測試提醒管理功能
4. 測試不同類型提醒的行為

## 設計參考
- 檔案：`/design-spec/wireframes/reminder-settings.html`
- 提醒UI：提醒UI規格：
  - 時間選擇器：下拉或時間輸入
  - 預設選項：5/10/15/30分鐘前
  - 自訂時間：日期+時間選擇器
  - 重複提醒：搭配重複任務
  - 通知類型：系統/聲音/遮罩
- 通知樣式：通知規格：
  - 位置：右上角
  - 尺寸：最大 320px 寬
  - 自動消失：3秒
  - 類型：成功(綠), 錯誤(紅), 警告(黃), 資訊(藍)
  - 動畫：slide-in + fade

## 完成定義
- [ ] 提醒時間設定功能完整
- [ ] 重複提醒功能正常運作
- [ ] 提醒內容自訂功能完善
- [ ] 提醒排程管理功能正確
- [ ] 提醒狀態指示清晰可見
- [ ] 提醒排程引擎穩定運行
- [ ] 跨平台通知支援良好
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保提醒在系統睡眠後能正確觸發
- 處理用戶拒絕通知權限的情況
- 考慮提醒的電池使用優化
- 實作提醒的優雅降級機制
- 支援勿擾模式和安靜時段設定