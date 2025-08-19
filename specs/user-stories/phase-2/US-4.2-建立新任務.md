# US-4.2: 建立新任務

## 基本資訊
- **Story ID**: US-4.2
- **Epic**: Epic 4 - 主視窗與任務創建
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 5
- **相依性**: US-4.1

## 使用者故事

**作為** 一位使用者  
**我希望** 在主視窗中創建包含完整詳細資訊的新任務  
**以便** 我能適當地組織我的待辦事項

## 驗收標準

### 條件 1：任務創建介面
- **Given** 主視窗已開啟
- **When** 我點擊「新增任務」按鈕
- **Then** 應開啟模態對話框，包含以下欄位：
  - 任務標題（必填，最多100字）
  - 到期日（必填，預設為今天）
  - 到期時間（選填）
  - 重複設定（下拉選單：無/每日/每週/每月）
  - 分類（下拉選單：個人/工作/購物/健康）
  - 備註（選填，多行文字）

### 條件 2：儲存功能
- **Given** 任務創建模態已開啟
- **When** 我填寫資訊並點擊「儲存」
- **Then** 應該：
  - 驗證必填欄位
  - 創建任務
  - 關閉模態對話框
  - 在適當檢視中顯示任務

### 條件 3：取消功能
- **Given** 任務創建模態已開啟
- **When** 我點擊「取消」或按 ESC
- **Then** 應關閉模態對話框且不儲存

### 條件 4：表單驗證
- **Given** 我正在創建或編輯任務
- **When** 我嘗試儲存無效資料
- **Then** 應顯示適當的錯誤訊息

## 技術規格

### 實作要點
- 實作適當的表單驗證
- 使用原生日期/時間選擇器
- 顯示標題欄位的字元計數

### 程式碼位置
- 任務模態：`src/renderer/components/TaskModal.tsx`
- 表單元件：`src/renderer/components/forms/`
- 驗證邏輯：`src/renderer/utils/validation.ts`

### API 使用
```typescript
interface TaskFormData {
  title: string;
  dueDate: Date;
  dueTime?: string;
  recurrence?: 'daily' | 'weekly' | 'monthly' | null;
  category: 'personal' | 'work' | 'shopping' | 'health';
  notes?: string;
}

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    dueDate: new Date(),
    category: 'personal'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSave = () => {
    const validationErrors = validateTaskForm(formData);
    if (Object.keys(validationErrors).length === 0) {
      onSave(formData);
      onClose();
    } else {
      setErrors(validationErrors);
    }
  };
};
```

## 測試案例

### 單元測試
1. 測試 TaskModal 元件渲染
2. 測試表單驗證邏輯
3. 測試資料處理和格式化
4. 測試錯誤狀態處理

### 整合測試
1. 測試完整的任務創建流程
2. 測試與主視窗的整合
3. 測試資料持久化
4. 測試模態對話框行為

### E2E 測試
1. 測試使用者完整的任務創建體驗
2. 測試各種輸入組合
3. 測試驗證錯誤處理
4. 測試創建後的任務顯示

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (新增/編輯任務模態)
- 表單規格：表單規格：
  - 欄位間距：16px
  - 標籤：12px, 上方對齊
  - 輸入框：高度 36px, 圓角 6px
  - 錯誤訊息：紅色, 欄位下方
  - 必填標記：紅色星號

## 完成定義
- [ ] 任務創建模態正確顯示
- [ ] 所有表單欄位功能正常
- [ ] 表單驗證正確運作
- [ ] 儲存功能正常創建任務
- [ ] 取消功能正確關閉模態
- [ ] 任務在檢視中正確顯示
- [ ] 字元計數功能正常
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保日期選擇器支援鍵盤導航
- 實作適當的焦點管理
- 處理長標題和備註的顯示
- 確保表單在不同螢幕尺寸下可用
- 提供清晰的視覺回饋和錯誤訊息