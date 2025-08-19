# US-1.3: 選單列右鍵選單

## 基本資訊
- **Story ID**: US-1.3
- **Epic**: Epic 1 - 選單列整合
- **Phase**: Phase 1 (MVP)
- **優先級**: P1 (重要功能)
- **Story Points**: 3
- **相依性**: US-1.1 (選單列圖示必須已顯示)

## 使用者故事

**作為** 一位使用者  
**我希望** 右鍵點擊選單列圖示時能看到包含常用功能的內容選單  
**以便** 我能快速存取應用程式的主要功能而不需開啟主視窗

## 驗收標準

### 條件 1：右鍵選單顯示
- **Given** 選單列圖示已顯示
- **When** 我右鍵點擊選單列圖示
- **Then** 應出現內容選單包含以下選項（按順序）：
  - Open To Do List
  - Add New Task (CmdOrCtrl+N)
  - 分隔線
  - View Mode > (子選單)
  - 分隔線
  - Preferences (CmdOrCtrl+,)
  - 分隔線
  - Quit (CmdOrCtrl+Q)

### 條件 2：開啟待辦清單
- **Given** 右鍵選單已顯示
- **When** 我選擇「Open To Do List」
- **Then** 應開啟/顯示彈出視窗（與點擊圖示相同行為）

### 條件 3：新增任務
- **Given** 右鍵選單已顯示
- **When** 我選擇「Add New Task」或按下 CmdOrCtrl+N
- **Then** 應開啟新增任務視窗

### 條件 4：檢視模式子選單
- **Given** 右鍵選單已顯示
- **When** 我將滑鼠移至「View Mode」選項
- **Then** 應顯示子選單包含：
  - Daily (單選按鈕)
  - Weekly (單選按鈕)
  - Monthly (單選按鈕)
- **And** 當前選中的模式應有勾選標記

### 條件 5：切換檢視模式
- **Given** View Mode 子選單已顯示
- **When** 我選擇不同的檢視模式（如 Weekly）
- **Then** 應：
  - 更新檢視模式設定
  - 在所有開啟的視窗中切換到新模式
  - 下次開啟選單時顯示新的勾選狀態

### 條件 6：偏好設定
- **Given** 右鍵選單已顯示
- **When** 我選擇「Preferences」或按下 CmdOrCtrl+,
- **Then** 應開啟偏好設定視窗

### 條件 7：結束應用程式
- **Given** 右鍵選單已顯示
- **When** 我選擇「Quit」或按下 CmdOrCtrl+Q
- **Then** 應用程式應完全關閉

### 條件 8：平台特定行為
- **Given** 應用程式在不同平台運行
- **When** 顯示右鍵選單
- **Then** 
  - macOS：透過 right-click 事件手動顯示選單
  - Windows/Linux：自動顯示系統原生右鍵選單

## 技術規格

### 實作要點
- 使用原生 macOS 內容選單樣式
- 使用 Electron Menu API 實作
- 確保選單項目有適當的圖示和快捷鍵

### 程式碼位置
- 主程序：`src/main/menubar.ts`
- 選單定義：`src/main/menu/context-menu.ts`

### API 使用
```typescript
import { Menu, app } from 'electron';

const contextMenu = Menu.buildFromTemplate([
  {
    label: '偏好設定',
    accelerator: 'Cmd+,',
    click: () => {
      // 開啟偏好設定視窗
    }
  },
  {
    type: 'separator'
  },
  {
    label: '關於 To Do List',
    click: () => {
      // 顯示關於對話框
    }
  },
  {
    type: 'separator'
  },
  {
    label: '結束',
    accelerator: 'Cmd+Q',
    click: () => {
      app.quit();
    }
  }
]);

tray.setContextMenu(contextMenu);
```

## 測試案例

### 單元測試
1. 測試選單建立
2. 測試選單項目定義
3. 測試選單事件處理

### 整合測試
1. 測試右鍵點擊顯示選單
2. 測試各選單項目功能
3. 測試鍵盤快捷鍵

### E2E 測試
1. 測試完整的右鍵選單流程
2. 測試偏好設定視窗開啟
3. 測試關於對話框顯示
4. 測試結束應用程式功能

## 設計參考
- macOS 人機介面指南：Context Menus
- 系統選單樣式參考

## 完成定義
- [ ] 右鍵選單正確顯示
- [ ] 所有選單項目功能正常
- [ ] 選單樣式符合 macOS 原生風格
- [ ] 鍵盤快捷鍵正常運作
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保選單文字支援本地化
- 實作適當的權限檢查（如需要）
- 考慮無障礙功能，確保螢幕閱讀器支援
- 遵循 macOS 選單設計慣例