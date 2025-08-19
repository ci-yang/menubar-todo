# US-5.2: 顯示空狀態

## 基本資訊
- **Story ID**: US-5.2
- **Epic**: Epic 5 - 資料持久化
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-2.2, US-2.3, US-2.4

## 使用者故事

**作為** 一位使用者  
**我希望** 在沒有任務時看到有用的空狀態  
**以便** 我了解檢視功能並知道如何新增任務

## 驗收標準

### 條件 1：空狀態偵測
- **Given** 某個檢視沒有任務可顯示
- **When** 我開啟該檢視
- **Then** 應顯示空狀態而非空白畫面

### 條件 2：空狀態內容
- **Given** 空狀態顯示時
- **When** 我查看內容
- **Then** 我應看到：
  - 適當的圖示
  - 標題（例如：「今天沒有任務」）
  - 說明文字
  - 快速操作按鈕（適用時）

### 條件 3：不同檢視的空狀態
- **Given** 不同的檢視（每日/每週/每月）
- **When** 各檢視為空時
- **Then** 應顯示相應的空狀態訊息

### 條件 4：設計系統一致性
- **Given** 任何空狀態顯示
- **When** 我查看設計
- **Then** 應符合應用程式設計系統

## 技術規格

### 實作要點
- 建立可重複使用的空狀態元件
- 確保各檢視的樣式一致性
- 實作適當的圖示和文字內容

### 程式碼位置
- 空狀態元件：`src/renderer/components/common/EmptyState.tsx`
- 圖示資源：`assets/icons/empty-states/`
- 樣式定義：`src/renderer/styles/emptyState.css`

### API 使用
```typescript
interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionButton?: {
    text: string;
    onClick: () => void;
  };
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'default-empty',
  title,
  description,
  actionButton,
  className
}) => {
  return (
    <div className={`empty-state ${className || ''}`}>
      <img src={`assets/icons/${icon}.svg`} alt="" className="empty-state-icon" />
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {actionButton && (
        <button 
          onClick={actionButton.onClick}
          className="empty-state-action"
        >
          {actionButton.text}
        </button>
      )}
    </div>
  );
};

// 各檢視的空狀態配置
const emptyStateConfigs = {
  daily: {
    icon: 'calendar-day',
    title: '今天沒有任務',
    description: '享受您的空閒時間，或新增一些待辦事項來規劃您的一天。',
    actionButton: {
      text: '新增任務',
      onClick: () => openQuickAdd()
    }
  },
  weekly: {
    icon: 'calendar-week',
    title: '本週沒有任務',
    description: '看起來您這週很輕鬆！考慮規劃一些目標。'
  },
  monthly: {
    icon: 'calendar-month',
    title: '本月沒有任務',
    description: '新的一個月，新的開始。設定一些月度目標吧！'
  }
};
```

## 測試案例

### 單元測試
1. 測試 EmptyState 元件渲染
2. 測試不同配置的顯示
3. 測試操作按鈕功能
4. 測試樣式類別應用

### 整合測試
1. 測試各檢視的空狀態顯示
2. 測試從空狀態到有資料的轉換
3. 測試操作按鈕與其他功能的整合
4. 測試響應式設計

### E2E 測試
1. 測試新使用者的第一次體驗
2. 測試清空所有任務後的狀態
3. 測試不同檢視間切換的空狀態
4. 測試空狀態操作的使用者流程

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (每月檢視的空狀態)
- 空狀態規格：空狀態規格：
  - 圖示：64x64px, 中央對齊
  - 標題：16px 粗體
  - 說明文字：14px 次要文字色
  - 動作按鈕：主色按鈕, 中央對齊
  - 整體對齊：垂直中央

## 完成定義
- [ ] 空狀態正確偵測和顯示
- [ ] 各檢視空狀態內容適當
- [ ] 圖示和視覺設計符合系統
- [ ] 操作按鈕功能正常（如適用）
- [ ] 響應式設計正確
- [ ] 文字內容清楚有用
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保空狀態圖示在深色模式下正確顯示
- 考慮載入狀態與空狀態的區別
- 實作適當的無障礙標籤
- 確保文字內容支援多語言
- 考慮不同螢幕尺寸下的顯示效果