# ready-ui

面向 AI 開發代理（Claude Code、Codex、Antigravity、pi）的**繁體中文使用者介面設計與驗收技能**。

`ready-ui` 不賣單一視覺範本，也不把「去 AI 味」簡化成換字體或套極簡風。它要求代理先寫出可驗證的使用者任務成功條件，從產品既有設計系統出發，精簡會干擾判斷與操作的制式裝飾，最後用 **Playwright 三寬度截圖**與 **axe-core 無障礙掃描**實際操作並交付證據。

---

## 核心原則與規則優先順序

動手設計或改版前，先寫一句可觀察的成功條件（例如：「館員能找出今天到期的預約，並確認催還通知已送出」）。當各項考量發生衝突時，嚴格依下列順序取捨：

```text
1. 使用者需求與無障礙  >  2. 產品設計規範  >  3. 操作效率  >  4. 視覺美學  >  5. 裝飾性設計
```

- **去 AI 味不等於極簡**：把紫色漸層換成米白背景加大型襯線字，只會得到另一套制式外觀。每次拿掉或保留元素，都必須回答它對判斷、操作或品牌辨識的作用（見 [精簡實例](references/anti-ai-patterns.md)）。
- **產品規範優先**：字體、色彩、資訊密度與元件規則由各產品專案自行維護；本技能提供的是做決定的依據與可重現的驗收方法（缺乏規範時可從 [設計系統範本](templates/design-system.md) 起步）。
- **繁體中文排版與混排**：內建繁體中文字形回退、標點、窄欄斷行與中日韓混排指引（見 [中日韓排版](references/cjk-typography.md)）。

---

## 五階段流程與任務入口

依任務類型直接進入對應流程——新做介面與改版走完整五階段，唯讀 UI 審查直接進入工程驗收並交付報告：

![ready-ui 設計與無障礙驗收流程](docs/images/ready-ui-workflow.svg)

| 任務情境 | 入口文件 | 交付重點 |
| --- | --- | --- |
| **新做介面** | [workflows/design.md](workflows/design.md) | 定義主流程與變異案例 → 對齊或補建設計系統 → 實字排版與精簡 → 以同版操作前後證據驗收 |
| **改版與去 AI 味** | [workflows/redesign.md](workflows/redesign.md) | 先留舊版基準截圖 → 逐項寫出可見問題 → 同資料同寬度比較舊版與新版，再附新版操作前後證據 |
| **唯讀 UI 審查** | [workflows/review.md](workflows/review.md) | 不改產品碼，直接執行三寬度截圖、axe-core 掃描與鍵盤人工檢查，以 [審查報告範本](templates/ui-review-report.md) 交付結論 |

### 唯一驗收結論（三選一）

每次驗收只下一個明確判定，且**只有 `PASS` 可作為該範圍已驗收的交付依據**：

| 判定 | 適用條件 |
| --- | --- |
| **`PASS`** | 主流程與成功條件成立；320px、768px、1440px 三寬度截圖、操作前後狀態與 axe-core 報告齊全；鍵盤焦點與待判讀項均人工覆核通過，無未修正缺陷。 |
| **`REVISE`** | 重做任務時確認可重現缺陷（例如鍵盤無法送出、展開後出現無名稱按鈕、窄螢幕文字遭遮擋或溢位），記錄重現步驟、影響與重驗條件。 |
| **`ESCALATE`** | 存在需產品負責人裁決的衝突，或因登入權限、執行環境、測試資料受限而無法補齊關鍵證據；明列缺件與解除條件。 |

---

## 工程驗收實測圖解（內建取書預約範例）

技能隨附離線可執行的繁體中文範例 [scripts/fixtures/pickup.html](scripts/fixtures/pickup.html) 與操作模組 [scripts/fixtures/pickup.mjs](scripts/fixtures/pickup.mjs)。工具會在三個獨立瀏覽器環境依序模擬手機 `320 × 740`（行動視窗與觸控）、平板 `768 × 1024`（行動視窗與觸控）、桌面 `1440 × 900`，先按 `Tab` 確認焦點與收合狀態，再按 `Enter` 展開取書地點與時段並確認焦點保留。

### 手機寬度（320 × 740）：操作前 vs 操作後

| 操作前（`Tab` 聚焦按鈕、資訊收合） | 操作後（`Enter` 展開地點與時段、焦點留在按鈕） |
| :---: | :---: |
| ![320px 操作前](docs/images/pickup-320-before.png) | ![320px 操作後](docs/images/pickup-320-after.png) |

### 桌面寬度（1440 × 900）：操作前 vs 操作後

| 操作前（`Tab` 聚焦按鈕、資訊收合） | 操作後（`Enter` 展開地點與時段、焦點留在按鈕） |
| :---: | :---: |
| ![1440px 操作前](docs/images/pickup-1440-before.png) | ![1440px 操作後](docs/images/pickup-1440-after.png) |

### 內建範例實測結果摘要

| 視窗尺寸 | 操作前／後自動違規數 | 待判讀數（已人工覆核） | 橫向溢位像素 |
| --- | :---: | :---: | :---: |
| 手機 `320 × 740` | 0 ／ 0 | 1 ／ 1（`h1` 對比實測 14.68:1） | 0 ／ 0 |
| 平板 `768 × 1024` | 0 ／ 0 | 1 ／ 1（`h1` 對比實測 14.68:1） | 0 ／ 0 |
| 桌面 `1440 × 900` | 0 ／ 0 | 1 ／ 1（`h1` 對比實測 14.68:1） | 0 ／ 0 |

---

## 快速安裝與使用

### 1. 取得儲存庫並連結至各 AI 代理技能目錄

