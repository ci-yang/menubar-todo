# US-9.1: 鍵盤快捷鍵

## 基本資訊
- **Story ID**: US-9.1
- **Epic**: Epic 9 - 使用者體驗增強
- **Phase**: Phase 2 (進階功能)
- **優先級**: P1 (重要功能)
- **Story Points**: 3
- **相依性**: US-1.2, US-4.1

## 使用者故事

**作為** 一位高效使用者  
**我希望** 使用鍵盤快捷鍵  
**以便** 更有效率地管理任務

## 驗收標準

### 條件 1：基本快捷鍵
- **Given** 應用程式處於活動狀態
- **When** 我使用鍵盤快捷鍵
- **Then** 應支援以下快捷鍵：
  - Cmd+N：新增任務
  - Cmd+F：聚焦搜尋
  - Cmd+1/2/3：切換檢視（每日/每週/每月）
  - Space：切換任務完成狀態
  - Delete：刪除選中任務
  - Escape：關閉模態/彈出視窗

### 條件 2：導航快捷鍵
- **Given** 任務清單已顯示
- **When** 我使用方向鍵
- **Then** 應能在任務間導航

### 條件 3：選擇快捷鍵
- **Given** 任務清單已顯示
- **When** 我使用 Cmd+A
- **Then** 應選擇所有任務

### 條件 4：快捷鍵文件
- **Given** 我開啟偏好設定
- **When** 我查看快捷鍵區域
- **Then** 所有快捷鍵應有清楚的說明文件

### 條件 5：快捷鍵衝突避免
- **Given** 快捷鍵已實作
- **When** 我使用快捷鍵
- **Then** 不應與系統快捷鍵產生衝突

### 條件 6：全域快捷鍵
- **Given** 應用程式在背景運行
- **When** 我使用全域快捷鍵（如 Cmd+Shift+T）
- **Then** 應快速開啟/切換應用程式

## 技術規格

### 實作要點
- 適當註冊全域快捷鍵
- 避免與系統快捷鍵衝突
- 提供清晰的快捷鍵說明文件

### 程式碼位置
- 快捷鍵管理：`src/main/services/ShortcutManager.ts`
- 快捷鍵處理：`src/renderer/hooks/useKeyboardShortcuts.ts`
- 快捷鍵設定：`src/renderer/components/ShortcutSettings.tsx`

### API 使用
```typescript
interface ShortcutConfig {
  key: string;
  modifiers: string[];
  action: string;
  global?: boolean;
  description: string;
}

const shortcuts: ShortcutConfig[] = [
  {
    key: 'n',
    modifiers: ['cmd'],
    action: 'NEW_TASK',
    description: '新增任務'
  },
  {
    key: 'f',
    modifiers: ['cmd'],
    action: 'FOCUS_SEARCH',
    description: '聚焦搜尋'
  },
  {
    key: '1',
    modifiers: ['cmd'],
    action: 'SWITCH_TO_DAILY',
    description: '切換至每日檢視'
  },
  {
    key: 't',
    modifiers: ['cmd', 'shift'],
    action: 'TOGGLE_APP',
    global: true,
    description: '切換應用程式顯示'
  }
];

const useKeyboardShortcuts = () => {
  const { dispatch } = useAppContext();
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const activeShortcut = findMatchingShortcut(event, shortcuts);
      
      if (activeShortcut) {
        event.preventDefault();
        handleShortcutAction(activeShortcut.action);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleShortcutAction = (action: string) => {
    switch (action) {
      case 'NEW_TASK':
        dispatch({ type: 'OPEN_TASK_MODAL' });
        break;
      case 'FOCUS_SEARCH':
        document.getElementById('search-input')?.focus();
        break;
      case 'SWITCH_TO_DAILY':
        dispatch({ type: 'SET_VIEW', payload: 'daily' });
        break;
      // ... 其他動作
    }
  };
};

const findMatchingShortcut = (
  event: KeyboardEvent, 
  shortcuts: ShortcutConfig[]
): ShortcutConfig | null => {
  return shortcuts.find(shortcut => {
    const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
    const modifiersMatch = shortcut.modifiers.every(modifier => {
      switch (modifier) {
        case 'cmd': return event.metaKey;
        case 'ctrl': return event.ctrlKey;
        case 'shift': return event.shiftKey;
        case 'alt': return event.altKey;
        default: return false;
      }
    });
    
    return keyMatches && modifiersMatch;
  }) || null;
};

// 主程序中註冊全域快捷鍵
class ShortcutManager {
  registerGlobalShortcuts() {
    const globalShortcuts = shortcuts.filter(s => s.global);
    
    globalShortcuts.forEach(shortcut => {
      const accelerator = this.buildAccelerator(shortcut);
      
      globalShortcut.register(accelerator, () => {
        this.handleGlobalShortcut(shortcut.action);
      });
    });
  }

  private buildAccelerator(shortcut: ShortcutConfig): string {
    const parts = [...shortcut.modifiers];
    parts.push(shortcut.key);
    return parts.join('+');
  }

  private handleGlobalShortcut(action: string) {
    switch (action) {
      case 'TOGGLE_APP':
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
        break;
    }
  }
}
```

## 測試案例

### 單元測試
1. 測試快捷鍵匹配邏輯
2. 測試各種快捷鍵組合
3. 測試快捷鍵動作分派
4. 測試快捷鍵衝突檢測

### 整合測試
1. 測試快捷鍵與UI元件的整合
2. 測試全域快捷鍵功能
3. 測試快捷鍵在不同視窗狀態下的行為
4. 測試快捷鍵的啟用/禁用

### E2E 測試
1. 測試使用者完整的快捷鍵體驗
2. 測試各種快捷鍵組合的正確執行
3. 測試快捷鍵在不同應用程式狀態下的行為
4. 測試快捷鍵說明文件的準確性

## 設計參考
- 快捷鍵設定介面：`/design-spec/wireframes/preferences-wireframe.html`
- 快捷鍵提示：工具提示規格：
  - 背景：深灰色, 80% 透明
  - 文字：12px 白色
  - 內距：4px 8px
  - 圓角：4px
  - 延遲：hover 500ms 後顯示
- 鍵盤導航：鍵盤導航規格：
  - Tab 順序：從上到下, 左到右
  - 焦點指示：3px 主色邊框
  - 捷徑提示：顯示在按鈕旁
  - 鍵盤地圖：? 鍵顯示幫助

## 完成定義
- [ ] 所有基本快捷鍵正常運作
- [ ] 導航快捷鍵功能正常
- [ ] 全域快捷鍵正確註冊
- [ ] 快捷鍵不與系統衝突
- [ ] 快捷鍵說明文件完整
- [ ] 快捷鍵設定介面正常運作
- [ ] 快捷鍵響應迅速（< 100ms）
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保快捷鍵符合 macOS 慣例
- 提供視覺提示顯示可用的快捷鍵
- 處理不同鍵盤佈局的相容性
- 考慮讓使用者自訂快捷鍵的可能性
- 確保快捷鍵在不同語言環境下正常運作