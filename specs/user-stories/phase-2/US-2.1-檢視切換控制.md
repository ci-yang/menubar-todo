# US-2.1: 檢視切換控制

## 基本資訊
- **Story ID**: US-2.1
- **Epic**: Epic 2 - 任務檢視
- **Phase**: Phase 1 (MVP)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-1.2

## 使用者故事

**作為** 一位使用者  
**我希望** 在每日、每週和每月檢視間切換  
**以便** 我能依不同時間範圍組織我的任務

## 驗收標準

### 條件 1：檢視控制顯示
- **Given** 彈出視窗已開啟
- **When** 我查看標題區域
- **Then** 我應看到一個分段控制器，包含「每日」、「每週」、「每月」選項

### 條件 2：檢視切換功能
- **Given** 分段控制器已顯示
- **When** 我點擊每個分段
- **Then** 應立即切換到對應檢視

### 條件 3：視覺狀態
- **Given** 某個檢視已選中
- **When** 檢視載入完成
- **Then** 選中的分段應有視覺高亮顯示

### 條件 4：記憶功能
- **Given** 我選擇了某個檢視
- **When** 重新開啟應用程式
- **Then** 應記住上次選擇的檢視

## 技術規格

### 實作要點
- 在 Electron Store 中儲存上次檢視偏好設定
- 實作檢視間的平滑切換（無閃爍）
- 使用適當的狀態管理

### 程式碼位置
- 渲染程序：`src/renderer/components/ViewSwitcher.tsx`
- 狀態管理：`src/renderer/context/ViewContext.tsx`
- 設定儲存：`src/main/store.ts`

### API 使用
```typescript
// ViewSwitcher 元件
interface ViewSwitcherProps {
  currentView: 'daily' | 'weekly' | 'monthly';
  onViewChange: (view: 'daily' | 'weekly' | 'monthly') => void;
}

// 狀態管理
const [currentView, setCurrentView] = useState<ViewType>('daily');

// 儲存偏好設定
const store = new Store();
store.set('lastViewMode', currentView);
const savedView = store.get('lastViewMode', 'daily');
```

## 測試案例

### 單元測試
1. 測試 ViewSwitcher 元件渲染
2. 測試檢視切換邏輯
3. 測試偏好設定儲存和載入

### 整合測試
1. 測試檢視切換功能完整流程
2. 測試偏好設定持久化
3. 測試狀態管理正確性

### E2E 測試
1. 測試使用者完整的檢視切換操作
2. 測試檢視記憶功能
3. 測試不同檢視間的資料載入

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (標題區域)
- 切換控制規格：
  - 尺寸：總寬 240px, 高 32px
  - 分段：每日 | 週 | 月 (各 80px)
  - 背景：系統色
  - 選中狀態：主色背景, 白色文字
  - 未選中：透明背景, 次要文字色
  - 切換動畫：200ms cubic-bezier

## 完成定義
- [x] 分段控制器正確顯示
- [x] 檢視切換功能正常
- [x] 視覺狀態反饋正確
- [x] 檢視偏好設定正確儲存和載入
- [x] 切換動畫流暢
- [ ] 單元測試覆蓋率 > 80%
- [x] 通過設計審查
- [x] 程式碼審查完成

## 注意事項
- 確保檢視切換不會影響任務資料的載入狀態
- 實作適當的載入狀態指示
- 考慮使用者體驗，避免頻繁切換時的效能問題
- 確保無障礙功能，支援鍵盤導航

## 實作狀態
**狀態**: ✅ 已完成
**完成日期**: 2025-08-12

### 已實作功能
1. **ViewSwitcher Component** (`src/renderer/components/ViewSwitcher.tsx`)
   - macOS風格的分段控制器
   - 支援點擊切換視圖
   - 鍵盤快捷鍵支援 (Cmd/Ctrl+1/2/3)
   - 視覺狀態反饋與動畫效果

2. **ViewContext** (`src/renderer/context/ViewContext.tsx`)
   - 全局視圖狀態管理
   - 自動載入和儲存視圖偏好設定
   - 跨視窗同步視圖狀態

3. **PopoverApp Integration**
   - 整合ViewSwitcher到標題區域
   - 根據選擇的視圖過濾任務
   - 任務分組顯示（過期、今日、即將到來）
   - 快速添加任務功能

4. **樣式更新**
   - 符合設計規格的UI樣式
   - 支援淺色/深色模式
   - 平滑的視圖切換動畫
   - 無障礙功能支援

5. **IPC通訊整合**
   - 視圖模式變更廣播
   - 與主選單同步
   - 設定持久化

### 技術細節
- 使用React Context進行狀態管理
- CSS動畫實現平滑過渡效果
- 通過electron-store持久化設定
- 支援鍵盤導航和快捷鍵