# US-4.3: 輸入驗證

## 基本資訊
- **Story ID**: US-4.3
- **Epic**: Epic 4 - 主視窗與任務創建
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-4.2

## 使用者故事

**作為** 一位使用者  
**我希望** 在創建任務時看到清楚的驗證訊息  
**以便** 我能修正輸入中的任何錯誤

## 驗收標準

### 條件 1：即時驗證顯示
- **Given** 我正在創建或編輯任務
- **When** 我嘗試儲存無效資料
- **Then** 我應看到：
  - 無效欄位有紅色邊框
  - 每個欄位下方顯示具體錯誤訊息
  - 儲存按鈕停用直到錯誤修正

### 條件 2：驗證規則
- **Given** 我填寫任務表單
- **When** 驗證執行時
- **Then** 應檢查：
  - 標題不為空
  - 標題長度 <= 100 字元
  - 到期日不在過去
  - 到期日格式有效

### 條件 3：即時驗證
- **Given** 我正在填寫表單
- **When** 我離開欄位（失去焦點）
- **Then** 應立即執行驗證並顯示錯誤（如有）

### 條件 4：錯誤清除
- **Given** 欄位顯示驗證錯誤
- **When** 我修正輸入
- **Then** 錯誤訊息應立即消失，紅色邊框移除

## 技術規格

### 實作要點
- 實作即時驗證功能
- 使用無障礙的錯誤通知
- 樣式錯誤狀態保持一致

### 程式碼位置
- 驗證邏輯：`src/renderer/utils/validation.ts`
- 驗證 Hook：`src/renderer/hooks/useFormValidation.ts`
- 錯誤元件：`src/renderer/components/common/ErrorMessage.tsx`

### API 使用
```typescript
interface ValidationRules {
  title: {
    required: boolean;
    maxLength: number;
  };
  dueDate: {
    required: boolean;
    notPast: boolean;
  };
}

const useFormValidation = (initialData: any, rules: ValidationRules) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValid, setIsValid] = useState(false);

  const validateField = (field: string, value: any) => {
    const fieldRules = rules[field];
    const fieldErrors: string[] = [];

    if (fieldRules.required && !value) {
      fieldErrors.push('此欄位為必填');
    }

    if (fieldRules.maxLength && value.length > fieldRules.maxLength) {
      fieldErrors.push(`最多${fieldRules.maxLength}個字元`);
    }

    if (fieldRules.notPast && new Date(value) < new Date()) {
      fieldErrors.push('到期日不能是過去的時間');
    }

    setErrors(prev => ({
      ...prev,
      [field]: fieldErrors[0] || ''
    }));
  };

  return { errors, isValid, validateField };
};
```

## 測試案例

### 單元測試
1. 測試驗證規則邏輯
2. 測試錯誤訊息生成
3. 測試即時驗證功能
4. 測試錯誤清除機制

### 整合測試
1. 測試表單整體驗證流程
2. 測試驗證與UI元件整合
3. 測試無障礙功能
4. 測試不同瀏覽器的相容性

### E2E 測試
1. 測試使用者完整的驗證體驗
2. 測試各種無效輸入情境
3. 測試錯誤修正流程
4. 測試鍵盤導航中的驗證

## 設計參考
- 表單錯誤規格：表單驗證規格：
  - 錯誤顯示：欄位下方紅色文字
  - 錯誤圖示：右側紅色驚嘆號
  - 成功狀態：綠色打勾
  - 即時驗證：失焦時檢查
  - 錯誤群組：整組框紅
- 無障礙指南：`/design-spec/accessibility.md`

## 完成定義
- [ ] 所有驗證規則正確實作
- [ ] 錯誤訊息清楚且具體
- [ ] 即時驗證功能正常
- [ ] 錯誤狀態視覺回饋正確
- [ ] 儲存按鈕狀態管理正確
- [ ] 無障礙功能符合標準
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保錯誤訊息支援多語言
- 實作適當的ARIA標籤
- 考慮色彩對比度符合無障礙標準
- 提供鍵盤使用者適當的焦點指示
- 確保驗證不會影響使用者體驗流暢度