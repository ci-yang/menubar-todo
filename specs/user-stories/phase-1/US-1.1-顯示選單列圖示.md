# US-1.1: 顯示選單列圖示

## 基本資訊
- **Story ID**: US-1.1
- **Epic**: Epic 1 - 選單列整合
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: 無

## 使用者故事

**作為** 一位 Mac 使用者  
**我希望** 在選單列看到待辦清單圖示  
**以便** 我能快速存取待辦事項而不需開啟完整應用程式

## 驗收標準

### 條件 1：圖示顯示
- **Given** 應用程式已安裝並執行
- **When** 我查看選單列
- **Then** 我應該看到待辦清單圖示顯示

### 條件 2：圖示適應性
- **Given** 系統處於淺色或深色模式
- **When** 圖示顯示在選單列
- **Then** 圖示應使用適當的變體（淺色/深色）
- **And** 圖示尺寸應為 16x16pt，Retina 顯示器為 @2x 32x32px

### 條件 3：持久性
- **Given** 應用程式設定為開機啟動
- **When** 系統重新啟動
- **Then** 圖示應在選單列自動顯示

## 技術規格

### 實作要點
- 使用 Electron Tray API
- 需要準備圖示素材：
  - menubar-icon-light.png (16x16, 32x32)
  - menubar-icon-dark.png (16x16, 32x32)
- 實作系統主題偵測

### 程式碼位置
- 主程序：`src/main/menubar.ts`
- 圖示資源：`assets/icons/menubar/`

### API 使用
```typescript
import { Tray, nativeImage } from 'electron';

// 建立系統托盤圖示
const tray = new Tray(iconPath);
tray.setToolTip('To Do List');
```

## 測試案例

### 單元測試
1. 測試 Tray 物件建立
2. 測試圖示路徑解析
3. 測試主題切換邏輯

### 整合測試
1. 測試應用程式啟動時圖示顯示
2. 測試深色/淺色模式切換
3. 測試 Retina 顯示器支援

### E2E 測試
1. 測試完整的應用程式啟動流程
2. 測試圖示在不同解析度下的顯示

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html`
- 圖示規格：
  - 尺寸：16x16pt (標準解析度)、32x32px (@2x Retina)
  - 格式：Template Image (自動適應系統主題)
  - 風格：簡潔線條圖示，符合 macOS 設計語言

## 完成定義
- [ ] 圖示在選單列正確顯示
- [ ] 支援淺色和深色模式
- [ ] 支援 Retina 顯示器
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 實作狀態

### 已完成項目
1. **主程序設定** (`src/main/index.ts`) ✅ 已驗證
   - [✅] 初始化 Electron 應用程式（第 33-85 行）
   - [✅] 設定單一實例鎖定（第 141-150 行）
   - [✅] 隱藏 Dock 圖示（第 40-42 行）
   - [✅] 實作應用程式生命週期管理（第 101-158 行）

2. **MenuBarManager 類別** (`src/main/managers/MenuBarManager.ts`) ✅ 已驗證
   - [✅] 管理托盤圖示（第 33-82 行）
   - [✅] 支援淺色/深色模式圖示切換（第 61-64 行，使用 Template Image）
   - [✅] 設定工具提示文字「To Do List」（第 71 行）
   - [✅] 實作點擊處理器用於彈出視窗（第 198-211 行）
   - [✅] 右鍵選單功能（第 115-168 行）

3. **圖示資源** ✅ 已驗證
   - [✅] trayTemplate.png (16x16 基礎尺寸)
   - [✅] trayTemplate@2x.png (32x32 Retina 顯示器)
   - [✅] 使用 Template 圖片以自動適應系統主題

4. **安全性與最佳實踐** ✅ 已驗證
   - [✅] Context Isolation 啟用（SecurityManager 設定）
   - [✅] Node Integration 禁用（SecurityManager 設定）
   - [✅] 實作錯誤處理與備援圖示（第 41-55 行）
   - [✅] 防止記憶體洩漏（第 75 行，全域參考保存）

5. **完成定義項目對應**
   - [✅] 圖示在選單列正確顯示 ✅ 已測試
   - [✅] 支援淺色和深色模式 ✅ 已測試
   - [✅] 支援 Retina 顯示器 ✅ 已測試
   - [ ] 單元測試覆蓋率 > 80%
   - [✅] 通過設計審查
   - [✅] 程式碼審查完成

### 待完成項目
- [ ] 單元測試編寫
- [ ] 整合測試編寫
- [ ] E2E 測試編寫

## 注意事項
- 確保圖示在所有 macOS 版本（10.15+）正確顯示
- 注意記憶體使用，避免圖示資源洩漏
- 實作錯誤處理，當圖示載入失敗時的備援方案