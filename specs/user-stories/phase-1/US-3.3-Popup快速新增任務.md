# US-3.3: 快速新增任務

## 基本資訊
- **Story ID**: US-3.3
- **Epic**: Epic 3 - 任務管理
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-1.2

## 使用者故事

**身為** 使用者  
**我想要** 在彈窗快速新增任務  
**以便** 不用開啟主視窗就能記錄待辦事項

## 驗收標準

### 條件 1：輸入介面
- **Given** 彈出視窗已開啟
- **When** 我查看底部區域
- **Then** 我應看到「快速新增任務...」輸入欄位

### 條件 2：任務創建
- **Given** 輸入欄位已聚焦
- **When** 我輸入任務內容並按 Enter
- **Then** 應發生以下動作：
  - 創建新任務，到期日設為今天
  - 任務立即顯示在當前檢視中
  - 輸入欄位清空
  - 焦點保持在輸入欄位

### 條件 3：輸入驗證
- **Given** 輸入欄位為空
- **When** 我按下 Enter
- **Then** 不應創建任務，Enter 鍵無作用

### 條件 4：自然語言處理（延展目標）
- **Given** 我在輸入欄位中輸入包含日期的文字
- **When** 按下 Enter
- **Then** 系統應嘗試解析自然語言日期

## 技術規格

### 實作要點
- 解析自然語言日期（延展目標）
- 實作適當的輸入驗證
- 顯示內聯錯誤訊息（如需要）

### 程式碼位置
- 快速輸入：`src/renderer/components/QuickAddInput.tsx`
- 日期解析：`src/renderer/utils/dateParser.ts`
- 驗證邏輯：`src/renderer/utils/validation.ts`

### API 使用
```typescript
interface QuickAddInputProps {
  onAddTask: (title: string, dueDate?: Date) => void;
  placeholder?: string;
}

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  
  if (inputValue.trim()) {
    const { title, dueDate } = parseInput(inputValue);
    onAddTask(title, dueDate || new Date());
    setInputValue('');
  }
};

// 簡單的自然語言日期解析
const parseInput = (input: string) => {
  // 偵測 "明天"、"下週一" 等關鍵字
  const dateMatch = input.match(/(明天|下週|週一|週二)/);
  return {
    title: input,
    dueDate: dateMatch ? parseDate(dateMatch[0]) : null
  };
};
```

## 測試案例

### 單元測試
1. 測試 QuickAddInput 元件
2. 測試輸入驗證邏輯
3. 測試日期解析功能
4. 測試表單提交處理

### 整合測試
1. 測試完整的任務創建流程
2. 測試與檢視系統的整合
3. 測試資料持久化
4. 測試錯誤處理

### E2E 測試
1. 測試使用者完整的快速新增體驗
2. 測試不同檢視中的任務顯示
3. 測試連續任務創建

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (底部區域)
- 輸入元件規格：
  - 高度：36px
  - 內距：8px 12px
  - 邊框：1px solid, 邊框色
  - 圓角：6px
  - 字體：14px, -apple-system
  - 佔位文字：次要文字色
  - Focus 狀態：主色邊框, 0 0 0 3px 主色 20% 光暈
  - 底部固定位置，內距 12px

## 完成定義
- [ ] 快速輸入介面正確顯示
- [ ] 任務創建功能正常
- [ ] 輸入驗證正確運作
- [ ] 焦點管理符合預期
- [ ] 任務立即顯示在檢視中
- [ ] 自然語言日期解析（如實作）
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保輸入欄位有適當的占位文字
- 實作鍵盤導航支援
- 考慮自動完成或建議功能
- 處理長任務標題的顯示
- 確保與現有任務系統的一致性