需要 Node.js `22.12` 以上版本。建議將本專案複製到 `~/Codes/ready-ui`，再建立符號連結讓各代理共用同一份正本：

```bash
git clone https://github.com/moregatest/ready-ui.git ~/Codes/ready-ui

mkdir -p ~/.agents/skills ~/.claude/skills ~/.codex/skills
ln -sfn ~/Codes/ready-ui ~/.agents/skills/ready-ui
ln -sfn ~/.agents/skills/ready-ui ~/.claude/skills/ready-ui
ln -sfn ~/.agents/skills/ready-ui ~/.codex/skills/ready-ui
```

### 2. 安裝瀏覽器驗收工具（Playwright + axe-core）

```bash
cd ~/Codes/ready-ui
npm ci --ignore-scripts --no-audit --no-fund
./node_modules/.bin/playwright install --only-shell chromium
```

### 3. 執行內建範例驗收

每次驗收請使用新的輸出目錄（工具會保護既有目錄不覆寫前次證據）：

```bash
cd ~/Codes/ready-ui
run_dir=$(mktemp -d)

node scripts/screenshot-review.mjs scripts/fixtures/pickup.html "$run_dir/screens" scripts/fixtures/pickup.mjs
node scripts/accessibility-test.mjs scripts/fixtures/pickup.html "$run_dir/axe" scripts/fixtures/pickup.mjs
```

檢查實際產品時，將第一個參數換成測試網址或本機 HTML 路徑，第三個參數換成該產品的操作模組（匯出 `before(page)` 與 `after(page)`；省略則僅取初始畫面）。

| 結束碼 | 意義 |
| :---: | --- |
| `0` | 截圖完成，或無障礙掃描未檢出自動違規（仍須逐張看圖與人工覆核待判讀項） |
| `1` | 無障礙掃描檢出違規（見 `axe/axe.json` 受影響節點） |
| `2` | 參數錯誤、頁面無法開啟、操作斷言失敗或輸出目錄已存在（失敗時仍嘗試保存當下畫面與 `actionError`） |

---

## 專案目錄結構

```text
ready-ui/
├── SKILL.md                       技能主入口：觸發條件、五階段、規則優先順序與交付判定
├── README.md                      本說明文件
├── NOTICE.md                      上游參考作品、改寫範圍與授權聲明原文
├── package.json / package-lock.json  Node 22.12+ 下限與 Playwright / axe-core 鎖定版本
├── docs/images/                   說明用流程圖 SVG 與取書範例三視窗截圖
├── references/
│   ├── design-principles.md       需求、規範與資訊密度衝突時的取捨準則
│   ├── user-experience.md         如何把需求與假設寫成可重做的任務
│   ├── visual-design.md           用實際案例說明視覺重心與品牌識別
│   ├── anti-ai-patterns.md        精簡制式裝飾後的資訊、行動與識別檢查
│   ├── cjk-typography.md          繁體中文字形回退、標點、斷行與混排規範
│   └── accessibility.md           鍵盤、焦點、可讀性、重排與讀屏驗收方式
├── workflows/
│   ├── design.md                  新做介面流程
│   ├── redesign.md                改版與去 AI 味流程
│   └── review.md                  工程驗收與審查判定流程
├── templates/
│   ├── design-system.md           產品端設計系統與頁面例外範本
│   └── ui-review-report.md        單一判定審查報告範本
└── scripts/
    ├── browser-review.mjs         共用瀏覽器環境、三視窗設定與失敗取證核心
    ├── screenshot-review.mjs      三寬度截圖、版面寬度與橫向溢位量測工具
    ├── accessibility-test.mjs     多狀態 axe-core 無障礙掃描工具
    └── fixtures/
        ├── pickup.html            離線取書預約測試頁
        └── pickup.mjs             鍵盤操作與狀態斷言範例模組
```

---

## 致謝與來源授權

`ready-ui` 的流程架構、範本、範例頁與瀏覽器驗收腳本皆依本地實務需求獨立撰寫與重組，但設計脈絡深受以下四個公開 UI 技能專案啟發，謹此致謝：

- **[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)**（Next Level Builder，MIT）— 啟發了「產品共用設計系統＋局部頁面例外」的整理思路（見 [templates/design-system.md](templates/design-system.md)）。
- **[heydamir/unslop](https://github.com/heydamir/unslop)**（Damir Sokolovsky `@heydamir`，CC BY 4.0）— 啟發並改寫了「從產品素材找識別線索、讓內容決定視覺重心」的視覺原則，以及按語系選字體與標點斷行的中日韓排版觀念（見 [references/visual-design.md](references/visual-design.md)、[references/cjk-typography.md](references/cjk-typography.md)）。
- **[LeoStehlik/no-slop-ui](https://github.com/LeoStehlik/no-slop-ui)**（Leo Stehlik，MIT）— 啟發了以任務比較為中心的操作前後驗證流程，以及 `PASS`／`REVISE`／`ESCALATE` 三選一審查判定機制（見 [workflows/review.md](workflows/review.md)、[templates/ui-review-report.md](templates/ui-review-report.md)）。
- **[Microck/ui-unslop](https://github.com/Microck/ui-unslop)**（Microck）— 借鏡「每個視覺元素都必須證明自身價值」及「去 AI 味不等於套用極簡範本」的精簡哲學；因查閱版本未列授權檔，本專案僅吸收理念，未取用其文字、案例或程式碼（見 [references/anti-ai-patterns.md](references/anti-ai-patterns.md)）。

詳細的查閱版本（commit）、改寫範圍與著作權聲明（含 `unslop` 之 CC BY 4.0 署名與 `no-slop-ui` 之 MIT 授權原文）請見 [NOTICE.md](NOTICE.md)。
