# smart-mfg-sandbox-sim

智慧製造中小企業 AI 沙盒模擬系統。**全部為虛構模擬資料，不可作為研究結果。**

## 使用
下載後以瀏覽器開啟 `index.html`，不需安裝任何軟體。測試：開啟 `tests/tests.html`。

## 流程
DEMATEL → DANP → VIKOR → ABC → ZOGP → 人工覆核

## 目錄
- `data/sim-data.js`：模擬企業、準則、影響矩陣、方案資料
- `src/core.js`：計算核心
- `src/app.js`、`index.html`：操作介面
- `tests/tests.html`：計算與限制檢查

## 模型設定與簡化
- ANP 以 DANP 代替（由 DEMATEL 總影響矩陣推權重），未做 Saaty 成對比較與一致性檢定。
- 硬限制：預算、AI 耗能、治理門檻、數位雙生須搭配設備預測分析。
- 目標依序：流程改善率、導入時數、效益；同分取成本低者。
- 流程改善率假設可跨方案加總。
- 政府經費補助僅為評分準則，未自成本扣除。
- 覆核紀錄只存於目前頁面，關閉前請匯出。
