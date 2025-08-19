# US-3.2: 取消標記完成任務

## 基本資訊
- **Story ID**: US-3.2
- **Epic**: Epic 3 - 任務管理
- **Phase**: Phase 1 (MVP)
- **優先級**: P1 (重要功能)
- **Story Points**: 1
- **相依性**: US-3.1

## 使用者故事

**作為** 一位使用者  
**我希望** 能取消標記已完成的任務  
**以便** 我能修正錯誤或重新啟用任務

## 驗收標準

### 條件 1：取消完成功能
- **Given** 任務已標記為完成
- **When** 我點擊已勾選的核取方塊
- **Then** 勾選記號應消失並伴隨動畫效果

### 條件 2：視覺狀態恢復
- **Given** 完成狀態被取消
- **When** 狀態更新完成
- **Then** 應發生以下變化：
  - 刪除線應被移除
  - 透明度應恢復至 100%
  - 變更應立即儲存

### 條件 3：歷史記錄維護
- **Given** 任務完成狀態被取消
- **When** 狀態變更
- **Then** 應維護完成歷史記錄供分析使用

## 技術規格

### 實作要點
- 維護完成歷史記錄以供分析
- 實作平滑的狀態轉換動畫
- 確保資料一致性

### 程式碼位置
- 任務項目：`src/renderer/components/TaskItem.tsx`
- 歷史記錄：`src/main/data/taskHistory.ts`

### API 使用
```typescript
// 取消完成狀態
const handleUncomplete = async (taskId: string) => {
  // 樂觀更新
  setTask(prev => ({
    ...prev,
    isCompleted: false,
    completedAt: undefined,
    uncompletedAt: new Date()
  }));
  
  // 同步到後端
  await window.api.uncompleteTask(taskId);
};
```

## 測試案例

### 單元測試
1. 測試取消完成功能
2. 測試視覺狀態恢復
3. 測試歷史記錄維護

### 整合測試
1. 測試完成/取消完成循環
2. 測試資料持久化
3. 測試動畫效果

### E2E 測試
1. 測試使用者完整操作流程
2. 測試跨檢視的狀態同步

## 設計參考
- 檔案：`/design-spec/wireframes/menubar-popover-wireframe.html` (任務項目)

## 完成定義
- [ ] 取消完成功能正常運作
- [ ] 視覺狀態正確恢復
- [ ] 動畫效果流暢
- [ ] 歷史記錄正確維護
- [ ] 單元測試覆蓋率 > 80%
- [ ] 通過設計審查
- [ ] 程式碼審查完成

## 注意事項
- 確保動畫方向與完成動畫相反
- 維護任務操作的審計追蹤
- 考慮防止意外點擊的 UX 設計