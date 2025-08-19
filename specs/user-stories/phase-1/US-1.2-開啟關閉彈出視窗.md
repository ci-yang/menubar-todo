# US-1.2: 切換彈出視窗

## 基本資訊
- **Story ID**: US-1.2
- **Epic**: Epic 1 - 選單列整合
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 3
- **相依性**: US-1.1

## 使用者故事

**身為** 使用者  
**我想要** 點擊 Menu Bar 圖示來開關彈窗  
**以便** 快速查看任務並在完成後關閉

## 驗收標準

### 條件 1：基本開啟/關閉功能
- **Given** 選單列圖示已顯示
- **When** 我單擊圖示
- **Then** 彈出視窗應在圖示下方開啟（320x480px）
- **And** 再次點擊圖示應關閉彈出視窗

### 條件 2：外部點擊關閉
- **Given** 彈出視窗已開啟
- **When** 我點擊視窗外的區域
- **Then** 彈出視窗應自動關閉

### 條件 3：鍵盤操作
- **Given** 彈出視窗已開啟
- **When** 我按下 ESC 鍵
- **Then** 彈出視窗應關閉

### 條件 4：視覺效果
- **Given** 彈出視窗開啟或關閉時
- **When** 動畫播放
- **Then** 應有微妙的陰影和模糊效果
- **And** 動畫持續時間應為 250ms ease-out

## 技術規格

### 實作要點
- 實作焦點管理以正確處理關閉行為
- 位置計算必須處理不同螢幕尺寸
- 確保視窗在不同螢幕配置下正確定位

### 程式碼位置
- 主程序：`src/main/menubar.ts`
- 渲染程序：`src/renderer/components/Popover.tsx`

### API 使用
```typescript
import { BrowserWindow, screen } from 'electron';

// 彈出視窗建立和定位
const popoverWindow = new BrowserWindow({
  width: 320,
  height: 480,
  show: false,
  frame: false,
  resizable: false,
  transparent: true
});

// 計算最佳位置
const bounds = tray.getBounds();
const windowBounds = popoverWindow.getBounds();
const x = Math.round(bounds.x + (bounds.width / 2) - (windowBounds.width / 2));
const y = Math.round(bounds.y + bounds.height);
```

## 測試案例

### 單元測試
1. 測試視窗建立和銷毀
2. 測試位置計算邏輯
3. 測試事件監聽器註冊/移除

### 整合測試
1. 測試點擊圖示開啟/關閉功能
2. 測試外部點擊關閉行為
3. 測試 ESC 鍵關閉功能
4. 測試多螢幕環境下的位置計算

### E2E 測試
1. 測試完整的使用者互動流程
2. 測試動畫效果和效能
3. 測試不同螢幕解析度下的行為

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html`
- 動畫規格：
  - 開啟動畫：fade-in + slide-down, 250ms cubic-bezier(0.4, 0, 0.2, 1)
  - 關閉動畫：fade-out + slide-up, 200ms ease-in
  - 透明度：0 → 1 (開啟), 1 → 0 (關閉)
  - 位移：-10px → 0 (開啟), 0 → -10px (關閉)
  - 陰影：多層陰影增強立體感

## 完成定義
- [✅] 彈出視窗正確開啟和關閉
- [✅] 外部點擊關閉功能正常
- [✅] ESC 鍵關閉功能正常
- [✅] 視窗位置在不同螢幕配置下正確
- [✅] 動畫效果流暢且符合設計規格
- [ ] 單元測試覆蓋率 > 80%
- [✅] 通過設計審查
- [✅] 程式碼審查完成

## 實作狀態

### 已完成項目
1. **WindowManager 彈出視窗管理** (`src/main/managers/WindowManager.ts`)
   - [✅] 建立 320x480px 彈出視窗
   - [✅] 設定無邊框、透明背景、圓角陰影
   - [✅] 實作視窗顯示/隱藏邏輯
   - [✅] 防止視窗被銷毀（重複使用）
   - [✅] 基本的 blur 事件處理（開發模式除外）

2. **MenuBarManager 點擊處理** (`src/main/managers/MenuBarManager.ts`)
   - [✅] 托盤圖示點擊切換彈出視窗
   - [✅] 計算視窗位置（圖示下方）
   - [✅] 處理多螢幕顯示器邊界
   - [✅] Windows/Linux/macOS 平台差異處理

3. **彈出視窗渲染程序** (`src/renderer/PopoverApp.tsx`)
   - [✅] 基本的 React 應用程式架構
   - [✅] 載入和顯示待辦事項
   - [✅] 日/週/月視圖切換
   - [✅] 空狀態處理

4. **安全性設定**
   - [✅] Context Isolation 啟用
   - [✅] Node Integration 禁用  
   - [✅] Sandbox 模式啟用
   - [✅] Preload script 安全橋接

### 新增完成項目 (本次更新)
1. **ESC 鍵關閉功能** (`src/main/managers/WindowManager.ts`)
   - [✅] 在彈出視窗註冊 ESC 鍵監聽器
   - [✅] 實作關閉邏輯 (before-input-event)

2. **改進焦點管理** (`src/main/managers/WindowManager.ts`)
   - [✅] 完善 blur 事件處理（生產環境）
   - [✅] 處理開發工具開啟時的特殊情況
   - [✅] 加入延遲防止點擊內部時的閃爍

3. **視覺效果和動畫** (`src/renderer/styles/popover.css`)
   - [✅] 實作 250ms cubic-bezier 動畫
   - [✅] 加強陰影和模糊效果（多層陰影）
   - [✅] macOS vibrancy 效果 (popover 類型)
   - [✅] 任務項目滑動動畫效果

4. **改進視窗定位** (`src/main/managers/MenuBarManager.ts`)
   - [✅] 優化多螢幕支援邏輯
   - [✅] 改進邊界檢測與padding
   - [✅] 處理各種taskbar位置（Windows）
   - [✅] 加入開發模式定位偵錯記錄

### 待完成項目
1. **測試覆蓋**
   - [ ] 單元測試編寫
   - [ ] 整合測試編寫
   - [ ] E2E 測試編寫

## 注意事項
- 確保在多螢幕環境下視窗不會超出螢幕邊界
- 注意記憶體管理，避免視窗物件洩漏
- 實作適當的錯誤處理機制
- 考慮無障礙功能，確保鍵盤導航正常