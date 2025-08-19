# US-9.2: 深色模式支援

## 基本資訊
- **Story ID**: US-9.2
- **Epic**: Epic 9 - 使用者體驗增強
- **Phase**: Phase 2 (進階功能)
- **優先級**: P0 (關鍵功能)
- **Story Points**: 2
- **相依性**: US-1.1

## 使用者故事

**作為** 一位使用者  
**我希望** 應用程式遵循我系統的深色模式設定  
**以便** 符合我的視覺偏好

## 驗收標準

### 條件 1：系統主題同步
- **Given** 我的系統處於深色/淺色模式
- **When** 應用程式啟動
- **Then** 所有 UI 元素應使用相應的顏色

### 條件 2：選單列圖示適應
- **Given** 系統主題已設定
- **When** 應用程式運行
- **Then** 選單列圖示應切換為相應的變體（深色/淺色背景適用）

### 條件 3：即時主題切換
- **Given** 應用程式正在運行
- **When** 我在系統中切換主題
- **Then** 應用程式應即時更新主題，轉換應平滑

### 條件 4：手動主題切換
- **Given** 應用程式偏好設定已開啟
- **When** 我手動選擇主題（淺色/深色/自動）
- **Then** 手動設定應覆蓋系統設定

### 條件 5：主題一致性
- **Given** 主題已設定
- **When** 我瀏覽不同的視窗和模態
- **Then** 所有 UI 元素應保持主題一致性

## 技術規格

### 實作要點
- 監聽系統主題變更
- 實作完整的深色模式色彩調色盤
- 確保所有 UI 元素支援主題切換

### 程式碼位置
- 主題管理：`src/renderer/hooks/useTheme.ts`
- 主題提供者：`src/renderer/contexts/ThemeContext.tsx`
- CSS 變數：`src/renderer/styles/themes.css`
- 選單列圖示：`src/main/menubar.ts`

### API 使用
```typescript
type Theme = 'light' | 'dark' | 'auto';

interface ThemeConfig {
  theme: Theme;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    // ... 更多顏色定義
  };
}

const useTheme = () => {
  const [theme, setTheme] = useState<Theme>('auto');
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // 監聽系統主題變更
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');

    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  const activeTheme = useMemo(() => {
    if (theme === 'auto') {
      return systemTheme;
    }
    return theme;
  }, [theme, systemTheme]);

  const themeConfig = useMemo((): ThemeConfig => {
    return {
      theme: activeTheme,
      colors: activeTheme === 'dark' ? darkThemeColors : lightThemeColors
    };
  }, [activeTheme]);

  useEffect(() => {
    // 更新 CSS 變數
    const root = document.documentElement;
    Object.entries(themeConfig.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    // 通知主程序更新選單列圖示
    window.api.updateMenuBarIcon(activeTheme);
  }, [themeConfig]);

  return {
    theme,
    setTheme,
    activeTheme,
    themeConfig
  };
};

// 主題顏色定義
const lightThemeColors = {
  primary: '#007AFF',
  secondary: '#5856D6',
  background: '#FFFFFF',
  surface: '#F2F2F7',
  text: '#000000',
  textSecondary: '#6D6D70',
  border: '#C6C6C8',
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30'
};

const darkThemeColors = {
  primary: '#0A84FF',
  secondary: '#5E5CE6',
  background: '#000000',
  surface: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#98989D',
  border: '#38383A',
  success: '#30D158',
  warning: '#FF9F0A',
  error: '#FF453A'
};

// 主程序中的選單列圖示更新
class MenuBarManager {
  updateIcon(theme: 'light' | 'dark') {
    const iconPath = theme === 'dark' 
      ? path.join(__dirname, '../assets/icons/tray-icon-light.png')
      : path.join(__dirname, '../assets/icons/tray-icon-dark.png');
    
    this.tray?.setImage(iconPath);
  }
}
```

### CSS 主題實作
```css
/* themes.css */
:root {
  /* 淺色主題（預設） */
  --color-primary: #007AFF;
  --color-background: #FFFFFF;
  --color-text: #000000;
  --transition-theme: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

/* 所有元素使用主題變數 */
.app {
  background-color: var(--color-background);
  color: var(--color-text);
  transition: var(--transition-theme);
}

.button {
  background-color: var(--color-primary);
  color: var(--color-background);
  border: 1px solid var(--color-border);
  transition: var(--transition-theme);
}

.modal {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: 0 4px 12px rgba(0, 0, 0, var(--shadow-opacity, 0.1));
  transition: var(--transition-theme);
}
```

## 測試案例

### 單元測試
1. 測試主題切換邏輯
2. 測試系統主題偵測
3. 測試顏色變數更新
4. 測試主題持久化

### 整合測試
1. 測試主題與所有 UI 元件的整合
2. 測試選單列圖示更新
3. 測試主題轉換動畫
4. 測試主題設定的儲存

### E2E 測試
1. 測試使用者完整的主題體驗
2. 測試系統主題變更的響應
3. 測試手動主題切換
4. 測試主題在不同視窗間的一致性

## 設計參考
- 深色模式規格：深色模式規格：
  - 背景：#000000 (純黑) 或 #1C1C1E (深灰)
  - 表面：#2C2C2E (卡片背景)
  - 文字：#FFFFFF (主要), #98989D (次要)
  - 邊框：#38383A
  - 自動適應系統設定
- 顏色調色盤：顏色規格：
  - 主色：#007AFF (藍色)
  - 成功：#34C759 (綠色)
  - 警告：#FF9500 (橙色)
  - 錯誤：#FF3B30 (紅色)
  - 文字：#000000 (淺色模式), #FFFFFF (深色模式)
- 選單列圖示：選單列圖示規格：
  - 尺寸：16x16pt, 32x32px (@2x)
  - 類型：Template Image (自動適應主題)
  - 變體：淺色/深色背景適用
  - 格式：PNG 或 PDF

## 完成定義
- [ ] 系統主題同步功能正常
- [ ] 選單列圖示正確切換
- [ ] 即時主題切換平滑
- [ ] 手動主題設定功能正常
- [ ] 所有 UI 元素支援深色模式
- [ ] 主題轉換動畫流暢
- [ ] 主題設定正確持久化
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保深色模式符合 Apple Human Interface Guidelines
- 提供足夠的對比度符合無障礙要求
- 處理圖片和圖示在不同主題下的顯示
- 確保主題切換不影響應用程式效能
- 測試在不同 macOS 版本下的相容性