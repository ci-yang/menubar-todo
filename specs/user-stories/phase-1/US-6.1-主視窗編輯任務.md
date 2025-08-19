# US-6.1: 編輯現有任務

## 基本資訊
- **Story ID**: US-6.1
- **Epic**: Epic 6 - 進階任務管理
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 3
- **相依性**: US-4.1

## 使用者故事

**身為** 使用者  
**我想要** 編輯現有任務  
**以便** 在情況改變時更新任務資訊

## 驗收標準

### 條件 1：編輯介面觸發
- **Given** 任務存在於主視窗中
- **When** 我點擊編輯按鈕（鉛筆圖示）
- **Then** 應開啟編輯模態對話框，並預填當前值

### 條件 2：編輯功能
- **Given** 編輯模態已開啟
- **When** 我修改任務資訊
- **Then** 應該：
  - 所有欄位都可編輯
  - 顯示當前值作為預設值
  - 允許修改標題、到期日、分類、備註等

### 條件 3：儲存變更
- **Given** 我已修改任務資訊
- **When** 我點擊「儲存」
- **Then** 應該：
  - 更新任務資料
  - 關閉編輯模態
  - 在所有檢視中立即反映更新

### 條件 4：取消變更
- **Given** 我正在編輯任務
- **When** 我點擊「取消」或按 ESC
- **Then** 應放棄變更並關閉模態

## 技術規格

### 實作要點
- 重複使用新增任務模態，加入編輯模式
- 實作樂觀更新以提升使用者體驗
- 處理並發編輯的衝突（如適用）

### 程式碼位置
- 編輯模態：`src/renderer/components/TaskModal.tsx`
- 編輯邏輯：`src/renderer/hooks/useTaskEdit.ts`
- 任務更新服務：`src/main/services/TaskService.ts`

### API 使用
```typescript
interface EditTaskProps {
  task: ToDoItem;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedTask: ToDoItem) => void;
}

const TaskModal: React.FC<EditTaskProps> = ({ 
  task, 
  isOpen, 
  onClose, 
  onSave,
  mode = 'create' 
}) => {
  const [formData, setFormData] = useState<TaskFormData>(
    mode === 'edit' ? mapTaskToFormData(task) : getDefaultFormData()
  );

  const handleSave = async () => {
    const updatedTask = await taskService.updateTask(task.id, formData);
    onSave(updatedTask);
    onClose();
  };
};
```

## 測試案例

### 單元測試
1. 測試編輯模態預填資料功能
2. 測試表單更新邏輯
3. 測試樂觀更新機制
4. 測試取消編輯功能

### 整合測試
1. 測試完整的任務編輯流程
2. 測試編輯後的資料持久化
3. 測試編輯與其他檢視的同步
4. 測試表單驗證在編輯模式下的行為

### E2E 測試
1. 測試使用者完整的編輯任務體驗
2. 測試編輯各種類型的任務屬性
3. 測試編輯後任務在所有檢視中的顯示
4. 測試編輯取消和確認流程

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (任務動作區域)
- 模態規格：
  - 尺寸：480px 寬, 自動高度
  - 背景：半透明遮罩 (rgba(0,0,0,0.5))
  - 內容區塊：白色背景, 12px 圓角
  - 內距：24px
  - 標題：18px 粗體
  - 按鈕間距：12px
  - 動畫：fade-in + scale(0.95 → 1), 200ms

## 完成定義
- [ ] 編輯按鈕正確觸發編輯模態
- [ ] 編輯模態預填當前任務資料
- [ ] 所有欄位可正確編輯
- [ ] 儲存功能正確更新任務
- [ ] 更新在所有檢視中即時反映
- [ ] 取消功能正確放棄變更
- [ ] 樂觀更新功能正常運作
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保編輯時保持原始任務的 ID 和創建時間
- 處理編輯過程中的錯誤狀態
- 提供清晰的視覺指示區分編輯和創建模式
- 確保編輯操作的可存取性