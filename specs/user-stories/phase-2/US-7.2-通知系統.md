# US-7.2: 建立自訂分類

## 基本資訊
- **Story ID**: US-7.2
- **Epic**: Epic 7 - 分類與組織
- **Phase**: Phase 2 (進階功能)
- **優先級**: P2 (希望有的功能)
- **Story Points**: 3
- **相依性**: US-7.1

## 使用者故事

**作為** 一位使用者  
**我希望** 建立自訂分類  
**以便** 根據我的特定需求組織任務

## 驗收標準

### 條件 1：新增分類入口
- **Given** 側邊欄的分類區域已顯示
- **When** 我點擊「新增分類」按鈕
- **Then** 應開啟分類創建對話框

### 條件 2：分類創建
- **Given** 分類創建對話框已開啟
- **When** 我輸入分類名稱並確認
- **Then** 應該：
  - 新分類出現在清單中
  - 新分類可用於任務創建
  - 分類名稱限制在 20 個字元內

### 條件 3：分類編輯
- **Given** 自訂分類存在
- **When** 我右鍵點擊或使用編輯選項
- **Then** 應允許編輯分類名稱和顏色

### 條件 4：分類刪除
- **Given** 自訂分類存在且沒有關聯任務
- **When** 我嘗試刪除分類
- **Then** 分類應被成功刪除

### 條件 5：分類刪除保護
- **Given** 自訂分類存在且有關聯任務
- **When** 我嘗試刪除分類
- **Then** 應顯示警告並要求先處理相關任務

### 條件 6：分類驗證
- **Given** 我正在創建或編輯分類
- **When** 我輸入無效資料（如重複名稱）
- **Then** 應顯示適當的錯誤訊息

## 技術規格

### 實作要點
- 驗證分類名稱的唯一性
- 限制分類名稱長度為 20 個字元
- 實作軟刪除機制保護有關聯任務的分類

### 程式碼位置
- 分類管理對話框：`src/renderer/components/CategoryManagement.tsx`
- 分類CRUD服務：`src/main/services/CategoryService.ts`
- 分類驗證邏輯：`src/renderer/utils/categoryValidation.ts`

### API 使用
```typescript
interface CustomCategory extends Category {
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CategoryFormData {
  name: string;
  color: string;
}

const useCategoryManagement = () => {
  const [categories, setCategories] = useState<CustomCategory[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const createCategory = async (formData: CategoryFormData) => {
    const validationErrors = validateCategory(formData, categories);
    if (Object.keys(validationErrors).length > 0) {
      throw new ValidationError(validationErrors);
    }

    const newCategory: CustomCategory = {
      id: nanoid(),
      name: formData.name.trim(),
      color: formData.color,
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await categoryService.createCategory(newCategory);
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = async (id: string, updates: Partial<CategoryFormData>) => {
    const validationErrors = validateCategory(updates, categories, id);
    if (Object.keys(validationErrors).length > 0) {
      throw new ValidationError(validationErrors);
    }

    await categoryService.updateCategory(id, updates);
    setCategories(prev => 
      prev.map(cat => cat.id === id 
        ? { ...cat, ...updates, updatedAt: new Date() }
        : cat
      )
    );
  };

  const deleteCategory = async (id: string) => {
    const categoryTasks = await taskService.getTasksByCategory(id);
    if (categoryTasks.length > 0) {
      throw new Error('分類中還有任務，請先移除或重新分類這些任務');
    }

    await categoryService.deleteCategory(id);
    setCategories(prev => prev.filter(cat => cat.id !== id));
  };

  return {
    categories,
    isDialogOpen,
    setIsDialogOpen,
    createCategory,
    updateCategory,
    deleteCategory
  };
};

const validateCategory = (
  data: Partial<CategoryFormData>, 
  existingCategories: CustomCategory[], 
  excludeId?: string
): Record<string, string> => {
  const errors: Record<string, string> = {};

  if (!data.name || data.name.trim().length === 0) {
    errors.name = '分類名稱為必填';
  } else if (data.name.trim().length > 20) {
    errors.name = '分類名稱不得超過 20 個字元';
  } else {
    const isDuplicate = existingCategories.some(cat => 
      cat.id !== excludeId && 
      cat.name.toLowerCase() === data.name!.trim().toLowerCase()
    );
    if (isDuplicate) {
      errors.name = '分類名稱已存在';
    }
  }

  return errors;
};
```

## 測試案例

### 單元測試
1. 測試分類創建邏輯
2. 測試分類名稱驗證
3. 測試分類編輯功能
4. 測試分類刪除保護機制

### 整合測試
1. 測試完整的分類管理流程
2. 測試自訂分類與任務的關聯
3. 測試分類數據的持久化
4. 測試分類UI的互動性

### E2E 測試
1. 測試使用者完整的分類管理體驗
2. 測試分類創建和使用流程
3. 測試分類編輯和刪除功能
4. 測試錯誤處理和驗證

## 設計參考
- 檔案：`/design-spec/wireframes/main-window-wireframe.html` (側邊欄區域)
- 分類對話框：對話框規格：
  - 尺寸：最小 400px 寬
  - 標題：18px 粗體
  - 內容：14px 正常
  - 按鈕間距：12px
  - 遮罩：rgba(0,0,0,0.5)
  - 動畫：fade-in + scale(0.95→1)
- 顏色選擇器：顔色選擇器規格：
  - 尺寸：200x150px 調色板
  - 預設色彩：8個常用色
  - 輸入框：hex 值輸入
  - 透明度滑桿：可選
  - 即時預覽：左側顯示

## 完成定義
- [ ] 新增分類按鈕正確顯示
- [ ] 分類創建對話框功能正常
- [ ] 分類名稱驗證正確運作
- [ ] 分類編輯功能正常
- [ ] 分類刪除保護機制正常
- [ ] 自訂分類在任務創建中可用
- [ ] 分類顏色選擇功能正常
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保分類管理介面支援鍵盤操作
- 提供清晰的錯誤訊息和驗證回饋
- 考慮分類的匯出和匯入功能
- 處理長分類名稱的顯示截斷
- 確保分類顏色對比度符合無障礙要求