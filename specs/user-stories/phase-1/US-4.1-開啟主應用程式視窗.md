# US-4.1: 開啟主應用視窗

## 基本資訊
- **Story ID**: US-4.1
- **Epic**: Epic 4 - 主視窗與任務創建
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 3
- **相依性**: US-1.2

## 使用者故事

**身為** 使用者  
**我想要** 點擊「管理待辦事項」開啟主視窗  
**以便** 使用完整功能管理任務

## 驗收標準

### 條件 1：視窗開啟功能
- **Given** 彈出視窗已開啟
- **When** 我點擊「管理待辦事項」按鈕
- **Then** 主應用視窗應開啟（最小尺寸 600x400px）

### 條件 2：視窗特性
- **Given** 主視窗已開啟
- **When** 我查看視窗
- **Then** 視窗應該：
  - 可調整大小
  - 記住位置和大小設定
  - 支援所有標準視窗控制項

### 條件 3：彈出視窗行為
- **Given** 主視窗開啟成功
- **When** 主視窗顯示
- **Then** 彈出視窗應自動關閉

### 條件 4：單例視窗
- **Given** 主視窗已經開啟
- **When** 我再次點擊「管理待辦事項」
- **Then** 應將現有視窗帶到前台，而非開啟新視窗

## 技術規格

### 實作要點
- 在 Electron Store 中儲存視窗邊界
- 實作適當的視窗生命週期管理
- 確保主視窗的單例模式

### 程式碼位置
- 主程序：`src/main/windows/mainWindow.ts`
- 視窗管理：`src/main/windowManager.ts`
- 儲存設定：`src/main/store.ts`

### API 使用
```typescript
// 主視窗創建和管理
class MainWindowManager {
  private mainWindow: BrowserWindow | null = null;
  
  createOrShow() {
    if (this.mainWindow) {
      this.mainWindow.show();
      this.mainWindow.focus();
      return;
    }
    
    const bounds = store.get('mainWindowBounds', {
      width: 800,
      height: 600,
      x: undefined,
      y: undefined
    });
    
    this.mainWindow = new BrowserWindow({
      ...bounds,
      minWidth: 600,
      minHeight: 400,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(__dirname, '../preload/index.js')
      }
    });
    
    // 保存視窗邊界
    this.mainWindow.on('close', () => {
      store.set('mainWindowBounds', this.mainWindow!.getBounds());
    });
  }
}
```

## 測試案例

### 單元測試
1. 測試視窗創建邏輯
2. 測試邊界儲存和載入
3. 測試單例模式實作

### 整合測試
1. 測試從彈出視窗開啟主視窗
2. 測試視窗狀態管理
3. 測試彈出視窗關閉行為
4. 測試重複開啟處理

### E2E 測試
1. 測試完整的視窗開啟流程
2. 測試視窗大小和位置記憶
3. 測試多次開啟行為
4. 測試視窗關閉和重新開啟

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html`
- 視窗規格：
  - 最小尺寸：600x400px
  - 預設尺寸：800x600px
  - 最大尺寸：無限制
  - 標題列：macOS 原生風格
  - 背景：系統背景色
  - 圓角：10px (macOS 標準)
  - 陰影：系統預設視窗陰影

## 完成定義
- [ ] 主視窗正確開啟
- [ ] 視窗大小和位置可調整
- [ ] 邊界設定正確儲存和載入
- [ ] 彈出視窗自動關閉
- [ ] 單例模式正確運作
- [ ] 標準視窗控制項正常
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保視窗在多螢幕環境下正確定位
- 處理螢幕解析度變化的情況
- 實作適當的錯誤處理
- 考慮視窗最小化到系統匣的行為
- 確保視窗關閉時不退出整個應用程式