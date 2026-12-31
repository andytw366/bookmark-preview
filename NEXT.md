# 接手指南 / 待辦

最後更新：2026-12-23（**1.5.0 已合併到 main、打包好，等使用者上傳 AMO**。上傳後把這行改成「已送審」。）

**試用中**：`PRINCIPLES.md`（取捨原則 P1–P5，2026-12-31 加入）。2027-01-14 左右問使用者：同類問題是不是比較少被問、
依原則做的決定有沒有常被推翻。沒感覺就刪掉它和 `CLAUDE.md` 的「Choosing between two reasonable designs」。

## 1.5.0：全面改進（2026-12-23）

兩個空間、側邊欄與全頁瀏覽都有（例外寫在該項）。細節在 `docs/interface.md` 與 `docs/vault.md`。

- **刪除可以復原**：單一書籤直接刪＋「復原」；有內容的資料夾與多選先問。多選可以批量刪除（以前沒有）。
- **編輯網址**（以前只能改名）、**排序資料夾**、**全部開啟**、**加入目前頁面**（只有側邊欄）。
- **搜尋**：多個字、`"整段"`、`-排除`、`site:`、`in:`、`is:recent`、`is:duplicate`，不分全形半形。
- **鍵盤**：`/`、搜尋框的 ↓ 與 Enter、Delete、F2、Esc 退出多選。
- **主題**：設定頁 →「外觀」可以固定淺色或深色。
- **順手修掉的**：側邊欄右鍵把資料夾移入隱私空間按了沒反應；設定頁的數字欄位刪不掉第一個數字；
  提示在滑鼠停著時還是會消失；預覽圖張數不會更新；資料夾卡片的空白格子。
- **效能**（Firefox 162、headless，新舊各跑一次）：3000 張預覽圖時清除 1808→391 ms、算用量 304→214 ms。
  搜尋 5000 筆每鍵 6 ms 不變；**每次開頁後的第一鍵慢了約 10 ms**（11→21 ms，新語法要先整理文字）。

驗證：`npm run e2e` 五組。**沒有驗的**：真的側邊欄外框、拖拽、權限提示、兩台裝置同步（隱私空間的復原會產生新 id，
合併規則只有單元測試）。

下一步：使用者上傳 AMO（要貼的文字：`amo/listing.md` 版本說明（1.5.0）、`python3 scripts/amo-paste.py` 產生的
`amo/paste/reviewer-notes.txt`）。

**之後再做**：UI 改版。這一版沿用 1.3.0 的版面，使用者 2026-12-23 說先這樣、未來再考慮；開工前先問最想改哪個畫面，做幾個版本給使用者挑。

## 之前的狀態

最後更新：2026-10-16（**1.4.0 已上架**：同步瘦身＋方案 4「隱私空間改用書籤同步」。兩台電腦驗過 1～6 ✅，手機沒測；
網址列打 `data` 會跳出同步書籤是已知限制，使用者選擇維持 `data:,`。目前沒有排定的下一項工作，開工前問使用者。）

## （已完成）方案 4 兩台實機驗收與 1.4.0 上架（2026-10-16）

### 已決定：網址列打 `data` 會跳出同步書籤 —— **維持 `data:,`（使用者 2026-10-16 選 A，不要再改）**

D 期實機驗收第 3 條沒過：網址列打 `data`（`data:,` 的 scheme 本身就是單字開頭）或打塊的開頭（`aa…`，每塊 base32 的
第一個字一定是 `a`，因為塊號的第 1 byte 很小）都會跳出那幾筆 `data:,…` 書籤；打常見字、打密文中間的字串都不會。
第 0 期的表只測了後者，所以設計時以為 `data` 不會比對到。

實測（同一個 Firefox 153）：網址改成 `javascript://` + base32 時，**網址列完全不會列出它**（Firefox 預設
`browser.urlbar.filter.javascript = true`，除非輸入本身以 `javascript:` 開頭）；打 `java`、`javascript`、塊的開頭、
中間都不出現。`//` 之後整串是 JS 註解，點下去什麼都不做；Places 收 60,013 字元、讀回一致。截圖
`3-urlbar-javascript-scheme-experiment.png`。

| 選項 | 代價 |
|---|---|
| A. 維持 `data:,`（現狀） | 打 `data`、`dat`、`aa` 開頭的字會在建議清單看到一筆奇怪的 `data:,aaaq…`（不洩漏內容，只是礙眼、透露「有這東西」—— 資料夾本來就在書籤選單看得到） |
| B. 改 `javascript://` | 網址列完全看不到；但要重做第 0 期（兩台電腦確認書籤同步帶得過 60 KB 的 `javascript:` 書籤）、改範例圖與文件；AMO 審查員看到「擴充套件建立 `javascript:` 書籤」可能會問（要在審查備註先說明是註解、不會執行任何東西）；Firefox 若哪天不再過濾 `javascript:`，也就回到 A |

格式沒發布過（version 3 只在這個建置裡），所以現在改不需要相容處理：`bookmark-store.ts` 的 `DATA_PREFIX` 一處，
讀的那邊兩種前綴都認即可。**使用者選了 A，不改。** 驗收第 3 條視為已知限制，`docs/sync-and-backup.md` 已照實寫。

### 要使用者在兩台電腦上做的驗證（容器做不到：沒有 Firefox 帳號）

**2026-10-16 使用者回報：1～6 全部 ✅**（開關會自己跟著換、資料夾 id 兩台相同、雙向改動都到、`updatedAt` 不會每次同步都變、關回去兩台的資料夾都消失）。
**7（手機版）沒有確認到**，維持「沒測」。下一步：commit、1.4.0 送審。

A、B 是兩台電腦。前提：兩台都換上這次的建置（`npm run build` 之後的 `dist/`，照平常裝的方式）、登入同一個 Firefox 帳號、
`about:preferences#sync` 裡**「書籤」與「附加元件」都有勾**、兩台都已經在用隱私空間同步（目前雲端是 storage.sync 那份）。
下面的「主控台」指 `about:debugging` → 這個 Firefox → 書籤預覽 →「檢測」的主控台（先跑 `location.pathname` 確認是背景頁）。

1. **起點**：兩台都解鎖，設定頁 → 同步：「雲端副本」是「完整」，兩台側邊欄隱私分頁的筆數一樣。記下筆數。
2. **A 打開「改用書籤同步」**：開關下出現「已改用書籤同步…」。A 的書籤管理員（Ctrl+Shift+O）→ 其他書籤 → 多一個
   「書籤預覽：隱私空間的同步資料（請勿修改）」，裡面 1～幾筆「（無標題）」、網址 `data:,…`。A 的側邊欄看不到它。
   A 主控台：`(await browser.storage.sync.get('vaultPack')).vaultPack` → 記下 `folderId`、`chunks`、`updatedAt`。
3. **A 按「立即同步」**（`about:preferences#sync`），等一分鐘，**B 按「立即同步」**；B 可能要再按一次（meta 與書籤是兩條同步，
   先到一邊時 B 會顯示「傳輸中」，這是正常的）。
4. **B 檢查**：設定頁「改用書籤同步」的開關**自己變成打開**、雲端副本「完整」；B 的書籤管理員有同一個資料夾、筆數同 A 的
   `chunks`；B 主控台 `(await browser.storage.sync.get('vaultPack')).vaultPack.folderId` 與 A 記下的**相同**；B 的側邊欄看不到那個資料夾、
   隱私空間筆數沒變。
5. **雙向改動**：B 新增或改名一筆隱私書籤 → B 立即同步 → A 立即同步（必要時兩次）→ A 看得到那筆。再從 A 改一筆、反向做一次。
   兩台的 `vaultPack.updatedAt` 應該停在同一個值，**不會**每次同步都變（會一直變就是互相覆蓋，回報）。
6. **關回去**（隱私空間小於約 95 KB 才能關；太大時會拒絕並說明，這也是要看的）：A 關掉開關 → A、B 依序立即同步 → B 的開關自己變關、
   兩台的那個資料夾都消失、B 的隱私空間筆數不變。
7. （順便看）手機版 Firefox 登入同一個帳號後，書籤裡有沒有出現那個資料夾。手機本來就用不到（中介資料在 storage.sync，Android 不同步它），
   只是補一個「沒測」。
8. 有任何一步卡住（例如「傳輸中」超過 10 分鐘）：回報兩台主控台的 `vaultPack`（去掉 `vault` 欄位）、
   `(await browser.bookmarks.getChildren('<folderId>')).map(n => [n.title, n.url.length])`，以及設定頁的截圖。

做完把結果寫回這裡（每一步 ✅／❌），沒問題就照「1.2.0 送審」那節的流程送 1.4.0（審查備註、權限說明、隱私政策、listing 都已更新，
`python3 scripts/amo-paste.py` 產生貼上用的文字；送審前重跑一次「重建結果逐檔相同」並改審查備註裡那句的版號）。

## （規劃）隱私空間改用書籤同步（方案 4，2026-10-15 規劃）

### 使用者要的是什麼

`storage.sync` 只有 100 KB。瘦身後使用者的 444 筆佔 52 KB（每筆約 115 bytes，網址與標題比模擬的長），上限約 800 筆。
使用者預期會更多，所以要一條**沒有 100 KB 上限**的路：把密文切塊放進一個書籤資料夾，讓 Firefox 的**書籤同步**帶到其他裝置。

### 使用者拍板的決定（不要再改）

- **做成開關，預設關閉**，只有主動打開才有作用。
- **同步空間快滿時提示使用者打開它**。
- **設定頁那個開關旁邊放一張範例圖**，讓人看得到打開後書籤選單裡會多出什麼。

### 已經實測過的事（2026-10-15，容器裡的 Firefox 153，`bookmarks` API 從擴充套件頁面呼叫）

| 測試 | 結果 |
|---|---|
| `data:,` + 60,000 字元 | 收，讀回完全一致 |
| 網址總長 65,536 | 收；**超過就 `Invalid bookmark`**（Places 的上限） |
| `https://x.invalid/#` + 60,000 | 收，一致 |
| 標題 5,000 / 70,000 字元 | **截到 4,096** —— 資料只能放網址 |
| base91 字元放進 `data:` | **被改寫**（部分字元被跳脫）—— 書籤這邊不能用 base91 |
| `bookmarks.create` 不給 parentId | 落在「其他書籤」（`unfiled_____`） |
| `bookmarks.search` | 找得到這些書籤（自己的搜尋要濾掉） |
| 網址列自動完成 | **只比對單字開頭**：打密文中間的字串不會跳出來；打 `data:,` 後面的開頭、或 `-` `_` 之後的字串**會**跳出來；**打 `data` 也會**（D 期才發現，見最上面） |
| `place:` 網址 | 不會出現在網址列，但會被當成智慧資料夾顯示、同步可能改寫它 —— **不用** |

結論：**網址用 `data:,` + 只有英數字的編碼**（base32 小寫 `a-z2-7`，不補 `=`）。base64url 的 `-` `_` 是單字分界，
會讓密文裡處處是「單字開頭」，網址列打什麼都可能跳出這些書籤。書籤這邊沒有配額，base32 大 60% 沒關係。

### 從哪裡開始

同步瘦身（精簡格式、base91、新裝置的修正）已經在 main（2026-10-16 從 `worktree-compact-sync` 快轉合併），版號 1.4.0。
方案 4 建立在 `src/storage/pack-sync.ts`、`src/shared/sync-pack.ts` 之上。使用者兩台電腦現在跑的是這個分支的建置。

### 第 0 期：先確認 Firefox 同步會不會帶 60 KB 的 data: 書籤（**這一期不過，方案 4 就不做**）

**2026-10-16 已通過**：使用者在兩台電腦上照下面的步驟測，B 收到資料夾 `RXShM34RM8mj`、1 筆書籤、網址長度 60,006（完整）、
開頭 `6endoe7s66pn`。手機版沒測。

容器裡沒有 Firefox 帳號，這一步只能在使用者的兩台電腦上做。給使用者的步驟：
在 A 的 `about:debugging` → 這個 Firefox → 書籤預覽 →「檢測」→ 主控台貼上：

```js
const body = Array.from(crypto.getRandomValues(new Uint8Array(60000)), (b) => 'abcdefghijklmnopqrstuvwxyz234567'[b % 32]).join('');
const f = await browser.bookmarks.create({ title: 'BPV sync test' });
await browser.bookmarks.create({ parentId: f.id, title: '', url: 'data:,' + body });
console.log(f.id, body.slice(0, 12));
```

A 按「立即同步」，幾分鐘後在 B 的書籤管理（Ctrl+Shift+O）→ 其他書籤 → `BPV sync test` 看有沒有那筆、網址開頭是否相同、
長度是否一樣（B 的主控台：`(await browser.bookmarks.getChildren('<f.id>'))[0].url.length` 應為 60006；**資料夾 id 在兩台
是同一個**，Firefox 同步保留 GUID）。也順便看手機版 Firefox 有沒有收到。測完在 A 刪掉那個資料夾。

### 設計

- **存放位置是雲端那份的屬性，不是每台裝置各自的設定**：`vaultPack` 的中介資料多一個 `store: 'bookmarks'` 與資料夾 id
  （Firefox 同步保留 GUID，兩台的 id 相同；找不到再用標題找）。任何一台打開或關掉開關，就是整個帳號一起換，其他裝置照 meta 走。
  否則兩台各自以為存放在不同地方，會互相覆蓋或永遠讀不到。
- **中介資料仍在 `storage.sync`**（約 1 KB）：salt、包裹、塊數、digest、兩個指紋 —— 規則全部照舊（先塊後 meta、digest 判斷湊齊、
  指紋判斷要不要上傳）。書籤同步與 `storage.sync` 是兩條獨立的同步，**meta 先到、書籤後到是常態**，digest 對不上就是傳輸中。
- **`PACK_META_VERSION` 升到 3**（只在 `store: 'bookmarks'` 時寫 3；存在 `storage.sync` 時照寫 2，讓沒打開這個功能的人不必一起更新）。
  第 2 版的建置看到 3 會停下來並提示更新（已經做好的保護）。
- **資料夾**：「其他書籤」底下，名稱「書籤預覽：隱私空間的同步資料（請勿修改）」/「Bookmark Preview: vault sync data (do not edit)」。
  每塊一筆書籤，**標題留空**（標題也會被網址列比對），網址 `data:,` + base32，每塊 ≤ 60,000 字元。
  **順序不靠書籤位置**（同步合併可能重排）：每塊明文開頭放 1 byte 的塊號。
- **寫入**：用 `bookmarks.update` 改既有那幾筆的網址（少一點同步流量），多的刪掉、不夠的新增；寫完再寫 meta。
- **開關**：關 → 開：寫書籤、寫 meta（store bookmarks）、刪 `vaultPackC*`。開 → 關：先確認塞得進 `storage.sync`（塞不進就拒絕並說明），
  寫回 `vaultPackC*`、寫 meta、`removeTree` 資料夾。兩個方向都要先確認雲端那份已經合併過（照「解鎖才推」的規則，所以開關要解鎖才能按）。
- **被使用者動過**：資料夾或某一塊不見、內容被改 → digest 對不上 → 視為傳輸中。設定頁的「以這台裝置覆蓋雲端」照樣能用（會重建資料夾）。
- **自己的介面要藏起來**（從 meta 或本機記住的資料夾 id 判斷）：
  - `src/background/bookmark-tree.ts` 的 `collectRoots`（側邊欄與全頁瀏覽都從這裡拿）—— 整個資料夾不出現，也不算進「其他書籤」的筆數
  - `src/background/bookmark-watcher.ts`：那個資料夾裡的事件不觸發重整（否則每次推送側邊欄都重載）
  - `src/background/capture.ts`：新書籤自動擷取預覽 —— 跳過
  - `src/background/bookmark-index.ts`、`bookmark-grid.ts`、`bookmark-order.ts`：跳過
  - 移入隱私空間、搜尋：排除
- **提示**：設定頁同步區塊在用量 ≥ 80% 時顯示提示與「改用書籤同步」按鈕；因為超額而停止同步時，錯誤訊息也帶同一顆按鈕。
- **範例圖：使用者已看過並同意（2026-10-16）**，照 `bookmark-preview-ui/design/sync-bookmarks/example.html` 做成元件
  （淺色／深色截圖 `example-light.png`、`example-dark.png` 在同一個目錄）。畫的是 Firefox「書籤管理員」視窗：左邊樹展開到
  「其他書籤 › 書籤預覽：隱私空間…」（選中），右邊三筆空白標題、顯示成 `data:,…` 的書籤，藍色括號標「加密過的隱私空間 / 每筆約 60 KB」，
  圖下兩行說明。顏色全用 `tokens.css` 的變數（深色自動跟上）；**圖上的字要改成 i18n**（目前寫死中文），英文較長，
  樹裡的資料夾名稱要截斷、右側註解要確認不超出 608 寬的 viewBox。放在開關的 `below`。
- **文件**：隱私政策（多一種離開裝置的方式：密文放在書籤裡、經 Firefox 書籤同步）、`amo/permissions.md`（`bookmarks` 權限多一個用途）、
  `docs/sync-and-backup.md`、listing。

### 驗收

2026-10-16 D 期在容器的 Firefox 153 跑（Xvfb；設定頁用真的點擊，背景狀態用 WebDriver BiDi 在設定頁裡呼叫
`browser.*` 與送訊息讀出來，雲端與書籤另外直接讀 `storage-sync-v2.sqlite`、`places.sqlite`）。容器沒有 Firefox 帳號，
**兩台裝置之間的傳輸全部沒驗**。截圖在 `/tmp/claude-1000/-workspaces-firefox-plugin/f0dcc446-ee79-4852-8a0a-48e63ae8b289/scratchpad/`
（檔名開頭是條號；暫存目錄，之後會消失）。

1. ✅ 300 筆、同步打開、解鎖 → 按開關：書籤管理員「其他書籤」底下出現「書籤預覽：隱私空間的同步資料（請勿修改）」，
   裡面 1 筆**標題是空的**（`places.sqlite` 的 title 是 NULL）`data:,aaaq…` 書籤；`storage.sync` 只剩 `vaultPack`
   （`version: 3`、`store: 'bookmarks'`、`folderId`），`vaultPackC*` 已刪。截圖 `1-options-toggle-on.png`、`1-library-folder.png`。
2. ✅ 側邊欄與全頁瀏覽都看不到那個資料夾；「其他書籤」裡另放 1 筆一般書籤時顯示「1 個書籤」、點進去只有那一筆；
   側邊欄與全頁瀏覽搜 `data`、搜塊的開頭 `aaaqd` 都是 0 筆。推送（改一筆隱私書籤的標題 → 2 秒後改寫那筆書籤的網址）
   期間在設定頁收廣播：只有 `vault/changed`、`vault/sync-changed` ×2，**沒有 `bookmarks/invalidated`**，所以側邊欄不會重整。
   截圖 `2-sidebar-other-and-search.png`、`2-gallery-other-and-search.png`。
3. ⬜ **沒過，等使用者決定**（見本節最上面）。打 `mozilla`、`google`、`abc`、`ad`、密文中間 8 個字（`crrndhqe`）都**不會**跳出；
   打 `data`、`data:,`、`aa`、塊的開頭 `aaaqdk` **會**跳出。截圖 `3-urlbar-*.png`（`-SHOWS` 是會跳出的、`-hidden` 是不會的）。
4. ✅ 上鎖 →「放棄這台裝置上的隱私空間」（`vault/forget`）→ 用主密碼解鎖：300 筆回來，改過名的那筆也在；雲端 meta 的
   `tag`、`layoutTag`、`digest`、`updatedAt` 與書籤的 `lastModified` 全部不變（沒有被重寫）；狀態 `synced`。
5. ✅ 關開關（1,500 筆以內）→ `storage.sync` 是 `vaultPack`（`version: 2`、不帶 store）＋ `vaultPackC0..`，資料夾刪掉，
   開關下顯示「已改回 storage.sync，書籤裡的同步資料夾已刪除」。3,000 筆（約 172 KB）時關 → 拒絕並說明大小，雲端那份與資料夾都沒動。
   拒絕的訊息原本寫「約 101 KB，放不進 100 KB 額度」，**改了**（見下面 D 期的修正 3）。截圖 `5-toggle-off-ok.png`、
   `5-toggle-off-refused-172KB.png`（修之前的字）、`5-toggle-off-refused-new-wording.png`。
6. ✅ 4 塊時手動刪掉第 3 塊 → 2 秒後自動同步結果 `waiting`、設定頁「傳輸中（塊還沒到齊…）」；按「以這台裝置覆蓋雲端」→
   4 塊補齊、`synced`。另外整個資料夾刪掉 → 一樣 `waiting`，覆蓋雲端 → 新資料夾、4 塊、`synced`。
   截圖 `6-chunk-deleted-partial.png`、`6-overwrite-rebuilt.png`。
7. ✅（修過才過）用量 81% → 黃框「同步空間已用掉 81%…」＋「改用書籤同步」，按下去成功。超額時的黃框也有同一顆按鈕，
   **但修之前按了一定失敗**（見 D 期的修正 2）；修完實機按下去成功、3 塊寫進書籤。截圖 `7-nearly-full-81pct.png`、
   `7-hint-button-switched.png`、`7-over-quota-button.png`（修之前）、`7-over-quota-button-new-wording.png`、
   `7-over-quota-button-works-after-fix.png`。
8. ✅ `SEED_BULK=1500` 全部移入（加上前面的 300）→ storage.sync 46.6 KB；按開關改去書籤（含開頭那次同步）**94 ms**，1 塊 59,538 字元。
   再加 1,500 筆隨機長網址與標題（較接近真實，共 3,000 筆）→ 4 塊、約 172 KB，自動推送正常；3 塊時「以這台裝置覆蓋雲端」196 ms，
   之後自己寫書籤觸發的那一輪讀到指紋相同、沒有再寫（A 期擔心的 (1) 不成立）。

### 分期（2026-10-16 定，使用者說 1.4.0 等方案 4 做完一起送審）

A、B 可以同時做（B 只靠 A 的一個函式，介面先定好）；C 等 A；D 最後。每期結束 `npm run typecheck && npm test` 要過，
並把狀態寫回這一節（✅ / 沒驗的）。

**介面約定（A 提供、B/C 使用，不要改名）** —— 新檔 `src/storage/bookmark-store.ts`：

```ts
export const SYNC_FOLDER_LOCAL_KEY = 'vaultSyncFolderId';     // storage.local：本機記住的資料夾 id
export async function syncFolderId(): Promise<string | null>; // 先看 meta（store bookmarks 的 folderId），再看本機記住的
export function isSyncFolderIdSync(id: string): boolean;      // 同步版：背景啟動時載入、變動時更新的快取，給過濾用
```

**A 期：儲存層與同步核心（背景，不碰 UI）** —— ✅ 2026-10-16 完成（typecheck、單元測試過；沒有實機跑過）

- `src/crypto/base32.ts`：小寫 `a-z2-7`、不補 `=`，`toBase32(bytes)` / `fromBase32(text)`（遇到字母表外的字元丟錯）。單元測試。
- `packedSnapshot()` 改回傳**位元組**（`sealPayload` 的結果）加兩個指紋，編碼交給存放位置：`storage.sync` 照舊 base91，書籤用 base32。
  `openPack` 依 meta 的 version／store 選解碼方式（3 = 書籤、base32）。
- `src/storage/bookmark-store.ts`：
  - 切塊：密文位元組每 37,499 bytes 一塊，前面加 1 byte 塊號 → base32（≤ 60,000 字元）→ 網址 `data:,` + base32，標題 `''`。塊數上限 256（約 9.6 MB 密文）。
  - 讀：`getChildren(folderId)` → 解每筆網址、依塊號排序、檢查 0..n-1 齊全且數量等於 meta.chunks → 接回位元組；digest 用接回後位元組的
    base32 字串算 `textDigest`，對不上回 partial。資料夾不在：先用 meta.folderId，找不到再用兩種語言的標題在「其他書籤」底下找。
  - 寫：資料夾不在就在 `unfiled_____` 建；既有書籤用 `bookmarks.update` 換網址，多的 `remove`，不夠的 `create`。
  - 刪：`removeTree`。
  - 同時把 folderId 存進 `SYNC_FOLDER_LOCAL_KEY` 並更新同步快取。
- `src/storage/pack-sync.ts`：`PackSyncMeta` 加 `store?: 'bookmarks'`、`folderId?: string`；`PACK_META_VERSION` 升 3，但 `isPackMeta` 接受
  1、2、3（3 必須有 `store: 'bookmarks'` 與 folderId）；`newerMetaPresent` 改成 `> 3`。`readPackEnvelope` 依 store 從書籤讀塊。
  寫 `storage.sync` 時 meta 寫 `version: 2`、不帶 store；寫書籤時寫 `version: 3`。**先塊後 meta 的順序不變**。
- `src/background/vault-sync.ts`：
  - `push`／`overwriteRemote` 依「雲端 meta 的 store」選寫哪裡（雲端沒有 meta 時依本機設定 `vaultSyncBookmarks`，見下）。書籤那邊不檢查 `fits`。
  - 寫書籤時要刪 `vaultPackC*`；寫回 `storage.sync` 時要 `removeTree` 舊資料夾。
  - `clearRemote` 也要刪資料夾。
  - 新函式 `setSyncStore(store: 'sync' | 'bookmarks')`：要解鎖、先跑一次 `syncVault` 確認合併過（結果不是 `synced` 就丟錯說明原因）；
    改回 sync 時先檢查 `fits`，塞不下丟 `sync_bookmarks_cannot_fit`（帶 KB 數）。拿同一個 `running` 旗標。
  - `syncStatus` 多回 `store: 'sync' | 'bookmarks'` 與 `usageRatio`（`syncBytesInUse / SYNC_TOTAL_BUDGET`）；書籤模式下 `wouldFit` 一律 true。
  - 書籤事件不會觸發 `storage.onChanged`：在 `startVaultSync` 加 `bookmarks.onCreated/onChanged/onRemoved` 監聽，parentId 或 id 是同步資料夾時
    `scheduleVaultSync()`（同一個 debounce，避免書籤同步逐筆到時連跑）。
- 設定 `vaultSyncBookmarks: boolean`（`src/storage/settings.ts`，預設 false）只當「雲端還沒有 meta 時」的初值；真正的狀態看 meta。
- 訊息（`src/shared/messages.ts`）：`vault/set-sync-store`。i18n 新字串放 `public/_locales/{zh_TW,en}/messages.json`。
- 測試：base32 往返；切塊／接回（含亂序、缺一塊、多一塊、塊號重複）；meta 版本判斷（2 與 3 都認、4 回 newer）。

A 期實作筆記（2026-10-16）：

- **與規格不同的地方**
  - `readPackEnvelope` 的 `ok.blob` 仍是字串：書籤那邊是「接回後位元組的 base32」（digest 也是用這串算，與規格一致），
    `openPack` 看 version 3 就 `fromBase32`。這樣 `syncedVault`／`mergeEncryptedPack` 的介面完全不用改。
  - `writePackEnvelope(identity, target)` 第二個參數改成 `{ store: 'sync', chunks }` 或 `{ store: 'bookmarks', bytes }`；
    寫書籤時在寫完 meta 後刪 `vaultPackC*`（在 `writePackEnvelope` 裡，不在 vault-sync）。
  - **寫回 storage.sync 時不是每次都刪資料夾**：只在 `setSyncStore('sync')`、`overwriteRemote`（雲端是 sync 時）、
    `clearRemote`／`deleteEverything`（`clearPackEnvelope()` 預設連資料夾一起刪）時刪。每次推送都刪的話，A 剛切到書籤、
    meta 還沒傳到 B 的空檔裡，B 推一次 sync 就會把 A 剛寫好的資料夾刪掉。
  - `overwriteRemote` 在雲端是 bookmarks 時不刪資料夾（`clearPackEnvelope(false)`），由 `writeBookmarkChunks` 沿用、
    `update` 換網址、補齊缺的、刪多的（也刪使用者塞進去的子資料夾）——「重建」就是這樣做的。
  - `isSyncFolderIdSync` 有三個來源：meta 的 folderId、`vaultSyncFolderId`、**「其他書籤」底下標題等於兩種語言資料夾名稱的資料夾**
    （協調者要求：書籤比 meta 先到時也藏得住）。啟動時 `initSyncFolderCache()`（`background/index.ts` 已接）掃一次，
    `bookmarks.onCreated/onChanged/onMoved/onRemoved` 與 `storage.onChanged` 維護。
  - 資料夾名稱的兩種語言寫死在 `bookmark-store.ts` 的 `FOLDER_TITLES`（找資料夾用），建立時用 i18n 的
    `sync_bookmarks_folder_title`。**改文案要兩處一起改。**
  - `setSyncStore` 在雲端已經是目標位置時只更新本機設定 `vaultSyncBookmarks`，不重寫。
- **沒驗的事**：全部只有單元測試（假的 `browser.bookmarks`），沒有在 Firefox 上跑過；驗收 1～8 都留給 D 期。
  特別要看：(1) 自己寫書籤會觸發 `bookmarks.on*` → 2 秒後多跑一輪 `syncVault`（讀到指紋相同不會寫，但會多讀一次所有塊）；
  (2) 1,500 筆、幾十塊時 `bookmarks.update` 逐筆寫的耗時；(3) 背景啟動時快取載入前那一瞬間的事件不會被過濾。
- **C 期要用的**
  - 訊息 `vault/set-sync-store`：request `{ store: 'sync' | 'bookmarks' }`，response `VaultSyncStatus`；失敗丟錯，訊息可直接顯示
    （`sync_bookmarks_need_unlock`、`sync_bookmarks_not_merged`（帶原因）、`sync_bookmarks_cannot_fit`（帶 KB 數與額度）、
    `sync_bookmarks_too_large`、`sync_in_progress` 等）。
  - `VaultSyncStatus` 新欄位：`store: 'sync' | 'bookmarks'`（看雲端 meta，沒有時是本機設定）、`usageRatio`（`bytes / quota`）；
    `store === 'bookmarks'` 時 `wouldFit` 一律 true。
  - 設定 `vaultSyncBookmarks`（預設 false）只是雲端沒有 meta 時的初值，開關的顯示要看 `status.store`。
  - 切換的前提是同步打開（`vaultSyncEnabled`）且解鎖；`syncVault` 不是 `synced` 會丟 `sync_bookmarks_not_merged`。

**B 期：自己的介面把同步資料夾藏起來**（只用 `isSyncFolderIdSync` / `syncFolderId`）

`src/background/bookmark-tree.ts` 的 `collectRoots`（含「其他書籤」筆數）、`bookmark-watcher.ts`（資料夾內的事件不重整）、
`capture.ts`（不擷取）、`bookmark-index.ts`、`bookmark-grid.ts`、`bookmark-order.ts`、搜尋、移入隱私空間的來源。
過濾要擋**資料夾本身與它底下的書籤**（事件給的是 parentId，`onRemoved` 給 `removeInfo.parentId`）。`data:` 網址本來會不會被擷取也確認一下。

✅ **2026-10-16 完成**（typecheck 過；`npm test` 只剩 A 期還沒補進 `_locales` 的兩個鍵 `sync_bookmarks_folder_title`、`sync_bookmarks_too_large`）：

- 新檔 `src/background/sync-folder-guard.ts`：`isSyncFolderNode(node)`（id 或 parentId 是同步資料夾）、`isSyncFolderEvent(id, parentId?)`
  （沒給 parentId 時讀一次 `bookmarks.get`，給 `onChanged` 用）、`assertNotSyncFolder(...ids)`（寫入路徑用，丟 `bookmark_not_found`）。
  只用 `isSyncFolderIdSync`。
- `bookmark-tree.ts`：`toNode` 遇到資料夾整棵剪掉（側邊欄、全頁瀏覽、搜尋都吃這棵樹，「其他書籤」筆數也跟著對）；
  `collectFolderChoices`（「移動到…」）不列它。
- `bookmark-watcher.ts`：`onCreated` 看 node、`onRemoved` 看 `info.parentId`、`onChanged` 讀一次 parentId、`onMoved` 只有新舊 parent
  **都**是資料夾（或搬資料夾本身）才跳過 —— 搬進或搬出都會改變畫面。
- `capture.ts`：`data:` 本來就被 `isPreviewableUrl` 擋（`EXCLUDED_PROTOCOLS` 有 `data:`），不會擷取；仍在**計數前**跳過，
  否則一次推送建好幾筆，會讓同時加的真書籤被當成匯入而漏抓。
- `bookmark-index.ts`：建索引時整棵略過（不讓 60 KB 的 `data:` 進記憶體）。
- `bookmark-grid.ts`：`visibleChildren` 濾掉它（否則「其他書籤」的格子多一格隱形的、`syncNativeOrder` 可能去搬它）；
  `applyBookmarkGrid` 的 place、`groupToFolder`、`flattenFolder`、`moveGroup` 碰到就拒絕；`startGridWatcher` 略過它的事件。
- `bookmark-order.ts`：`reorderBookmarks`、`mergeIntoNewFolder` 碰到就拒絕。
- `vault.ts`（移入隱私空間）：單筆是它或它底下的書籤 → 拒絕；整個資料夾移入時子樹裡含它（使用者手動搬過去）→ 拒絕，
  否則最後的 `removeTree` 會把同步資料一起刪掉。
- 搜尋：沒有 `bookmarks.search` 的呼叫，側邊欄／全頁的搜尋都是在 `collectRoots` 的樹上做，剪在那裡就夠了。
- 測試 `tests/sync-folder-guard.test.ts`（mock `@/storage/bookmark-store`）：`collectRoots`、「移動到…」、索引、guard、watcher 各事件。

沒做／沒驗的：

- 沒實機驗（側邊欄不閃、「其他書籤」筆數）—— 留給 D 期驗收第 2 條。
- `index.ts` 的 `bookmarks/move`、`move-many`、`rename`、`delete`、`folder-create` 沒加保護：介面上看不到資料夾，傳不出它的 id。
- 拒絕時的訊息借用「找不到該書籤」（B 期不動 `_locales`）；資料夾移入時「子樹裡含同步資料夾」這種情況訊息不太貼切，C/D 期可補專用字串。
- 快取時序：資料夾剛建好、`isSyncFolderIdSync` 還沒更新的那一刻，`onCreated` 會觸發一次重整；另一台裝置的書籤同步比 meta 先到時，
  在快取知道 id 之前資料夾會以空資料夾出現（裡面的 `data:` 本來就被濾掉）。若要更穩，可在 `isSyncFolderNode` 加「`unfiled_____` 底下、
  標題是那兩種語言的名稱」的後備判斷（要 A 匯出標題）。
- 索引（`bookmark-index`）是快取：id 進快取前就建好的索引會含那幾筆 `data:`，等下一次重整才會掉；不影響畫面。

**C 期：設定頁**（`src/options/Options.tsx`、`Setting.tsx`、`options.css`）✅

- 同步區塊加開關「改用書籤同步」，`below` 放範例圖元件（照 `bookmark-preview-ui/design/sync-bookmarks/example.html` 轉成 React + inline SVG，
  顏色全用 `tokens.css` 變數，圖上文字全部 i18n，英文資料夾名稱截斷，右側註解不超出 608 寬）。上鎖時開關 disabled 並說明要解鎖。
- 用量 ≥ 80% 且目前是 sync 時顯示提示＋「改用書籤同步」按鈕；超額錯誤訊息下也放同一顆按鈕。
- 按下後顯示進行中，錯誤照實顯示（`setSyncStore` 丟的訊息）。

✅ **2026-10-16 完成**（typecheck、`npm test`、`npm run build` 過；設定頁淺色／深色、中文／英文的範例圖實機截圖看過）：

- 開關是同步區塊裡、「把加密副本放進 Firefox 同步」下面的另一列 `SettingItem`（隱藏模式上鎖時跟著整個藏起來）。
  狀態看 `sync.store`；上鎖、同步沒開、`storage.sync` 不可用時 disabled，`below` 第一行寫原因。
- 範例圖是 `src/options/SyncBookmarksExample.tsx`，樣式在 `options.css` 的 `.sync-example`（最寬 608px，不放大）。
  **與設計稿唯一的差別**：圖下兩行說明改成 `<figcaption>` 段落（同樣 12px、`--text-2`），viewBox 因此是 `0 0 608 200`
  —— 英文那兩行比 608 寬，SVG 文字不會換行。圖上的字用 `FitText`（量 `getComputedTextLength`，超過就截斷加 `…`），
  樹裡的資料夾名稱上限 126、右側註解上限到 x=600。資料夾名稱直接用 A 期的 `sync_bookmarks_folder_title`。
- 提示：`store` 是 sync 時，`!wouldFit` → 超額的黃框裡多一顆「改用書籤同步」；否則 `lastError` 是 `sync_quota_exceeded` 那句
  （`isQuotaError`：用記號代入參數切出頭尾比對，背景頁沒有錯誤代碼）→ 錯誤下面放同一顆；否則 `usageRatio ≥ 0.8` → 新的黃框
  `options_sync_nearly_full` 加那顆按鈕。三者只會出現一個。
- 進度／結果：`storeStatus` 記住是從開關還是提示按的，訊息顯示在那裡；提示裡按成功後提示消失，訊息改顯示在開關底下。
  失敗照背景丟的訊息顯示，之後重讀狀態。
- 新字串：`options_sync_bookmarks_*`、`options_sync_nearly_full`、`sync_example_*`（圖上的字）、`sync_folder_protected`。
  `options_sync_over_quota`、`sync_quota_exceeded` 的結尾改成先建議書籤同步、再建議備份檔。英文一律用 Vault（介面既有用語），
  資料夾名稱 D 期也改成 Vault 了（`FOLDER_TITLES` 與 `sync_bookmarks_folder_title` 兩處一起改）。
- B 期借用的 `bookmark_not_found` 換成 `sync_folder_protected`：`sync-folder-guard.ts` 的 `assertNotSyncFolder`、
  `vault.ts` 的單筆移入與整個資料夾移入。`tests/sync-folder-guard.test.ts` 改成比對這個鍵。
- 順手補回 `vault.ts` 的 `packedSnapshot` 文件註解（A 期改型別時被整段刪掉了，內容仍然成立）。

沒驗的：

- **解鎖狀態下真的切換**沒有實機做過（容器裡沒有隱私空間、也沒有 Firefox 帳號）：開關翻過去、進行中的字、成功後狀態更新、
  改回 sync 塞不下時顯示 `sync_bookmarks_cannot_fit` —— 只有 typecheck，沒有元件測試。留給 D 期驗收 1、5。
- 用量 ≥ 80% 的提示與超額時的按鈕沒看過畫面（要塞到 80 KB 以上，D 期驗收 7 用 `SEED_BULK` 一起看）。
- 本機根本沒有隱私空間時，開關的原因也寫「要先解鎖」（`!unlocked` 一起算），沒有另外分「還沒建立」。
- 英文截圖是把 `dist/_locales/zh_TW/messages.json` 暫時換成英文版拍的（容器的 Firefox 只有 zh-TW）。容器字型的拉丁字沒有 600 粗體，
  英文圖上的標題與註解看起來是一般粗細，真機應該是粗的。

**D 期：文件與實機驗收** ✅ 2026-10-16（`npm run verify` 全綠：typecheck、455 項測試、build、web-ext lint 0 錯誤／3 個已知警告）

- 文件：隱私政策、`amo/permissions.md`、`docs/sync-and-backup.md`、`amo/listing.md`、AMO 審查備註（storage.sync 格式改了＋書籤同步）。
- 用 `firefox-e2e` skill 跑上面「驗收」1～8（第 3 條網址列要截圖）。兩台真裝置的部分列給使用者做。

做了什麼：

- **資料夾英文名稱**改成 `Bookmark Preview: vault sync data (do not edit)`（`FOLDER_TITLES` 與 `sync_bookmarks_folder_title`
  一起改，測試裡的兩處也改）。英文 `_locales` 裡剩下三處「private space」也換成 vault。
- **文件**：
  - `amo/privacy-policy.{zh-TW,en}.md`：第 1 種離開裝置的方式下加一段「改用書籤同步」（資料夾位置與名稱、空白標題、
    `data:,` 網址、只有密文、預設關閉、關掉時刪資料夾），刪除資料那段補「連書籤資料夾一起刪」；最後更新日改 2026-10-16。
  - `amo/permissions.md`：`bookmarks` 多一個用途；`storage` 那列補「書籤同步時 storage.sync 只放約 1 KB 的中介資料」；
    結尾「沒有後端」那句補書籤同步。`docs/permissions.md` 的 `bookmarks` 列也補。
  - `amo/reviewer-notes.md`：「New in 1.4.0」整節換掉（精簡的一份、可選的書籤同步、都只有密文）。貼上用的長度 2,688 / 3,000。
  - `amo/listing.md`：完整描述（中英）的同步那句補「放不進 100 KB 時可以改用書籤同步」；新增「版本說明（1.4.0）」中英各一份。
    原本沒有提容量上限的句子，不必對。
  - `docs/sync-and-backup.md`：新增「Syncing through bookmarks」一節（存放位置是雲端 meta 的屬性、version 3、data:+base32、
    塊號、資料夾名稱、切換規則、被動過時、自己的介面怎麼藏、Android **沒測**而且就算帶到也用不到）；Limits 的 Android 那條補一句。
  - `_locales` 的「同步的已知限制」額度那條補「改用書籤同步就沒有這個上限」。
- **修了三個缺陷**（都有測試；實機修完再驗過）：
  1. **刪除整個隱私空間後重新建立，新的隱私空間帶著舊的書籤**（1.0.0 就有，不是方案 4 引入的）。`vault.ts` 的
     `const EMPTY` 被淺拷貝當成新 payload，第一次移入 push 進那個常數的陣列；同一個背景頁裡刪掉重建就帶著那些書籤
     （實機：刪掉重建後多出 300 筆）。改成每次產生新物件的 `emptyPayload()`。測試 `tests/vault-empty-payload.test.ts`（靜態檢查）。
     **影響已上架版本**：使用者若在同一段時間內刪除再重建，舊書籤會回到新的隱私空間（仍是加密的，只是「刪不掉」）。
  2. **超額時「改用書籤同步」永遠按不成**。`setSyncStore` 先跑 `syncVault`，而那次照雲端 meta 推回 storage.sync，超額必定
     `failed` → 切換丟出超額訊息。改成 `runSync(pushTo)`：改去書籤時合併完直接推到書籤（解鎖、傳輸中就停、salt 不同就停這些
     規則都沒動，`syncVault()` 的行為也沒變）。測試 `tests/sync-store-switch.test.ts`（把修正拿掉會紅，試過）。
  3. **超額訊息自相矛盾**：「加密副本約 98 KB，超過 storage.sync 的 100 KB 額度」——實際能用的是 100 KB 扣掉中介資料與書籤排列的
     保留（約 95 KB）。`sync_quota_exceeded`、`sync_bookmarks_cannot_fit` 改傳這個數字並寫明是扣掉保留之後的；後者另外說明
     「刪掉的書籤會在副本裡留 30 天」（墓碑保留網址與標題，所以刪書籤不會讓副本馬上變小 —— 實機：移出 1,040 筆後反而 172 → 177 KB）。
- 測試環境：`scripts/test-headless.sh` 加 `FF_REMOTE_PORT`（開 WebDriver BiDi），見「測試環境的注意事項」20。

發現、沒修的（給之後參考）：

- **網址列會跳出同步書籤**（驗收第 3 條）—— 要使用者決定，見本節最上面。
- 刪掉的隱私書籤（墓碑）在 30 天內仍帶著網址與標題，占同步空間。要省空間可以讓墓碑只留 id 與時間，但會動到合併與內容指紋
  （兩邊算法要一起改，否則指紋永遠對不上而互相覆蓋），不是小改。
- 剛改完隱私空間（2 秒的推送排程還在跑）就按切換，會得到「同步正在進行中，請稍後再試」。照實說而已，沒修。
- 「移出隱私空間」1,040 筆花 252 秒（每筆各自建一個原生書籤並 persist 一次）；移入 1,500 筆 128 秒。與方案 4 無關。
- 設定頁「改用書籤同步」成功後，同頁「同步書籤的排列與群組」的上限數字（例如 4.8 KB）要重新整理頁面才會更新回 20 KB。

## 同步瘦身：隱私空間在雲端改成一份精簡格式（2026-10-15）

使用者回報：400 多筆隱私書籤就佔了 storage.sync 約 70 KB（上限 100 KB，還要扣書籤排列固定保留的 20 KB，
等於只剩 30～50 筆空間）。錢幾乎都花在壓不動的東西上：每筆的 UUID 在書籤、`order`、`groupOf` 各出現一次而且分在
兩份各自壓縮的文件裡，加上每筆兩三個 13 位數的毫秒時間戳；網址＋標題只佔約 12 KB。

**做了什麼**（格式與遷移的完整說明在 `docs/sync-and-backup.md`「One compact copy in the cloud」）：

- 雲端改成**一份** `vaultPack` + `vaultPackC*`（`src/storage/pack-sync.ts`），內容是書籤＋版面的精簡編碼
  （`src/shared/sync-pack.ts`：一張 id 表、書籤按 createdAt 排序存相鄰差、updatedAt 存與 createdAt 的差），
  再走原本的 gzip＋AES-GCM＋base64。**本機儲存、備份檔、合併規則都沒動。**
- **時間戳保留毫秒**，而且每次上傳前先解回來比對兩個指紋，不一致就改傳原樣（`{ v: 0, payload, layout }`）——
  差一毫秒兩台裝置就會無止盡地互相覆蓋。
- 舊格式（`vaultSync*`、`vaultLayout*`）**直接切換**（使用者選的 A 方案）：新版讀到就合併，推新格式前先確認塞得下、
  刪掉舊的、再寫新的。還沒更新的裝置看不懂新格式，會把自己那份用舊格式推回來，新版下一輪合併後再刪 —— 不掉資料，
  只是那台在更新前收不到別台的變更。
- 精簡格式要金鑰才編得出來，所以**上鎖時一律不推**（以前雲端沒副本時上鎖也會推）。「從雲端還原到這台裝置」只落 meta，
  第一次解鎖時才從雲端讀內容（`unlockWith` 的「本機有 meta 沒有內容」分支）。
- 書籤排列的保留從固定 20 KB 改成「實際用量＋4 KB」（`gridSyncReserve`），書籤排列的上限改成「20 KB 與隱私空間
  剩下的取小」（`gridSyncBudget`）。設定頁、隱私政策、權限說明的「固定 20 KB」都改成「最多 20 KB」。

**量到的大小**：模擬 400 筆（真實度較高的標題）舊格式約 74 KB → 新格式約 40 KB；可放的隱私書籤上限估計從約 440 筆
變成約 750 筆，加上排列保留的修正約 900 筆。

**實機驗過（2026-10-15）**：用 1.3.0 的建置建隱私空間、開同步、移入 400 筆（`SEED_BULK=400`）、拖一次排序 →
雲端是舊格式 7 個鍵共 29.6 KB；換新版建置（`KEEP_PROFILE=1`）解鎖 → 雲端只剩 `vaultPack*` 共 16.8 KB，書籤與排序都在；
新版再拖一次排序 → 推上新格式；上鎖 →「放棄這台裝置上的隱私空間」→ 側邊欄直接解鎖 → 從雲端還原出 400 筆與新排序，
雲端那份**沒有被重寫**（時間戳與兩個指紋都沒變，代表解回來的內容與原本完全一致）。
讀雲端的方法：複製 profile 的 `storage-sync-v2.sqlite`（連 `-wal`）出來，讀 `storage_sync_data.data`。

**沒驗的**：兩台真的裝置；舊版裝置在切換後把舊格式推回來的那一輪（只能靠設計推理）；書籤排列與隱私空間互相擠的邊界。
**同版號重裝時 Firefox 會用快取的語系字串**，設定頁那句「最多 20 KB」要改版號或重新安裝才看得到（dist 裡是新的）。

**第 2 版格式（2026-10-15）**：UUID 存 16 bytes 的 base64url、`order` 成員與 `groupOf` 鍵存相鄰差、網址開頭另建一張表，
密文改用 base91（字母表去掉 `"` 與 `\`，每個字元剛好 1 byte 配額）。實測 400 筆（真實度較高的模擬）36 KB → 31 KB。
中介資料 `version` 升到 2；**以後改格式都要升**，看不懂的版本會停下來等並提示更新，不會當成壞掉而覆蓋雲端。
實機驗過：第 1 版的雲端副本解鎖後被改寫成第 2 版（內容指紋不變，16.8 → 14.9 KB，Firefox 自己算的用量 14.6 KB，
base91 沒被多算）。「看到更新版本就等」**沒有實機驗**（要手寫一份 version 3 的 meta）。
使用者兩台電腦跑的是沒上架的建置（第 1 版格式），要兩台一起換新的建置。

**新裝置的陷阱（2026-10-15 修）**：新裝置的「隱私空間同步」預設關、入口預設「隱藏」，而隱藏模式會把設定頁的同步開關一起藏起來；
同步關著時完全不看雲端，所以側邊欄只給建立表單、建立又因為雲端已有一份被擋 —— 使用者卡住。現在本機沒有隱私空間時一律看雲端
（`syncedVault` / `syncedVaultExists` 不看設定），有就顯示密碼框；用它解開後自動打開這台的同步（`enableVaultSync`）。
「從雲端還原到這台裝置」也會打開。實機驗過：關同步、放棄本機、入口切「隱藏」→ 觸發字串跳出密碼框 → 解開後 400 筆回來、同步自動打開、雲端沒有被重寫。

**合併前要決定**：版號（雲端格式變了、舊版讀不到新格式，建議 1.4.0）；AMO 的審查備註要提「storage.sync 的格式改了、
內容仍然只有密文」；`amo/listing.md` 若有提容量也要對一下。

## 1.3.0 已上架（2026-10-10）

網站圖示（第 1、2 期）＋ UI 重新設計，版號 1.3.0。**2026-10-10 送審，當天用「上架狀態」那段 `curl`
查到 `public` / `1.3.0`，已上架。** 上傳新版本的表單沒有權限說明欄，`permissions.md` 的改動寫在審查備註裡。

改版後實機重測過（全部正常）：重新命名、移動到…、設定 tag、拖拽排序／拖進資料夾／疊起來建群組／拖標籤整組搬、
移入隱私空間（確認框）、移出到…、隱私空間多選的次要動作選單、看救援金鑰、改主密碼（改回原值）、匯出備份、
重新產生救援金鑰、上鎖時設定頁即時隱藏、全頁瀏覽 `/` 與 Esc、全頁瀏覽的「上鎖」、刪除整個隱私空間的確認與取消。
**沒有實機測的**：從備份還原（要點 Firefox 原生的檔案選擇視窗，xdotool 點不到）、英文介面的實際畫面
（容器的 Firefox 只有中文；英文選單字寬用字型量過，超出的兩條已縮短）。

這一輪修掉的：有內容的資料夾刪不掉（`bookmarks.remove` → 資料夾改 `removeTree`）、直式封面被裁、
上鎖後設定頁留著「已產生新的救援金鑰」之類的字（隱藏模式上鎖時清掉所有隱私空間相關的訊息與展開的表單）、
建立表單與重新產生金鑰的密碼欄沒有自動聚焦、設定頁目錄捲到底時不會標到最後一組。

## UI 重新設計（2026-10-10）

依 `bookmark-preview-ui/HANDOFF.md`（設計稿 `design/*.dc.html`）改完側邊欄、全頁瀏覽、設定頁。

- 變數在 `src/ui/tokens.css`，共用元件在 `src/ui/`（`IconButton`／`Button`、`SegmentedControl`、`Menu*`、
  `CheckMark`／`RadioMark`／`Switch`、`Toast`、`Icon`），樣式在 `src/ui/components.css`；三個頁面的
  `main.tsx` 都先載入這兩份。字母色卡的 8 色在 `src/shared/letter-color.ts`（測試檢查對白字 ≥ 4.5:1）。
- **隱藏模式＋沒解鎖時設定頁只顯示一般設定**（`Options.tsx` 的 `concealed`）；建立表單只在「顯示分頁」模式出現。
  背景頁的 `thumbs/usage`／`thumbs/clear` 這時不算、不動隱私書籤的預覽圖（`visibleThumbs`）。
- 設定頁改成 `open_in_tab: true`：嵌在 about:addons 只有約 460px 寬，左目錄＋卡片的版面放不下。
- 補抓回傳 `missing`（還是沒有預覽圖的網址／隱私書籤 id），完成提示的「查看缺的」靠它篩。
- 刻意沒照設計稿做的：資料夾**沒有**固定排在最上面（會跟拖拽排序衝突，維持使用者的順序）；
  全頁瀏覽的群組標題列壓在框的上緣（像 legend），⋯ 接在數量後面而不是靠右（框是 SVG 疊上去的，格子裡沒有標題列的空間）；
  刪除整個隱私空間只做二次確認，沒有再要求輸入密碼。
- 改版後的調整（使用者回饋）：全頁瀏覽的搜尋框置中（工具列三欄 grid，左右下限一樣寬，頁面窄於 940px
  ／隱私空間 1100px 時搜尋換到第二列，用 container query 量頁面寬度）；新設定 `folderPreviews`
  （全頁瀏覽 ⋯ 選單與設定頁「預覽圖」都有開關，關掉時資料夾卡片只畫圖示）；側邊欄大卡模式的資料夾改成和小列一樣的 40px 兩行列。
- 全頁瀏覽的底板改成 4:3（使用者選的）：16:9 在固定卡片寬度下讓預覽矮了約 20%。側邊欄大卡仍是 16:9。
- 實機：`FF_DARK=1 ./scripts/ff.sh start` 可以用深色主題啟動（`test-headless.sh` 會寫進 user.js）。

## 下一個 session 從這裡開始：網站入口顯示網站圖示（2026-10-10 定案）

### 使用者要的是什麼

使用者拿 Zen 瀏覽器的釘選格子比較（深色方塊、正中間一個網站圖示，Gmail、地圖、YouTube、Twitch……）：
**書籤指的是「一個網站／App」而不是「一則內容」時，預覽應該是那個網站的圖示**，不是截圖、也不是站方的分享圖。
實際的兩個反例：

- **Google 地圖**（書籤 `google.com.tw/maps`）現在是一大張靜態地圖 —— 它宣告的 `og:image` 是
  `maps.google.com/maps/api/staticmap?center=…`（2026-10-10 用 curl 確認），管線把它當第 2 層的可信封面。
- **Google Drive、Gmail 之類**什麼都沒宣告，只剩開啟後的截圖（登入牆、檔案清單）。

### 為什麼現在做不到（給實作者的背景）

- Zen 讀的是瀏覽器自己的 `favicons.sqlite`。**擴充套件讀不到**：`bookmarks` API 不給圖示，唯一拿得到的是開著的分頁的 `tab.favIconUrl`。
- 我們從沒存過圖示：`PLAN.md` 規劃的第三層「favicon 卡片」實作成了首字母色卡（`hueFromString`、`Thumb.tsx` 的 placeholder）。
  `ThumbSource` 只有 `cover` / `capture` / `og`。
- **不用第三方圖示服務**（Google `s2/favicons`、DuckDuckGo icons）：會把每個書籤的網域送給第三方，違反隱私政策。

### 使用者拍板的決定（不要再改）

1. **自動規則：「入口網址」就用網站圖示。** 判準只看書籤網址的形狀，不看網域：正規化後
   **路徑最多一層、而且沒有 query**（fragment 本來就被 `normalizeUrl` 去掉）。
   - 會變圖示：`google.com/maps`、`drive.google.com`、`youtube.com`、`twitch.tv`、`reddit.com/`
   - 維持現狀：`youtube.com/watch?v=…`（有 query）、`github.com/u/repo`（兩層）、漫畫頁、文件頁
   - 使用者**接受**的誤判：`x.com/某人`、`github.com/某人` 這種一層的個人頁也會變圖示。
   - 抓不到：`mail.google.com/mail/u/0/`（三層）—— 靠第 2 期的手動切換。
   - 考慮過、放棄的訊號：「有 Web App manifest」。curl 實測 YouTube、Twitch 首頁沒有，MDN、GitHub 的內容頁反而有。
2. **做成設定開關，預設開**，放在「更多選項」選單「預覽圖來源」那兩個選項底下。
   **使用者特別交代：注意文字長度。** 選單 `.rowmenu` 寬 160～220px，側邊欄最窄 240px。
   建議文字：zh「首頁用網站圖示」、en「Site icons for home pages」；完整規則放 `title` 提示。實機看過不換行才算數。

### 第 1 期：自動規則＋設定＋顯示（中）—— ✅ 2026-10-10 完成

**實作落點**（下面的規劃保留當作依據）：`shared/url.ts` 的 `isEntryUrl`、`shared/site-icon-rank.ts`（sizes／manifest 解析與排序，純函式）、
`background/site-icon.ts`（`iconThumbnailFromTab`、`fetchIconThumbnail`、`wantsSiteIcon`）、`og-fetcher.ts` 匯出
`fetchHtmlDocument` 與 `extractIconUrls`、`image-grab.ts` 匯出 `fetchImageBlob`／`fetchImageBlobInPage`（只取位元組，
圖示有自己的解碼）。`produceThumbnailNow` 改收 `{ preference, icon }`；`storeVaultThumbnail` 的 `source` 改為必填參數
（隱私書籤的截圖現在記成 `capture`、og 記成 `og`，以前一律 `cover`）。補抓兩種共用 `backfill.ts` 的 `iconOrOg`。
顯示是 `Thumb.tsx` 匯出的 `IconThumb`，`VaultThumb` 共用。測試：`tests/site-icon-rank.test.ts`、`url.test.ts`、
`vault-thumb-privacy.test.ts` 多兩條（`site-icon.ts` 不落地、隱私空間走加密寫入）。

**驗收結果**（firefox-e2e，種子書籤多了「其他書籤 / 網站入口」資料夾）

| 項目 | 結果 |
|---|---|
| 造訪 `google.com.tw/maps` → 地圖圖示（不是靜態地圖） | ✅ |
| `youtube.com/` 圖示；`youtube.com/watch?v=…` 仍是影片封面 | ✅ |
| 設定關掉、重抓地圖（沒開分頁）→ 回到靜態地圖；YouTube 的圖示留著 | ✅ |
| 隱私書籤 `stackoverflow.com/` 重新抓 → 圖示；`idb-grep.py` 0 筆（對照組 1 筆） | ✅ |
| 補抓：沒開過的 Twitch、Drive 拿到圖示（Drive 會轉到登入頁，仍拿到 Drive 圖示） | ✅ |
| 240px 側邊欄「更多選項」：中文與英文文字都不換行（英文是暫時塞進 zh_TW 目錄看的） | ✅ |
| 大卡、小列、全頁瀏覽三種顯示 | ✅ |
| `npm run verify` | ✅（lint 仍是原本那 3 個警告） |

**驗收時發現的事**
- **改了 `_locales` 之後 `KEEP_PROFILE=1` 重啟，畫面會顯示鍵名**（`preview_entry_icons`）：Firefox 把語系訊息快取在
  `.test-profile/startupCache`。`rm -rf .test-profile/startupCache` 再啟動就好。
- **預設種子書籤有很多本身就是入口網址**（`github.com/`、`arxiv.org/`、本地測試頁 `127.0.0.1:8899/`、`/video`、`/lazy`……
  都是一層路徑）。設定預設開，所以**之後驗封面判定要先把「首頁用網站圖示」關掉**，不然那些測試頁拿到的是圖示。
- 「首頁用網站圖示」打勾的樣子跟上面兩個單選一樣，看起來像第三個單選。使用者沒要求改，先記下。
- 下次送審：`amo/reviewer-notes.md` 的「New in」要寫這一項（外送請求多了同站的圖示與 manifest，不經第三方）。
  隱私政策第 3 點與 `amo/permissions.md` 已經改了。

<details><summary>原本的規劃</summary>


**資料**
- `ThumbSource` 加 `'icon'`（`src/shared/types.ts`），`Settings` 加 `entryIcons: boolean`，`DEFAULT_SETTINGS` 設 true。
- `src/shared/url.ts` 加 `isEntryUrl(raw)`：`new URL` 後，`pathname.split('/').filter(Boolean).length <= 1 && search === ''`；
  解析失敗回 false。**判斷一律用書籤自己的網址**，不是分頁停在的網址（Drive 會轉到 `/drive/my-drive`，那是兩層）。
  `tests/url.test.ts` 補上面列的每個例子。

**取得圖示**（新檔 `src/background/site-icon.ts`，只回傳 `Thumbnail`、不寫入，與 `coverThumbnailFor` 同一個形狀，這樣隱私書籤才能加密寫入）
- **分頁開著**：注入一支收集函式（照 `cover.ts` 的 `executeScript` 寫法，只掃最上層 frame），回傳候選 `{ url, size }`：
  `link[rel~="icon"]`（讀 `sizes`；`any` 或 `.svg` 當作很大）、`link[rel="apple-touch-icon"]`（沒寫 sizes 就當 180）、
  `link[rel="manifest"]` 的 href。manifest 在背景頁 fetch JSON 取 `icons[]`（`src` 相對於 manifest 網址解析）；
  失敗就在頁面內 fetch（地圖的 manifest 是 `crossorigin="use-credentials"`）。最後加上 `tab.favIconUrl`（可能是 `data:`）。
- **分頁沒開**（補抓、沒開分頁時的重新抓）：`og-fetcher.ts` 已經抓了 HTML，加 `extractIconUrls(html, pageUrl)`
  解析同樣的 link 與 manifest；全都沒有就試 `/<origin>/favicon.ico`。
- **排序**：尺寸大的優先，偏好正方形；`mask-icon`（單色）不要。逐一取下，第一張能解碼、最短邊 ≥ 16px 的就用。
  分頁開著時用 `grabImage(tabId, url, { allowScreenshot: false, minEdges: 0 })` 的階梯；沒開時用背景頁 fetch。
- **不套 `MIN_COVER_EDGES`**：單色的圖示（例如 Threads 的黑底白字）邊緣分數可能過不了門檻，而它就是對的答案。
- 存檔：保持原尺寸，最長邊縮到 256px，**要保留透明**。`image.ts` 的編碼是先試 WebP（有 alpha，OK），不支援才退 JPEG；
  JPEG 會把透明變黑底，退到那裡時要先鋪上卡片底色，或者圖示改用 PNG。
- ⚠️ **SVG**：背景頁的 `createImageBitmap` 解不了 SVG blob。用 `new Image()` 加 blob URL 畫到 canvas；
  SVG 沒有寫 `width`/`height` 時 Firefox 會畫成 0×0，要先指定尺寸。做不出來就跳過 SVG，換下一個候選，不要卡在這裡。

**管線**（每一條寫縮圖的路都要接，漏一條就會「這裡有圖示、那裡沒有」）
- `produceThumbnailNow` 多收一個 `bookmarkUrl`（呼叫端都有：`schedule` 的 `match.bookmarkUrl`、`captureForNewBookmark` 的 `node.url`、
  `refreshThumbnail` 的 `url`）。`entryIcons && isEntryUrl(bookmarkUrl)` 時順序變成 **icon → 原本的 cover／capture 順序**；
  icon 失敗照原本的流程走。
- `refreshThumbnail` 沒開分頁那段、`backfillThumbnails`：入口網址先試圖示，再試 og。
- **隱私書籤三處**（`refreshVaultThumbnail` 兩段、`backfillVaultThumbnails`）照做；`storeVaultThumbnail` 現在把 `source` 寫死成
  `'cover'`，要改成由參數傳入。圖示沒有「學習」，不碰 `site-image-stats`；不呼叫 `recordCapture`。
  `tests/vault-thumb-privacy.test.ts` 的靜態檢查要還是綠的。
- **舊縮圖怎麼換掉**：`schedule` 的「還很新就跳過」（`autoSource` 那段），在「入口網址＋設定開＋既有縮圖不是 `icon`」時不跳過。
  這樣升級後下次造訪地圖就會換成圖示，不用等 14 天。`autoSource` 也要把 `'icon'` 算進去。
  代價：抓不到圖示的入口網址每次造訪都會重跑整條管線，接受。
- 設定**關掉**時不主動把既有圖示換回來，要等過期或手動「重新抓預覽圖」。`title` 提示裡寫一句。

**顯示**（`Thumb.tsx`、`VaultThumb.tsx`；全頁瀏覽也用這兩個元件，不用另外改）
- `source === 'icon'` 畫成新的 `thumb--icon`：與截圖同樣 16:9 的方塊，底色用卡片既有的面板色（不要網域色相，跟 Zen 一樣素），
  圖示置中、`object-fit: contain`。
- **不放大成糊圖**：顯示尺寸是 48px；原圖小於 48 時，用 `max(原圖, 32)`。列表密度的方塊比較小，要用 `min(48px, 60%)` 之類的限制。
  兩種密度都截圖看。

**文件與文案**
- `docs/previews.md` 加一節「Entry URLs show the site icon」：判準、為什麼不用 manifest、為什麼不用第三方服務、
  為什麼不套 edge 門檻。「The ranking」那節開頭補一句「入口網址先走這裡」。
- 隱私政策第 3 點（`amo/privacy-policy.*.md`）、`amo/permissions.md` 第 57 行：外送請求多了「同一個網站的圖示與 manifest」，
  性質跟 og:image 一樣（同一個網站、不經中介）。下次送審的 reviewer notes 也要提。

**驗收**（用 firefox-e2e skill；容器連得到外網，2026-10-10 curl 實測過）
- 書籤 `https://www.google.com.tw/maps`：造訪後變成地圖圖示，不是靜態地圖。
- 書籤 `https://www.youtube.com/`：圖示；書籤 `youtube.com/watch?v=…`：仍是影片封面。
- 設定關掉、刪縮圖後重抓地圖：回到靜態地圖。
- 隱私書籤的入口網址「重新抓預覽圖」：圖示，而且 `idb-grep.py` 對它的網址是 0 筆。
- 「補抓預覽圖」：沒開過的入口網址拿到圖示（走 HTML 解析或 `/favicon.ico`）。
- 側邊欄 240px 寬，打開「更多選項」：新選項不換行、不被切掉。
- `npm run verify` 全綠。

</details>

### 第 2 期：手動切換（小～中）—— ✅ 2026-10-10 完成

**實作落點**：`storage/preview-choice.ts`（`previewChoices`：`{ [urlKey]: 'icon' | 'page' | 'manual' }`）；
`PrivateBookmark.preview?: 'icon' | 'page'`（`sanitizeVaultPayload` 認得它；`contentTag` 只在有值時才把它算進去，
沒選過的書籤指紋與 1.2.0 相同，測試照舊版算法自己算一次來比）。`wantsSiteIcon(settings, url, choice)`：手動 > 設定與規則。
訊息 `thumbs/set-mode`、`vault/set-thumb-mode`（記住後重抓）。選單項目是共用的 `PreviewModeItem.tsx`，
**依畫面上那張縮圖的 `source` 決定顯示哪一個**。移入隱私空間時選擇搬進加密 record（`carryPreviewChoiceIn`），
明文那份由 `forgetPlaintextTraces` 清；移出時還回去（`decryptThumbToPlain`）。孤兒記錄跟孤兒縮圖一起整理。

**右鍵「設為這個書籤的預覽圖」被 14 天後蓋掉：確實是本來就有的問題**，一起修了：一般書籤指定後記 `manual`，
`schedule` 遇到 `manual` 且有縮圖就跳過（新的診斷 stage `skipped:manual`）；按「重新抓預覽圖」清掉 `manual`。
隱私書籤沒有自動擷取，不需要。

| 驗收 | 結果 |
|---|---|
| YouTube 影片頁（不是入口、顯示封面）→「改用網站圖示」→ 圖示（沒開分頁，走 HTML 解析） | ✅ |
| 地圖：「改用網站圖示」→ 圖示，選單字樣跟著變成「改用頁面預覽」→ 靜態地圖 | ✅ |
| 地圖選了頁面預覽之後再造訪：維持頁面預覽，入口規則沒有蓋回去 | ✅ |
| 隱私書籤 Stack Overflow「改用頁面預覽」（分頁開著）→ og 封面 | ✅ |
| 移出隱私空間後重新載入那一頁：仍是頁面預覽（選擇有跟著出來） | ✅ |
| 右鍵指定圖不被自動擷取蓋掉 | ⬜ 沒實機測（要等過期或改 `thumbMaxAgeDays`），邏輯與單元層面有涵蓋 |

**之後的調整（2026-10-10，使用者看過之後提的）**
- **補抓也把入口網址的舊預覽換成圖示**（`backfill.ts` 的 `needsIconUpgrade`）。原本補抓只管完全沒有縮圖的，
  升級前補抓過的入口網址（手上是 og 圖或截圖）要一個一個造訪才會換。只換成圖示：抓不到就留著原本那張，
  不會換成 og。`manual` 與選了頁面預覽的不動。實機：Hacker News 從截圖換成 Y 圖示 ✅
- **圖示放大**：原本固定 48px，大卡裡太空。改成 `.thumb--icon` 當 size container，圖示取方塊短邊的 55%
  （大卡約 70px、全頁瀏覽中尺寸約 80px、小列約 24px），上限是原圖的兩倍（至少 32px）。三種顯示都截圖看過 ✅

- **解析度**（使用者說有些很糊）：三個原因、三個修法，`site-icon.ts`。
  1. 很多站台根目錄有 `/apple-touch-icon.png` 卻沒宣告（Twitch 只宣告 32px，根目錄有 180px；Google 學術只有
     favicon.ico，根目錄有 120px）→ 兩條路都多試這兩個慣例路徑（`conventionalTouchIcons`）。
  2. 原本「第一張能解碼的就用」，宣告／猜的尺寸不準時小圖擋掉大圖 → 改成 `bestDecodable`：留最大的，128px 就停。
  3. 存成有損 WebP，銳利的邊有雜訊 → 一律 PNG。
  實機：Twitch 重抓後從糊的 32px 變成清楚的 180px ✅。Bugzilla 看起來糊是誤判，放大看是 SVG、很清楚。
  **救不了的**：陽明交大、IEEE 只有一張 16px 的 .ico，沒有更大的來源。
  背景頁裡 SVG 轉點陣的流程也在 DevTools 主控台實際跑過一次（256×256，正常）。
- **在 DevTools 主控台打長指令很不可靠**：xdotool 打含引號的長字串會被自動完成吃掉 Enter，看起來沒執行。
  要驗背景頁的行為，寫一個 `http://127.0.0.1:<port>/` 的測試頁跑同一段程式比較快。
  收測試伺服器**不要** `pkill -f http.server`：會比對到下指令的那個 shell 自己，整條指令被殺掉。

**注意**：隱私書籤**沒開分頁**時選「改用頁面預覽」，若伺服器端抓不到 og（Stack Overflow 會擋背景頁的請求），
舊的圖示會留著、選單仍顯示「改用頁面預覽」，訊息叫使用者先開頁面。選擇已經記下了，開頁面重抓就會換。
一般書籤那條路會先刪舊縮圖，所以失敗時是色卡 —— 兩邊不一樣是 1.2.0 就有的差異（`refreshThumbnail` 先刪、
`refreshVaultThumbnail` 不刪），沒有動。

<details><summary>原本的規劃</summary>


列選單（`RowMenu.tsx`、`VaultRowMenu.tsx`）加一項，依目前狀態顯示「改用網站圖示」或「改用頁面預覽」，
用來救第 1 期判錯的（個人頁）和抓不到的（Gmail 的三層路徑）。
- 選擇要**記住**，不然下次自動擷取又會蓋回去。一般書籤：`storage.local` 一份 `{ [urlKey]: 'icon' | 'page' }`
  （鍵是雜湊，不含明文網址，與縮圖鍵同性質）。隱私書籤：記在加密的 payload 裡（`PrivateBookmark` 加選填欄位，
  `sanitizeVaultPayload` 和 `vault-merge` 要認得它），**不能**寫進 `storage.local`。
- 決定順序：手動記錄 > 設定與入口規則。
- 順便查：右鍵「設為這個書籤的預覽圖」存的是 `source: 'cover'`，被 `autoSource` 算成自動產生的，14 天後再造訪會被蓋掉。
  這是不是本來就有的問題？要的話一起用這份記錄解決。

</details>

### 背景（改預覽管線時別破壞）

`docs/previews.md` 是整條預覽管線。1.2.0 起隱私書籤的抓圖路徑 `learn: false`、不寫明文快取
（`docs/vault.md`「No vault URL in plaintext caches」）。

## （已完成）1.2.0 送審

✅ 2026-10-09 使用者上傳送審，當天查到 `public` / `1.2.0`。

2026-10-08 做完的（下面原本的第 0～5 步）：

- ✅ 0. 推送：開工時 `main` 已經與 `origin/main` 同步。
- ✅ 1. 隱私說法：隱私政策（中英）、`listing.md` 的「隱私」段與摘要、`permissions.md` 的 `storage` 列都改了 ——
  會離開裝置的情況從兩種變三種，第 2 種是「書籤群組透過 Firefox 同步，預設開啟，擴充套件不另外加密
  （與書籤標題同性質）、不含隱私空間、20 KB、設定頁關掉會從同步空間移除」。**使用者還沒看過改寫後的說法**；
  若覺得預設開不妥，改 `src/storage/settings.ts` 的 `syncGrid` 預設值，文案也要跟著改回「預設關」。
- ✅ 2. `reviewer-notes.md` 的「New in 1.2.0」換好，`amo-paste.py` 量出 **2820 字元**（比「2000 出頭」的目標多，
  多的是新的 `storage.sync` 揭露，那句不能砍）。重建驗證：`git archive HEAD` 乾淨目錄 `npm ci && npm run build`，
  24 個檔案與 `dist/` 逐檔相同（Node v22.21.1）。
- ✅ 3. `listing.md`：「版本說明（1.2.0）」中英各一份；完整描述新增「整理：拖拽、群組與搜尋」一段，鍵盤段補 `Ctrl+Shift+方向鍵`。
- ✅ 4. 截圖：換掉 `01-sidebar.png`（小列密度，兩個群組的色條＋標籤）、`02-gallery.png`（兩個框線群組）；
  說明文字與拍法寫進 `amo/README.md`。`03`、`04` 沒換（畫面沒變到需要換）。
- ✅ 5. `npm run verify` 全綠（369 項）、`npm run package`、`npm run package:source` 都跑了，`amo/README.md` 的版號改成 1.2.0。

**剩下要使用者自己做的**：把 `web-ext-artifacts/bookmark-preview-vault-1.2.0.zip` 與 `…-1.2.0-source.zip` 上傳到 AMO、
貼文案（先 `python3 scripts/amo-paste.py`）、換兩張截圖與說明文字。送出後照「上架狀態」那段的 `curl` 查結果，結果寫回這裡。

**2026-10-09 實機驗證：書籤群組的同步不會帶出隱私空間的東西**（使用者問「group 不加密，隱私空間的 group 會不會變明文」）。
`storage.sync` 直接讀 profile 的 `storage-sync-v2.sqlite`（`storage_sync_data.data` 是明文 JSON，比從背景頁 console 讀快得多）：

| 操作 | `storage.sync` 的 `grid:toolbar_____` |
|---|---|
| 起點 | 「開發文件」（MDN、SO）、「查資料」（Wikipedia、Google） |
| 「查資料」兩個成員一起移進隱私空間 | 「查資料」整組消失，成員 GUID 也不在了 ✅ |
| 「開發文件」只移 SO 進去 | 群組還在，成員只剩 MDN 的 GUID ✅ |
| 在隱私空間建群組、取名 `VaultSecretTag7` | 沒出現；`storage.local` 用（修好的）`idb-grep.py` 也是 0 筆，對照組「開發文件」1 筆 ✅ |

移進隱私空間時群組**不會跟著帶進去**（兩個書籤進去後是散的）—— 不是洩漏，但使用者可能預期會帶；要不要做另外問。

✅ **已修（2026-10-09，使用者決定先修再送）**，結果見下面「修完的實機驗證」。原本的發現：

⚠️ **同一趟發現的隱私空間缺口（與群組無關，1.1.x 就有，已上架的版本也有）**：`storage.local` 有三份**明文**快取記著網址，
書籤移進隱私空間後不會清：

- `siteImageStats`（`src/storage/site-image-stats.ts`，host → 圖片網址 → **頁面網址**）：移進去之後 Wikipedia 的頁面網址還在。
  而且**隱私書籤「重新抓預覽圖」也會寫進來**（`refreshVaultThumbnail` → `coverThumbnailFor` / `fetchOgThumbnail` →
  `noteDeclaredImages(url)`）—— 讀程式碼確認的，還沒實機重現。`cover-grab.ts` 的註解明說隱私那條路「不記診斷、也不寫入」，這一處漏了。
- `redirectTargets`（書籤網址 → 轉址目標）：SO 移進去之後那筆還在。
- `lastCapture`（最後一次造訪的擷取診斷）：記的是最後造訪的頁面；造訪隱私書籤的網址時會不會記下、記的內容會不會透露「它在隱私空間」，沒查。

修法方向：隱私的那幾條路不呼叫 `noteDeclaredImages`、不寫 `redirectTargets` / `lastCapture`；移入隱私空間時（`vault.ts` 刪原生書籤那裡）
從這三份裡刪掉該網址；啟動時一次性清掉已在隱私空間裡的網址（舊版本留下的）。驗法：`idb-grep.py` 對隱私書籤的網址要 0 筆。
**要不要擋 1.2.0 送審由使用者決定**（見對話）。

**修完的做法**（設計寫在 `docs/vault.md`「No vault URL in plaintext caches」）：

- `noteDeclaredImages(…, { learn })` 必填；`coverThumbnailFor`、`fetchOgThumbnail` 也帶 `learn`。隱私的三個呼叫點
  （`refreshVaultThumbnail` 兩處、`backfillVaultThumbnails`）傳 false：照讀學到的結論，不寫。
- 第四個漏洞（修的時候找到的）：右鍵「設為這個書籤的預覽圖」對隱私書籤成功後記 `manual:ok` 診斷 —— 明文寫著「這個網址是書籤」。
  現在隱私書籤成功失敗都不記（`pick-cover.ts` 的 `note`）。
- `background/vault-traces.ts` 的 `forgetPlaintextTraces`：移入（單筆、資料夾）後、以及**每次解鎖**對全部隱私網址清三份快取。
  轉址表**鍵或值**是隱私網址都刪（實機抓到：已刪的 `https://developer.mozilla.org` → `/zh-TW` 那筆，值正是隱私書籤）。
- 測試：`tests/vault-traces.test.ts`（記憶體 `storage.local`）、`tests/vault-thumb-privacy.test.ts` 多三項靜態檢查（改回 `learn: true` 會紅，試過）。

**修完的實機驗證**（`KEEP_PROFILE=1` 重開沿用同一個 profile，`idb-grep.py` 對照組「開發文件」每次都是 1）：

| 情境 | 結果 |
|---|---|
| 修之前移進去的 Wikipedia、Google、SO：重開、解鎖 | 三份快取裡都 0 筆 ✅ |
| 移入 MDN（轉址表有一筆） | 第一版只比鍵、沒清到「別的鍵 → MDN 網址」那筆；改成鍵或值都比之後，解鎖即清 ✅ |
| 隱私書籤 Wikipedia「重新抓預覽圖」（訊息：從 og:image 抓到） | `wikipedia`、`wikimedia` 0 筆 ✅ |

留著沒處理：`lastCapture` 記「最後造訪的頁面」，造訪隱私網址時記成「不是書籤」—— 與瀏覽記錄同等資訊，沒透露它在隱私空間。
SO 那筆就是這樣（Cloudflare 檢查頁的網址帶 `__cf_chl_tk`，與書籤網址不同，所以清不到，也不需要清）。

⚠️ `KEEP_PROFILE=1` 重開時 `test-headless.sh` 照樣會重新種書籤：展示用那組被換掉一部分（GitHub、ChatGPT、YouTube 不見了），
預設那組又加一次。要接著用同一個 profile 測的話要知道書籤會變。

順手修：`scripts/idb-grep.py` 的對照組對中文無效 —— `encode('latin1', 'ignore')` 把中文變成空位元組，每一列都「找得到」（11/11）。
已改成 Latin-1 編不了就不比。之前用中文當對照組的結論要重看（第 3 期以前的紀錄）。

**這次發現、沒修的**：側邊欄寬 240px 時，底部工具列（密度三鈕＋選取＋全頁瀏覽＋⋯）比頁面寬約 6px，
`⋯` 被切掉一截，而且焦點一移動整個側邊欄文件會往左捲 6px（左邊被切掉）。1.0 的截圖就已經這樣，不是 1.2.0 的回歸。
`src/sidebar/styles.css` 的 `.toolbar__bar` 註解寫「已確認 320px 放得下」—— 240px 沒算進去。修法候選：`html, body { overflow-x: hidden }`
擋住捲動（治標），或讓工具列在窄寬度時收掉一顆按鈕。要先確認 Firefox 側邊欄實際能拉到多窄。

以下是原本的交接內容（第 0～5 步的原文，留著當紀錄）：

### （原文）1.2.0 送審文案

使用者 2026-10-08 說功能「差不多了」，下一個 session 專做送審。照這個順序：

0. **先推送**（`git push`，`main` 領先 `origin/main` 兩顆：`feat(sidebar)…`、`feat(search)…`）—— 先問使用者一聲再推。
1. **⚠️ 先改隱私說法，這是會被審查員抓、也會誤導使用者的事**：1.2.0 的**書籤群組與排列預設會同步**
   （第 3 期改版：`storage.sync` 的 `grid:<資料夾 guid>`，**明文**：群組名稱、顏色、成員 GUID、欄數；固定預算 20 KB；
   設定頁「同步書籤的排列與群組」可以關，關掉會清掉雲端）。但現在的文案都寫「只有你自己開同步才會離開裝置、而且只有密文」：
   - `amo/listing.md` 約第 112 行（en）與對應的中文那段：「Data leaves your device only if you opt into sync, and then only as encrypted bytes.」
   - `amo/privacy-policy.en.md` / `.zh-TW.md`：只列了「1. 你打開隱私空間的同步」這一種會離開裝置的情況，要補第二種（書籤群組，明文、預設開、
     存在使用者自己的 Firefox 帳號、開發者看不到、怎麼關），「怎麼刪除」那一段也要補。
   - `amo/permissions.md` 的 `storage` 那一列：補「書籤的排列與群組也用 `storage.sync`（預設開）」。
   - 隱私空間的群組名稱**是加密的**（跟著隱私空間的同步），不受影響；說法要分清楚兩者。
   - 理由寫在「第 3 期改版」的「使用者拍板的決定」：群組名稱本來就是明文書籤的一部分，所以預設同步。
     **若使用者看了改寫後覺得預設開不妥**，改預設值是 `src/storage/settings.ts` 的 `syncGrid`，那就要回頭改程式。
2. **`amo/reviewer-notes.md` 的「New in」整節換成 1.2.0**（那份檔案開頭的寫法規則照做：英文、目標 2000 出頭、上限 3000、
   四件事不准砍；改完跑 `python3 scripts/amo-paste.py`，貼 `amo/paste/reviewer-notes.txt`）。1.2.0 要講的：
   - 沒有新權限、沒有新的網路請求、沒有新的相依套件。
   - 新的 `storage.sync` 用途（上面那條），以及配額怎麼和隱私空間的同步分（`src/storage/grid-sync.ts`，20 KB）。
   - 隱私空間在全頁瀏覽的歷史紀錄只放隨機代號（第 1 期），網址與 `history.state` 不含任何隱私空間的資訊 —— 審查員看到
     `history.pushState` 可能會問。
   - 拖拽：隱私書籤的拖拽資料不帶網址（`useGridDrag` 的 `DRAG_TYPE`）。
3. **`amo/listing.md` 加「版本說明（1.2.0）」**（中英各一份，照 1.1.0 那節的格式），內容：全頁瀏覽的上一頁／上一層、拖拽排序與拖進資料夾、
   兩張疊在一起建群組或資料夾、群組＝tag（設定 tag、改名改色、轉成資料夾、攤平成群組）、側邊欄也能拖與顯示群組、
   搜尋找得到資料夾、`#名稱` 找 tag、隱私空間有搜尋了、書籤群組跨裝置同步（可關）。完整描述（listing 的 description）也要補這些功能。
4. **截圖**：`amo/screenshots/` 四張是 1.0 時代的。至少換掉 `01-sidebar.png`、`02-gallery.png`，讓群組（色條／框線＋標籤）入鏡；
   規格與說明文字在 `amo/README.md`（1280×800）。用 firefox-e2e skill 拍。
5. `amo/README.md` 的送審檢查清單逐項走一遍（版號 1.2.0 已經在 `package.json`、`manifest.json`），`npm run verify`、`npm run package`，
   上傳 zip 與原始碼壓縮檔。送出後照「上架狀態」那段的 `curl` 查結果，結果寫回這裡。

功能面還留著、但使用者說不急的：側邊欄多選的「框成群組」、搜尋結果看不出在哪個資料夾（使用者說沒差）。見「第 4 期」的「沒做的」。

第 1～4 期與改版的結果寫在各期的「✅ 做完了」。完整規劃、使用者已拍板的決定、每一期的驗收條件都在
「[下一個版本：資料夾導覽、拖拽與群組](#下一個版本資料夾導覽拖拽與群組2026-10-07-定案)」那一節。
⚠️ 隱私空間的版面格式**與原規劃不同**（不是逐筆 rank，是「區段 × 逐項目較新者勝」），讀「隱私空間的
版面資料」那一節開頭的「實際做法」。

1.1.1 已經通過了（2026-10-07 用「上架狀態」那段 `curl` 查到 `public` / `1.1.1`），
下面「1.1.1 的待辦」整節只剩紀錄價值；`origin/main` 那兩顆文件 commit 也已經推上去了。

**之後才輪得到的事**（都不擋新功能，各自的判準與取捨已寫在對應段落）：

| 事情 | 在哪一段 |
|---|---|
| grok.com 與 poelab.com 在容器裡卡 Cloudflare，**要在真環境確認** | 缺陷 5 結尾 |
| bilibili 首頁抓到的輪播圖會變 —— 要不要整組不信 | 「輪播：看不見的那幾張不算」結尾 |
| 「舊路徑 → 不相關新路徑」的轉址沒涵蓋 | 缺陷 4 |
| 「寫入瞬間有沒有明文時間窗」沒直接觀測到 | 缺陷 6 結尾 |
| Recommended Extensions 提名（等使用者數與評價） | 「上架狀態」 |
| 剩下六條 ⬜、死碼清查的後半、`PLAN.md` 要不要標註 | 「從這裡開始（下一個 session 的待辦）」第 2、5 條 |

給下一個 session 的交接文件。設計背景讀 [PLAN.md](PLAN.md)；操作與架構已拆成英文的
[`docs/`](docs/)（architecture、vault、previews、interface、sync-and-backup、permissions、
development 七份），[README.md](README.md) 只留簡介。

**先認識這三個工具**（2026-08-05 加的，省下大量重複打字）：

| 工具 | 用途 |
|---|---|
| `npm run verify` | 一次跑完 typecheck + 測試 + 打包 + `web-ext lint`。四項全綠才算沒壞 |
| `./scripts/ff.sh` | 無頭 Firefox 的操作前端：`start` / `click` / `type` / `sidebar`（截圖）/ `unlock` …，**子指令可以串接**，一行做完一段互動。截圖存在 `.test-shots/` |
| `.claude/skills/firefox-e2e/` | 實機驗證的 skill：座標速查表、每一條踩過的坑、DevTools 釘住事件頁的手法 |

另外 `.claude/settings.json` 掛了一個 Stop hook（`scripts/hook-typecheck.sh`），回答結束前自動跑 typecheck —— 掛在 Stop 而不是每次編輯之後，因為重構途中本來就會有一段編不過的狀態。

---

## 下一個版本：資料夾導覽、拖拽與群組（2026-10-07 定案）

使用者提的需求：全頁瀏覽可以「上一頁」回上層資料夾；資料夾裡可以用 tag 把幾個書籤
group 起來；可以拖拽調整順序、拖進群組；不用 tag 也能建 group；兩張卡片拖在一起時
可以選擇建立資料夾或群組。

### 使用者拍板的四個決定（不要再改）

| 問題 | 決定 |
|---|---|
| 一個書籤能不能有好幾個 tag？ | **不行。一個群組就是一個 tag**，一個書籤最多屬於一個群組 |
| 拖拽排序要不要改 Firefox 原生書籤的順序？ | **要**（`bookmarks.move` 帶 `index`） |
| 兩張卡片拖在一起時預設建什麼？ | 跳出二選一的小選單：**「建立群組」排第一、是預設**（Enter 就選它），第二項「建立資料夾」，Esc 取消 |
| 隱私空間要不要一起做？ | **要。每一期都要讓書籤與隱私空間兩邊都能用**，只做一邊不算完成 |

### 先知道的限制

- **WebExtension 讀不到 Firefox 原生的標籤（tags）**，`BookmarkTreeNode` 沒有這個欄位。所以這裡的
  tag／群組是擴充套件自己存的資料，Firefox 的書籤選單與書籤管理員看不到。這正是「加入群組時
  也搬動原生順序、讓成員在原生書籤裡相鄰」的理由 —— 擴充套件不在時，排列仍然合理。
- 隱私書籤現在**沒有順序欄位**（`PrivateBookmark` / `PrivateFolder` 只有 id、內容、`updatedAt`），
  畫面上的順序是背景頁排的：資料夾依名稱、書籤新的在前（`listFolders` / `listBookmarks`）。第 2 期一定要
  先解決「隱私空間的順序存在哪」，見下面「隱私空間的版面資料」。（第 2 期已解決；沒排過的資料夾仍是這個預設順序。）

### 每一期共通的完成條件

1. `npm run verify` 全綠；新字串進 `_locales/`（zh_TW 與 en 都要，`tests/i18n.test.ts` 會守）。
2. **書籤與隱私空間各自實機走過一次**（firefox-e2e skill），截圖放 `.test-shots/`。
3. 鍵盤也做得到（M5-1 的標準）：拖拽能做的事，右鍵選單或快捷鍵也要做得到。
4. `docs/interface.md` 補上新操作；動到隱私空間格式的話 `docs/vault.md`、`docs/sync-and-backup.md` 也要。
5. 結束時把狀態寫回這份文件。

---

### ✅ 第 1 期：全頁瀏覽的「上一頁」與「上一層」（小）

**現況**：`src/gallery/Gallery.tsx` 的 `folderId` / `vaultFolderId` 只是 React state。瀏覽器上一頁、
滑鼠側鍵、Alt+← 都會直接離開這一頁；回上層只有 Backspace（`useListNav` 的 `onLeave`）與麵包屑。

**「上一頁」與「上一層」是兩件事，兩個都做**：

| | 語意 | 觸發 |
|---|---|---|
| 上一頁 | 回到**剛剛在的**資料夾（從麵包屑跳過來時不等於上一層） | 瀏覽器上一頁、滑鼠側鍵、Alt+← |
| 上一層 | 回到**父資料夾** | Backspace（已有）、麵包屑旁新增的「↑」按鈕 |

**書籤這邊**：

- 進資料夾（點卡片、麵包屑、↑）用 `history.pushState`，網址帶 `#folder=<guid>`；`popstate` 時還原。
- 開頁時讀 hash：重新整理、或把網址存起來再開，都停在同一個資料夾。資料夾已不存在就退回
  最上層並 `replaceState`（現有的「資料夾被刪就退回」那段 effect 要一起改成 replace）。
- 打搜尋字**不**新增歷史（每打一字一筆會讓上一頁變得沒用）。
- 把 hash 的解析／產生與「這次導覽要 push 還是 replace」寫成純函式放 `src/sidebar/lib/`，加單元測試。

**隱私空間這邊（重點是隱密）**：

- ⚠️ **網址與 `history.state` 裡不能出現任何隱私空間的資訊**（模式、資料夾 id、名稱都不行）。
  Firefox 的 session restore 會把分頁的歷史項目連同 state 寫到磁碟，`vaultEntry: 'hidden'`
  的隱密性會因此破功。
- 做法：在隱私空間裡導覽時，push 的 state 只放一個**隨機代號**（`{ n: '<random>' }`，網址 hash
  不變或清空），代號 → `{ mode, vaultFolderId }` 的對照表只放在記憶體。
- 上鎖時清空對照表。`popstate` 拿到不認得的代號 → 回到書籤最上層（不是解鎖畫面）。
- 進入隱私空間本身也 push 一筆代號，所以在隱私空間根層按上一頁 = 回到書籤。
- 驗收：在隱私空間裡點進兩層後，`location.href` 與 `history.state` 都看不出任何隱私空間的東西；
  上鎖後按上一頁停在書籤最上層。

**側邊欄（順手）**：側邊欄沒有網址列，但滑鼠側鍵（`mouseup` 的 `button === 3`）可以當「上一層」，
兩個空間都接上。另外資料夾的右鍵選單加「在全頁瀏覽開啟」，直接帶 `#folder=` 開分頁
（隱私資料夾**不提供**這一項，理由同上）。

**✅ 做完了（2026-10-07）**，`npm run verify` 全綠（測試 266 → 279 項，新增 `tests/gallery-history.test.ts`）。

- 純函式在 `src/sidebar/lib/gallery-history.ts`：`#folder=` 的解析／產生、`historyStep`（push／replace／不寫）、
  隱私空間的代號表 `VaultTokens`、`placeFromHistory`（popstate 時要停在哪）。全頁瀏覽所有使用者導覽都走
  `Gallery.tsx` 的 `go()`；「資料夾被刪就退回」那兩個 effect 改成 replace。
- 麵包屑多了 `onUp`，全頁瀏覽傳進去就在最前面出現「↑」（側邊欄不傳，窄）。
- 書籤資料夾的右鍵選單（`RowMenu`，側邊欄與全頁瀏覽共用）加「在全頁瀏覽開啟」。隱私資料夾沒有。
- 實機（截圖 `.test-shots/g*.png`、`v*.png`、`u*.png`、`m*.png`）：
  - 書籤：進兩層 → 點麵包屑「全部」→ Alt+← 回到**剛剛那層**而不是父層；↑ 回父層；F5 停在原資料夾；打搜尋字不多歷史。
  - 隱私空間：網址進去就不帶 hash；進兩層後**直接解開磁碟上的 `sessionstore-backups/recovery.jsonlz4`**，
    隱私空間的項目只有 `{ n: <uuid> }`、整份檔案找不到資料夾名稱。解鎖中上一頁逐層退回（SecretB → SecretA → 隱私空間根 → 書籤）；
    上鎖後上一頁停在書籤最上層，沒有跳解鎖畫面。
  - 側邊欄右鍵「在全頁瀏覽開啟」開出 `#folder=` 的分頁，停在那個資料夾。
- **沒做到的一項：側邊欄的滑鼠側鍵。** listener 掛了（`App.tsx` 的 `mouseup` + `button === 3`），但 **Linux 上的 Firefox
  根本不把側鍵交給網頁**：GTK 把 8/9 鍵轉成瀏覽器的「上一頁」指令，導覽的是目前的分頁。用一個本機 http 頁面掛
  `mousedown`/`mouseup`/`auxclick`/`pointerdown` 實測：中鍵四個事件都有，側鍵一個都沒有。Windows / macOS 有沒有送沒驗。
  沒驗過的平台上 listener 也無害，所以留著；**不要在文件或商店頁宣稱側邊欄支援側鍵**。
- 沒實機驗的：「所在資料夾在別處被刪 → replace 退回」（邏輯有單元測試，畫面沒走）。

---

### ✅ 第 2 期：拖拽的基礎 —— 排序、拖進資料夾、兩兩合併成資料夾（中）

**✅ 做完了（2026-10-07）**，`npm run verify` 全綠（測試 279 → 302 項：`tests/vault-layout.test.ts` 20 項、
備份 3 項）。以下是原規劃，實際做法有出入的地方都在這段裡講。

- 程式：`src/sidebar/lib/drop-intent.ts`（落點判定、錨點換算）、`src/gallery/useGridDrag.ts`（兩個網格共用的
  拖拽 hook）、`src/background/bookmark-order.ts`（原生排序與合併）、`src/shared/vault-layout.ts` +
  `src/storage/layout-sync.ts`（隱私空間的版面與它的同步）、`src/sidebar/components/MergeMenu.tsx`、
  `ReorderItems.tsx`（右鍵「往前移／往後移」）。
- 訊息：`bookmarks/reorder`、`bookmarks/merge-folder`、`vault/layout`、`vault/reorder`、`vault/merge-folder`。
  **錨點用「放在哪個 id 前面」而不是 index**：原生資料夾裡有畫面看不到的分隔線與 `place:`，畫面的第 n 張
  不等於原生的第 n 個。`bookmarks/folder-create` 沒有改，合併直接用 `bookmarks/merge-folder` 一則做完。
- 快捷鍵：`Ctrl+Shift+←/→`（`Alt+←/→` 是 Firefox 的上一頁／下一頁）。
- 側邊欄的隱私空間清單**也照版面排序顯示**（還不能拖，那是第 4 期）—— 否則在全頁瀏覽排完、側邊欄看起來像沒存到。
- 實機（`.test-shots/d*`、`e*`、`f*`、`g*`、`h*`、`v*`、`w*`、`o*`）兩個空間都走過：往前／往後排、資料夾卡片也能拖、
  拖進資料夾、停留後合併（Enter、Enter 建出「新資料夾」，位置在被疊上去那張原本的地方）、拖到麵包屑、
  多選整批拖、右鍵往前移、`Ctrl+Shift+→` 連按兩次（焦點跟著卡片走）。書籤卡片拖到分頁列會開分頁；
  **隱私書籤卡片拖到分頁列什麼都不會發生**。隱私空間上鎖再解鎖順序還在，側邊欄順序一致。
  開同步後 `storage.sync` 多了 `vaultLayoutMeta` + `vaultLayoutC0`（同一個 salt）；靜置 25 秒兩份 meta 的
  `updatedAt` 都沒動（沒有互相覆蓋的迴圈）；只排序時只有版面那份更新；「移除雲端副本」兩份一起清掉。
  （讀 `storage.sync` 的方法：Python 的 `sqlite3` 開 profile 裡的 `storage-sync-v2.sqlite`，連 `-wal` 一起複製出來再開。）
- 沒實機驗的：拖到視窗上下緣的自動捲動、虛擬滾動下長清單的拖拽、備份檔帶版面的匯出／匯入（有單元測試）、
  舊版裝置與新版並存的同步（只能靠設計推理，寫在 `docs/sync-and-backup.md`）。

群組建立在這上面，所以先做。

**放開的位置決定動作**（判定寫成純函式 `dropIntent(卡片矩形, 指標位置, 目標種類)`，加單元測試）：

| 拖到 | 動作 |
|---|---|
| 卡片左右邊緣（約 30% 寬） | 插到前面／後面，顯示一條插入線 |
| 資料夾卡片中央 | 移進那個資料夾（排到最後） |
| 書籤卡片中央，停留約 400ms 亮框 | 放開後跳出合併選單。**這一期只有「建立資料夾」**，第 3 期再把「建立群組」加在第一項 |
| 麵包屑的某一段 | 移到那一層上層資料夾 |

- 多選中拖任一張已勾選的卡片 = 整批一起移，保持原本的相對順序。
- **不能拖**：搜尋結果（順序沒意義）、最上層的 Firefox 永久資料夾。
- 拖到網格上下邊緣要自動捲動（虛擬滾動下，看不到的卡片沒有 DOM，落點一律用 index 算）。
- 拖拽期間收到書籤變動事件**先不要重整**，延到放開之後 —— 網格重繪會把正在拖的元素拆掉。
- 鍵盤替代：右鍵選單加「往前移」「往後移」「移到…」（已有），快捷鍵 Alt+←/→ 或類似的組合（先查不會撞到 Firefox 內建鍵）。

**書籤這邊**：

- 新增 `bookmarks/reorder`（`{ ids, parentId, index }`）。
- ⚠️ **先實測 Firefox `bookmarks.move` 在同一個資料夾裡往後移時 `index` 的語意**（是移除前還是移除後的位置；
  Chrome 與 Firefox 據說不同）。測完把結論寫進「不要重蹈的覆轍」。
- 拖出全頁瀏覽：`dataTransfer` 設 `text/x-moz-url` 與 `text/uri-list`，拖到分頁列就能開。
- 合併成資料夾：`bookmarks/folder-create` 要能帶 `index` 並**回傳新資料夾的 id**（現在回傳 void），
  建在被放上去那張卡片的位置，再把兩張搬進去。

**隱私空間這邊**：

- 排序要先有地方存，見下面「隱私空間的版面資料」—— **這是第 2 期最先要定的事**。
- ⚠️ 隱私書籤的卡片**絕對不能**帶 `text/uri-list` / `text/x-moz-url`：拖到分頁列會在一般視窗開啟、
  寫進瀏覽記錄。只放擴充套件內部用的自訂型別。
- 合併成資料夾：`vault.createFolder` 之後 `moveManyToFolder`；兩步要在背景頁的同一個佇列裡做完
  （NEXT.md 早期「多選移動讓 vault 佇列永久卡死」那條是前車之鑑）。

**實機驗證要補的工具**：xdotool 在 Xvfb 底下模擬 HTML5 拖拽，可能要 mousedown → 分好幾段 mousemove
（中間短暫停頓）→ mouseup 才會觸發 `dragstart`/`drop`。先做一個最小實驗確認，可行的話把手法寫進
`.claude/skills/firefox-e2e/`，`scripts/ff.sh` 加一個 `drag` 子指令。

---

### 隱私空間的版面資料（第 2 期開頭要定，第 3 期沿用）

**實際做法（2026-10-07，與下面原規劃不同，理由在後）**：獨立的加密文件沒變，鍵名、同步、備份、配額的
做法都照原規劃。**變的是文件內容的形狀**：

```
{ version: 1, sections: { <區段名>: { <id>: { ...任意欄位, updatedAt } } } }
```

- 合併**逐項目、`updatedAt` 較新者勝，與項目內容無關**；同時間戳比內容字串決勝（兩個方向合出同一個結果）。
  不認得的區段**原封不動保留並照同一條規則合併** —— 這是向前相容的關鍵：第 2 期的裝置收到第 3 期寫的
  `groups` 不會把它剝掉。原規劃的四點之所以成立，正是因為舊版「看不懂就丟」，這個格式從一開始就不丟。
- `order` 區段：鍵是資料夾 id（最上層是 `~root`），值是 `{ ids: [那個資料夾的完整順序], updatedAt }`。
  **一個資料夾一筆，不是一個記錄一個 rank。** 在沒排過的資料夾裡挪一張卡片，旁邊的卡片本來就沒有位置可言，
  等於整個資料夾都要記下來；一筆一份還省掉每個記錄的時間戳與 rank 字串（配額吃緊）。代價：兩台裝置在同一個
  同步週期內各自重排**同一個**資料夾，後排的整份勝出 —— 掉的只是順序。
- **合併時不清除指向不存在記錄的 id**（那筆可能只是還沒傳到），只在**寫入**某個資料夾的順序時順手只留活的。
  顯示時略過不存在的 id。
- 第 3 期：`groups` 區段 `{ <groupId>: { folderId, name, color, collapsed, updatedAt, deleted? } }`、
  `groupOf` 區段 `{ <記錄 id>: { groupId | null, updatedAt } }` 直接照這個形狀放，合併不用寫新程式碼。
  `sanitizeLayout` 只對認得的區段驗形狀（現在只有 `order`），新區段要加驗證就加在那裡。
- 配額：每次上傳檢查「自己 + 另一份目前在雲端佔的」放不放得下。**舊版只看自己那份**，接近配額時舊版的上傳
  可能因超額失敗（會顯示超額訊息）—— 寫在 `docs/sync-and-backup.md` 的限制裡。

以下是原規劃（保留推理過程）：

**不能直接在 `PrivateBookmark` 上加 `order` / `groupId` 欄位。** 實際讀過程式碼的理由：

1. `sanitizeVaultPayload`（`src/shared/vault-merge.ts`）是**逐欄重建**記錄的，不認得的欄位一律丟掉，
   而且**不看 `payload.version`**。所以還在跑 1.1.x 的另一台裝置一同步，新欄位就被剝掉。
2. 剝掉之後兩邊的內容指紋（`contentTag` → `canonical`）永遠對不上，就是「兩秒一輪的無盡互相覆蓋」
   那一類問題（見「M4 已完成並實機驗證」那段的 `contentTag`）。
3. 改 `SyncMeta.version` 也救不了：舊版 `isSyncMeta` 只認 `version === 1`，讀到 2 會當成
   `partial`（「傳播中」），於是**安靜地永遠不同步**，使用者看不到任何提示。
4. 反過來，`canonical` 若不把新欄位算進去，只改了順序的那次修改就永遠傳不出去（同樣是記錄過的坑）。

**建議做法：獨立的、加密的「版面」文件**，與書籤資料分開存：

- 內容（全部加密，**群組名稱是敏感資訊，絕不能明文**）：
  - `order`：`{ [記錄 id]: { rank: string, updatedAt } }` —— rank 用**分數索引字串**（兩個 rank 中間
    永遠插得進新的），移動一筆只改那一筆，逐筆以 `updatedAt` 合併，同 rank 用 id 決勝。
  - 第 3 期再加 `groups` 與 `groupOf`（格式見第 3 期）。
- 本機：`storage.local` 另一個鍵（例如 `vaultLayout`），用同一把資料金鑰加密。
- 同步：另開一組鍵（例如 `vaultLayoutMeta` + `vaultLayoutC0…`）。**名稱不能以 `vaultSyncC` 開頭** ——
  舊版的 `removeStaleChunks` 會把那個前綴的鍵全部當殘塊刪掉。舊版完全不碰其他鍵，所以新舊版本
  並存時，舊版只是看不到排序，不會弄壞任何東西。
- 配額：與書籤資料共用 `storage.sync` 的 100 KB。要量：1000 筆書籤的 order 加密後多大、
  `SYNC_META_RESERVE` 那 1 KB 的餘裕（現在只剩約 340 bytes）會不會被吃掉。放不下時的行為要與
  現在的「超出配額就停下並警告」一致。
- 備份檔：加一個選用的 `layout` 欄位，**不要升 `BACKUP_VERSION`** —— 舊版 `parseBackup` 會拒絕
  版本較新的檔案，但會忽略多出來的欄位。
- 合併規則照 `vault-merge.ts` 的那一套寫成純函式並寫測試：逐筆 `updatedAt` 較新者勝；記錄被刪
  （墓碑）時它的 order／groupOf 一起作廢；指向不存在記錄的項目丟掉。
- 沒有 rank 的記錄（舊資料、舊版裝置新增的）排在最後，依 `createdAt`。

如果實作時發現有更簡單又不踩上面四點的做法，可以換，但要把理由寫回這一節。

---

### ✅ 第 3 期：群組（＝tag）（大）

**✅ 做完了（2026-10-07）**，`npm run verify` 全綠（302 → 318 項：`tests/groups.test.ts` 12 項、版面的群組區段 4 項）。

- 程式：`src/shared/groups.ts`（`arrange`、`gridModel`、`rowNav`，純函式）、`src/background/bookmark-groups.ts`
  （原生書籤的群組，含 `onRemoved/onMoved` 清理）、`vault.ts` 的 `assignVaultGroup` 等六個、
  `src/gallery/GroupHeader.tsx`、`GroupMenu.tsx`、`src/sidebar/components/TagItems.tsx`（「設定 tag…」「移出群組」
  「攤平成群組」與 tag 輸入框）、`useBookmarkGroups`。訊息 `groups/*` 與 `vault/group-*`。
- **列模型的接法**：沒有改寫卡片，也沒有包容器。每張卡片外面一層 `display: contents` 的 `.cell`，用它的 class
  決定「從新的一列開始」（`grid-column-start: 1`）與群組底色；底色是往外擴 8px（網格間距一半）的 box-shadow，
  相鄰卡片剛好接成一塊。標題列 `grid-column: 1 / -1`。`useVirtualRows` 的 `rows` 選項讓量測與切片照列模型走。
- **群組成員資格（隱私空間）**：`groupOf` 只記「哪個群組」，成立與否看「群組的資料夾 = 記錄現在的資料夾」，
  所以搬書籤不用寫 `groupOf`。解散是墓碑。
- 合併選單：「建立群組」第一項、預設；拖的或被疊上去的有資料夾時只剩「建立資料夾」。
- 鍵盤：群組標題可聚焦（方向鍵跨得過，上下鍵在長短不一的列之間照欄位走），Enter 收合；
  標題上 `Ctrl+Shift+←/→` 整組前後移；⋯ 選單也有「往前移／往後移」。
- 實機（`.test-shots/k*`、`q*`、`r*`、`s*`）兩個空間都走過：疊卡片建群組（Enter）、改名、改色、「設定 tag」
  （不分大小寫加入同名群組、排到最後一個成員後面）、拖到標題加入、拖到群組外離開、點標題收合、↓↑ 跨標題、
  Enter 展開、`Ctrl+Shift+←` 整組前移、拖標題進資料夾（名稱、順序跟著走）、轉成資料夾、攤平成群組、解散、
  重新整理／上鎖再解鎖後群組與收合狀態都在。**隱私空間的群組名稱沒有以明文落地**：用 `scripts/idb-grep.py`
  解開擴充套件的 IndexedDB，對照組（原生書籤的群組名稱，設計上就是明文）找得到、隱私空間的群組名稱找不到。
- 實機抓到並修掉的兩個：隱私空間「設定 tag」之後整組跳到新成員原本的位置（順序在記下成員資格之後才算）；
  整組搬到別的資料夾時成員順序被打亂（`moveIds` 原本照目的地的順序排，改成照傳進來的順序）。
- **沒做的**：
  - 多選之後一次「設定 tag」（只做了單張的右鍵）。拖拽可以整批加入群組，鍵盤路徑缺這一個。
  - 原生書籤的群組**不同步**（照規劃，只存本機）。
  - 側邊欄不顯示群組（第 4 期）。
  - 「書籤管理員把順序拖亂之後，下一次拖拽這個群組時再整理」：顯示上照樣聚在一起（`arrange`），但只有
    「設定 tag／拖到標題」這類 `arrange: true` 的操作會順便搬原生順序；單純拖整組（`groups/move`）會照畫面順序
    一起放到落點，等於也整理好了。沒有特別去測「拖亂之後」這個情境。

**模型**：群組是「某個資料夾裡的一段書籤」加上名稱、顏色、收合狀態。

- **有名字的群組就是 tag**。同一個資料夾裡名稱不重複（去頭尾空白、不分大小寫比較）。
  對書籤「設定 tag X」= 加入這個資料夾裡名為 X 的群組（沒有就建一個），同時離開原本的群組。
- **沒名字的群組** = 不用 tag 建的 group（兩兩合併選「建立群組」時就是這種）。標題顯示「未命名群組」，可以之後改名。
- 一個書籤最多屬於一個群組（使用者決定，見上表）。
- 群組綁在資料夾上。書籤被搬到別的資料夾就離開群組；**拖群組標題**則是整組一起搬，到了目的地
  若有同名群組就併進去。
- 不同資料夾裡同名的群組，在搜尋時視為同一個 tag（第 4 期）。

**順序**：

- 書籤這邊**不另外存順序**，以 Firefox 原生順序為準。加入群組時順便把書籤 `move` 到最後一個成員
  後面，所以群組成員在原生書籤裡永遠相鄰。群組顯示在第一個成員的位置。
- 有人在 Firefox 書籤管理員裡把順序拖亂（成員不再相鄰）時：畫面上照樣聚在一起顯示，**不主動去搬**
  原生書籤；下一次對這個群組做任何拖拽時再一起整理好。
- 隱私空間這邊用版面文件的 rank，規則相同。

**資料**：

- 書籤：`storage.local` 的 `groups:<資料夾 guid>` → `{ groups: [{ id, name, color, collapsed, members: [guid] }] }`。
  `bookmarks.onRemoved` 時把成員拿掉；空群組自動消失；資料夾被刪就整份刪掉。
  **這一期只存本機**（Firefox Sync 下書籤 GUID 跨裝置一致，之後真要同步是做得到的，但會吃掉與
  隱私空間共用的 `storage.sync` 配額，先不做）。
- 隱私空間：版面文件裡加 `groups: { [id]: { folderId, name, color, collapsed, updatedAt, deleted? } }`
  與 `groupOf: { [記錄 id]: { groupId | null, updatedAt } }`，**全部加密**、跟著同步與備份。

**畫面與操作**（兩個空間一模一樣）：

- 網格裡群組是一條**橫跨整列的標題列**：色條、名稱、數量、▸ 收合、⋯ 選單；底下是成員卡片，淡色底框包起來。
- 拖拽：拖進群組範圍 = 加入；拖出到群組外 = 離開；書籤卡片疊到書籤卡片 → 合併選單第一項「建立群組」（預設）。
  拖到已在群組裡的卡片中央 = 加入那個群組（不跳選單）。
- 右鍵選單（`RowMenu`、`VaultRowMenu`）：「設定 tag…」（輸入框，自動完成這個資料夾已有的群組名稱）、「移出群組」。
- 群組標題的 ⋯ 選單：改名、改顏色、收合、**解散**（成員留在原地）、**轉成資料夾**（在群組的位置建子資料夾、照順序搬進去）。
- 資料夾的右鍵選單加「**攤平成群組**」：子資料夾裡的書籤搬回上層、原地成為一個同名群組（子資料夾裡還有資料夾時不提供，或明講會怎樣處理）。

**最重的工程**：`src/sidebar/hooks/useVirtualRows.ts` 現在是「固定欄數、直接切陣列」。要改成
「列模型」：一列可能是群組標題列，也可能是一排卡片；收合的群組整段拿掉；同一段的卡片不跨到下一個
群組。`useListNav` 的上下左右也要跨得過標題列（標題列本身可以聚焦，Enter 收合／展開）。
兩個網格（書籤、隱私空間）共用這一套，**先把列模型寫成純函式並寫測試**再接畫面。

---

### ✅ 第 3 期改版：緊密排列＋框線群組（2026-10-07，兩輪）

**第二輪（使用者裝進自己的 Firefox 試用之後改的，現行版本）**。使用者的回饋與拍板：

| 回饋 | 決定 |
|---|---|
| 建了群組就不能自動排列、移動群組時不能自動讓位 | **緊密排列、不留空格**：拖進來後面的讓位、拿走後面的補上。**群組 = 閱讀順序上連續的一段**（換行時是階梯形），移動群組時整段搬、其他卡片讓位。欄數平常跟著視窗，按 − / + 才固定，有群組也能「恢復自動排列」 |
| 書籤移到群組旁邊就自動加進去 | **放進框線範圍內才加入**：對準的卡片是成員（插在它前後、或疊在中央）才加入；旁邊不算。非成員不能插進群組中間（落點推到頭或尾，近的那邊） |
| 「未命名群組」不用顯示 | 沒名字的群組只有左上角一個小色塊，照樣能點、能拖 |

- 所以第一輪的「固定格子、空格、不規則形狀、標籤平移要目標全空、擠到第一個空格就停」**全部作廢**，
  連同「擠動不改別人的群組」那個要跟使用者確認的取捨（現在群組不會被擠散，問題不存在了）。
- **資料變簡單**：順序就是原生書籤順序／隱私空間的 `order` 區段，格子只存欄數。
  書籤 `grid:<guid>` = `{ v, columns(0=自動), groups, updatedAt, deviceId }`；隱私空間 `grid` 區段 = `{ columns }`。
  第一輪寫的 `cells` 讀到就忽略（沒發布過）。
- `board.ts`：`gather`（每個群組聚成一段，在第一個成員的位置）在每次建立與操作後都跑，資料被別處弄亂也照樣是一段；
  `snap` 把非成員的落點推出群組。操作 `place` / `nudge`（與那一格換位，照框內規則改成員資格）/ `move-group` /
  `nudge-group`（跨過一張或整個相鄰群組）/ `columns` / `auto` / `merge-group` / `frame`（聚到第一張的位置，不再要求相連）/
  `tag`（接在那一段最後）/ `untag`（在中間的被擠到那一段後面）…。測試 342 項全綠。
- 實機（`.test-shots/n*`、`w*`）：兩個空間 —— 疊卡片 Enter 建群組後仍是「自動（6 欄）」、未命名只剩色塊、放在群組左邊（對準框外）不加入、
  放在成員邊緣加入、拖色塊到最前／最後其他卡片讓位、按 + 固定 7 欄（橫向捲動）、有群組時「恢復自動排列」。
- **換行時群組永遠是上下接著的一整塊**（使用者追加的要求）：`layoutGrid` 照順序與欄數算畫面擺法 ——
  群組在這一列剩下的空格放不下時，剩下的成員擺到下一列、接在上一截正下方（盡量同一欄開始，放不下往左延伸，
  一定有重疊），後面的卡片繞著它填進空格。資料只存順序，擺法每次算；拖拽落點用 `orderIndexAt` 換回順序，
  方向鍵與 `Ctrl+Shift+方向鍵` 照畫面走（`nudge` 插到畫面上那個方向的卡片前／後）。
  實機（`.test-shots/x2.png`）：6 欄、群組三張從第 5 欄開始，第三張落在第 5 欄正下方、一整塊框，後面的卡片繞著排。
  兩個群組上下互相卡住、接不上時，退回照順序放（可能出現空格），沒有特別測。
- **框線改成每個群組一條 SVG 路徑**（使用者回報「有些轉角沒接起來、有些接得很怪」）：原本每格各畫自己那塊框、
  靠伸長與切角拼接，組合一多就拼不上。現在 `GroupOutlines` 量出畫出來的成員格子，`shared/outline.ts` 擴 4px、
  補相鄰間距、聯集、描邊、轉角一律圓角，墊在卡片底下（`.test-shots/o2.png`、`o3.png`）。兩組相鄰中間留 8px（使用者要統一這個間距）。
- **相鄰群組的顏色**（使用者追加）：
  相鄰的群組畫面上不同色（`displayColors`），使用者在選單挑過顏色的群組（`pinned`，書籤存在 `groups[].pinned`、
  隱私空間存在群組項目）照挑的，其餘自動換鄰居沒用到的顏色，只影響顯示。沒做成開關 —— 自動換色本身不會蓋掉使用者挑的顏色。
  實機（`.test-shots/y1.png`、`y5.png`）：兩組相鄰有空隙；把右邊那組手動改藍色後，左邊沒挑過的藍色自動變綠色。
- 版號升到 **1.2.0**（`package.json`、`manifest.json`；`amo/` 的送審文案見最上面「1.2.0 送審文案」）。
- 2026-10-07 補驗（`.test-shots/v*`＝書籤、`u*`＝隱私空間），兩個空間都走過：設定 tag（不分大小寫加入、接在群組後面、
  換行時擺在正下方）、移出群組（中間的成員被擠到群組後面）、框成群組（不相鄰的兩張聚到第一張的位置）、拖標籤進資料夾
  （到那邊還是群組）、轉成資料夾、攤平成群組。順手修一個：沒名字的群組轉成資料夾叫「未命名群組」，攤平回來時
  變成一個真的叫「未命名群組」的群組 —— 現在攤平時把這個名字當成沒名字。
- 還沒驗：同步的 8 KB／20 KB 上限（要造很大的資料夾）；兩台真的裝置互相同步。

以下是**第一輪（已被第二輪取代）**的紀錄：

**✅ 做完了（2026-10-07）**，`npm run verify` 全綠（318 → 353 項：`tests/grid.test.ts` 25 項、`tests/board.test.ts` 20 項；
第 3 期列模型的測試隨程式一起刪掉）。

- 程式：`src/shared/grid.ts`（格子的純函式）、`src/shared/board.ts`（`Board` = 格子＋群組＋成員資格；`buildBoard`、
  `applyOp(GridOp)`、`shapeTarget`、`labels`…，**兩個空間共用同一份規則**）、`src/background/bookmark-grid.ts`
  （取代 `bookmark-groups.ts`：`grid:<guid>`、原生順序、同步、清理）、`src/storage/grid-sync.ts`（20 KB 預算與保留）、
  `vault.ts` 的 `applyVaultGrid` 等、`src/gallery/GroupTag.tsx`（取代 `GroupHeader.tsx`）、`useGridDrag` 改成以格子索引為落點、
  `useBookmarkGrid`（取代 `useBookmarkGroups`，`undefined` = 還在讀，避免先畫自動換行再跳成固定格子）。
  訊息：`grid/get`、`grid/apply`、`grid/sync-status`、`grid/changed`、`groups/to-folder|flatten|move`（帶 `columns`）、
  `vault/grid-apply`、`vault/group-to-folder|flatten|move`。設定多一個 `syncGrid`（預設 true），設定頁多一區。
- **畫面送「做什麼」，背景頁照 `applyOp` 算**（擠動、加入誰、斷開踢誰），結果寫回並廣播。`columns` 參數是畫面的欄數，
  還沒定下來的資料夾第一次被操作時用它定下來（搬進別的資料夾時目的地也用這個欄數）。
- 框線：`.cell` 是真正的格子元素，`::before` 往外擴 8px 畫底色＋需要的那幾邊（`e-t/r/b/l`），凸角圓角；
  落點提示一律用 `::after`。外層 `.grid-scroll` 橫向捲動，**`overflow-y` 必須是 hidden**（虛擬滾動找捲動容器只認 auto/scroll），
  欄數量的是它扣掉內距的寬度（`useGridColumns` 現在會扣 padding）。
- **與規劃不同的地方**：
  - 鍵盤 `Ctrl+Shift+方向鍵` 目標有卡片時是**互換**，不是插入擠動 —— 往右「插入」會在原位留一個洞，往上會整段位移，互換比較可預期。
    右鍵的「往前移／往後移」改名「往左移／往右移」。
  - 疊到已在群組裡的卡片：放到它右邊一格（列尾則下面）並照相鄰規則加入，不跳選單（沿用第 3 期的行為）。
  - 「設定 tag」加入已有成員的群組時，搬到群組四周第一個空格；四周都滿就插在最後一個成員右邊（列尾則下面）往後擠。
  - 原生書籤同步：遠端的**移除**不刪本機（超過預算停止同步時會清掉雲端，否則會把別台的也刪掉）；
    「恢復自動排列」寫 `columns: 0` 墓碑。隱私空間沒有成員的群組寫墓碑。
- 實機（`.test-shots/g*`、`v*`、`b*`、`k*`、`t*`）：兩個空間都走過 —— 第一次拖拽就定下來（出現 `− N 欄 +` 與「恢復自動排列」）、
  疊卡片 Enter 建群組、插到群組下方加入並往後擠、L 形框線、切「大」之後橫向捲動且形狀不變、標籤改名、拖標籤到放不下的地方
  （紅色、不動）、拖標籤進資料夾（形狀保持；**實機抓到一個缺陷**：目的地「最後一列」把剛搬進去的成員也算進去，中間多一整列空白，
  已修並加測試）、拖到不相鄰處離開、右鍵「往右移」挪到群組旁加入、標籤選單「往右移」被擋時的訊息、「往左移」在第 0 欄停用、
  框成群組（L 形）、設定 tag（不分大小寫、搬到群組旁的空格）、方向鍵跳過空格、`Ctrl+Shift+→` 連按兩次焦點跟著走、
  轉成資料夾（佔標籤那一格）、恢復自動排列、改欄數、重新整理與上鎖再解鎖後都在、側邊欄的原生順序跟著格子。
  `storage.sync` 的 `grid:toolbar_____` 內容正確；設定頁關掉會清掉雲端、打開會重新上傳。
  `./scripts/idb-grep.py PlainTag SecretTag` → `{'PlainTag': 1, 'SecretTag': 0}`。
- **沒驗到的**（⬜）：超過 8 KB 只存本機、超過 20 KB 停止並列出資料夾（要造很大的資料夾，只有程式碼）；兩台真的裝置互相同步；
  隱私空間的「攤平成群組」「拖標籤進資料夾」「轉成資料夾」（書籤那邊都走過，隱私空間走的是同一份 `board.ts` 但背景頁是另一份程式）；
  拖標籤到空格的成功路徑（只走過被擋的情況與鍵盤／選單的整組挪動）。
- 注意：`./scripts/ff.sh start` 每次都是**全新的 profile**（書籤回到 fixture、隱私空間要重建）。

以下是原規劃：

使用者看了第 3 期（群組＝標題列＋淡色底）之後改的需求：

> 群組的表現方式是用**不同顏色框起來**，排列方式和原本一樣（不要標題列、不要因為群組而換行），
> 可以**不規則地**把卡片框在一起 —— 一定連在一起，但可以跨好幾行好幾列、形狀不規則。
> 另外：書籤的群組要能**跨裝置同步**。

#### 使用者拍板的決定（不要再改）

| 問題 | 決定 |
|---|---|
| 版面 | **固定格子**（像手機桌面）：每個資料夾有固定欄數，每張卡片記住自己在第幾列第幾欄，可以留空格。這是為了讓不規則形狀不會因為視窗寬度改變而被拆散（理由見下面「為什麼要固定格子」） |
| 視窗太窄放不下那個資料夾的欄數 | **一律橫向捲動**，卡片維持「小／中／大」的寬度，不縮小 |
| 拖到已經有卡片的格子邊緣（左右各約 30%） | **插入，後面的往後擠**：被擠的照「由左到右、由上到下」往後移一格，遇到第一個空格就停，空格後面的不動。拖到空格 = 放進那一格；拖到卡片中央 = 合併選單（照舊） |
| 群組的形狀 | 成員**一定上下左右相連**（4 連通），形狀不限 |
| 加入／離開 | **放在和群組上下左右相鄰的格子 = 加入；把成員拖到不相鄰的地方 = 離開**。另外多選幾張相連的卡片可以「框成群組」 |
| 一次操作讓群組斷成兩塊時 | 沒有名稱標籤的那一塊離開群組（標籤在「由左到右、由上到下」第一個成員上，所以 = 留下含第一個成員的那一塊） |
| 名稱與收合 | **名稱是貼在框左上角的小色塊標籤**（點它開 ⋯ 選單：改名、改色、解散、轉成資料夾）。**拿掉收合** |
| 書籤群組同步 | **預設同步**（群組名稱本來就是明文書籤，不必使用者另外開），**固定預算 20 KB**；超過就停止同步群組與排列並在設定頁提示，騰出的空間留給隱私空間 |
| 隱私空間 | 照舊兩邊都要做，同一套行為 |

#### 為什麼要固定格子（給沒參與討論的人）

原本卡片沒有位置，只有順序，畫面放得下幾張就排幾張、放不下就換行。6 欄時「R2 下面是 R5」，
窗戶拉窄成 4 欄，同樣的順序會讓紅色被綠色拆成兩塊 —— 不規則形狀在「換行」的排法裡活不下來。
使用者在「固定格子」與「維持換行、群組只能是階梯形的一段」之間選了前者。

#### 我（規劃者）替使用者先定的細節 —— 實作前可以再問，沒問就照這個

1. **沒排過的資料夾維持現在的自動換行**（欄數跟著視窗）。第一次在那個資料夾裡拖拽、建群組或改欄數時
   「定下來」：用當下的欄數與當下的排列寫下格子。工具列多一個 `欄數 − N +` 的控制（只在已定下來的資料夾
   出現）與「恢復自動排列」（**有群組時不提供**——自動換行做不出不規則形狀）。
2. 格子的最後一列之後永遠多畫**一整列空格**，當作「放到最後」的落點。空格要畫出來（淡色虛線框），
   拖拽時才看得到可以放哪裡；平常淡到幾乎看不見。
3. 新出現、還沒有位置的項目（別處新增的書籤、舊版裝置加的、從別的資料夾搬進來的）**自動放進最後一個
   有卡片的格子之後的第一個空格**，照它們的原生順序（隱私空間照預設順序）。
4. **擠動不改別人的群組**：被擠動的卡片保留原本的成員資格，只有被拖的那幾張依「相鄰就加入、不相鄰就離開」
   改。所以擠動可能把**別的**群組暫時拆成幾塊 —— 那時每一塊都畫框（同色），標籤只在第一塊，不自動踢人。
   （「斷成兩塊就踢掉沒標籤的那塊」只套用在被拖的群組自己身上。）這是為了不讓一次拖拽靜靜地改掉
   無關群組的成員；**請實作者做完後跟使用者確認這個取捨。**
5. 相鄰兩個群組都碰得到時，加入「放下時對準的那張卡片」所在的群組；對準的是空格就加入
   「由左到右、由上到下」先遇到的那個相鄰群組。
6. 拖**標籤** = 整組照原形狀搬。落點以標籤那一格對齊，**目標格子全空才能放**（否則游標顯示不能放），
   不做擠動 —— 形狀在擠動裡無法保持。拖到資料夾卡片或麵包屑 = 整組搬進那個資料夾，放在那邊最後一列
   之後（形狀保持）；那邊有同名群組就併進去。
7. 合併選單「建立群組」：被拖的卡片放在目標卡片的右邊一格（空的話直接放；有卡片就照「插入往後擠」），
   兩張成為一個沒名字的群組。
8. 鍵盤（M5-1 的標準：拖拽做得到的鍵盤也要做得到）：方向鍵在**有卡片的格子**之間移動（跳過空格，
   往那個方向找最近的一張）；標籤可聚焦，Enter 開 ⋯ 選單；`Ctrl+Shift+方向鍵` 把卡片往那個方向移一格
   （目標空就放，有卡片就照插入擠動；相鄰規則照樣決定加入／離開），在標籤上則是整組移一格（目標全空才動）。
   右鍵的「設定 tag…」「移出群組」保留；多選之後的工具列加「框成群組」（不相連就拒絕並說明）。
9. 原生書籤在 Firefox 裡的順序 = 格子「由左到右、由上到下」讀出來的順序，每次格子變動後同步改原生順序
   （`bookmarks.move`，只搬順序有變的那幾筆），擴充套件不在時排列仍然合理。
10. 搜尋結果維持自動換行、沒有群組框（順序本來就沒有意義）。

#### 資料

**書籤**：一個資料夾一份 `{ v: 1, columns, cells, groups, updatedAt }`，`cells` 是逐格的 GUID 字串陣列
（`""` = 空格，索引 = 列 × 欄數 + 欄）—— 比 `{ id: [row, col] }` 省一半；`groups` 是
`[{ id, name, color, members: [guid] }]`（拿掉 `collapsed`）。
- 主存在 `storage.local` 的 `grid:<資料夾 guid>`；**同步副本**在 `storage.sync` 的同名鍵。
- 同步：讀到遠端那份時**整份較新者勝**（`updatedAt`，同時間比 `deviceId` 決勝）；`storage.onChanged` 收到
  別台寫的就採用。Firefox 同步會讓同一個書籤在各台電腦的 GUID 一致，這是能同步的前提；**格子裡指向本機
  不存在的 GUID 就當空格**（那筆書籤可能還沒同步過來，不要刪掉它的位置）。
- 預算：所有 `grid:*` 合計不超過 20 KB（`storage.sync` 的 100 KB 與隱私空間共用，隱私空間那邊的配額檢查
  要把這 20 KB 算進去）；單筆 item 上限 8 KB，**超過 8 KB 的那個資料夾只存本機**。超過預算時停止同步
  並在設定頁「跨裝置同步」那一區說明是哪幾個資料夾、多大。
- 設定頁加一個開關「同步書籤的排列與群組」（預設開）。關掉時移除雲端的 `grid:*`。
- 第 3 期的 `groups:<guid>`（只存本機、還沒發布過）**不做遷移**，直接改成新格式；啟動時把舊鍵刪掉。

**隱私空間**：版面文件加 `grid` 區段，鍵是資料夾（`~root` 為最上層），值 `{ columns, cells, updatedAt }`；
`groups` 區段拿掉 `collapsed`；`groupOf` 照舊。**`order` 區段繼續寫**（＝格子讀出來的順序），第 2 期的裝置
才看得到合理的順序。全部加密、跟著同步與備份，照第 2 期的規則（逐項目較新者勝）。

#### 程式結構

- 新的純函式模組 `src/shared/grid.ts`，**先寫它與測試**：
  - `placeAuto(grid, ids)`：沒有位置的項目放進最後一張之後的空格
  - `insertPush(grid, ids, at)`：插入並往後擠到第一個空格（多張一起拖時照順序一張接一張）
  - `moveTo(grid, id, cell)`、`swap` 不需要（使用者選了插入擠動）
  - `neighbors4`、`components(grid, members)`：連通塊
  - `outlineEdges(grid, members)`：每一格的上下左右哪幾邊要畫框（鄰格不是同組就畫）
  - `readingOrder(grid)`：由左到右、由上到下
  - `navCell(grid, from, key)`：方向鍵跳到那個方向最近的一張
  - `encodeCells` / `decodeCells`
- **拿掉**第 3 期的 `gridModel` 標題列邏輯、`GroupHeader.tsx`、收合；`arrange` 可能不再需要（群組不再聚在
  第一個成員的位置，位置就是格子）。`rowNav` 被 `navCell` 取代。
- `useVirtualRows`：固定格子時每列等長（= 欄數），列數 = 格子列數 + 1（最後那列空格）。`rows` 選項仍可用。
- 畫框：每張卡片外層的 `.cell` 改成真正的格子元素（固定欄數的 `grid-template-columns: repeat(N, <size>px)`），
  框線用 `outlineEdges` 算出的四邊 class（`edge-t/r/b/l`）畫成卡片外圍的邊框，顏色是群組色；轉角處相鄰兩邊
  都有框就畫圓角。標籤放在第一個成員那格的左上角，壓在框線上。
- 背景頁：`bookmark-groups.ts` 改寫成 `bookmark-grid.ts`（讀寫 `grid:<guid>`、同步、原生順序、清理），
  `vault.ts` 的群組函式改成操作 `grid`。

#### 驗收

1. `npm run verify` 全綠，`grid.ts` 的每個函式都有測試（擠動的邊界：擠到列尾換行、擠到最後一列之後、
   被擠的是群組成員；連通塊；斷開時誰留下）。
2. 兩個空間都實機走過：畫出使用者那張圖的形狀（黃 4 格一列、綠 3 格、紅「右上兩格＋右下三格」），
   **把視窗拉窄後形狀不變、出現橫向捲軸**；插入擠動；拖到群組旁加入、拖出離開；拖標籤整組搬；
   改欄數；重新整理與上鎖再解鎖後都還在。
3. 書籤的群組同步：同一個 profile 裡做不了兩台裝置，至少驗 `storage.sync` 的 `grid:*` 內容正確、
   超過 8 KB 的資料夾不上傳、超過 20 KB 停止並提示、關掉開關會清掉雲端。用 `storage-sync-v2.sqlite` 讀
   （第 2 期那段有方法）。
4. 隱私空間的格子與群組名稱沒有以明文落地：`./scripts/idb-grep.py <書籤群組名稱> <隱私群組名稱>`。
5. `docs/interface.md` 的「Groups」與「Drag and drop」兩節改寫，`docs/vault.md`、`docs/sync-and-backup.md`
   跟著改（書籤群組現在會同步了）。

#### 第 4 期要跟著改的

側邊欄只有一欄，固定格子在那裡沒有意義：清單照格子的閱讀順序列出，群組畫成左側的色條＋名稱標籤
（同一組相鄰時連成一條）；側邊欄裡的拖拽 = 在閱讀順序裡插入（對應回格子就是插入擠動）。

---

### ✅ 第 4 期：側邊欄與搜尋（中）

**✅ 做完了（2026-10-07）**，`npm run verify` 全綠（353 → 368 項，新增 `tests/search.test.ts`）。照現行模型（群組 = 順序上連續的一段）做，
沒有另開規劃 session；原規劃裡的「收合」照第 3 期改版拿掉了，側邊欄也沒有。

- 程式：`src/sidebar/hooks/useListBoard.tsx`（側邊欄一個空間的群組／排序：色條資訊、鍵盤挪動、右鍵的往上／往下移與 tag、
  群組選單、tag 輸入框、合併選單，兩個空間各掛一份）、`src/sidebar/components/ListCell.tsx`（每一列外層：`data-cell`、色條、名稱標籤）、
  `board.ts` 的 `listNudge`（一欄的上下挪動 = 對準相鄰那一張的 `place`）。`useGridDrag` 多了 `axis: 'vertical'` 與 `scroller`
  （側邊欄捲 `.body` 不是視窗）。**訊息全部沿用全頁瀏覽的**（`grid/apply`、`groups/*`、`vault/grid-apply` …），欄數一律報 1。
- 畫法：群組成員左邊一條色條（同組相鄰的列接成一條，兩組相鄰中間斷開）；有名字的群組在第一個成員上面一個名稱標籤（就是全頁瀏覽的
  `GroupTag`）；沒名字的群組在同一個位置是一小塊沒有字的色塊（使用者要求與全頁瀏覽一致；第一版是色條頂端加粗一小段，太不顯眼），點得到、拖得動。顏色走同一個 `displayColors`（一欄）。
  `.group-c*`、`.group-tag` 外觀、`.group-menu__*`、`.crumbs__item--drop` 從 `gallery.css` 搬到 `sidebar/styles.css`（全頁瀏覽也載入它）。
- 搜尋（兩個畫面、兩個空間都一樣）：一般的字**也找資料夾名稱**（資料夾排在前面）；`#名稱` = 名稱**開頭相符**、不分大小寫的群組成員，跨資料夾
  （`tagQuery` / `tagMatches`）。書籤問背景頁 `groups/find`（讀所有 `grid:*`），畫面再濾掉已不在那個資料夾的；**隱私空間原本完全沒有搜尋**，
  現在側邊欄多一個搜尋框、全頁瀏覽的搜尋框在隱私空間模式下搜隱私書籤（`searchVault`，在畫面裡對解開的資料做，搜尋字只在記憶體、上鎖與切換空間時清掉）。
  搜尋結果不能排。**`#名稱` 的結果照樣畫出群組**（使用者要求；側邊欄色條＋標籤、全頁瀏覽框線＋標籤，同一組聚在一起，`searchBoard`），
  結果跨資料夾，所以**點標籤是跳到那個群組所在的資料夾**，不開群組選單。書籤的 `groups/find` 因此改成回傳整個群組（`TagHit`）。
  一般文字搜尋的結果沒有群組（成員不一定連在一起）。實機（`.test-shots/t*`）走過書籤這邊兩個畫面；隱私空間這邊只有單元測試（`vaultTagHits`）。
- 順手：`row_move_earlier/later_hint` 還寫著第一輪的「與那一格的卡片換位」，改成「後面的卡片自動讓位」。
- 實機（`.test-shots/s*` = 側邊欄書籤、`full*` = 隱私空間與全頁瀏覽）：書籤 —— 拖到另一列中央停一下出現虛線框與合併選單、Enter 建出群組、
  點色條頂端開群組選單改名、右鍵「往上移」加入群組、`Ctrl+Shift+↓` 連按兩次（先挪到群組最後、再離開）焦點跟著走、拖名稱標籤到最上面整組搬
  （插入線）、拖進資料夾、搜 `#wo` 得到兩個成員、搜「研究」得到資料夾。隱私空間 —— 疊兩列 Enter 建群組、右鍵「設定 tag」、側邊欄搜 `#tr`；
  全頁瀏覽隱私空間模式搜 `#tr`、切模式時搜尋字清掉。
- **沒做的**：
  - 側邊欄的多選沒有「框成群組」（全頁瀏覽有）；側邊欄底部工具列放不下，右鍵與拖拽做得到同樣的事。
  - 搜尋結果裡看不出每一筆在哪個資料夾 —— 使用者說沒差，不做。
  - 沒實機驗：側邊欄拖到上下緣的自動捲動、側邊欄的「轉成資料夾」「攤平成群組」「解散」（走的是與全頁瀏覽同一份訊息，那邊驗過；
    使用者說這些沒問題）、書籤被搬走之後 `#tag` 濾掉它（靠 `useTagSearch` 對照書籤樹）。
- 實機時隱私空間照舊會在一兩分鐘內自己上鎖（firefox-e2e skill 第一條），第一次拖拽因此變成點擊、開了連結；解鎖後一行做完就過了。

以下是原規劃：

- ⚠️ 群組在側邊欄的畫法已經改了，見上面「第 3 期改版」最後一段。以下是原規劃：
- 側邊欄的清單（`BookmarkList`、`VaultView`）也顯示群組標題，可收合；側邊欄裡的拖拽排序與加入群組，
  用第 2、3 期的同一套判定（清單只有一欄，`dropIntent` 只看上下）。兩個空間都要。
- 搜尋支援 `#名稱`：跨資料夾找出所有名為這個 tag 的群組成員。書籤搜尋與隱私空間搜尋都要。
- 順手修「已知但還沒修」裡的**搜尋找不到資料夾**。

---

### 實作上容易踩到的（規劃時想到的，實作時驗證後更新）

- **隱私空間的任何新資訊都不能出現在明文的地方**：網址、`history.state`、`storage.local` 的明文鍵、
  拖拽的 `dataTransfer`、`console.log`。
- 書籤的群組資料只是 `storage.local` 的明文 —— 這沒問題，那些本來就是明文的 Firefox 書籤；但**不要**
  為了省事把隱私空間的群組也放進同一個鍵。
- 合併選單在虛擬滾動下要跟著卡片位置走；卡片被捲出畫面時就關掉選單。
- 新的 `storage.local` 鍵要記得處理「清除擴充套件資料／移除隱私空間」那幾條路：`vault/destroy`
  要連版面文件一起刪；`vault/sync-clear` 要連版面的同步鍵一起清。
- AMO：沒有新權限、沒有新的網路請求；送審備註大概只需要一句話，等做完再寫。

---

## 1.1.1 的待辦（1.1.0 送審後整理，照這個順序做）

**六條都處理完了**（狀態與下一步見最上面）。下面是各條的完整紀錄 —— 修法的依據、
量到的數字、「為什麼那不是缺陷」都在裡面，不要刪。

**送審前的清單，兩件容易做錯的：**

1. **打包一定要在主工作目錄，不要在 git worktree 裡打包。** worktree 沒有自己的
   `node_modules`，它解析到上層去，於是 source map 的 `sources` 會變成
   `../../../../../node_modules/react/…` 而不是 `../../node_modules/react/…`。
   程式碼本身一模一樣（24 個檔案只有那一個 `.map` 不同），但送審備註承諾的是
   **逐檔相同**，審查員照著重建會對不上那一個檔案。兩種情況都實測過：在 worktree
   裡打包會差那一個 `.map`；在主工作目錄打包則 24 個檔案全部相同。
2. **`package:source` 走的是 `git archive`**，所以任何還沒 commit 的修改都不會進去。

**三節特別值得讀**：缺陷 3 途中挖出「頁面內下載那段從來沒真正成功過」；缺陷 4 是使用者
回報那四個站台的真正根因（與封面判定無關）；缺陷 5 回答了「什麼時候該用 logo、什麼時候
必須避開 logo」，答案是排序加一條品質下限，沒有任何站台特例。

**送 1.1.1 之前要先做**：更新 `amo/reviewer-notes.md` 的「Network requests」那一節，
理由見缺陷 3 最後一段。

### 1. ✅ 負向快取沒有作廢 —— 補抓成功了，畫面還是色卡（已修並實機複驗，2026-08-12）

**已經確認機制，不是猜測。** 這是「每一條寫入或刪除縮圖的路徑都必須廣播」那條規則的
**第三個漏網處**（前兩個是 `refresh-thumb.ts` 的 og 退路、設定頁的「清除所有預覽圖」），
但這次不同：**廣播有發，是接收端不在**。

[`thumb-cache.ts:12`](src/sidebar/lib/thumb-cache.ts:12) 的 `image: null` 是「查過了，
這個書籤沒有縮圖」，與「還沒查過」是兩件事 —— 那個區分本身是對的。問題在
[`useThumb.ts:120`](src/sidebar/hooks/useThumb.ts:120)：訂閱 `thumbs/updated` 寫在
`useEffect` 裡，**只有元件掛載中才聽得到**；而卸載時 [`releaseThumb`](src/sidebar/lib/thumb-cache.ts:76)
只把 `users` 減一，那筆 `{ image: null, stale: false }` 原封不動留著。

```
1. 看過那一列        → 快取記下「這個 key 沒有縮圖」
2. 捲走／換搜尋      → 元件卸載，訂閱消失，快取項目還在
3. 補抓成功          → 寫進 IndexedDB → 廣播 → 沒有人在聽
4. 再看那一列        → holdThumb 回傳 null（不是 undefined）
                      → useThumb.ts:95 判定「快取有答案」→ setThumb(null) 後 return
                      → 根本不去讀 IndexedDB
```

關鍵是第 4 步 [`useThumb.ts:97`](src/sidebar/hooks/useThumb.ts:97) 那個 `return`：命中快取
就不讀資料庫了。所以圖明明在 IndexedDB 裡，畫面永遠是色卡，**要關掉側邊欄重開**
（清空模組層快取）才會出現。手動右鍵重抓之所以正常，是因為那時那一列掛載中。

**修法（已做）**：作廢和快取同一層。`thumb-cache.ts` 自己訂閱 `thumbs/updated` /
`thumbs/cleared`，訂閱一次、不解除 —— 那份狀態的生命週期就是這個頁面的生命週期，
不該依賴剛好有元件掛著。`useThumb` 與 `VaultThumb` 的訂閱**留著但只負責重讀**
（掛載中的那一列要重繪），作廢的呼叫從兩邊都拿掉了。

順序是對的，而且不是巧合：那兩行在 import 時就跑完，早於任何元件掛載，所以
`browser.runtime.onMessage` 的註冊順序保證快取先看到廣播。廣播剛好落在某一列的
初次讀取途中時，那一列的 `holdThumb` 也已經看得到過時標記。

**順帶修好隱私書籤那條路**：`VaultThumb` 用的是同一份快取，同樣的負向快取會卡在
`vaultThumbKey(id)` 上。原本的清單沒提到它。

**測試**：`tests/thumb-cache.test.ts` 多了「廣播來的作廢（不依賴任何元件掛載中）」
六條，刻意不掛任何元件、只發廣播。裡面的假 `browser.runtime` 讓 `sendMessage` 直接
交給註冊的監聽器，所以走的是**真的**協定（`broadcast` → 信封 → `subscribe`）而不是在
測試裡手抄一份信封格式 —— 抄的那份漂走時測試會繼續全綠。故意把 `subscribe` 那兩行
拿掉確認過：四條會紅。

**實機複驗**（順序很重要，做錯就測不到）：設定頁「清除所有預覽圖」→ 搜尋 `8899`
讓 11 列本地 fixture 各算繪一次（捲到底，確保每一列都掛載過）→ 清掉搜尋回到最上層
（那裡只有兩個資料夾，**沒有任何書籤列掛著**）→ 「補抓預覽圖」（`11 of 24`）→
**不重開側邊欄**，搜尋 `8899` 回去 → 影片頁與兩個嵌入式播放器頁**直接就是圖**。
截圖留在 `.test-shots/06`…`13`。

### 2. ✅ `deep-thumbs` 那一列也是色卡 —— 不是缺陷（2026-08-12 結案）

**前提是錯的：`deep-thumbs.html` 根本沒有 `og:image`。** 檔案裡那個字串在註解裡，
而那句註解說的正是「這裡刻意不放 og:image 也不放 poster 參數，讓兩個視覺候選直接
對決」—— 它是**視覺層**的 fixture（頁首的 CSS 背景封面 vs 捲到 top ≈ 1300 的推薦
縮圖）。當初是 `grep -l og:image` 連註解一起數才誤判它有宣告。

補抓刻意只讀宣告層（[backfill.ts:16](src/background/backfill.ts:16)：不去開幾百個
分頁），所以它抓不到這一頁是**正確行為**，與 `background.html`、`lazy.html` 同一類，
不是漏網。

**實機確認**：開著那一頁（自動擷取）→ 同一列立刻變成正確的背景封面（`.test-shots/15`）。
所以寫入與廣播那條路是好的，色卡只是「沒有宣告層可讀」。

順帶記一筆：`/logo.png` 在四個 fixture 頁上都當 og:image，會被
`site-image-stats` 的「同一網域兩頁以上出現過就是全站共用圖」判定降級 —— 那也是
刻意的，別把那幾列的色卡當成缺陷。**檢查一個 fixture 有沒有宣告層時要看 `content=`，
不要看關鍵字有沒有出現。**

### 3. ✅ 自動路徑抓不到防盜連的圖（已修並實機複驗，2026-08-12）

原本的症狀：`fetchCoverThumbnail`（自動）只做一次背景 fetch，而 `image-grab.ts` 的手動
路徑有三段策略（直接下載、**頁面內下載**、畫面裁切）。頁面內下載是在頁面的脈絡裡抓，
Referer 與 cookie 都是對的，那正是突破 Cloudflare 與防盜連的關鍵 —— 所以
「手動右鍵可以、自動不行」，而且失敗是安靜的（往下試到站台 logo，在人家自己家一定成功）。

實際案例：`https://m.happymh.com/…` 整站在 Cloudflare 後面，對無 cookie 的請求回
**403 + captcha**（容器實測，換瀏覽器 UA 也一樣）。於是封面判定與伺服器端 og 同時失效。

**修法**：`cover-fetch.ts` 改名 `cover-grab.ts`，`fetchCoverThumbnail` 改名
`grabCoverThumbnail`，每個候選都走 `grabImage`（自動與手動從此共用同一份下載邏輯）。
名字要跟著改，因為它已經不是「fetch」了。順帶：

- **content-type 硬檢查拿掉了。** 判準是「能不能解碼成圖片」，`makeCoverThumbnail` 在做。
- **`referrer: pageUrl` 那個選項也拿掉了** —— 它從來沒有效果（覆轍清單自己就寫著
  「`fetch` 的 `referrer` 選項在擴充套件裡會被丟掉」），留著只會讓人以為防盜連已經處理了。
- **自動路徑只用前兩段**（`allowScreenshot: false`）。第三段要先 `scrollIntoView`
  把圖捲進可見範圍，而自動擷取只是因為使用者造訪了一個已加入書籤的頁面就會跑 ——
  頁面自己跳一下沒道理。反正封面全失敗時管線本來就會退回整頁截圖。

#### 挖出來的第二個缺陷：第二段策略從來沒有真正成功過

這是這一輪最重要的發現。`fetchInPage`（注入到頁面裡跑的那段）原本自己把位元組轉 base64：

```js
binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
```

**展開跨不過 Xray 邊界。** 背景頁 console 實測，那一行丟
`Permission denied to access property "constructor"`，然後被 `.catch(() => null)` 吃掉。
於是第二段的行為是：請求送出去、**伺服器回 200**、位元組永遠回不到背景頁。手動路徑
看起來正常，是因為它會再往下走第三段（畫面裁切），而裁切結果與原圖幾乎一樣
（`scrollIntoView` 之後整張圖都在畫面上）。

**當初「階段 2 已驗證」是誤判**：判準只看了伺服器的請求記錄（403 之後一個 200），
而那只證明請求成功，不證明位元組回到了背景頁。**下次驗這種跨界的東西，判準要落在
「最後那張縮圖是哪一張」，不能只看網路層。**

修法是交給 `FileReader.readAsDataURL`，讓瀏覽器自己編碼，完全不碰位元組；
背景頁再 `fetch(dataUrl)` 拿回 blob（截圖那一段本來就是這樣做的）。
`tests/cover-grab.test.ts` 有一條靜態檢查釘住「注入頁面的那段不准自己轉位元組」——
它只在真瀏覽器裡壞，而且完全安靜，型別檢查與單元測試都碰不到。

#### 新的 fixture：`/hotlink`

`tests/fixtures/site/hotlink.html` + `serve-fixture.sh` 的伺服器端規則：`/guarded.png`
**沒有本站 Referer 就 403**，回應帶 `no-store`（否則背景頁那次 fetch 會命中頁面剛才
載入留下的快取，防盜連根本沒被測到）。頁面刻意不放 og:image，讓視覺層去挑那張直式圖。

伺服器會把每一次 `/guarded.png` 的請求印出來，含 **`sec-fetch-dest`** —— 頁面自己載入圖是
`image`，擴充套件在頁面裡 `fetch()` 是 `empty`。少了這一欄，兩者的 Referer 一模一樣，
分不出「第二段成功了」與「只是頁面又載入一次」。這就是判準：

```
/guarded.png → 200 dest: image  referer: …/hotlink   ← 頁面自己載入
/guarded.png → 403 dest: empty  referer: (無)        ← 第一段（背景頁），被擋
/guarded.png → 200 dest: empty  referer: …/hotlink   ← 第二段（頁面內），成功
```

**實機複驗**：設定頁清除所有預覽圖 → 造訪 `/hotlink`（純自動觸發，沒有右鍵）→
那一列直接變成完整的直式封面，log 就是上面三行。**故意改壞確認過**：把
`grabImage(tabId, …)` 換成 `grabImage(undefined, …)`（＝舊行為，只有第一段）重新打包，
同一個流程只剩 403 那一行，畫面退回整頁截圖 —— 正是缺陷原本的樣子。

✅ **AMO 的送審文件已經跟上**（2026-08-12）：`reviewer-notes.md` 的「New in」整段換成
1.1.1、「Network requests」重寫成三種請求並說明為什麼帶 cookie；兩份隱私政策各補一句；
`permissions.md` 的 `scripting` 不再只寫「讀已渲染的 DOM」。額度是把 1.1.0 那一節
整個刪掉挪出來的 —— **那一節寫的是「這次改了什麼」，每次改版都該清空重寫，不是往下加。**

### 4. ✅ **書籤網址會被轉址時，三條路全部失效**（已修並實機複驗，2026-08-12）

使用者回報四個「1.1.0 怎麼樣都抓不到」的站台，測下來根因不是封面判定，是**比對網址**：

| 使用者書籤裡的網址 | 分頁實際停在 |
|---|---|
| `http://www01.eyny.com/forum.php?gid=10` | `https://…`（http → https） |
| `http://www.poelab.com/` | `https://…`（http → https） |
| `https://poedb.tw/` | `https://poedb.tw/tw/`（帶 cookie）、`/us/`（不帶 cookie，依語系轉址） |

`normalizeUrl` 只拿掉 fragment 與尾端斜線，**協定與路徑都保留**，所以上面每一組在
系統裡都是兩個不同的頁面。後果是三條路一起斷：

1. **造訪時的自動擷取**：`isBookmarked(分頁網址)` 對轉址後的網址回 false → 根本不跑。
   實測：`https://poedb.tw/` 與 `https://poedb.tw/tw/` 兩個書籤並存，開著頁面造訪 →
   `/tw/` 那筆拿到正確封面，**使用者那筆仍是色卡**（`.test-shots/74`）。
2. **右鍵「重新抓預覽圖」**：`findOpenTab` 用 `isSamePage` 找不到那個分頁（明明開著），
   於是退回伺服器端的 og —— 而這四個站台的伺服器端全都行不通（見下表）。
3. **右鍵「設為這個書籤的預覽圖」**：`isBookmarked(pageUrl)` 同樣是轉址後的網址 →
   記成 `manual:not-bookmarked`，連手動這條救命路都沒了。（這一條是讀程式碼推的，
   還沒實測。）

伺服器端那條路對這四個站台各自的死法（`curl` 模擬無 cookie 的背景頁請求）：

| 站台 | 無 cookie 的結果 |
|---|---|
| facebook.com | **HTTP 400**（連 HTML 都拿不到） |
| www01.eyny.com | 200，但回的是 2KB 的 **JS proof-of-work 檢查頁**（`if (navigator.webdriver) return;`），沒有任何圖 |
| poedb.tw | 200（轉到 `/us/`），**完全沒有 og:image / twitter:image / JSON-LD / poster** |
| poelab.com | **HTTP 403**（Cloudflare） |

所以「補抓預覽圖」對這四個永遠是 0，這不是缺陷而是那條路的能力上限；**唯一能成功的是
開著分頁那條**，而它正好被網址比對擋掉了。

**修法（已做）：比對放寬、鍵不動。** `normalizeUrl` 一個字都沒改 —— 它同時是縮圖的鍵
（`urlKey`），放寬它等於讓所有既有縮圖對不上，全體使用者的預覽圖一次消失。
新的比對規則在 [`shared/url-match.ts`](src/shared/url-match.ts)，三層由嚴到寬：

1. **完全相同**（原本就有的）
2. **只差 http/https** —— 解掉 eyny 與 poelab。只對 http/https 生效，`ftp://` 不參與
3. **某個書籤已知會轉址到這一頁** —— 解掉 poedb

配上之後**一律用書籤自己的網址算鍵**，縮圖才寫在那個書籤身上。這是整個修法的重點，
`OpenTab` 那個型別（`background/open-tab.ts`）就是為了讓「分頁停在的網址」與
「書籤的網址」不可能被混用而存在：前者拿去比對「使用者換頁了沒」，後者拿去算鍵，
傳錯任何一個都是安靜地什麼都不做。

第三層的轉址結果**一定要在頁面的脈絡裡問**（`background/redirect-resolve.ts`，
注入一個 HEAD fetch 看 `response.url`）。背景頁問到的答案是錯的：`https://poedb.tw/`
帶著 cookie 停在 `/tw/`，無 cookie 的背景請求得到 `/us/` —— 拿後者去比對永遠配不上。
問過的結果記在 `storage/redirect-map.ts`（**沒轉址也記**，否則每逛一頁都要重問一次）。

**隱私書籤那條路傳 `remember: false`** —— 那張表會把網址明文留在磁碟上，與
`recordCapture` 完全一樣的取捨。解析照做（頁面就在眼前），結果只留在記憶體。
`tests/vault-thumb-privacy.test.ts` 多了一條靜態檢查釘住它，故意改壞確認過會紅。

要解析才問，而且候選很窄（`isPlausibleRedirectSource`）：同一個主機，而且是**站台首頁**
或**這一頁是書籤網址的延伸**，一次最多 3 個。不然「在某站有一個書籤」會變成
「在那站每逛一頁都多發幾個請求」。

**實機複驗**（兩個形狀各一個，都用使用者原本的網址建書籤）：

| 書籤 | 造訪 | 結果 |
|---|---|---|
| `http://www01.eyny.com/forum.php?gid=10` | 頁面轉到 https | ✅ 拿到縮圖（原本是**完全沒有**） |
| `https://poedb.tw/` | 頁面轉到 `/tw/` | ✅ 拿到正確封面；轉址表記下 `{"https://poedb.tw":"https://poedb.tw/tw"}` |

⬜ **還沒涵蓋的形狀**：「舊路徑 → 不相關的新路徑」（站台改版搬走某一頁）。候選規則刻意
不放寬到「同一個主機的任何書籤」—— 那會讓有 200 個書籤的站台在你逛的時候陸續多發 200 個
請求。真的遇到再說，屆時可以考慮讓「補抓」那條路（本來就會 fetch 每一個書籤網址）
把 `response.url` 記進同一張轉址表。

#### 順手修掉的：檢查頁被當成內容抓走

複驗 eyny 時發現的。**不少站台會先給一頁 JS 檢查或閃屏，再自己導向真正的內容**
（eyny 是 proof-of-work，導向同一個網址）。那一頁載入完成得比誰都快，於是抓到的是
「瀏覽器安全檢查中…」；等真正的頁面載入完成時，剛才那張已經是「很新的縮圖」，
`skipped:fresh` 就把它釘住整整 `thumbMaxAgeDays` 天。

修法在 `capture.ts`：**同一個分頁、同一個鍵、60 秒內才抓過**就允許再抓一次，後到的蓋掉
先前的。刻意不去猜「這一頁是不是檢查頁」（那要看內容，怎麼猜都有例外）。順帶把
`tabs.onRemoved` 的處理拆成 `forget`，因為 `cancel` 也用在「又開始載入」那條路上，
而那正是檢查頁導向內容的時刻 —— 在那裡把記錄清掉，這個例外就永遠不會生效。

**實機複驗**：清掉所有預覽圖 → 造訪 eyny → 先出現檢查頁的截圖，真正的頁面載入完成後
**自己換成論壇那一頁**（換成什麼是缺陷 5 的問題，但「換掉了」這件事成立）。

### 5. ✅ 沒有宣告層時，視覺層會挑到裝飾圖／資訊流的第一張（已修並實機複驗，2026-08-12）

**這一條回答的是使用者的問題：「很多網頁會抓到畫面出現的第一張圖而不是 logo，
但嵌入式影片那種又必須避開 logo，有沒有解？」有 —— 而且不必為任何站台寫特例。**

矛盾其實不是「要不要用 logo」，是**排序加上一條品質下限**：

1. 這一頁自己宣告的封面（播放器 poster 參數、og:image、JSON-LD）—— 永遠最優先
2. 版面上**可信**的視覺候選
3. **全站共用的 logo** —— 只有 1 與 2 都拿不出東西時才輪到它（`SITE_WIDE_PENALTY`
   本來就是降級而非排除，1000 − 600 = 400，墊在視覺候選之下）
4. 截圖

原本壞的地方是第 2 層**照單全收**：一張裝飾漸層、一張資訊流縮圖、一張懶載入的灰底
佔位圖都算「可信」，於是第 3 層永遠輪不到。三條規則補上那個下限（都不看網域）：

- **長寬比上限從 4 收到 2.2**。內容封面是直式或大約 16:9，再寬就是橫幅、輪播或面板底圖。
- **顯示尺寸相同的圖有三張以上就整組退出**（封面是單一的，資訊流是重複的）。
  只對「小於視窗四成寬」的叢集生效 —— 漫畫閱讀頁那種滿版連續圖不受影響。
- **拿到位元組之後量「這張圖有沒有內容」**（`shared/image-structure.ts`）：相鄰像素
  跳變的比例，純色與平滑漸層是 0，會被跳過。

**門檻是量出來的，不是猜的**（`.test-shots/130` 那一輪的背景頁 console）：

| 圖 | 邊緣比例 |
|---|---|
| eyny 的面板底圖 `grouplist_body.gif`（550×200） | 0.0215 |
| 大片留白上只有一小塊字樣的 logo（合成測試） | 0.0155 |
| eyny 站台 logo `logo.gif`（199×128） | 0.3276 |
| bilibili 輪播照片 | 0.2165 |

**所以那條線只能訂在 0.005**：面板底圖與「一小塊字樣的 logo」在同一個量級，
再往上就會開始殺真的 logo，而 logo 正是這種頁面的正解。面板底圖最後是靠**長寬比**
（2.75）擋掉的，不是靠內容判準 —— 兩條規則各自負責不同的東西。

**實機複驗**：eyny 論壇首頁 → 候選只剩 `logo.gif`（裝飾圖被長寬比擋掉、影片牆被叢集
規則整組擋掉）→ 那一列現在是 **eyny 的 logo**（`.test-shots/131`）。facebook.com →
登入頁那張主視覺插圖（單一、靠上、接近方形，是真的內容圖）。bilibili 首頁 → 輪播的
節目主視覺。六個 fixture 頁（`/`、`/video`、`/background`、`/lazy`、`/embed`、
`/deep-thumbs`）逐一複驗，判定與修改前相同。

⬜ **還沒驗到的**：grok.com 與 poelab.com 在容器裡都停在 Cloudflare 人機驗證頁，
只能請使用者在真環境確認。bilibili 首頁抓到的是輪播圖 —— 那是真的內容圖，但它會隨著
輪播換，同一個書籤每次重抓可能不一樣；要不要把「會輪播的東西」也視為不可信，
需要先想清楚判準（目前沒有現成的訊號）。

### 6. ✅ 直接翻過 IndexedDB 了（2026-08-12）

原本的依據只有「讀程式碼」加靜態檢查。現在是實際翻過 `thumbs` object store 的結果。

做法：`about:debugging` → 檢測 → 主控台（**先確認 context 指到背景頁**），把整個
object store 用 cursor 倒出來，每一筆印出 `key` / `encrypted` / `iv` 長度 /
`bytes` 的前六個位元組。素材是把一個**已經有縮圖**的書籤移入隱私空間
（`http://127.0.0.1:8899/` 那筆本地 fixture）。

**移入之後：**

```
PLAINTEXT-KEY-FOR-MOVED-URL 271324eb8e ABSENT (good)
VAULT RECORDS [{"key":"vault:b513a950-…","enc":true,"iv":12,"mime":"image/webp","n":4650,
                "head":"6a a0 eb 54 74 36"}]
ANY-ENCRYPTED-FALSE-IN-VAULT 0 | NON-VAULT-ENCRYPTED 0
```

1. 那個網址的**明文鍵不存在** —— 移入時明文那筆被刪掉了
2. 隱私那筆 `encrypted: true`、`iv` 12 bytes（AES-GCM nonce）
3. **`head` 不是任何圖片的檔頭**（WebP 是 `52 49 46 46`、PNG 是 `89 50 4e 47`、
   JPEG 是 `ff d8 ff`）—— 那 4650 bytes 是真的密文，不是「標了 encrypted 的明文」。
   `mime` 欄位仍寫 `image/webp`，那是解密後要用的中介資料，不是位元組本身
4. 兩個空間沒有互相滲透：隱私那邊沒有 `encrypted: false`，一般那邊沒有 `encrypted: true`

**對照組（這一條很重要）**：接著把同一筆移出隱私空間，同一個位址變成
`271324eb8e STILL PRESENT`、`VAULT RECORDS []`。這證明我檢查的鍵**是對的** ——
不是「查錯地方所以看起來沒有」。順帶也驗到解密可用：在隱私空間裡那一列的縮圖
正常顯示（明文只在訊息裡傳，不落地）。

還沒直接觀測到的只剩「有沒有短暫的明文時間窗」—— 那要在寫入的瞬間去看，
現有依據仍是 `storeVaultThumbnail` 先 `seal` 再 `putThumb` 加上靜態檢查。

---

## 輪播：看不見的那幾張不算（2026-08-12，順著缺陷 5 的疑問做的）

缺陷 5 留下一個問題：「會輪播的東西要不要也視為不可信？」**部分有解，而且解的是
乾淨的那一半。**

輪播沒輪到的那幾張是這樣藏的：推到視窗右邊外面（`transform`），或
`visibility: hidden` / `opacity: 0`。兩種的 `getBoundingClientRect()` 都還是有體面的
尺寸，於是照樣參賽 —— 甚至贏過正在顯示的那一張（直式加成 1.4 讓一張沒輪到的直式圖
輕鬆勝出）。垂直方向本來就有 `rect.top > 2000` 那道關卡，**橫向與可見性原本漏了**。

補上這兩道不是啟發式，是把這一層的前提補齊：**這一層的整個依據就是「使用者實際看到
多大」，看不到的東西不該有分數。** 新 fixture `/carousel` 釘住它（沒輪到的那兩張
刻意更大且是直式），**故意改壞確認過**：拿掉檢查就會挑到推到視窗外的那張。

⬜ **沒解的那一半：正在顯示的那一張仍然會隨輪播改變。** bilibili 首頁每次重抓可能拿到
不同的節目主視覺。要「因為它會輪播所以整組不信」需要判準，而現有的訊號都有代價：

- **同尺寸同位置的堆疊**（slide track）：抓得到輪播，但**商品頁的圖片庫、漫畫的封面
  切換**也是同一個形狀 —— 那些情況下那張圖正是對的封面
- **ARIA**（`aria-roledescription="carousel"`，swiper/slick 都會加）：屬於標準規格、
  不算站台特例，但涵蓋率取決於站台有沒有做無障礙
- 兩次取樣看 DOM 有沒有變：最準，但要多等一秒、而且會與擷取時機打架

而且「preview 會變」其實已經被**14 天新鮮期**壓住了：一般瀏覽不會重抓，只有使用者
自己按重抓或補抓才會換。所以建議：**先不要做**，等真的遇到「同一個書籤的預覽圖一直
在變」的抱怨再說，屆時優先試 ARIA 那條（風險最低）。

---

## 隱私書籤補上截圖退路（已修，2026-08-11）

**症狀**：隱私書籤按「重新抓預覽圖」，遇到 Cloudflare 之類擋掉背景頁請求的站台時，
只跳「這個頁面找不到可用的封面圖，伺服器端也抓不到。」使用者只能把書籤移出隱私空間、
抓好圖、再移回去（移入時 `encryptThumb` 會把既有縮圖加密搬過去，所以那個 workaround
是有效的，只是要自己知道有這個順序）。

**原本沒有截圖退路的理由是實作綁的，不是本質限制。** 舊註解說「截圖會先把明文寫進
IndexedDB 再加密、刪除明文，等於為了一張縮圖在磁碟上開一個明文的時間窗」—— 那描述的是
`capture()` 當時的寫法。`coverThumbnailFor` 早就證明了「只回傳位元組、不決定寫去哪」
這個形狀可行。

**修法**：抽出 `screenshotThumbnailFor`（`capture.ts`），與 `coverThumbnailFor` 成對；
`refreshVaultThumbnail` 依設定頁的「預覽圖來源」順序試封面與截圖，兩者都交給
`storeVaultThumbnail` 直接加密寫入，**明文從頭到尾不存在**。`capture()` 改用同一個函式，
順帶讓三條路對「同一頁」的定義一致（原本它用嚴格字串比對，會把 `https://x.com` 與
`https://x.com/` 誤判成使用者換頁了）。

**兩件不能漏的**（`tests/vault-thumb-privacy.test.ts` 靜態檢查，故意改壞確認過抓得到）：

1. **隱私那條路不准碰 `putThumb`** —— 它寫的是明文。
2. **抽出來的函式不准記診斷** —— `recordCapture` 會把網址明文寫進 `storage.local`，
   對隱私書籤來說那等於把藏起來的網址又漏出去一次。一般書籤那條路記，隱私空間那條不記。

兩者壞掉都**不會有任何錯誤**：縮圖照樣出現，功能看起來完全正常，只有去翻儲存目錄才會
發現一張看得懂的圖、或一個明文網址。

**實機驗證**：新增 `text-only.html`（完全沒有圖：沒有 og:image、沒有 JSON-LD、沒有
video poster、沒有播放器參數、連一個 `<img>` 都沒有，所以截圖是唯一出路）。建立隱私空間 →
移入 → 開著頁面右鍵重抓 → **拿到那一頁的截圖**，訊息「已重新抓取預覽圖。」

⬜ **沒有直接驗證「IndexedDB 裡確實沒有明文」** —— 那要翻 IndexedDB。目前的依據是
`storeVaultThumbnail` 先 `seal` 再 `putThumb`（讀過程式碼）加上上面那道靜態檢查。

---

## 補抓抓不到影片封面（已修，2026-08-11）

修法與分析見下面那一節。**結果：兩個 fixture 都從站台 logo 變成正確的影片封面。**

新增的東西：

| | |
|---|---|
| `src/shared/cover-params.ts` | 封面參數的規則（`fromUrl` 給有 DOM 的那條路、`fromText` 給只有原始 HTML 的） |
| `src/shared/json-ld.ts` | JSON-LD 裡的圖片（抽成純函式才測得到 —— og-fetcher 一路連到 `browser.storage`） |
| `tests/cover-params.test.ts` | 19 項，含兩份複製清單的靜態檢查 |
| `tests/fixtures/site/embed-spa.html` | 前端渲染版的嵌入式播放器頁 |

`og-fetcher` 的 `extractImageUrls` 現在依 `cover.ts` 的分數順序取四層：播放器 poster
參數（掃文字）→ og/twitter → JSON-LD → `<video poster>`。

**`cover.ts` 必須留一份自己的 `POSTER_KEYS` 與 JSON-LD 欄位** —— 它是用
`executeScript({ func })` 序列化注入頁面的，被序列化的函式看不到任何模組層 import
（那也是它至今零 import 的原因）。兩份漂走的症狀是「某些站台補抓抓不到、開著分頁卻
抓得到」，型別檢查與其他測試全綠，所以用靜態檢查釘住，**故意改壞確認過抓得到**。

### fixture 挖出一個真實頁面沒暴露的缺口

寫完先用真實 HTML 驗過，掃得到那一個 poster 參數。但換到自己寫的 fixture 就掃不到 ——
參數不是第一個時，前面的 `&` 在 HTML 屬性裡是 `&amp;`、在 JS 字串裡是 `&`，
兩種情況下 `poster` 前面都不是 `&`。真實案例剛好是 `?poster=`（排第一）才躲過。
現在先把分隔符正規化再掃。

### ✅ 已解釋：批量補抓之後畫面沒更新（2026-08-12 結案）

當時的症狀：修正本身沒問題（同樣的網址，右鍵「重新抓預覽圖」立刻拿到正確封面），
但批量補抓跑完之後，那幾列在畫面上仍然是網域色卡。當時已經排除的：

- 12 個外部網站在容器裡本來就抓不到，第二次 `0 / 12` 是合理的
- `background.html` 與 `lazy.html` **完全沒有宣告層標記**，補抓本來就無解（那是視覺層）
- 但 `deep-thumbs.html` 有 og:image，卻也顯示色卡 —— **這一個解釋不了**

**答案是兩件事疊在一起，那份「懷疑 `thumb-cache` 的記憶體快取」猜對了一半：**

1. 色卡不散是負向快取沒有作廢，也就是 1.1.1 的缺陷 1（已修，見最上面）
2. `deep-thumbs.html` 那一列是誤判 —— 它**沒有** og:image，那個字串在註解裡。
   補抓抓不到它是正確行為，與 `background.html`、`lazy.html` 同一類

所以這裡不需要再開背景頁 console 追 `putThumb`。

---

## 原始分析（保留，修法的依據）

**症狀**：嵌入式影片頁按「補抓預覽圖」拿到站台 logo；同一頁**開著分頁**時按右鍵
「重新抓預覽圖」則正確拿到影片封面。

**分界不是「補抓 vs 右鍵」，是「頁面開著沒」。** [refresh-thumb.ts:56](src/background/refresh-thumb.ts:56)
的右鍵重新抓是條件式的：有分頁走 `produceThumbnailNow`（從已渲染的 DOM 找），沒分頁就
退回 `fetchOgThumbnail` —— 與補抓同一條。補抓則永遠走弱的那條，這是刻意的
（[backfill.ts:16](src/background/backfill.ts:16)：不去開幾百個分頁）。

**兩條路看的東西差很多：**

| 層 | 擷取（渲染後） | 補抓（`fetchOgThumbnail`） |
|---|---|---|
| 1050 嵌入播放器的 `?poster=` | ✅ | ❌ |
| 1000 og:image / twitter:image | ✅ | ✅ **只有這個** |
| 950 JSON-LD | ✅ | ❌ |
| 900 `<video poster>` | ✅ | ❌ |
| 500/480/460 版面上的圖（按面積排名） | ✅ | ❌ 原理上做不到 |
| 找不到時截圖 | ✅ | ❌ 沒有分頁可截 |

[og-fetcher.ts:110](src/background/og-fetcher.ts:110) 的 `IMAGE_SELECTORS` 只有 6 個 meta 選擇器。

### 真實案例的原始 HTML（2026-08-11 實際抓下來看的）

`https://123av.com/en/v/fc2-ppv-4953235`：

- `og:image` = `123av.com/assets/123av/logo-square.png` —— 就是使用者看到的 logo
- `<video poster>` 沒有、JSON-LD 0 個
- `<iframe>` 寫的是 `:src="currentEpisode?.url"` —— **Vue 綁定，不是網址**

**所以「解析 `iframe[src]` 的參數」這個修法對這一頁完全沒用。** 但封面確實在原始 HTML 裡，
藏在一段序列化的 JSON（Vue 初始資料，`"` 跳脫過）：

```
https://javplayer.cc/e/9N28D8?poster=https%3A%2F%2Ficdn.123av.me%2F…%2Ffc2-ppv-4953235%2Fcover.jpg
```

**修法因此要放寬一階：掃整份 HTML 文字找封面類的 query 參數**，用 `cover.ts` 現有的同一組
鍵名（`poster` / `thumbnail` / `thumb` / `image` / `img` / `preview` / `cover`），URL 解碼後當候選。
判準不變 —— 只看參數名稱與值的形狀，不看網域。

**精確度在這一頁剛好很好**（數過）：整份 HTML 只有**一個**符合的參數，指向 `s500` 大圖、
slug 正好是這一頁的；另外 12 個 `cover.jpg` 是推薦列表的 `s360` 縮圖，走普通 `<img src>`，
不帶 poster 參數，不會被誤選。

### 做法

1. 把 `cover.ts` 的封面參數規則抽成純函式（一邊吃 DOM 屬性、一邊吃 HTML 文字），
   **不要在 og-fetcher 複製一份** —— `capture.ts` 的註解已經為同樣的理由警告過
   （「全站共用圖的降級邏輯一分岔就會開始各自漂移」）。
2. `extractImageUrls` 一併補上 `<video poster>` 與 JSON-LD（兩者都在原始 HTML 裡讀得到）。
3. 用 fixture 釘住，**不要打真的站台**：把上面那段 JSON 的形狀（跳脫過的 `"`、
   URL 編碼的 poster 值）做成一個 fixture。
4. 可選：補抓完的訊息分開報「N 個抓到內容封面、M 個只找到站台共用圖（開啟頁面後按右鍵
   重新抓可改善）」。`noteDeclaredImages` 已經在判定全站共用圖，資訊本來就有 ——
   現在批量補抓完一排 logo，使用者不知道還有下一步。

### 修完仍然做不到的（要對使用者誠實，別在文案上暗示能）

- **視覺層**要 `getBoundingClientRect`，沒有渲染就沒有版面。
- **真正前端渲染的站台**（封面靠後續 XHR 才拿到）原始 HTML 裡什麼都沒有。
- **截圖退路**補抓沒有。

---

## 上架狀態（2026-10-07 從 AMO API 複查）

| 欄位 | 值 |
|---|---|
| `status` / `file_status` | `public` / `public` —— 已通過審查、公開上架 |
| `slug` | `bookmarkpreview`（送審時填的 ID 仍是 `bookmark-preview@andytw366.github.io`） |
| `current_version` | **`1.2.0`**（2026-10-09 送審，當天查到 `public`；1.1.0 是 2026-08-11 送審、隔天就 `public`） |
| `promoted` | `[]` |
| 每日使用者 / 評分 | 5 / 0 則 |
| 建立 | 2026-08-07 |

查法（不必登入）：

```bash
curl -s "https://addons.mozilla.org/api/v5/addons/addon/bookmark-preview@andytw366.github.io/"
```

### 「此附加元件未經 Mozilla 主動檢查安全性」不是缺陷

上架頁那句警語的判斷依據就是上面的 `promoted: []` —— AMO 對**每一個**不在推廣計畫裡的
擴充套件都貼同一句話，與程式碼、權限、審查結果都無關。1.0.0 是實際通過審查才變成
`public` 的；那句話講的是「Mozilla 沒有持續盯著後續的每一次更新」，不是「這次沒檢查」。

拿掉它只有一條路：進 **Recommended Extensions**（Mozilla 員工在論壇上的正式回覆就是這個）。
寄信到 `amo-featured@mozilla.org`，附上架頁連結與理由；判準是功能水準、使用者體驗、安全性
（會再做一次嚴格的技術審查）、以及**對廣泛的國際使用者有吸引力**。官方沒有公布使用者數門檻，
但代價是進去之後每次更新可能被壓在人工審查佇列裡。

**現在還不要提名。** 5 位使用者、0 則評分、上架不到一週，而且「對廣泛的國際使用者有吸引力」
那條原本卡在介面只有中文上，i18n 做完之後不再是問題 —— 但仍要先把新版送上架、累積
使用者與評價之後再提名。

---

## 從這裡開始（下一個 session 的待辦）

功能開發已經結束，**送審也過了**。剩下的照下面的順序做。

**已經做完的（不用再碰）：** 改寫過的歷史已經推上去（`origin/main` 現在是英文訊息那顆）；
精簡過的文案三處都實機看過了；右鍵「設為這個書籤的預覽圖」的三段策略全部驗完；
自動上鎖與快捷鍵那兩個缺陷已修並實機複驗（見下面「2026-08-07 第二輪」）。

### 1. ✅ 介面英文化（i18n）—— 完成

介面現在有**正體中文與英文**兩種，跟著 Firefox 的介面語言走。`amo/listing.md` 英文
Description 第二段那句「介面只有中文」已經換成「兩種語言、跟著 Firefox 走」，兩份 README
與 `docs/development.md` 也都改了。這條清掉之後，Recommended Extensions 的「對廣泛的
國際使用者有吸引力」就不再卡在語言上（見上面「上架狀態」）。

**1.1.0 已於 2026-08-11 送審、2026-08-12 通過並公開上架**（含 i18n 與兩個預覽圖修正）。
下一版的待辦見最上面的「1.1.1 的待辦」。

當初的規模（2026-08-10 量的，量法見下）：

| | |
|---|---|
| 使用者看得到的中文行 | 起初 **523 行**，散在 45 個檔案 |
| 最大的四個檔 | `options/Options.tsx` 177、`gallery/Gallery.tsx` 55、`sidebar/App.tsx` 32、`sidebar/components/VaultGate.tsx` 25 |

2026-08-07 記的「79 個檔、583 行」是拿 grep 直接數的，把**註解**也算進去了（`crypto/bytes.ts`
整份都是註解，卻榜上有名）。重量的腳本會先把 `//`、`/* */` 消掉再數，所以剩下的才是真的
要搬的字串。量法：

```bash
python3 scripts/scan-strings.py src        # 逐檔行數 + 總數
```

**進度**：✅ **全部搬完了**（`scripts/scan-strings.py` 回報 0 行）。介面現在有正體中文與英文兩種，
跟著 Firefox 的介面語言走。細節與踩過的坑見下面「i18n 進度」。

兩個容易低估的地方：

1. **帶變數的字串不能直接搬**（例如「已移入 ${n} 個書籤與 ${m} 個資料夾」）。要拆成
   `messages.json` 的 placeholder，而中英語序不同，有些句子得重寫而不是直譯。
   **英文還有單複數**，`browser.i18n` 沒有 plural 支援，得自己處理。
2. **有測試在比對中文的錯誤訊息**（`keyring`、`crypto`、`vault-backup` 三個檔的 `toThrow`），
   抽換文案會弄壞它們。其餘測試檔裡的中文是**測試資料**（書籤標題）或斷言說明，不受影響 ——
   這比 2026-08-07 估的「10 個測試檔」小很多。

manifest 也有四處中文要 `__MSG__` 化：`name`、`description`、`sidebar_action.default_title`、
`commands._execute_sidebar_action.description`，並補上 `default_locale`。

建議做法：先建 `_locales/` 骨架與一層薄的取字串包裝，再分批搬（一個目錄一批），每批跑
`npm run verify`。不要一次全改 —— 五百多處一起動，壞了很難二分搜尋。

### 2. 清掉剩下的 ⬜（只剩六條，都要靠 console 模擬或刻意延後過）

2026-08-07 第三輪已經清掉：跨頁面同步、全頁瀏覽關掉分頁會上鎖、無痕視窗的縮圖、
設定頁的觸發字串（三種情況）、移出落點（預設值與自訂資料夾）、不擷取的網域、
清除所有預覽圖。**清的過程又挖出一個缺陷並修掉了**（見下面第 3 條）。

剩下的：

1. 「移出到…」（每次自己選落點）—— 選單項目在，只是還沒走過一次
2. M4 五條，都需要 console 模擬或湊資料量：備份檔用**救援金鑰**還原、舊格式隱私空間的訊息、
   配額超出（要湊到 100 KB）、刪除標記（console 寫 `vaultSyncGone`）、salt 不同（console 改雲端 salt）

**測自動上鎖相關的東西要注意**：測試 profile 現在的 `autoLockMinutes` 是 240 分鐘（見
「測試環境目前的狀態」）。改小它去測上鎖時，**設定完就要立刻開始測**，不要中間隔著幾分鐘
去讀截圖或改程式碼 —— 那段空檔本身就會讓系統閒置而先觸發上鎖，看起來像是在測的那條路生效了。
我第一次跑就是這樣拿到一組無效的資料。

### 3. ✅ 重拍截圖（2026-08-07 第三輪做完）

四張都用 `SEED_SHOWCASE=1` 那組知名網站書籤重拍了（GitHub、ChatGPT、YouTube、Wikipedia、
Google、Hacker News…），預覽圖全部是真的抓下來的：有 og:image 的走補抓，沒有的（Google
首頁、Hacker News）造訪一次讓擷取管線截圖。**刻意留了兩筆色卡**（MDN 與 Stack Overflow）——
那是沒有預覽圖時的實際樣子，截圖不該假裝每一筆都有圖。

順手修掉 `store-shot.sh` 的一個瑕疵：`CHROME_H` 多算了 6px，於是沙盒提示列最左邊那條**橘色
強調直條**會留在接縫上（四張舊截圖都有）。現在改成量出來的 89 / 51，腳本註解裡寫了取樣指令。

### 4. ✅ 送審（2026-08-07 送出，2026-08-10 通過）

`amo/README.md` 有送審檢查清單與「送審表單要填的值」對照表（名稱、版本、ID、授權、
首頁、支援網址六欄）。原始碼壓縮檔也要一起上傳，理由與建置步驟在 `amo/reviewer-notes.md`。
**下一次送 1.0.1 時同一份清單再走一次**，尤其是原始碼壓縮檔那條。

### 5. 死碼清查（2026-08-11 掃了一半，剩下的在這）

起因是 `makeVerifier` / `checkVerifier`：金鑰環進來之後驗證器就沒必要了（解不開
`passwordWrap` 本身就是「密碼錯誤」的答案），但那兩個函式留在 `src/crypto/vault-codec.ts`
沒刪，測試還一直在測它們 —— 測試通過只是在證明「一個沒人用的東西還能動」。

**同一天順手清掉的（都已刪，`npm run verify` 過）：**

- `SYNC_QUOTA_BYTES`（`src/storage/vault-sync.ts`）—— 只是 `SYNC_TOTAL_BUDGET` 的別名，
  宣告完全庫沒有第二次提及
- `BookmarkSource` 的 `'vault'` 分支 —— 註解說「先留著，M3 的隱私書籤會走同一個形狀」，
  但實際做出來隱私書籤有自己的型別（`PrivateBookmark`）與自己的渲染路徑，那個分支從來
  沒被產生也沒被判斷過
- `src/crypto/chunk.ts` 那句「meta 含 salt、verifier…約 250 bytes」—— 欄位和數字都過期了，
  照實際 keyring 路徑量出來是 **684 bytes**（含 `vaultSync` 這個 key）。`SYNC_META_RESERVE`
  留 1 KB 還夠，但真正的餘裕只剩約 340 bytes，不是舊註解讓人以為的約 770 bytes ——
  以後 `VaultMeta` 再加欄位要記得這件事

**不用查的：i18n key。** `tests/i18n.test.ts:120`「沒有沒人用的鍵」已經在守了，
另外還有「維護的語系都補齊」「沒有語系多帶鍵」「placeholder 一致」三條。
換句話說孤兒 key 這條路已經被測試釘死，`npm test` 過就代表乾淨。

**還沒掃、但可能有東西的（照可能性排序）：**

1. **沒用到的 CSS** —— 五批 i18n 動過大量 JSX，class 改名後遺留的規則不會有任何工具報錯，
   目前也沒有任何測試守這件事。這條現在是最可能有貨的。
2. **函式內部的死分支** —— 上面那輪只掃 export 出來的符號，函式內部走不到的 early return
   或 `if` 分支完全沒查。M4 那幾個同步／合併函式最可能有。
3. **`package.json` 沒用到的依賴**（`dependencies` 只有 react / react-dom，所以要看的是
   `devDependencies`）。

**過度 export（不急，但知道一下）：** `hex`、`SALT_BYTES`、`RECOVERY_BYTES`、
`SYNC_ITEM_LIMIT`、`formatRecoveryKey`、`anchorOf`、`menuAnchorFrom`、`DEFAULT_SETTINGS`、
`COMPRESSION_AVAILABLE`、`isLegacyMeta`、`metaStamp` 都只在自己檔案內被用到，
`export` 是多的。它們是活的程式碼，拿掉 `export` 純粹是收窄介面。

**`PLAN.md` 是刻意不動的。** 它第 84 與 326 行還在講驗證器，那份 `VaultMeta` 草圖也還是
`version: 1` 配 `chunkCount` / `payloadVersion`（跟現在的形狀完全對不上）。它是金鑰環之前的
原始規劃文件，只補驗證器那一行會讓它半真半假。要嘛整塊重寫，要嘛在開頭標一句「設計細節
以 `docs/vault.md` 為準」，這是個判斷題，留給你決定。

---

## i18n 進度（2026-08-10 起）

### ✅ 骨架（做完了，之後每一批都照這個模式）

**先讀 `.claude/skills/i18n-batch/`** —— 一批怎麼跑、哪些要搬哪些不搬、踩過的坑都在那裡。

| 東西 | 位置 |
|---|---|
| 文案本體 | `public/_locales/<語系>/messages.json` |
| 取字串 | `src/shared/i18n.ts` 的 `t()` 與 `tn()` |
| 句子中間要粗體 | `src/sidebar/lib/rich.tsx` 的 `<Rich>`（訊息裡用 `*` 夾住那一段） |
| `<html lang>` 與分頁標題 | `src/shared/document-locale.ts` 的 `applyDocumentLocale()` |
| **搬一批的工具** | `scripts/i18n-add.py`（換字面值 + 寫進所有語系 + 補 import，吃一份 JSON） |
| 靜態檢查 | `tests/i18n.test.ts`（10 項） |
| 數還剩多少 | `python3 scripts/scan-strings.py src` |

manifest 四處都 `__MSG__` 化了。`sidebar_action.default_title` 直接共用
`__MSG_extension_name__`，不另開一條鍵 —— 兩條同義的文案遲早會漂走。
`public/` 是 Vite 的 `publicDir`，`_locales/` 自動複製到 `dist/`，不必改建置設定。

### 加語系不用動 `src/`

`src/` 裡**一個語系名稱都沒有**（grep 過）—— 程式碼只認鍵名，語系只出現在 manifest 的
`default_locale` 與測試檔裡。加一個語系就是：

```bash
cp -r public/_locales/en public/_locales/ja   # 翻完跑 npm run verify
```

實測過：只放一份**只翻了 3 條**的日文進去、`src/` 一個字沒改，側邊欄標題就變成
「ブックマークプレビュー」（`.test-shots/ja-only.png`；示範完撤掉了）。

**`default_locale` 是 `en`，不是 `zh_TW`。** 介面的原稿語言是中文，但退路要挑**最多人
讀得懂的**那一份：日後收到一份翻一半的日文或德文時，沒翻到的鍵會退回這裡，對那些
使用者來說英文至少猜得出來，中文等於整段消失。正體中文使用者不受影響 —— `zh_TW`
是補齊的，永遠走不到退路（改完實機確認過，側邊欄仍是「書籤預覽」）。

**測試分兩層規則**（`LOCALES` 從磁碟讀，不寫死）：

| | 規則 |
|---|---|
| `en`（default_locale） | 每個用到的鍵都必須有。所有退路的終點 |
| `zh_TW`（我們維護） | 少一條就是缺陷 |
| 其他語系（外部貢獻） | **允許翻一半**。仍要通過「不能有多餘的鍵」與「placeholder 一致」 |

允許翻一半是刻意的：Firefox 對缺的鍵自動退回 `default_locale`，半份翻譯本來就能用，
要求 100% 只會把想幫忙的人擋在門外。

⚠️ **AMO 的上架頁另外有一個 default locale，目前是 `zh-TW`**（API 查得到，與 manifest
是兩回事）。上架頁的 name / summary 現在是送審時手填的兩份（en-US 與 zh-TW 都有）。
**第一次上傳帶 `_locales` 的版本之後要回去確認上架頁的名稱與摘要沒有被改壞。**

**三個當初定下來、之後別推翻的決定：**

1. **`t()` 查不到就回鍵名，不回空字串。** `getMessage` 對未知的鍵回 `''`，在畫面上是一片
   空白 —— 看起來像「本來就沒有訊息」而不是像壞了。回鍵名的話 `vault_locked` 會直接
   出現在按鈕上，一眼就知道漏翻。
2. **退路要把代入的值帶著走**（`backup_filename(2026-08-04)`）。純函式層在 vitest 裡沒有
   `browser`，只回鍵名的話帶參數的函式會退化成一個常數 —— `backupFilename()` 的日期
   算錯也照樣回同一個字串，那條測試就白寫了。寫這一版時真的踩到，才補上參數。
3. **測試改成比對鍵名，不比對文案**（`toThrow(/crypto_decrypt_failed/)`）。順帶的好處是
   之後改一個字的措辭不會再弄壞測試。

**單複數**：`browser.i18n` 完全沒有 plural 支援，所以 `tn(key, n)` 去查 `<key>_one` /
`<key>_other`，數量固定是 `$1`。中文兩條寫一樣的內容就好。**一句話裡有兩個數量時不要硬塞
進一個 `tn()`**（「已移入 3 個書籤與 1 個資料夾」）—— 各自 `tn()` 成詞組，再用 `t()` 把詞組
組起來，語序才留給各語言自己決定。這一條在搬 `background/vault.ts` 那批時會第一次用到。

`tests/i18n.test.ts` 掃 `src/` 與 `manifest.json`，守四件事：**用到的鍵都存在**、**兩個語系的
鍵一致**、**placeholder 數目一致且都有宣告**、**沒有沒人用的鍵**。四種都故意改壞確認過抓得到
（打錯鍵名、英文刪一條、英文拿掉 placeholder、多一條孤兒鍵）。

### 驗過的實機行為

- **中文**：Firefox 顯示「書籤預覽」（`.test-shots/loaded-zh.png`）。
- **英文**：顯示「Bookmark Preview」（`.test-shots/en-only.png`）。

**要驗英文得繞一下，記下來**：容器裡的 Firefox 是 zh-TW 的單語系建置，**`intl.locale.requested`
設成 `en-US` 沒有用**（沒有語言包，會退回 zh-TW，而且畫面上看起來就像「英文那份沒生效」）。
改成把 `dist/_locales/zh_TW` 刪掉、`dist/manifest.json` 的 `default_locale` 改成 `en` 再啟動 ——
只剩一份可用時，顯示出來的就一定是那一份。驗完 `npm run build` 就還原了。
這條路驗的是「英文那份 JSON 解析得了、鍵查得到」，語系挑選那段是 Firefox 的事，不是我們的。

### 批次

| 批次 | 範圍 | 狀態 |
|---|---|---|
| 1 | `src/crypto/`＋`src/shared/`（24 條，全是錯誤訊息與備份檔檔名） | ✅ 完成 |
| 2 | `src/background/`＋`src/storage/`（85 條） | ✅ 完成 |
| 3 | `src/sidebar/`（App、20 個元件與 hook，191 條）＋三個 `index.html` | ✅ 完成 |
| 4 | `src/options/Options.tsx`（177，最大的一塊） | ✅ 完成 |
| 5 | `src/gallery/Gallery.tsx`（55，大半重用第 3 批的鍵） | ✅ 完成 |
| 6 | 三個 `index.html` 的 `<title>`（第 3 批做了）；CSS 沒有任何 `content:` 中文 | ✅ 完成 |
| 7 | 收尾：`amo/listing.md`、兩份 README、`docs/development.md` 都改了 | ✅ 完成 |

每批做完跑 `npm run verify`。批次順序照「愈晚做的檔案愈大」排 —— 前面幾批把命名慣例
與 `tn()` 的用法定下來，最大的 `Options.tsx` 才不會邊搬邊改慣例。

**鍵名慣例**：`<區域>_<用途>`，全小寫加底線。目前的區域前綴是 `crypto_`、`msg_`、
`backup_`、`vault_`、`sync_`、`capture_`、`refresh_`、`backfill_`、`pick_`、`image_`、
`thumbdb_`、`folder_`、`menu_`、`extension_`、`command_`；之後會加 `options_`、
`sidebar_`、`gallery_`。

### 第 2 批的三個判斷（照抄到後面幾批）

1. **`console.warn` / `console.info` 不進 `_locales`，改寫成英文字面值。** 那是給維護者
   看的診斷輸出，不是介面；翻譯它只會多幾條沒人讀的鍵，還讓 console 難以 grep。
   前綴一併從 `[書籤預覽]` 換成 `[bookmark-preview]`。
2. **`opener.label`（主密碼／救援金鑰）自己也是一條訊息**，再當成 placeholder 代進去。
   中文可以直接黏成「主密碼錯誤」，英文得是「Wrong master password」—— 語序不同，
   所以那個名詞必須是可翻譯的一條，而不是字串相接。
3. **`diagnostics.ts` 跟著 `capture.ts` 一起搬**，即使它在 `src/storage/`。`capture.ts` 的
   `skip(..., detail)` 會被 `describeCapture` 接進「擷取畫面失敗：$REASON$」，兩邊分批
   搬的話中途會出現中英夾雜的句子。

### 這一批修掉的兩個工具瑕疵

- **`scripts/scan-strings.py` 少算了一半、也多算了一堆。** `cover.ts` 有一行正則字面值
  `/url\((['"]?)…/`，裡面那個 `'` 落單，狀態機從那裡一路吃到檔案結尾，**之後的註解
  全都消不掉** —— `cover.ts` 憑空多出 24 行「待搬」，而它們一條都不用搬。
  修法不是去認得正則（試過，JSX 的 `</div>` 開頭也是 `<` 加 `/`，`.tsx` 反而開始多算），
  而是**讓 `'` 與 `"` 的字串在行尾結束** —— 它們本來就不能跨行，而這條規則把任何誤判的
  影響限制在一行之內。總數因此從 571 修正為 **523**。
- **`tests/i18n.test.ts` 的 placeholder 檢查沒有去重。** 同一個 `$SECRET$` 在一句話裡
  出現兩次是合法的（「$SECRET$已在另一台裝置更改…請改用新的$SECRET$」），但宣告只有
  一條，於是誤報。

### 第 2 批的實機驗證

✅ **背景頁的 `t()` 會動**：右鍵圖片，選單最下面顯示「設為這個書籤的預覽圖」
（`.test-shots/ctxmenu-image.png`）—— 那條字串是 `pick-cover.ts` 在背景頁註冊選單時取的。

⬜ **`describeCapture` 那條路沒走通**：點下該選單項之後，工具列的 `toolbar__status` 沒有
出現任何訊息。**後來查出很可能就是最上面第 1 條那個負向快取**（`useBackfill` 的 status
也是掛載中才更新），修完那條之後回來重驗。要授予 `<all_urls>` 之後右鍵一張圖、選「設為
這個書籤的預覽圖」，看工具列有沒有出現那句話。

## 第 3 批（`src/sidebar/`，191 條）

一次搬完 App、20 個元件與 hook，加上三個 `index.html`。剩下的只有 `Options.tsx`（177）
與 `Gallery.tsx`（55）。

### 這一批長出來的三樣東西（後面兩批直接用）

1. **`scripts/i18n-add.py`** —— 吃一份 JSON，做三件手刻會出錯的事：換字面值（次數必須
   完全對上）、寫進所有語系目錄、補 import。用法與格式在腳本檔頭。
   - **只有文字的 JSX 行用 `@line` 比對**：比的是去掉縮排之後的內容。JSX 的縮排深度
     沒有規律，連著縮排一起比對的話每一條都要先去數空白，數錯就是「預期 1 實際 0」。
   - **次數必須對上**是刻意的：`'取消'` 這種短字串在同一個檔案裡常出現好幾次，其中一次
     可能是別的意思。數字對不上就代表比對範圍不是你以為的那樣。
2. **`<Rich>`（`src/sidebar/lib/rich.tsx`）** —— 一句話裡有一段要粗體時，訊息裡用 `*` 夾住。
   原本想直接寫成 `{前半}<strong>{那個詞}</strong>{後半}`，但那會把一句話切成三條互不
   相干的訊息，**而順序被程式碼寫死了** —— 中文的「建立後會給你一串救援金鑰」與英文的
   「you'll be given a recovery key」裡那個詞的位置不一樣，翻譯的人只能硬塞。整句留在
   同一條訊息裡，`*` 的位置才是翻譯的人說了算。三處用到（MoveInPrompt、VaultGate、
   RecoveryKeyPanel）。
3. **`applyDocumentLocale()`（`src/shared/document-locale.ts`）** —— `index.html` 是靜態檔，
   `browser.i18n` 碰不到它、`__MSG_x__` 也只有 manifest 認得，所以三個 HTML 留英文的
   靜態值（JS 還沒跑起來時的樣子，剛好就是 `default_locale`），掛載前再改掉。
   **`<html lang>` 一起改** —— 那不是裝飾，它決定字型、斷行與螢幕閱讀器用哪種語言唸。

### 靜態檢查抓到的兩件事（都是真的缺陷）

- **`t('movein_and_more', n)` 應該是 `tn()`。** 我把訊息寫成 `_one` / `_other` 兩條卻用
  `t()` 去取，畫面上會變成鍵名。
- **鍵名不能當成別的函式的參數。** 一開始寫的是 `applyDocumentLocale('page_title_options')`，
  於是那兩條鍵在靜態檢查眼中「沒有人用」—— 掃的是原始碼裡的 `t('…')`，鍵名一旦離開
  `t(` 就同時對「漏翻」與「孤兒鍵」兩道檢查失效。改成 `applyDocumentLocale(t('page_title_options'))`。

### 實機驗證

| | 中文 | 英文 |
|---|---|---|
| 側邊欄整體 | ✅ `b3-zh.png` | ✅ `b3-en.png` |
| 建立隱私空間（`<Rich>` 的粗體、`$MIN$` 代入） | ✅ `b3-gate.png` | ✅ `b3-gate-en.png` |
| 複數 | —— | ✅ `_other`：「2 bookmarks」「20 bookmarks」；`_one`：「1 selected」「**Move 1 item to…**」 |

英文那份仍然用「只留 `dist/_locales/en`」的手法驗（見上面）。**`Move 1 item to…` 是最有價值的
那一張** —— 它同時證明了 `tn()` 選到 `_one`、placeholder 代得進去、而中文那份是
「把 1 個項目移動到…」沒有單複數問題。

## 第 4 批（`src/options/Options.tsx`，177 條）

最大的單一檔案，一次搬完。訊息目錄到 **408 條**。

### 兩個新的句型

1. **句子中間夾一個輸入框**（「閒置 `[5]` 分鐘後上鎖」）→ 拆成 `_before` / `_after` 兩條。
   那個空位可以落在任一端，所以英文的「Lock after `[5]` minutes of inactivity」照樣成立 ——
   實機兩張圖擺在一起看最清楚：中文的數字在句子中段，英文在句首之後。
2. **`<code>` 也交給 `<Rich>`**，訊息裡用反引號夾住。同步那幾段說明有好幾個
   `storage.sync`、`about:preferences#sync`，各自拆成前後段的話會碎成十幾條。

### 順手修掉的重複

主密碼最短長度 `8` 原本在 `VaultGate.tsx` 與 `Options.tsx` 各寫一份，而**兩邊都在把關**
（建立表單與更改密碼表單）。改動時很容易只改到一邊，症狀是「建立時要 10 個字、改密碼
8 個就過」，兩邊都沒有錯誤訊息。搬到 `shared/vault-entry.ts` 的 `MIN_PASSWORD_LENGTH` ——
文案也會提到這個數字（「至少 $MIN$ 字」），所以它同時是規則與說明，更不該有兩份。

### 實機抓到一個型別檢查與測試都看不到的缺陷

`<Rich>` 原本不處理巢狀，而 `*Firefox for Android 完全不同步 `storage.sync`*` 是粗體裡面
包等寬 —— 畫面上那兩個反引號**原樣印出來**。輸出仍然是一個合法的字串，所以 typecheck
與 197 項測試全綠，只有真的看畫面才發現。現在支援「粗體裡面放等寬」這一層（反過來不行，
也沒有需要）。

### 實機驗證

| | 中文 | 英文 |
|---|---|---|
| 設定頁全頁 | ✅ `opt-zh.png` | ✅ `opt-en.png` |
| 同步的已知限制（巢狀標記） | ✅ `opt-fixed.png` | ✅ `opt-en-limits.png` |
| 分頁標題（`applyDocumentLocale`） | ✅「書籤預覽 — 設定」 | ✅「Bookmark Preview — settings」 |

**順帶確認 `<html lang>` 改對了**：英文那次 Firefox 自己跳出翻譯提示（原始語言判定為英文），
中文那次沒有。

**設定頁的網址每次都要重抓 UUID**：`./scripts/ff.sh start` 不帶 `KEEP_PROFILE=1` 會建新的
profile，內部 UUID 跟著換。用舊的網址會停在空白分頁，看起來像頁面壞了。

## 第 5 批（`src/gallery/Gallery.tsx`，55 條）＋ 收尾

53 條裡有 45 條直接重用第 3 批的鍵（全頁瀏覽與側邊欄本來就是同一套操作），只新增 8 條：
卡片大小的 小/中/大（英文用 S/M/L）、兩個 `aria-label`、「取消選取」，以及兩句與側邊欄
措辭不同的說明。**`scripts/scan-strings.py` 現在回報 0 行。**

### 又一個只有看畫面才會發現的缺陷

中文介面打開全頁瀏覽時，**Firefox 跳出翻譯提示，還說「原始語言：英文」**。原因是三個
`index.html` 的 `<html lang="en">`（當初刻意對齊 `default_locale`）—— Firefox 在 JS 改掉它
之前就把那個屬性讀走了。分頁標題是對的（`applyDocumentLocale` 確實跑了），所以從程式碼
完全看不出問題。

**修法是不寫 `lang`。** MV3 的 CSP 禁止 inline script，沒辦法在 `<head>` 裡搶先改；完全
不寫的話 Firefox 改用內容判斷（那是對的），接著 `applyDocumentLocale()` 再補上正確的值。
複驗：中文那次不再跳提示，英文那次也不跳（內容本來就是英文）。

### 實機驗證

| | 中文 | 英文 |
|---|---|---|
| 全頁瀏覽 | ✅ `gallery-zh2.png` | ✅ `gallery-en.png` |
| 分頁標題 | ✅「書籤預覽 — 全頁瀏覽」 | ✅「Bookmark Preview — full page」 |
| 卡片大小 | ✅ 小／中／大 | ✅ S／M／L |

---

```bash
python3 -c "
import re, json
s = open('.test-profile/prefs.js', encoding='utf-8').read()
m = re.search(r'\"extensions\.webextensions\.uuids\",\s*\"(.*?)\"\);', s, re.S)
d = json.loads(m.group(1).encode().decode('unicode_escape'))
print([v for k,v in d.items() if 'bookmark-preview@' in k][0])"
```

---

## 目前的基準

四項指令全綠：typecheck 0 錯、**318 項測試**、`web-ext lint` 0 errors / 3 warnings（2026-10-07，第 3 期做完時）。

再往下是各階段的來龍去脈與踩過的坑，需要時再讀：**2026-08-07 第二輪** 自動上鎖與快捷鍵
（使用者回報的兩個缺陷，含一條「語意對了但觸發條件錯了」的教訓）、**2026-08-07** M5-3
上架資料與 M5-2 虛擬滾動（量到的數字與四個實機才看得出來的陷阱）、**2026-08-06** M5-1
鍵盤操作與資料夾進出隱私空間、**2026-08-05** 清 M3 遺留驗證時挖出並修掉的四個缺陷、
以及 M4 的設計與資料遺失路徑。

---

## 2026-08-07 第二輪：使用者回報的兩個缺陷（都已修並實機複驗）

### ✅ 1.（已修）自動上鎖只綁在「整台電腦閒置」上，人在用電腦就永遠不會上鎖

**回報**：「關閉側邊欄和超過時間都不會把隱私空間上鎖」。

`vault-lock.ts` 原本只有兩道：`browser.idle` 與 keepalive port 歸零。問題在第一道
**問的問題不對** —— `browser.idle` 是「整台電腦有沒有鍵鼠輸入」，不是「有沒有在用隱私空間」。
只要人還在用電腦（看影片、在別的分頁打字），idle 永遠不到，解鎖狀態就無限期延續。
設定頁那句「閒置 N 分鐘後上鎖」會被讀成「沒碰隱私空間 N 分鐘」，兩者差很多。
`PLAN.md:31` 當初寫的是 `alarms + idle`，**只有 idle 那半實作了**（`alarms` 連權限都沒宣告）。

全頁瀏覽讓它更糟：那個分頁可以在背景放好幾個小時，而它的心跳會**主動擋住事件頁被回收**，
連「被回收所以金鑰消失」這條意外的保護都沒了。

**機制本身是好的，別誤判成壞掉**：實測放 345 秒完全不碰，隱私空間**確實**在 5 分鐘的預設值
之後鎖上了（`.test-shots/idle-after.png`）。所以不要去追「idle 監聽器沒作用」，那條路是通的。

**修法**：加上第三道 —— 以「距離上次操作隱私空間」計時。
- `noteVaultActivity()` 記時間戳，並啟動一個 15 秒的檢查 tick（**只在解鎖期間跑**，所以不會
  額外延長事件頁壽命；上鎖就停掉）。
- keepalive port 的訊息分兩種：`ping`（心跳，只維持事件頁存活）與 `activity`（使用者真的動了）。
  **心跳刻意不算活動** —— 它每 15 秒固定發生，算進去的話期限永遠不會到。
- UI 端在**隱私空間那一頁前景時**才把 pointerdown / keydown 當活動送出（節流 5 秒）。
  `useVault({ vaultInView })`，由 `App` 的 `tab` 與 `Gallery` 的 `mode` 決定。
- 背景頁這邊，每個使用者發動的 vault 操作也記一次（`announceVault()` 涵蓋大半，其餘用
  `acted()` 包起來）。**讀取類的訊息不算**（見下面那條教訓）。

**複驗**（關鍵是要證明「不是 idle 在動作」）：`autoLockMinutes` 設 1 分鐘 → 解鎖 → 切到書籤
分頁（讓 `vaultInView` 是 false）→ **每 8 秒移動一次滑鼠，讓整台電腦全程不閒置** → t=58 秒仍
解鎖、t=65 秒已上鎖。滑鼠一直在動，所以 `browser.idle` 不可能觸發，上鎖只能來自新的那道。

**「關閉側邊欄不會上鎖」則是設計如此**，而且設定頁早就寫了：「全頁瀏覽與這個設定頁也算
『開著』」。實測確認：只開側邊欄時關掉它**會**上鎖；開著全頁瀏覽分頁時關掉側邊欄**不會**。
使用者確認維持這個語意，由上面那道計時收尾。

### ✅ 2.（已修）`Ctrl+Shift+L` 撞到密碼管理器，而 Firefox 不會有任何提示

**在乾淨 profile 上它是好的** —— 實測 Firefox 153 兩個方向都會切換側邊欄，焦點在內容區或在
側邊欄裡都一樣。所以問題不在程式碼，在於**那個組合是好幾個密碼管理器的預設自動填入鍵**；
兩個擴充套件要同一個組合時，Firefox 給先註冊的那個，而且**不通知任何人**。

**修法**：預設改成 `Ctrl+Shift+Period`（Firefox 自己沒用、也不是密碼管理器的常用鍵）。

**這一條會騙人，記下來**：**改 `suggested_key` 對已經安裝過的 profile 沒有作用。** Firefox 在
第一次安裝時把按鍵記進 profile，之後改 manifest 不會更新它。所以
- 測新按鍵**必須用全新的 profile**（`KEEP_PROFILE=1` 會讓你看到舊鍵還在動、新鍵沒反應 ——
  那個表現與「新鍵無效」一模一樣，我就先被騙了一輪）；
- 對既有使用者來說這個改動也不會自動生效，他們得自己去 `about:addons` → 齒輪 → 管理擴充套件
  捷徑改。文件已寫明。

### 順手修掉的小缺陷

`pick-cover.ts` 把 `grabImage()` 算好的 `strategy` **丟掉了** —— `image-grab.ts` 的註解說「並回報
是哪一種成功（失敗時才知道該往哪裡查）」，但診斷只記了 `manual:ok`。現在記成
「取圖方式：fetch / page-fetch / screenshot」。

### ✅ 3.（第三輪清 ⬜ 時發現，已修）「清除所有預覽圖」之後，開著的側邊欄還在顯示已經被刪掉的圖

設定頁按下「清除所有預覽圖」，IndexedDB 確實清空了（計數變成 0、訊息說「已清除 N 張預覽圖」），
但**開著的側邊欄畫面完全沒變** —— `lib/thumb-cache.ts` 是記憶體裡的一份快取，清空資料庫不會動到它。
要關掉再開側邊欄才會看到圖真的不見了。使用者按了清除卻看不出任何變化。

這是 NEXT.md 早就寫下的那條規則「**每一條寫入或刪除縮圖的路徑都必須廣播**」漏掉的第二個地方
（第一個是 `refresh-thumb.ts` 的 og 退路）。但這次不能用逐一 `thumbs/updated` —— 一次清空會是
好幾千則訊息。所以新增一則 `thumbs/cleared`（無 payload），`useThumb` 與 `VaultThumb` 都訂閱它，
收到就 `invalidateAllThumbs()` 並重讀。

**複驗**：側邊欄顯示著 COVER 縮圖 → 切到設定頁按下清除 → **不重開側邊欄**，那一格立刻變回色卡。

### 這一輪的測試

`tests/vault-autolock.test.ts`（新檔，6 項）把整個 bug 類別釘住。與 `vault-locking.test.ts`
同一個理由用靜態檢查：`vault-lock.ts` 與 `index.ts` 都要 `browser.*` 才跑得起來。
守的是兩種會讓它靜靜壞掉的改動：**讓心跳算成活動**、**讓讀取類訊息算成活動**。
**兩者都確認過抓得到**（各自故意改壞一次，對應的那一項立刻失敗）。

`tests/thumb-cache.test.ts` 多兩項，蓋住 `invalidateAllThumbs`（這一個是真的單元測試 ——
`thumb-cache.ts` 沒有任何 browser 相依）：全部標記過時、以及**不立刻撤銷 object URL**
（正在顯示的那幾列還沒重繪，撤銷會出現破圖）。同樣故意改壞確認過抓得到。

基準從 179 項變成 **187 項**。

### M4 那三輪審查留下的教訓

M4 寫完之後跑了三輪 subagent 審查，每一輪都找到真的會弄丟資料的路徑。**第二輪修完之後第三輪發現「修正本身是壞的」**，所以下面那份清單的價值主要在於：這些不是「小心一點就不會犯」的錯，重寫這一塊時很容易再犯一次。

---

## 現在的狀態

**已完成並在 Firefox 153.0.1 實機驗證：** M0 骨架、M1 預覽管線、M2 加密核心、M3 隱私空間（單機）。

**M4 已完成並實機驗證**：跨裝置同步（兩個設定檔、同一個 Firefox 帳號）與加密備份檔的匯出／還原都通過。

**救援金鑰、更改主密碼、放棄本機隱私空間也已實機驗證。** 這一組把「忘記主密碼即永久遺失」補上了出口 —— 見下面「救援金鑰」那一節。**加密格式因此是 version 2，舊格式刻意不做遷移**（開發期間，沒有對外發布過），舊的隱私空間會被辨識並要求刪除重建。

**M4 結案。** 剩下三條沒驗的邊角列在「救援金鑰」那一節，是使用者確認過可以延後的。

**2026-08-06 之後追加**：整個資料夾可以進出隱私空間（層級保留），前一輪挖出的四個缺陷已修好並複驗，收尾清單也清完（含「同步不會無盡迴圈」）。

**2026-08-06 再追加**：M5-1 鍵盤操作與無障礙已完成並實機驗證 —— 不碰滑鼠可以走完「搜尋框 → 巡覽 → 開啟書籤 → 右鍵選單選一項 → 進出資料夾」，側邊欄與全頁瀏覽都是。

**2026-08-07 再追加**：M5-2 虛擬滾動已完成並實機驗證 —— 清單與網格都只渲染可視範圍，3000 筆的資料夾從約 220 毫秒降到 8 毫秒，搜尋上限從 300 放寬到 5000。

**2026-08-07 再追加**：M5-3 上架資料齊備 —— 隱私政策、權限說明、中英商店文案、審查備註、四張 1280×800 截圖與 PNG 圖示，全部在 [`amo/`](amo/) 目錄。

**M5 結案，功能開發到此告一段落。** 送審表單要填的值見 [amo/README.md](amo/README.md)。

驗證指令（四個都必須綠燈才算沒壞）：

```bash
npm run verify
```

（等於 `npm run typecheck && npm test && npm run package && npm run lint:ext`。另外掛了一個 Stop hook `scripts/hook-typecheck.sh`，回答結束前會自動跑一次 typecheck —— 掛在 Stop 而不是每次編輯之後，是因為重構途中本來就會有一段編不過的狀態。）

目前基準：typecheck 0 錯誤、179 項測試全過、`web-ext lint` 0 errors / 3 warnings（三個警告已確認可接受，理由在 [docs/permissions.md](docs/permissions.md)）。

---

## 2026-08-05 實機驗證：清掉 M3 遺留的 ⬜，挖出四個缺陷（都已修好）

這一輪的目的是把「要先有隱私空間才測得到」那批項目補測完。清掉的部分見下面表格，**挖出來的四個缺陷依嚴重度排在這裡，全部已修並實機複驗**。

修完的基準：typecheck 0 錯、**133 項測試**（那一輪新增 9 項，資料夾進出再加 14 項）、`web-ext lint` 0 errors / 3 warnings。四項一次跑完用 `npm run verify`。

### ✅ 1.（已修）解鎖後約 30～50 秒就自己上鎖（keepalive port 沒有擋住事件頁被回收）

**修法**：port 只留偵測用途，存活改靠**心跳** —— `useVault` 在解鎖期間每 15 秒 `port.postMessage`，`vault-lock.ts` 加一個什麼都不做的 `onMessage` listener（收到訊息這件事本身就是目的；沒有人聽的話 Firefox 不會為它喚醒任何東西）。15 秒是 30 秒回收門檻的一半，留了一倍餘裕。

**複驗**：解鎖後完全不碰，**放 7 分鐘仍保持解鎖**（修之前 51 秒就鎖了）。中途在側邊欄右下角畫一個心跳計數器（暫時的除錯 UI，已拿掉），確認 7 分鐘內連續 28 次心跳、間隔穩定 15 秒。

**診斷時差點被自己騙到，記一下**：複驗途中有兩次「還是會自己鎖」，追下去發現是**閒置自動上鎖的預設值 5 分鐘**在動作 —— 那個 240 分鐘是設在舊 profile 裡的，重建 profile 之後就回到預設值了。分辨法：心跳計數器停在鎖上的那一刻、而且 `port.onDisconnect` **沒有**觸發，就代表背景頁還活著、是它自己決定上鎖的（事件頁被回收的話 port 一定會斷）。**測 keepalive 之前先確認設定頁的自動上鎖分鐘數。**

側邊欄開著、什麼都不做，隱私空間就會自己鎖回去。實測：t≈36 秒仍解鎖、t≈51 秒已上鎖（分頁列消失）。

**不是閒置自動上鎖**：`autoLockMinutes` 已改成 240，而且在背景頁 console 掛了 `browser.idle.onStateChanged` 監聽器，整段期間沒有任何 idle 事件。

**是事件頁被回收。** 三份獨立證據：

- 背景頁 console 印出 `Background event page was not terminated on idle because a DevTools toolbox is attached to the extension.` —— Firefox **判定事件頁閒置且可終止**，而當下側邊欄開著、隱私空間解鎖中。整個 session 累積印了 28 次。
- `about:debugging` 的「背景指令碼」欄位在閒置一分鐘後顯示 **已停止**（平常是「執行中」）。背景頁停掉時 devtools 的 context 下拉選單裡連背景頁那一項都不見了，只剩 `Web Extension Fallback Document`。
- 掛上 DevTools toolbox（Firefox 因此不終止事件頁）之後，同樣不動放 75 秒仍保持解鎖。

`src/background/vault-lock.ts` 的註解與當時的 README 都寫「側邊欄靠一條 `runtime.connect()` port 維持事件頁存活」—— **在 Firefox 153 上這個假設不成立**。還沒確定是「port 根本沒接上」還是「Firefox 不理會開著的 port」，但兩者的修法一樣：port 只能當偵測訊號，要另外用**定期活動**把閒置計時器推回去（側邊欄／全頁瀏覽在解鎖期間每 15～20 秒透過 port 送一次 ping，背景頁收到就算一次活動）。

實際影響比「要重打密碼」嚴重：**它會在流程中間發生**。實測全頁瀏覽的「多選 → 移入隱私空間」時，光是挑書籤那 30 秒就足以讓它上鎖，按下「移入」得到的是「隱私空間尚未解鎖」。（好消息是那個失敗是安全的：訊息清楚，原生書籤一個都沒少。）

順帶驗證掉一個原本 ⬜ 的項目：**事件頁被回收後 UI 不再假裝「已解鎖」** —— 分頁列會消失、狀態確實變成上鎖，那個修正是有效的。

### ✅ 2.（已修）隱私空間的多選「移動到…」會讓整個 vault 佇列永久卡死

`moveManyToFolder`（`src/background/vault.ts:1245`）在 `exclusive` 裡面又呼叫了會自己取鎖的 `moveFolderToParent`（1257）與 `moveBookmarkToFolder`（1259）。佇列**不可重入**，所以內層永遠等外層、外層永遠等內層。

實測：隱私空間 → 選取 → 勾一筆 → 移動到… → 選 Work，**什麼都沒發生**（書籤沒動、沒有任何訊息）。接著再試「新增資料夾」也不會建立 —— 佇列已經卡死，**之後每一個 vault 寫入操作都無聲失效**，直到背景頁重新載入。

這正是 NEXT.md 早就記下的那條教訓（批量操作要呼叫不取鎖的 `*Locked` 內部函式），但這一處漏掉了。

**修法**：抽出 `moveFolderToParentLocked` / `moveBookmarkToFolderLocked`，`moveManyToFolder` 改呼叫它們。

**兩道測試把整個 bug 類別釘住**（這種鎖的 bug 型別檢查與當時的 110 項測試全都抓不到）：

- `tests/serial-queue.test.ts` 多一項，把「在鎖裡再取一次鎖會死結」寫成明確的性質。
- `tests/vault-locking.test.ts`（新檔）是**靜態檢查**：掃 `vault.ts`，找出所有會取鎖的函式，確認沒有任何一個在另一個的函式體裡被呼叫。`vault.ts` 要 `browser.*` 才跑得起來、沒辦法直接單元測試，所以改用這個角度。**確認過它抓得到**：把 `moveManyToFolder` 改回呼叫取鎖版本，測試立刻失敗並印出 `moveManyToFolder → moveFolderToParent`。

**複驗**：隱私空間 → 選取 → 勾一筆 → 移動到… → 選資料夾 → 「已移動 1 個項目。」，之後的寫入操作也都正常。

### ✅ 3.（已修）隱私空間的資料夾「移動到…」根本沒有接線，而且錯誤訊息會誤導

`moveFolderToParent` 在背景頁裡實作得很完整（含 `isWithin` 的環狀保護與清楚的錯誤訊息），但**沒有對應的訊息型別**（`shared/messages.ts` 沒有 `vault/folder-move`）、也沒有 handler。UI 對資料夾按「移動到…」送的是 `vault/move`（單筆**書籤**移動），於是必定落到「找不到該隱私書籤」。

實測：對資料夾按「移動到…」→ 選任何目標 → 紅字「找不到該隱私書籤」。資料沒壞，但這個功能等於不存在。

同一個畫面還有兩個小問題：

- `VaultRowMenu` 的選擇器只停用「目前所在資料夾」與「自己」，**不排除自己的子孫**，所以 UI 會大方地讓你選一個會造成環狀的目標（真正擋下來的是背景頁，代價是那句錯誤訊息）。
- `VaultFolderPicker` 的「最上層」寫成 `disabled={disabledId === null}`，而工具列那條路沒有傳 `disabledId`，於是**多選時「最上層」永遠是停用的** —— 沒辦法把東西搬回最上層。

**修法**：新增 `vault/folder-move` 訊息與 handler（背景頁的 `moveFolderToParent` 本來就寫好了，只差沒有人叫得到）、`useVault.moveFolder`、`VaultRowMenu` 對資料夾走這條路；選擇器用 `flatten(..., excludeSubtreeOf)` 把自己整棵子樹拿掉；`disabledId` 的預設值從 `null` 改成 `undefined`（**省略與傳 `null` 是兩件事** —— 省略代表「沒有目前位置這回事」）。

**複驗**：建 `Other` 與 `Box`（`Box` 裡再放一個 `Inner`）→ 對 `Box` 按「移動到…」→ 清單只出現「最上層（停用，因為它已經在最上層）」與 `Other`，**`Inner` 與 `Box` 自己都不在清單裡** → 選 `Other` → `Box` 連同底下的 `Inner` 與書籤整棵搬過去。多選時「最上層」也確認可以選了。

### ✅ 4.（已修）「重新抓預覽圖」對首頁類與帶連接埠的網址一定失敗

`refresh-thumb.ts` 用 `tabs.query({ url })` 找「這頁現在有沒有開著」，而 match pattern 有**兩個**硬性限制，兩個都踩到了：

1. **路徑不能省略**。原本的程式碼會生出「去掉尾端斜線」的變體，`https://news.ycombinator.com/` 去掉之後是 `https://news.ycombinator.com` —— 不是合法樣式，`tabs.query` 直接丟 `Invalid url pattern`。
2. **主機不能帶連接埠**。`http://127.0.0.1:8899/` 本身就不是合法樣式 —— 這一條是修完第一條、實機複驗時才發現的：分頁明明開著，訊息卻說「沒有開啟中的分頁」。

而且**一般書籤那條路在丟例外之前已經先 `deleteThumb` 了** —— 使用者按下「重新抓預覽圖」的結果是舊圖沒了、新圖沒抓、畫面跳出一句內部錯誤訊息。

**修法：不要用 match pattern 找分頁。** 改成 `tabs.query({})` 把分頁全部拿回來，用 `isSamePage`（`shared/url.ts`，判準與縮圖鍵一致的 `normalizeUrl` 比對）自己找。`capture.ts` 早就是這樣做的，兩邊對「同一頁」的定義本來就該一樣。順帶把「分頁沒開」與「分頁開著但這頁沒有可用的封面」拆成兩句話 —— 前者的下一步是去開那個頁面，後者再開幾次也沒用（實測時就被這句話誤導過一次）。

**複驗**：把 `http://127.0.0.1:8899/`（**同時**是首頁類與帶連接埠）移進隱私空間、在分頁開啟、按「重新抓預覽圖」→「已重新抓取預覽圖。」而且封面圖當場換上去。分頁沒開時則是那句正確的「沒有開啟中的分頁…」。

### 補跑的六項複驗（2026-08-06）與新發現

四個缺陷修完之後，把當時沒覆蓋到的分支補跑完，**六項全過**：

| 項目 | 結果 |
|---|---|
| 多選同時勾**資料夾＋書籤**再「移動到…」 | ✅「已移動 2 個項目。」0 失敗，資料夾連同子樹一起搬（死結修正的資料夾分支，之前只驗過書籤分支） |
| 多選搬回「最上層」 | ✅ 兩個項目都回到最上層 |
| **一般書籤**「重新抓預覽圖」 | ✅ 帶連接埠 + 分頁開著 →「已重新抓取預覽圖。」；首頁類（`https://github.com/`）+ 分頁沒開 →「已從頁面的 og:image 重新抓取預覽圖。」。**兩種以前都會丟 `Invalid url pattern` 並先把舊縮圖刪掉** |
| 全頁瀏覽：勾選框、多選移入、資料夾「移動到…」 | ✅ 三項都可用（勾選框以前點不到；多選移入以前會撞上自己上鎖） |
| 設定頁自動上鎖夾值 | ✅ 打 `5040` 存進去變 240 |
| 關閉側邊欄會上鎖 | ✅ 但**前提是沒有其他擴充套件頁面開著**，見下面 |

順帶驗到的：`bookmarks.onCreated` 之後造訪該頁會自動擷取（開啟 `/video` 之後那筆書籤自己就有縮圖了）。

**新發現 1（已修）：批量「移動到…」之後資料夾清單不會重讀。** `vault.reload()` 只重讀書籤，所以搬走的資料夾會繼續留在畫面上的舊位置 —— 訊息說「已移動 2 個項目」，看起來卻只有書籤動了，要上鎖再解鎖才看得到正確結構（資料是對的，只是畫面騙人）。修法：`reload` 改成重讀書籤與資料夾兩者（多一次 `vault/folders` 很便宜，這個名字本來就該是「全部重讀」）。修完複驗：搬完當下畫面就正確了。**全頁瀏覽的右鍵搬資料夾沒有這個問題**，因為那條路走 `moveFolder` → `refreshAll`。

**新發現 2（行為正確，說明已補）：關閉側邊欄不一定會上鎖。** 設定頁與全頁瀏覽用的是同一個 `useVault`，各自也會開 keepalive port，所以只要那些分頁還開著，關掉側邊欄不會上鎖。以「port 斷開＝使用者不再使用隱私空間」的設計來說這是對的 —— 設定頁的說明已補上這個前提（「全頁瀏覽與這個設定頁也算『開著』」）。

**新發現 3（已修）：多選的「移動到…」選擇器不排除選取中的資料夾自己的子樹。** 右鍵那條路先修好了（`excludeSubtreeOf`），工具列這條後來補上（`VaultFolderPicker` 的 `excludeIds`，勾選中的資料夾連同子樹一起不列出）。原本的行為是選到之後被背景頁的 `isWithin` 擋下來，計為一筆沒有說明的失敗。

**另外釐清一件事：長時間閒置（約 25 分鐘）後回來仍然是上鎖的**，但那**不是**事件頁被回收 —— `about:debugging` 顯示背景指令碼「執行中」，代表是 port 斷開那條路（側邊欄文件在長時間閒置後被卸載）。心跳本身是好的：另外量過 7 分鐘 28 次心跳不中斷。

### ✅ 更小的問題（同一輪順手發現，也都修了）

- **從隱私空間分頁觸發的訊息看不到。** `moveResult` 的通知框只寫在「書籤」分頁那個分支裡（`App.tsx:447`），所以「重新抓預覽圖」「移出到…」「批量移動」在隱私空間按下去之後，訊息設進 state 卻沒有地方顯示 —— 表現成「按了完全沒反應」。切到書籤分頁才會看到那則（已經過時的）訊息。這也是上面第 4 點花了一輪才發現的原因。
- **勾選框本身點不到。** `.row__check` / `.card__check` 是**列按鈕的兄弟元素**（絕對定位疊在縮圖左上角），CSS 沒有 `pointer-events: none`，所以點在那個 20×20 的框上不會勾選 —— 而那正是最像可點的地方。點卡片其他部位才有效。修法就是補 `pointer-events: none`（它本來就是 `aria-hidden` 的純視覺元素）。
- **設定頁「自動上鎖」的 `max={240}` 沒有實際把關**：`onChange` 只檢查 `>= 1`，實測打出 5040 就存進去了。自動上鎖被無限延後是安全性方向的問題。
- **設定頁的數字輸入框連續打字會掉字**：受控 input 的 value 來自非同步 settings，快速輸入 240 實測會變成 50 或 5040，每個字之間要停一秒以上才穩。
- 通知框（`moveResult`）不會自己消失：一小時前那句「已移入 3 個書籤。」會一直跟著你，還會在切分頁時重新出現，看起來像剛發生的事。**已修**：10 秒後自動消失，關閉鈕保留（想立刻收掉）。側邊欄與全頁瀏覽都改了。

**修法與複驗**：通知框移到分頁列外面（兩個分頁都看得到，實機確認隱私空間裡的「已移動 1 個項目。」「已重新抓取預覽圖。」都看得到了）；`.row__check` / `.card__check` 加 `pointer-events: none`（實機確認直接點那個框就能勾選）；自動上鎖分鐘數在 `onChange` 裡夾成 `Math.min(240, …)`。

---

## 預覽圖判定的四個缺陷（3 修 1 延後，沒有進行中的工作）

起因是實際案例 —— 一個嵌入式影片頁反覆重抓都拿到站台 logo。追下去發現是**四個各自獨立的缺陷疊在一起**，不是單一 bug。**唯一沒修的是缺陷 3**（自動路徑抓不到防盜連的圖），優先度已降低，理由寫在下面。

**已修，並在真實站台實機確認生效**（原始案例的嵌入式影片頁現在正確取到內容封面）**：**

1. **嵌入式播放器 `src` 的封面參數沒人讀。** 播放器普遍用 `?poster=` / `?thumbnail=` 傳封面，那比 `og:image` 更可信（`og:image` 常是整站共用分享圖，而 poster 必然是這一頁這支影片的封面），因此排在宣告層之上（1050）。只看參數名稱與值的形狀，不看網域。
2. **`<img>` 與 CSS `background-image` 各給一個扁平分數（500 / 400），視覺分數算了卻沒用在最終排序上。** 結果是「頂端明顯是主體的背景封面」輸給「一千多像素以下推薦列表裡的小縮圖」。改成同池競爭，背景圖打七折，前三名映射到 500 / 480 / 460。

順帶修掉一個會讓學習永遠學不成的淘汰邏輯：`capImages` 現在**不淘汰已確認為全站共用的項目**。原本按插入順序砍最舊的，而全站共用圖每頁都出現、必然是該網域最早插入的鍵 —— 等於專門砍掉這個機制唯一想記住的結論。

**已一併補上的隱私空間 UI（同一輪的使用者需求）：** 隱私書籤的右鍵選單（`VaultRowMenu`，含新的 `vault/rename` 與 `vault/refresh-thumb`）、批量移入（`vault/import-many`）、移入確認提示改成貼著觸發點的 `Popover`。三者都只通過建置與「側邊欄不崩」的驗證，實機待測 —— 見下方表格。

實作時抽出了 `coverThumbnailFor`（`capture.ts`）：回傳縮圖但不寫入，讓隱私書籤能用同一套封面判定卻走加密寫入。**不要把那段判定複製一份到隱私空間那條路** —— 全站共用圖的降級邏輯一分岔就會開始各自漂移。

**還沒修（原案例仍可能受影響）：**

3. **自動路徑抓不到防盜連的圖，會靜默退回 logo。**（**優先度已降低**：原始案例的 CDN `icdn.123av.me` 實測沒有防盜連、也回了正確的 `content-type`，封面順利下載。所以這是個**潛在的能力落差**而不是進行中的 bug —— 等真的遇到抓不下來的站台再修。） `fetchCoverThumbnail`（自動）只做一次背景 fetch，而且**要求 `content-type` 開頭是 `image/`**；但 `image-grab.ts` 的註解自己就寫了「不少 CDN 對圖片回 `application/octet-stream`」，所以手動右鍵路徑刻意不檢查、還多了「頁面內 fetch」與「畫面裁切」兩段退路。**手動抓得到的圖，自動抓不到**，失敗後安靜地往下試到 logo（在站台自己家，一定成功）。修法：`fetchCoverThumbnail` 改用 `grabImage` 的三段策略，拿掉 content-type 硬檢查。
**缺陷 4 已修：** `fetchOgThumbnail` 現在會取出頁面宣告的**全部**預覽圖、呼叫 `noteDeclaredImages` 記錄，並把判定為全站共用的排到最後（不移除，與 `SITE_WIDE_PENALTY` 是降級而非排除的政策一致）。補抓與「頁面沒開著時的重新抓」兩條路因此都接上了學習機制。順帶修掉一個小缺口：原本只看第一個符合的選擇器，有些站台 `og:image` 是共用 logo 而 `twitter:image` 才是內容圖，那種情況永遠拿不到。

---

## M4 已完成並實機驗證

「忘記主密碼即永久遺失」現在有出口了。兩個功能都在設定頁（`about:addons` → 這個擴充套件 → 選項）。

**加密備份檔**：`src/shared/vault-backup.ts`（容器格式，純函式）+ `exportBackup` / `importBackup`（`src/background/vault.ts`）。檔案是 JSON，含加密的 payload 加上整份 `VaultMeta`（salt、KDF 參數、兩個金鑰包裹）。匯出要求先解鎖（讓使用者當場證明還記得密碼 —— 一份打不開的備份檔比沒有備份更糟）。匯入分兩條路：本機沒有隱私空間時連 KDF 參數一起採用，已有時要先解鎖再逐筆合併。**不含預覽圖**（重抓即可，放進去會讓檔案大兩三個數量級）。

**跨裝置同步**：`src/storage/vault-sync.ts`（讀寫）+ `src/background/vault-sync.ts`（拉→合併→推的協調）。預設**關閉**，必須使用者自己打開（`vaultSyncEnabled`）—— 開啟等於把加密副本交給 Mozilla 的伺服器保管，那不該由預設值代替使用者決定。

**逐筆合併是純函式**：`src/shared/vault-merge.ts`。以 `id` 為鍵、`updatedAt` 大者勝、墓碑優先於編輯、墓碑保留 30 天，合併後正規化（孤兒拉回最上層、環狀 `parentId` 打斷）。這裡是整個 M4 最容易靜默弄丟資料的地方，所以每條規則都有測試。

**修掉的資料遺失路徑：**

1. **合併會把 `payload` 換成另一個物件，而每個修改操作都握著舊的那個。** 交錯時修改落在已被丟棄的物件上，接著存檔寫出不含該修改的新 payload。最糟的是移入隱私空間：加密資料沒寫進去，原生書籤卻照樣被移除 —— 書籤兩邊都不存在，而 UI 回報成功。修法是 `src/shared/serial-queue.ts` 的序列化佇列，所有變更操作排成一列跑。
   **第一次的修法是錯的，而且錯得很有教育性**：為了讓批量操作能呼叫單筆操作，用了一個「目前在鎖裡」的旗標來允許重入。但那個旗標在持有者的**每一次 await 期間**都是 true，而它無法分辨「批量操作的巢狀呼叫」與「剛好在這時抵達的另一個無關操作」—— 後者直接繞過佇列並行執行。等於完全沒有鎖，而原本的 bug 一字不差地留著。型別檢查與當時的 87 項測試全綠，因為沒有任何測試涵蓋它。現在佇列**不可重入**，批量操作改呼叫 `*Locked` 內部函式，而且有 `tests/serial-queue.test.ts` 釘住（其中兩項會在舊實作下失敗 —— 寫測試時要確認這件事，兩個同時送出的工作連壞掉的實作也會乖乖排隊）。
2. **密文比對無法判斷「內容相同」**，因為每次加密都換 IV。原本靠比對密文決定要不要上傳，結果是兩台裝置輪流認定「雲端跟我不一樣」而互相覆蓋，每次覆蓋又觸發對方再覆蓋 —— 兩秒一輪的無盡寫入。修法是**內容指紋**（`contentTag`）。指紋**與密文一起存在 `storage.local`**（同一次 `set`）而不是從記憶體重算：重算會在「修改已套用、persist 還沒完成」的瞬間產出「舊密文配新指紋」，之後每次同步都比對出「相同」而跳過上傳 —— 那筆修改永遠傳不出去，而且兩邊都看不出異常。
3. **`storage.sync` 是逐筆傳播的**，所以「塊到了、meta 還沒到」與「meta 到了、塊還沒到齊」都是常態。原本的把關只寫在「遠端完整」那個分支裡，於是最該保守的時刻反而變成無條件覆蓋 —— 新裝置的災難還原正好落在那個時刻。存在性判斷因此不能只看 meta（`syncEnvelopePresent` 會一併看有沒有殘存的塊），完整性判斷也不能只比長度（要比整份密文的雜湊，兩代密文長度常常一樣）。
4. **先落地再驗證會把人鎖在門外**，有兩種：打錯一次密碼、或雲端那份已損毀。兩者都會讓本機從此有一份 meta，狀態變成「上鎖」，而刪除需要先解鎖、建立會說已經建立過。所以順序是：驗證密碼 → **解得開** → 才落地。
5. **刪除會被其他裝置復原**：A 刪掉隱私空間並清空雲端，B 看到「雲端沒有副本」就把自己那份推上去。修法是在 `storage.sync` 留一個刪除標記（`vaultSyncGone`），其他裝置看到就**停下來詢問**而不是自動刪本機資料。標記在下一份完整副本寫入時自動清掉，否則 A 重新建立並上傳之後 B 會永遠停在一句已經不成立的警告上。刪除也只清「salt 與本機相同、而且同步已啟用」的那份雲端副本 —— 否則一台從未開啟同步的裝置刪自己的 vault，會順手毀掉另一台裝置的雲端副本。
6. **把本機的失敗當成「遠端壞了」，會讓它變成對雲端唯一副本的無合併覆蓋。** 「遠端解不開就用本機覆蓋過去」是必要的（否則一份壞掉的遠端副本會讓這台裝置永遠停止上傳），但那個判斷必須只認解密失敗（`RemoteBlobUnreadable`）。本機寫入失敗、合併期間上鎖、IndexedDB 出錯都必須往上丟。
7. **`lockVault()` 是同步的、隨時會發生**（閒置與側邊欄關閉都會呼叫）。合併在 await 之後若不重新確認金鑰還是原來那把，就會把解密後的明文塞回 `payload` —— 金鑰已經沒了、狀態顯示「上鎖」，而書籤明文就留在記憶體裡。

### 跨裝置同步：已實機驗證 ✅

用兩個 Firefox 設定檔（同一個 Firefox 帳號、都以 `about:debugging` 臨時載入）驗過：

- 新裝置勾選同步後，設定頁正確顯示「已上鎖」而不是建立表單；觸發字串跳出的是**解鎖**畫面；輸入同一組主密碼即取得資料
- A 新增 → B 拿到
- **A 刪除 → B 那邊不會復活**（墓碑優先）
- 兩邊各自改同一筆 → 較新的勝，兩邊最後一致
- 加密、分塊、內容指紋、上傳都正確（本機與雲端的 `tag` 一致、宣告塊數與實際塊數相符）

**順手推翻了一個先前的懷疑：`about:debugging` 臨時載入的未簽署擴充套件，Firefox 確實會同步它的 `storage.sync`。** 不需要簽署才能測跨裝置。

### 備份檔：已實機驗證 ✅

匯出、還原都通過。

（「同步不會無盡迴圈」那一條列在下面救援金鑰那一節的驗證清單裡。）

---

## 救援金鑰與更改主密碼（核心已實機驗證）

原本的設計是「主密碼派生的金鑰**直接**加密資料」，那讓兩件事不可能：忘記密碼就永久遺失（備份檔用的是同一組密碼，所以有備份也沒用），以及更改主密碼等於整包重新加密。

現在中間多一層（`src/crypto/keyring.ts`）：

```
主密碼 ──PBKDF2(600k)──→ KEK(密碼) ──包裹──→ ┐
                                          ├─→ DEK ──加密──→ 書籤與縮圖
救援金鑰 ──HKDF────────→ KEK(救援) ──包裹──→ ┘
```

- **驗證器已移除。** 「解不開那個 32 bytes 的包」本身就是「密碼錯誤」的答案，而且比解整包書籤便宜。少一個欄位、少一個會與實際金鑰不同步的地方。
- **救援金鑰是 160 bit 隨機值**，Crockford base32 編成 8 組 4 字元。字母表**刻意不含 I、L、O、U** —— 前三個會與 1、0 混淆，而這串字的用途就是被抄在紙上幾個月後再打回來。輸入時大小寫、分隔符號都無所謂，`I`/`L` 自動當 `1`、`O` 當 `0`。用 HKDF 而不是 PBKDF2：高迭代次數是為了保護**低熵**的人選密碼，對 160 bit 的隨機值毫無意義。
- **救援金鑰本身也存著**（以 DEK 加密，`recoveryCodeSealed`），所以事後還能再看一次。這不削弱什麼：要解開它得先有 DEK，而有 DEK 的人本來就看得到全部內容。
- **建立時強制產生並顯示一次**，勾了「已抄下」才能繼續。做成選填的話幾乎沒有人會設，而會忘記密碼的人正好就是不會主動去設的那些人。
- **備份檔同時帶兩個包**，所以備份檔也能用救援金鑰打開。少了這一點，「忘記密碼」時備份檔一樣是廢的。
- **中介資料改動要推上雲端，而且對方要採用它。** 這裡有**兩個**各自獨立的缺口，實測時才發現第二個：
  1. 更改主密碼與重新產生救援金鑰都只換包裹、完全不動書籤，所以內容指紋不變 —— 只比指紋的話那兩個操作永遠不會被上傳（`sameMetaContent`）。
  2. 就算上傳了對方也不會用：`unlockVault` **只在本機完全沒有隱私空間時**才看雲端的中介資料，所以另一台裝置一旦有了自己的 meta 就再也不會更新它 —— 表現成「密碼改了，另一台裝置卻還在用舊密碼」。
  3. **而第一版的修法用時間戳判斷「誰的包裹比較新」，那是錯的判準。** 實測時兩台的 `metaUpdatedAt` 都等於 `createdAt`：那次改密碼是用「有 `changePassword` 但還沒有 `metaUpdatedAt`」的版本做的，`{...meta, passwordWrap}` 把舊時間戳原封不動帶了過去。於是「較新」永遠不成立，採用被擋掉，兩邊各自停在自己的包裹上，怎麼按同步都不會變 —— **而且從外面完全看不出原因**。時間戳本來就脆弱：兩台時鐘不同步、離線改的變更帶著舊時間、任何一條忘記 bump 的路徑都會讓它永久失效。

  現在解鎖那條路（`syncedMetaCandidate`）**完全不看時間戳**，判準改成「使用者剛輸入的密碼開得了雲端那份包裹嗎」—— 那是自我驗證的，開得了就證明它屬於同一個隱私空間且正是現在持有的密碼，成功才落地。背景的 `adoptRemoteMeta` 仍用時間戳（它沒有密碼可以驗證），但它現在只是加速，不再是唯一途徑。

  **診斷時的陷阱：`passwordWrap.ct` 不同不代表密碼不同。** AES-GCM 每次都用隨機 IV，同一把 DEK、同一組密碼包兩次的 ct 也完全不同。那個欄位只能判斷「這個 meta 物件是不是被原樣複製過去的」。（我就是拿它去比對而誤導了一輪。）

**「上鎖 + 忘記主密碼」的死路也一併解掉了**：新增「放棄這台裝置上的隱私空間」（`vault/forget`），**不需要先解鎖**。原本刪除要求解鎖，於是密碼忘了之後既進不去也刪不掉。那道門想擋的是「有人趁你離開時清掉資料」，但能碰到這台電腦的人本來就能直接清掉擴充套件的儲存目錄 —— 它擋住的其實只有誤觸，卻同時把真正需要出路的人關在外面。它**不動雲端副本**（這台打不開不代表別台打不開）。

### 驗證狀態

✅ **已實機驗證：**

- 建立時救援金鑰會出現，勾選後才能繼續
- 用救援金鑰解鎖，**而且小寫、去掉分隔符號照樣能開**（`normalizeRecoveryKey` 的寬鬆處理）—— 使用者是照著紙抄的，這是實際最常見的輸入方式
- 「複製」與「存成文字檔」兩顆按鈕都能動
- 更改主密碼後**救援金鑰不變**（舊的救援金鑰仍解得開）
- 重新產生救援金鑰 → 新的可用、舊的失效
- 跨裝置更改主密碼：另一台用**新**密碼進得去，用**舊**密碼被拒絕並提示「已在另一台裝置更改」

**順帶關掉一個一直懸著的假設：`about:addons` 的設定頁 iframe 裡，`navigator.clipboard` 與 `<a download>` 都正常。** 備份檔匯出也是走 `<a download>`，所以那個疑點一併解除，「顯示內容以便手動複製」那條退路只是保險，不是必要。

⬜ **刻意延後的三條**（使用者確認過可以晚點再說）：

1. 備份檔用**救援金鑰**還原（不是密碼）。純函式那一層有測試（`tests/vault-backup.test.ts` 的「忘記主密碼時，救援金鑰也打得開同一個備份檔」），缺的只是走過一次 UI。
2. 舊格式的隱私空間 → 顯示「舊格式」訊息與清掉的按鈕，而不是丟解密失敗。
3. ~~同步不會無盡迴圈~~ —— 2026-08-06 驗完，見下方表格。

### 舊密碼在另一台裝置上會立刻失效（已收緊）

**每次解鎖都跟雲端那份對一次包裹，不論本機開得了沒有。** 兩個方向：

- 本機開不了、雲端開得了 → 密碼是在另一台裝置改的，採用雲端那份，使用者用新密碼就進得來，不必等背景同步。
- 本機開得了、雲端**不**接受這組秘密 → 這組已經在別台裝置被換掉了，**拒絕**並換成雲端那份（下一次用新的就進得來）。不拒絕的話舊密碼會在這台裝置上一直有效，而改密碼的動機往往正是「舊密碼可能已洩漏」。

判準盡量不依賴時鐘：「這個秘密開不開得了雲端那份包裹」是自我驗證的。時間戳只用在第二種情況下區分「雲端較新」與「自己剛改還沒推上去」，而那時兩份內容必然不同，所以 `>=` 不會誤判成已經同步過的狀態。

**成本是每次解鎖多一次雲端讀取，但沒有多一次 KDF。** `Opener` 刻意拆成「怎麼派生 KEK」與「用哪個包裹」兩件事，讓同一把 KEK 能拿去試兩份中介資料 —— KEK 只由「秘密 + salt + KDF 參數」決定。只有在兩份的迭代次數不同時（改密碼會順便升到目前建議值）才會多派生一次。

---

## 整個資料夾進出隱私空間（2026-08-06 完成）

資料夾現在可以整棵移入、也可以整棵移出，層級原樣保留。兩個方向都實機驗證過。

**轉換規則是純函式**：`src/shared/vault-subtree.ts` 的 `planFolderImport` / `planFolderExport`，14 項測試（`tests/vault-subtree.test.ts`）。放在 shared 而不是背景頁的理由與合併／備份一樣 —— 這是整個功能最容易寫錯的地方，而寫錯的代價是整棵子樹的書籤消失；純函式才能把每條規則釘住，不必先架假的 `browser.bookmarks`。背景頁只負責 IO。

**兩個方向的順序是鏡像的，這是最要緊的一點：**

- **移入**：先把加密資料 persist，**最後才 `removeTree`**。反過來中途失敗就是整棵子樹直接消失。
- **移出**：先把原生書籤建出來，**最後才標記墓碑**。反過來中途失敗就是兩邊都沒有。

原則一句話：**任何一個瞬間，資料至少完整存在於一邊。**

其他已處理的邊界：

- **根資料夾不提供移入入口。**「書籤選單／書籤工具列／其他書籤」是 Firefox 內建的永久資料夾，`removeTree` 對它們會失敗。背景頁有 `assertImportableFolder` 擋著，但 UI 也不該讓人按下去才失敗 —— 根層那一列每一個都是永久資料夾，所以那一層不顯示鎖圖示、右鍵也沒有移入（`showingRoots`）。
- **`place:` 智慧書籤與分隔線略過**（`isPreviewableUrl`），計入 `skipped`。
- **空的子資料夾照建**，否則結構會被壓平。
- **確認畫面顯示實際筆數**：「『開發工具』（共 2 個資料夾、6 個書籤）會從 Firefox 的書籤管理員…移除。資料夾的層級會原樣保留。」
- **縮圖跟著走**：移入時逐筆 `encryptThumb`（明文那份刪掉），移出時 `decryptThumbToPlain` 還原。實測 GitHub 的封面圖一路往返都在。縮圖加密失敗不會中斷移入 —— 少一張預覽圖重抓就有，書籤沒進來才是真的損失。
- **計數講的是實際筆數**：批量移入回報「已移入 7 個書籤與 2 個資料夾」，而不是「2 個項目」。

實機驗證過的路徑：單筆資料夾（鎖圖示）、右鍵「把整個資料夾移入隱私空間」、多選勾資料夾＋書籤一起移入、右鍵「把整個資料夾移出」、以及移入→移出的完整往返（結構與縮圖都完整）。

補驗完成（2026-08-06 收尾）：

- **「移出到…」指定落點**：對隱私資料夾選「書籤選單」，子樹確實建在那底下（`書籤選單 / History測試`，2 個書籤）。
- **移入時勾「同時清除瀏覽記錄」**：造訪兩個 fixture 頁製造記錄後整個資料夾移入 →「資料夾已移入隱私空間（1 個資料夾、2 個書籤），**並清除了 2 筆瀏覽記錄**。」history 權限已授予時，確認提示裡那句「按下『移入』時會請求瀏覽記錄權限」也正確消失。

---

## M5 打磨與上架

三項照這個順序做。理由：無障礙會動到每一個選單元件（愈晚做，要改的地方愈多）；虛擬滾動是獨立的效能改善，不牽動別的功能；AMO 文案要描述**最終**的功能集合，所以放最後。

### ✅ M5-1 鍵盤操作與無障礙（已完成並實機驗證，2026-08-06）

驗收條件達成：**不碰滑鼠，從搜尋框一路走到「開啟某個書籤」「打開右鍵選單並選一項」「進出資料夾」**，側邊欄與全頁瀏覽都驗過。實機截圖在 `.test-shots/m5-*.png`。

做出來的東西：

| 檔案 | 內容 |
|---|---|
| `src/sidebar/lib/keys.ts` | `contextMenuHandlers()`：右鍵選單的唯一入口，處理「鍵盤叫出來的 `contextmenu` 沒有游標位置」 |
| `src/sidebar/lib/list-nav.ts` | `navMove()` 純索引計算＋`columnsOf()` 量欄數。側邊欄（單欄）與全頁瀏覽（網格）共用 |
| `src/sidebar/hooks/useListNav.ts` | 掛在清單容器上的 `onKeyDown`，另外負責換層之後把焦點放到新清單的第一項 |
| `src/sidebar/components/Popover.tsx` | 焦點管理：開啟時進到選單、Tab 困在裡面、方向鍵／Home／End 移動、關閉還給觸發元素 |
| `tests/list-nav.test.ts`、`tests/keyboard-entry.test.ts` | 索引計算的邊界（15 項）＋「不准直接掛 DOM contextmenu」的靜態檢查 |

鍵位：上下鍵移動、Enter 開啟、**單欄時**右鍵進資料夾／左鍵回上一層（網格的左右鍵是相鄰格子，回上一層只有 Backspace）、Home/End 到頭尾、`Menu` 鍵或 `Shift+F10` 開右鍵選單。

#### 三個只有實機才看得出來的陷阱

這三個都通過 typecheck 與 150 項測試，滑鼠也完全測不出來。

**1. `offsetTop` 量不出欄數 —— 每一列都量到 0。** `columnsOf()` 一開始用 `offsetTop` 找換行位置，結果**上下鍵完全不動**。原因是每一列都包在自己的 `.row-wrap` 裡，而那個外框是 `position: relative` ⇒ 它就是 `offsetParent` ⇒ 每一列的 `offsetTop` 都是 0 ⇒ 整份清單被判定成同一列。**要用 `getBoundingClientRect().top`。**

**2. `Shift+F10` 的 keydown 呼叫 `preventDefault()` 沒有用。** 原本在列上另外掛 keydown 接選單鍵，想用 `preventDefault()` 擋掉原生選單 —— 實測 Firefox 153 照樣跳出原生選單，**兩個選單疊在一起**（截圖 `m5-menu.png`）。改成**只掛 `contextmenu`**：選單鍵與 Shift+F10 本來就會產生這個事件，而它是唯一擋得掉原生選單的地方。座標則靠 `event.detail === 0` 判斷是鍵盤來的，改取該元素的邊界。順帶好處是滑鼠與鍵盤走同一條路，行為不可能分岔。

**3. React 的 `autoFocus` 在 Popover 換內容時不生效。** 右鍵選單切成刪除確認時 `<Popover>` **不會重新掛載**，React 依位置比對後沿用了原本那些 `<button>` 的 DOM 節點 —— 節點不是新掛載的，`autoFocus` 就被忽略。後果是刪除確認一打開焦點落在「確定刪除」上，**連按兩次 Enter 就刪掉東西**。改用 `data-autofocus` 屬性讓 `Popover` 自己去找落點（`defaultFocusIn()`），確認框才把焦點給「取消」。

#### 還沒做的無障礙項目（都不影響驗收）

- 搜尋框按下鍵直接跳進清單第一列（現在要 Tab 兩次經過「新增資料夾」）。
- 清單第一列再按上鍵回到搜尋框（現在停在原地）。
- `role="menuitem"` 目前配的是「Tab 困在選單內」而不是正規的 roving tabindex。`PreviewOptionsMenu` 依原本的判斷維持 `aria-haspopup="true"`，沒有硬套 menu 語意。

### ✅ M5-2 大量書籤的虛擬滾動（已完成並實機驗證，2026-08-07）

清單與網格都只渲染可視範圍，搜尋上限從 300 放寬到 5000。

#### 先量到的數字（3000 筆書籤的資料夾，全頁瀏覽）

| | 改之前 | 改之後 |
|---|---|---|
| 從 render 到畫上畫面 | 221～297 ms | **8 ms** |
| 同時掛載的縮圖元件 | 3000 | **32** |
| 捲下去再捲回來的縮圖讀取次數 | 452 | **84**（加了快取之後） |

**瓶頸確實在渲染，不在縮圖讀取** —— 這是 M5-2 開工前要先確認的事。判準是：3000 次
IndexedDB 讀取**一秒內就全部跑完**，而光是把 3000 張卡片畫出來就要 220 毫秒以上，
且那個數字在「完全沒有縮圖」與「縮圖都在」兩種情況下一樣（縮圖是之後才非同步補上的）。

怎麼湊出這個環境：`SEED_BULK=3000 ./scripts/ff.sh start` 會多種一個「大量書籤」
資料夾（`test-headless.sh` 裡，網域刻意輪替 37 個）。假縮圖是另外寫的一次性程式碼，
**已經刪掉**；要再做一次的話，重點是不要走 devtools console —— Firefox 的 console 會
自動補上成對的括號與引號，用 xdotool 打一段上千字元的腳本進去必定被改壞。當時的做法是
在 `gallery/main.tsx` 暫時加一個 `?seed-thumbs=3000` 的入口，直接用專案自己的
`urlKey()` 與 `putThumb()` 產生資料（順帶保證 key 的算法一定一致）。

#### 做出來的東西

| 檔案 | 內容 |
|---|---|
| `src/sidebar/lib/virtual.ts` | `windowFor()` 純函式：依已量到的列高算出要渲染哪幾列與上下留白。`columnsForWidth()` 依 `auto-fill` 規則算欄數 |
| `src/sidebar/hooks/useVirtualRows.ts` | 自己找捲動容器、監聽捲動、量測列高、`scrollToIndex`。另有 `useGridColumns` |
| `src/sidebar/lib/thumb-cache.ts` | 縮圖快取（含佔用計數，正在顯示的不准淘汰） |
| `tests/virtual.test.ts`、`tests/thumb-cache.test.ts` | 視窗計算的邊界 17 項、快取 12 項 |

**列高是量出來的，不是假設固定的**：大卡模式下封面圖採用自己的長寬比，每一列本來就
不一樣高。沒量到的列用估計值，只影響捲軸長度。

**單位是「列」不是「項目」**：側邊欄一列一個、全頁瀏覽一列 N 個，欄數收斂在呼叫端之後
兩個畫面就共用同一份計算。

#### 四個只有實機才看得出來的陷阱

**1.（最花時間的一個）只在掛載時跑一次的 layout effect，遇到條件渲染的容器會永遠失效。**
`useGridColumns` 與「找捲動容器」原本都是 `useLayoutEffect(..., [依賴很少])`，而清單容器
是條件渲染的（清單空的時候畫的是一段文字，根本沒有 `.grid`／`.list`；書籤還在載入時也
沒有）。掛載那一刻 `ref.current` 是 `null`，effect 直接 return —— 之後元素出現了也不會
有人再找一次。症狀是**欄數永遠停在 1**：畫面上排了四欄，卻只渲染一欄的量（實機上看到的是
「3000 筆的資料夾只畫得出 5 張卡片」）。修法是改成**每次 render 之後都檢查**，只有元素
真的換掉時才重掛監聽。

**2. 墊高要用 `padding`，不要用空的佔位 `<div>`。** `.list` 有 `gap`，上下各塞一個空 div
會多出兩道間距，內容比計算出來的位置多偏移幾個像素。網格更麻煩：空 div 還得跨滿整列。

**3. 撤銷 object URL 的時機。** 收到「縮圖更新了」的廣播就立刻 `revokeObjectURL()` 的話，
正在顯示它的那一列還沒重繪，畫面會短暫出現破圖。要**先留著、等新的讀進來再換掉**
（沒有人來重讀時，淘汰那一步也會撤銷，不會漏）。

**4. 快取淘汰不能碰還有人在用的項目。** 撤銷了正在顯示的 object URL 會直接變成破圖，
而且只在快取剛好裝滿時發生 —— 最難重現的那種。所以每個項目帶一個佔用計數，
`tests/thumb-cache.test.ts` 把這條性質釘住了。

#### 已知的限制

- **沒有做捲動錨定。** 已渲染過的列都量過了，所以往下捲時上方的墊高完全由實測值構成、
  位置穩定；估計值只影響視窗**下方**（也就是捲軸長度）。唯一會看到誤差的是直接跳到
  很後面（例如 `End`），那時上方是用估計值算的，之後會隨著捲動自己修正。
- **`resetKey` 要記得帶齊**：換資料夾、換搜尋字串、切密度、欄數變動都會讓列高失效，
  漏掉任何一個都會表現成「捲軸長度離譜」或「捲動時整批位移」。

### ✅ M5-3 AMO 上架（資料已齊備，2026-08-07）

所有要貼進 AMO 的東西都在 [`amo/`](amo/) 目錄，每一份都可以直接複製貼上：

| 檔案 | 對應欄位 |
|---|---|
| `amo/listing.md` | 名稱、摘要、完整描述、分類、標籤、版本說明（zh-TW 與 en-US 各一份） |
| `amo/privacy-policy.md` | Privacy Policy |
| `amo/permissions.md` | 八個權限逐一說明，附實際呼叫位置 |
| `amo/reviewer-notes.md` | 原始碼提交理由與可重現的建置步驟 |
| `amo/screenshots/` | 四張 1280×800 實機截圖 |

**`amo/README.md` 是入口**，含送審檢查清單、截圖說明文字與表單各欄位要填的值。

#### 圖示改成 PNG

原本 manifest 指向 `icons/icon.svg`，現在改成 48／96／128 三個 PNG。SVG 仍是唯一來源，
移到 `assets/icon.svg`（不再放 `public/`，否則會被打包進 dist 變成沒有人引用的檔案），
用 `./scripts/icons.sh` 產生 PNG（需要 `librsvg2-bin`）。

#### 已定案（2026-08-07 使用者決定）

- **名稱**：`書籤預覽` / `Bookmark Preview`。原本是「書籤預覽 + 隱私空間」，太長；
  隱私空間改由摘要與描述交代。
- **ID**：`bookmark-preview@andytw366.github.io`。**發布後不能再改。**
- **版本**：`1.0.0`。

#### 授權：MPL-2.0

`LICENSE` 是官方全文（373 行，從 SPDX 的 license-list-data 取回，逐字未改）。選它而不是 MIT
的理由寫在 README 的 License 那一節。

**原始碼裡沒有逐檔的授權標頭，這是刻意的。** MPL-2.0 §1.4 用「有沒有附上 Exhibit A 通知」
定義什麼是 Covered Software，看起來像是每個檔案都要加三行；但 Exhibit A 自己下一段就明文
允許把通知放在「收件者會去找的地方（例如相關目錄下的 LICENSE 檔）」。根目錄的 `LICENSE`
加上 README 的 License 那一節就滿足了，七十幾個檔案各加三行樣板是純粹的雜訊。

`package.json` 也補上了 `license` / `repository` / `homepage`。

#### 版本庫與支援網址

`https://github.com/andytw366/bookmark-preview`（issues 頁當支援網址）。兩份隱私政策的
聯絡方式、`reviewer-notes.md` 與 `package.json` 都已經指向它。

**注意：專案目錄目前還不是 git 版本庫。** 推上去之前先確認 `.gitignore` ——
現在的內容已經排除了 `node_modules/`、`dist/`、`web-ext-artifacts/`、`.test-profile/`
（118 MB）與 `.test-shots/`（23 MB）。另外這份文件裡記著測試用的主密碼與救援金鑰，
那是本機那個可拋棄 profile 的，離開 `.test-profile/` 就沒有任何意義 —— 但公開版本庫裡
看到那種字串容易被誤會，介意的話可以在推上去之前改成「見本機測試 profile」。

#### 文件語言

`permissions.md` 與 `reviewer-notes.md` **用英文寫**：那兩份唯一的讀者是 Mozilla 的
審查員。商店文案（`listing.md`）與隱私政策則中英各一份，AMO 支援分語系填。

#### 介面文案整輪精簡（同一天）

設定頁與幾個提示原本把「為什麼這樣設計」整段寫在畫面上，讀起來像文件而不是介面。
現在只留可操作的那一句，理由回到程式碼註解與 `docs/`。安全關鍵的警示（忘記主密碼救不回、
不要在新裝置另外建立）**保留原意但收緊字數**，沒有拿掉。

同步那兩段「Firefox 自己的排程約 10 分鐘一次」與「不要在新裝置按建立」實際造成過誤解，
所以是**折進 `<details>`** 而不是刪掉 —— 那是出問題時才需要讀的內容，不該長期佔版面。

#### 踩到的坑

**`&&` 串起來的指令，前一個失敗會讓後面整串不執行 —— 包括「看起來已經做完」的那一步。**
改 manifest 的那一次是 `chmod ... && python3 ...`，`chmod` 因為工作目錄被重設而失敗，
於是 manifest 根本沒被改到；但同一批指令裡後面的 `npm run build` 是獨立的一行，照樣跑完
並印出成功訊息。結果是「建置成功、但 dist 裡是舊的 manifest」，直到在 `about:addons`
看到圖示是一個空白方框才發現。**改完設定檔要回頭確認檔案內容，不能只看建置有沒有過。**

---

## 剩下的驗證（都是低風險邊角，可以邊做 M5 邊清）

| 項目 | 怎麼測 |
|---|---|
| 全頁瀏覽「關掉分頁會上鎖」 | 只開全頁瀏覽（側邊欄與設定頁都關掉）→ 解鎖 → 關掉分頁 → 重開應為上鎖 |
| 無痕視窗的縮圖 | 無痕視窗開側邊欄 → 補抓預覽圖 → 縮圖該出現（走 `thumbs/get` 那條路） |
| 跨頁面同步 | 全頁瀏覽改動 vault → 側邊欄的清單與計數要一起跟上 |
| 設定頁其餘控制項 | 觸發字串改掉後舊的失效／新的生效／清空等於停用；移出落點；黑名單；清除所有預覽圖 |
| 備份檔用**救援金鑰**還原 | 純函式層有測試，缺的是走過一次 UI |
| 舊格式隱私空間 | 應顯示「舊格式」訊息與清掉的按鈕，而不是丟解密失敗 |
| M4 配額超出 | 書籤多到超過 100 KB 時該停下並警告，本機資料不受影響 |
| M4 刪除標記 | A 刪除 → B 停下來詢問（可用 console 寫入 `vaultSyncGone` 模擬） |
| M4 salt 不同 | 偵測到並提供「以這台裝置覆蓋雲端」（可用 console 改雲端 salt 模擬） |

## 已知但還沒修（都不影響正確性）

- **單筆移入的書籤一律落在最上層** —— 沒有「移入時就指定資料夾」的選項。移入之後要自己再搬一次。
- **設定頁的「儲存空間」計數不會自動更新**：那一頁開著的時候在別的分頁擷取到新預覽圖，計數
  仍停在開啟當下的值（實測兩次：實際 1 張時顯示 0、實際 10 張時顯示 9）。按下清除仍然清得
  乾淨（背景頁那邊是權威），只是數字要重開設定頁才對。與剛修好的 `thumbs/cleared` 是同一類
  （少了通知），但影響只有一個數字，所以沒有一起修。

## 測試環境目前的狀態（`.test-profile`）

省下重新設定的時間 —— 這個 profile 已經：

- 建立隱私空間：主密碼是 `scripts/ff.sh` 的 `FF_PASSWORD` 預設值。**救援金鑰沒有記在這裡** ——
  它只對本機那個 `.test-profile/` 有意義，而公開版本庫裡出現那種字串容易被誤會成外洩。
  需要時在設定頁「再看一次救援金鑰」取得；profile 重建過就是一組新的了
- 用 `KEEP_PROFILE=1 ./scripts/ff.sh start` 才會保留這些；**不加它會整個重建**（M5-2 量測時就這樣弄丟過一次隱私空間與已授予的權限）
- **原生書籤每次啟動都會重新匯入，而且是取代不是附加。** 所以 `KEEP_PROFILE=1` 之後若沒有一起帶 `SEED_BULK`，上一輪種進去的大量書籤會整批消失（IndexedDB 裡的縮圖倒是留著）
- `SEED_BULK=3000 ./scripts/ff.sh start` 會多種一個「大量書籤」資料夾，用於量測清單效能
- **2026-08-07 第二輪重建過一次**（為了測新的快捷鍵預設值 —— 改 `suggested_key` 對既有 profile
  無效）。第三輪之後目前的狀態是：隱私空間已建立（主密碼 `FF_PASSWORD`）、自動上鎖
  **5 分鐘**（2026-08-12 從設定頁確認；先前這裡寫 240 是舊值）、
  觸發字串 `###`、**`<all_urls>` 已授予**、**「於隱私視窗中執行」已允許**、不擷取的網域是空的。
  隱私空間裡目前**沒有書籤**（清 ⬜ 的過程中都移出去了）
- **`.test-profile` 是每個工作目錄各一份，git worktree 裡沒有。** 在 worktree 裡直接
  `ff.sh start` 會建一個全新的 profile：`<all_urls>` 沒授予，於是補抓第一步就被
  `hasHostAccess` 擋掉（訊息還會誤導成「沒有可抓的書籤」）。做法是從主工作目錄複製一份
  —— 擴充套件 ID 是固定的，已授予的權限與內部 UUID 都跟著過來：

  ```bash
  cp -a /workspaces/firefox_plugin/.test-profile .test-profile
  KEEP_PROFILE=1 ./scripts/ff.sh start
  ```

  複製而不是共用：兩邊同時跑會搶同一個 profile 鎖，而且在 worktree 裡做的破壞
  （清掉所有預覽圖之類）不該回頭影響主工作目錄那一份。

---

## 已知問題與尚未驗證的部分

| 項目 | 狀態 |
|---|---|
| 右鍵「設為這個書籤的預覽圖」的三段策略（直接下載 → 頁面內下載 → 畫面裁切） | ✅ 三段都已實機驗證，但**第二段那次驗證是誤判、2026-08-12 才修好並重驗**（見「1.1.1 的待辦」缺陷 3）：判準只看了伺服器的請求記錄，而頁面內下載其實在轉換位元組時就死了。現在拿 `/hotlink` fixture 驗，判準是最後那張縮圖。下面這段是 2026-08-07 那次的做法，**對第一段與第三段仍然有效**：自製一支伺服器，三個端點各自讓不同的那一段成為第一個成功的 —— `/plain.png` 一律 200、`/referer.png` 沒有本站 Referer 就 403、`/oneshot.png` 只有第一次 200（且全部 `no-store`，否則背景頁的 fetch 會命中快取而測不到失敗）。判準看伺服器的請求記錄：階段 1 是「一個沒有 Referer 的請求 200」；階段 2 是「沒有 Referer 的 403 之後，帶正確 Referer 的 200」；**階段 3 是「兩個請求都 403 之後就沒有第三個請求了」**（畫面裁切完全不走網路）。三次都指向同一個書籤網址，所以最後留下的縮圖是紅色的 ONESHOT 那張 —— 換圖成功本身就是階段 3 有效的證據。裁切位置與 devicePixelRatio 的換算正確（縮圖剛好是那張圖，沒有夾到頁面其他部分） |
| 右鍵「重新抓預覽圖」 | ✅ 已實機驗證（走隱私書籤那條路）：分頁開著時從已渲染的 DOM 取到封面並即時換圖；分頁沒開且抓不到 og:image 時給的是正確的說明。缺陷 4 修完後複驗，含首頁類與帶連接埠的網址 |
| 設定頁（`src/options/`） | ✅ 同步、備份、主密碼與救援金鑰那幾節都已實機驗證。這一輪加上：**自動上鎖分鐘數改得動**（但 `max` 沒把關、快速打字會掉字，見上面小問題）。其他控制項（觸發字串、移出落點、黑名單、清除預覽圖）仍未逐一驗證。設定頁在 `moz-extension://<UUID>/options/index.html` 直接開就能用，不必走 `about:addons` |
| 在搜尋框輸入主密碼進入隱私空間 | ✅ 已實機驗證：觸發字串 → 密碼畫面 → 建立／解鎖都走得通（M4 測試時反覆用到） |
| 「全站共用 og:image 降級」 | ✅ 已用 fixture 實機驗證 |
| 右鍵選單的其他項目（開啟／複製／重新命名／移動／刪除） | ✅ 選單能開且項目正確；個別動作的實際效果未逐一驗證 |
| 隱私空間隱藏入口（側邊欄無痕跡） | ✅ 已實機驗證 |
| 隱私書籤的右鍵選單（`VaultRowMenu`） | ✅ 已實機驗證：在新分頁開啟、複製網址、重新命名、移動到…（書籤）、移出隱私空間、刪除都正確。**重新抓預覽圖見缺陷 4，資料夾的「移動到…」見缺陷 3** |
| 批量移入（工具列「選取」→ 勾選 → 移入） | ✅ 已實機驗證：跨兩個資料夾勾選 3 筆，計數正確、全部移入、原生書籤同步消失。「單筆失敗不中斷」只有程式碼層確認（`importManyNativeBookmarks` 逐筆 try/catch），UI 造不出那個失敗 |
| 移入確認提示貼著觸發點（`Popover` 的邊界翻轉） | ✅ 已實機驗證：長清單最後一列按鎖圖示，提示往上翻且完整可見；右鍵選單在接近底部時同樣會往上翻 |
| 上鎖時「選取」按鈕消失 | ✅ 已實機驗證（無隱私空間時工具列確實沒有這顆按鈕） |
| 隱私空間的資料夾（新增／巡覽／刪除時內容移到上一層） | ✅ 已實機驗證：在最上層與在子資料夾內都能新增（建在目前所在位置）、巡覽與麵包屑正常；**刪除非空資料夾後裡面的書籤確實出現在上一層，一筆都沒少**（確認畫面也講清楚了這件事） |
| 隱私空間的資料夾「移動到…」 | ✅ 已實機驗證（缺陷 3 修完後）：整棵子樹跟著搬，選擇器不列出自己的子孫 |
| 全頁瀏覽（`src/gallery/`） | ✅ 已實機驗證：工具列按鈕開得起來、資料夾與書籤卡片並排、麵包屑可用、小／中／大切換改變欄數（中 4 欄 → 小 6 欄） |
| 全頁瀏覽的右鍵選單（重用 `RowMenu`） | ✅ 已實機驗證：六個項目都在，且正確不顯示「移入隱私空間」 |
| 重新整理後的底部工具列 | ✅ 已實機驗證：單列不換行、溢出選單往上翻並正確標示生效中的來源、無權限時「補抓預覽圖」正確停用 |
| 多選模式的工具列（`toolbar__bar--wrap`） | ✅ 已實機驗證：側邊欄只有 240px 寬（比原本擔心的 320px 更窄），兩列都沒有溢出。書籤頁是「移動到…／移入隱私空間」、隱私空間頁是「移動到…／移出到…」，兩邊各自正確 |
| 觸發字串跳出密碼畫面（預設 `###`） | ✅ 已實機驗證：打 `###` 後搜尋框清空、跳出置中的「建立隱私空間」畫面（含警示、二次輸入、確認勾選） |
| 觸發字串跳出的是**解鎖**畫面 | ✅ 已實機驗證（在同步過來的第二台裝置上，跳出的是解鎖而非建立） |
| 已解鎖時打觸發字串直接切到隱私空間（不再跳建立畫面） | ✅ 已實機驗證：解鎖狀態下打 `###` 直接切到隱私空間分頁，沒有跳出建立畫面 |
| 批量「移動到…」其他資料夾 | ✅ 已實機驗證：全選 11 筆 → 選擇器標頭「把 11 個書籤移動到…」、巢狀資料夾清單含縮排、貼著按鈕往上展開 |
| 多選中資料夾仍可點進去 | ✅ 已實機驗證（測試時反而先被這個性質誤導：點在資料夾列上是巡覽而不是勾選） |
| 全頁瀏覽的多選與移入隱私空間 | ✅ 已實機驗證（2026-08-06 補跑）：勾選框可點、確認提示正確、「已移入 2 個書籤。」 |
| 全頁瀏覽的資料夾「移動到…」 | ✅ 已實機驗證：搬完清單立刻更新 |
| 全頁瀏覽重新設計後的上方工具列 | ✅ 已實機驗證：三列結構、`⋯` 選單與側邊欄一致（含打勾的來源、無權限時補抓停用） |
| 全頁瀏覽兩個模式的工具列一致性 | ✅ 已實機驗證：書籤模式是「書籤／隱私空間／選取／新增資料夾」，隱私空間模式多一顆「立即上鎖」；多選列在兩個模式下各自給對的動作（移入隱私空間 vs 移出到…） |
| 深色主題下資料夾 hover 不再與圖示底色融合 | ✅ 已實機驗證（hover 時圖示底色翻成 --bg，兩種狀態都看得見） |
| 一般書籤新增資料夾（側邊欄與全頁瀏覽） | ✅ 側邊欄已實機驗證表單能開；**實際建立成功與否未驗證** |
| 隱私空間的資料夾可搬動（含環狀保護） | ✅ 已實機驗證。環狀在 UI 層就先擋掉（選擇器不列出自己的子樹），背景頁的 `isWithin` 是第二道 |
| 無痕視窗的縮圖能顯示（改走 `thumbs/get` 訊息） | ✅ 已實機驗證（2026-08-07 第三輪）：`about:addons` → 詳細資訊 → 「於隱私視窗中執行」設成允許 → 無痕視窗開側邊欄 → 補抓預覽圖（9 / 21 成功）→ 有 og:image 的那幾筆確實畫出真圖。**注意沒有 og:image 的頁面本來就抓不到**，看 `/` 或 `/video` 會誤以為壞掉，要看 `/declared` 或 `/shared-a` |
| 事件頁被回收後 UI 不再假裝「已解鎖」 | ✅ 已實機驗證（而且**在這一輪反覆看到**，因為事件頁真的一直被回收 —— 見缺陷 1）：回收後分頁列消失、狀態變成上鎖，打觸發字串跳出的是解鎖畫面 |
| 勾選框疊在縮圖左上角（不再另外佔一格） | ✅ 已實機驗證 |
| 資料夾可勾選，且「點框勾選、點其餘部分巡覽」並存 | ✅ 已實機驗證（勾選書籤選單後「已選 1 個」，另一個資料夾仍可點進去） |
| 隱私空間那一頁的底部工具列（含補抓隱私書籤、多選、移動到…／移出到…） | ✅ 已實機驗證：站在隱私空間按「補抓預覽圖」抓的確實是**隱私書籤**（訊息「補抓完成：2 / 4 個書籤取得預覽圖。」，一般書籤沒被動到）。多選的兩顆動作按鈕正確；「移動到…」本身卡在缺陷 2 |
| 資料夾「點整列勾選、點 `›` 巡覽」 | ✅ 已實機驗證 |
| 隱私空間的縮圖會隨補抓／重新抓更新（`VaultThumb` 訂閱） | ✅ 已實機驗證：補抓完成的當下縮圖就換上去了（沒有重新整理），訂閱是通的 |
| 剛加入書籤就自動擷取（`bookmarks.onCreated`） | ⚠️ 掛鉤確實會觸發：把書籤移出隱私空間（＝重新建立原生書籤）之後，工具列立刻出現「剛加入的書籤沒有開啟的分頁，無法擷取。可用『補抓預覽圖』抓 og:image。」。「頁面開著時真的擷取成功」還沒測。**權限 doorhanger 點不到的問題有解**：`about:addons` →（擴充套件）→ 權限與資料 → 直接切「存取您所有網站中的資料」開關 |
| 移出的預設資料夾設定（設定頁） | ✅ 已實機驗證（2026-08-07 第三輪）：預設值（Firefox 預設：其他書籤）與自訂資料夾兩種都測過 —— 選成「開發工具」之後從隱私空間「移出隱私空間」，該資料夾確實從 6 變成 7 筆 |
| 「移出到…」（每次自己選） | ⬜ 未實機測過（選單項目存在，見隱私書籤右鍵選單那一列） |
| 切換分頁／切換全頁瀏覽的空間時自動退出多選 | ⬜ 未實機測過 |
| 設定頁改觸發字串 | ✅ 已實機驗證（2026-08-07 第三輪）三種情況都對：改成 `zzz` 後打 `###` 只是普通搜尋（0 筆結果）、打 `zzz` 跳出解鎖畫面且搜尋框清空、清空設定值後打 `###` 也只是普通搜尋。**這個欄位會掉字**（受控 input + 非同步 settings），要一個字一個字打並且中間停一下；`ctrl+a` 有時選不起來，改用 End + 逐次 BackSpace 比較可靠 |
| 全頁瀏覽進入隱私空間 | ✅ 已完整驗證（2026-08-07 第三輪補上最後一塊）：上鎖時工具列沒有「隱私空間」按鈕、解鎖後出現且切得過去；**關掉分頁會上鎖**也驗了 —— 側邊欄與設定頁都關掉、只留全頁瀏覽且解鎖中，關掉那個分頁後重開側邊欄就是上鎖狀態 |
| 跨頁面同步（全頁瀏覽改動 → 側邊欄跟上） | ✅ 已實機複驗（2026-08-07 第三輪）：側邊欄停在隱私空間分頁不動，從全頁瀏覽把一筆移出 → 側邊欄的標頭（2 → 1 個隱私書籤）與清單**同時**更新。原本的症狀（標頭 0 底下卻列著兩筆）沒有再出現 |
| **M4 匯出備份檔**（設定頁按鈕 → 檔案下載） | ✅ 已實機驗證。`about:addons` 的 iframe 裡 `<a download>` 與 `navigator.clipboard` 都正常 |
| **M4 從備份檔還原到空白裝置**（採用中介資料那條路） | ✅ 已實機驗證 |
| **M4 從備份檔合併到現有隱私空間**（要先解鎖） | ✅ 已實機驗證 |
| **M4 storage.sync 跨裝置**（兩個設定檔＋同一個 Firefox 帳號） | ✅ 已實機驗證：A 新增→B 拿到、A 刪除→B 不復活、同時改同一筆取較新；新裝置以解鎖取得而非建立 |
| **M4 同步不會無盡迴圈** | ✅ 已實機驗證（2026-08-06）：開啟同步、解鎖、**完全不碰放 10 分鐘**，t+2／t+5／t+10 三個取樣點的「雲端副本最後更新」與「上次同步」都停在同一個時間戳（7:16:59），配額也維持 2.6 KB。內容指紋擋住了重複上傳 —— 而且這次是在**事件頁全程活著**的條件下驗的（心跳修好之後才有的情境） |
| **M4 配額超出的處理** | ⬜ 未實機測過。書籤多到超過 100 KB 時該停下並警告，本機資料不受影響（要湊出那個資料量才測得到） |
| **M4 刪除標記**（A 刪除 → B 停下來詢問） | ⬜ 未實機測過（可用 console 寫入 `vaultSyncGone` 模擬） |
| **M4 salt 不同的偵測與「以這台裝置覆蓋雲端」** | ⬜ 未實機測過（可用 console 改雲端的 salt 模擬） |
| **M5-1 側邊欄鍵盤巡覽**（上下鍵、右鍵進資料夾、Backspace 回上一層、Enter 開啟） | ✅ 已實機驗證（2026-08-06）：Tab 兩次進到第一列 → 下鍵 → 右鍵進「書籤工具列」且焦點自動落在新清單第一項 → Backspace 回最上層 → Enter 真的把 MDN 載進當前分頁 |
| **M5-1 Shift+F10 開右鍵選單**（側邊欄、隱私空間、全頁瀏覽） | ✅ 已實機驗證：三處都開得起來、貼著該列／該卡片、**沒有原生選單疊上來**（修法見 M5-1 陷阱 2） |
| **M5-1 選單內的鍵盤操作**（方向鍵、Home/End、Enter、Escape 還原焦點） | ✅ 已實機驗證：End→刪除、上鍵→移動到…、Enter 換成資料夾選擇器且焦點跳過停用的「目前所在資料夾」、Escape 後焦點回到原本那一列 |
| **M5-1 刪除確認的預設焦點是「取消」** | ✅ 已實機驗證：用鍵盤按「刪除」後焦點在取消上，連按兩次 Enter 不會刪掉東西（Escape 後「Other」資料夾與 12 個隱私書籤都還在） |
| **M5-1 全頁瀏覽網格的方向鍵**（左右移格、上下跨列且維持欄位） | ✅ 已實機驗證：4 欄版面下右鍵 0→1、下鍵 1→5（同一欄），Backspace 回最上層並聚焦第一張卡片 |
| M5-1 搜尋框按下鍵直接進清單／第一列按上鍵回搜尋框 | ⬜ 沒做（Tab 走得到，不影響驗收）。見 M5-1「還沒做的無障礙項目」 |
| **M5-2 全頁瀏覽的虛擬滾動**（3000 筆） | ✅ 已實機驗證（2026-08-07）：上畫面 8 ms、同時只掛載 32 個縮圖元件；捲動內容正確銜接、捲到底剛好停在第 3000 筆 |
| **M5-2 側邊欄的虛擬滾動**（3000 筆、三種密度） | ✅ 已實機驗證：大卡／小列／純文字切換後列高重新量測，捲動正常 |
| **M5-2 虛擬化後的鍵盤巡覽** | ✅ 已實機驗證：`End` 從第 1 筆直接跳到第 3000 筆並聚焦它（跨出渲染範圍會先捲過去再聚焦） |
| **M5-2 虛擬化後的右鍵選單** | ✅ 已實機驗證：搜尋結果（3000 筆）的列按右鍵，選單正常跳出 |
| **M5-2 縮圖快取**（捲回去不閃色卡） | ✅ 已實機驗證：同一趟捲動的讀取次數從 452 降到 84，捲回去的列直接就有圖 |
| **M5-2 搜尋上限放寬**（300 → 5000） | ✅ 已實機驗證：搜尋「壓力」顯示「3000 筆結果」，不再截斷 |
| **M5-2 隱私空間清單（資料夾＋書籤合併成一份）** | ✅ 已實機驗證：側邊欄與全頁瀏覽都正確畫出「1 個資料夾 + 1 個隱私書籤」，資料夾的書籤計數正確 |
| 救援金鑰：建立時顯示、解鎖、寬鬆輸入、複製／存檔 | ✅ 已實機驗證 |
| 更改主密碼（含跨裝置：新密碼可用、舊密碼被拒） | ✅ 已實機驗證 |
| 重新產生救援金鑰（新的可用、舊的失效） | ✅ 已實機驗證 |
| 備份檔用**救援金鑰**還原 | ⬜ 刻意延後。純函式層有測試，缺的是走過一次 UI |
| 舊格式隱私空間的訊息與「放棄這台裝置上的隱私空間」 | ⬜ 刻意延後 |

| 自動上鎖：沒碰隱私空間就計時 | ✅ 已實機驗證（2026-08-07 第二輪）：1 分鐘設定下，**全程移動滑鼠讓整台電腦不閒置**，t=58 秒仍解鎖、t=65 秒已上鎖 —— 證明是新的那道計時在動作而不是 `browser.idle` |
| 自動上鎖：系統閒置 | ✅ 已實機驗證：完全不碰 345 秒後上鎖（5 分鐘預設值） |
| 關閉側邊欄上鎖（只開側邊欄時） | ✅ 已實機驗證：關掉再開，分頁列消失 |
| 關閉側邊欄**不**上鎖（全頁瀏覽開著時） | ✅ 已實機驗證，且**設計如此**（設定頁寫明「全頁瀏覽與這個設定頁也算開著」）。由計時那道收尾 |
| 側邊欄快捷鍵 | ✅ `Ctrl+Shift+Period` 已在**全新 profile** 上實機驗證兩個方向都會切換。舊的 `Ctrl+Shift+L` 也驗過是好的（撞密碼管理器才換掉）。**改 `suggested_key` 對既有 profile 無效**，見上面第 2 條 |
| 精簡過的文案：建立隱私空間的警示（`VaultGate.tsx`） | ✅ 已實機看過（240px 實際寬度）：警示讀得通、沒有斷句怪異、力道沒被削弱 |
| 精簡過的文案：移入確認（`MoveInPrompt.tsx`） | ✅ 單筆與多筆都已實機看過：勾選框那一行沒跑版；多筆是「移入 13 個項目？（共 3 個資料夾、20 個書籤）… 資料夾層級原樣保留。」加前三筆的清單與「…還有 10 個」 |
| 精簡過的文案：隱私空間空狀態（`VaultView.tsx`） | ✅ 已實機看過 |

**M5 全部完成。** 接下來是送審流程本身，而不是程式碼。

還沒清的 ⬜：全頁瀏覽「關掉分頁會上鎖」、無痕視窗的縮圖、跨頁面同步的複驗、設定頁其餘控制項（觸發字串、移出落點、黑名單、清除預覽圖）、以及 M4 那幾條刻意延後的（備份檔用救援金鑰還原、舊格式訊息、配額超出、刪除標記、salt 不同）。

**剩下的不是開發工作**：用真實的書籤重拍截圖（現在這幾張是測試 profile 的種子書籤），然後送審。

---

## 測試環境的注意事項（會反覆踩到）

容器沒有圖形介面，用 Xvfb + xdotool 操作。**操作一律走 `./scripts/ff.sh`**（2026-08-05 新增），不要自己拼 xdotool / import / convert：

```bash
./scripts/serve-fixture.sh    # 另一個 shell：封面擷取用的測試站
./scripts/ff.sh start         # 背景啟動 Xvfb + Firefox（會等到視窗出現）
./scripts/ff.sh click 120 220 type '###' wait 2 sidebar gate   # 指令可以串接
```

子指令與座標速查表在 `.claude/skills/firefox-e2e/SKILL.md`，完整說明在腳本開頭的註解。截圖存在 `.test-shots/`。常用的兩個捷徑：`trigger`（點搜尋框並輸入觸發字串）與 `unlock`（trigger + 打密碼 + Enter，預設 `testpass1234`）。

`KEEP_PROFILE=1 ./scripts/ff.sh start` 會保留 profile（已授予的權限與隱私空間都留著），**但原生書籤每次啟動都會被重新匯入一次**（`test-headless.sh` 每次都重寫 `bookmarks.html` 並開啟 `importBookmarksHTML`）—— 所以「移入隱私空間之後書籤數少了幾筆」這種狀態不會跟著保留，重啟後又是完整的 20 筆。保留 profile 時也會多出「想開啟先前的分頁？」提示列，那會把整個側邊欄往下推約 50px，先把它關掉再抓座標。

累積下來的坑：

1. **Firefox 會隨著啟動它的那個 Bash 指令一起被回收。** 造訪頁面與截圖必須寫在**同一個指令**裡，分兩次呼叫的話第二次會發現 Firefox 已經死了。長流程要拉 `timeout`（預設 120 秒不夠）。
   **但如果工具支援「背景執行」就不必這樣綁**：2026-08-05 那一輪把 `./scripts/test-headless.sh` 丟到背景跑，Firefox 就活過了整場 session，後續每個 `xdotool` / `import` 都能各自一條指令。互動式驗證這樣做省事非常多。
   （進程名是 `firefox-bin` 不是 `firefox`，`pgrep -x firefox` 查不到，用 `pgrep -x firefox-bin` 或 `xdotool search --name "Mozilla Firefox"`。）
2. **無法點擊 Firefox 的彈出面板（XUL popup）。** 權限 doorhanger、擴充套件面板、齒輪選單的合成點擊都不會生效。改走 `about:addons` 的內嵌頁面（那是一般網頁內容，點得到）。
3. **`about:addons` 權限頁的開關順序會隨 manifest 變動。** 加了 `history` 選用權限後「取得瀏覽紀錄」插到第一個，把「存取您所有網站中的資料」推到 y≈535。改動權限後要先截圖確認座標。
4. **側邊欄的座標會因為通知列而整體位移。** 已在測試 profile 關掉當機還原提示，但書籤工具列出現時仍會下移約 32px。
5. **不要用 `pkill -f firefox`** —— 腳本自己的路徑含 "firefox"，會自殺。用 `pkill -x firefox`。
6. 依賴：Firefox 用官方 tarball（Ubuntu 的 apt 版是 snap 轉接包，容器裡起不來），需 `MOZ_DISABLE_CONTENT_SANDBOX=1`。
7. ~~隱私空間會在測試中途自己上鎖~~ —— 缺陷 1 修好之後不會了（心跳每 15 秒推一次閒置計時器）。**如果它又開始自己鎖，第一個要懷疑的就是心跳斷了。**
   **但現在多了一個要注意的**：自動上鎖以「距離上次操作隱私空間」計時，而 `xdotool` 的合成
   輸入不會被算成隱私空間的活動（活動只在隱私空間那一頁前景時才回報）。所以站在書籤分頁慢慢
   做別的事，隱私空間會照設定的分鐘數鎖掉。測試 profile 因此把 `autoLockMinutes` 設成 240。
13. **測自動上鎖時，「設定完」與「開始測」之間不能有空檔。** 把分鐘數改小之後若隔了幾分鐘才
    開始（例如中途去讀截圖、改程式碼），那段空檔本身就會讓系統閒置而先觸發上鎖 —— 拿到的
    資料裡「一開始就已經是上鎖」，看起來像在測的那條路生效了。整段流程要寫成一條指令跑完。
8. **想手動讓事件頁不被回收：`about:debugging` → 該擴充套件 →「檢測」把 DevTools toolbox 掛上去。** Firefox 會在 console 明說它因此不終止事件頁。副作用是那個 toolbox 是**總在最上層**的浮動面板，會蓋住其他分頁的內容（沒有視窗管理員，關掉「總是顯示在最上層」也 restack 不了）—— 要看被蓋住的區域就得先關掉 toolbox。
   `extensions.eventPages.enabled = false` **沒有用**：實測設成 false 並重新載入擴充套件之後，`about:debugging` 的背景指令碼照樣變「已停止」。那個偏好設定管不到 MV3。
9. **背景頁的 console 很好用，而且點得到**（它是 `about:devtools-toolbox` 分頁內容，不是 XUL 彈出面板）。掛 listener 觀察 `browser.idle.onStateChanged`、`runtime.onConnect` 這類事件比從 UI 猜快得多。**但要先確認 console 右下角的 context 下拉選單指的是 `_generated_background_page.html`** —— 預設可能指到側邊欄或全頁瀏覽，在錯的 context 掛 listener 會什麼都收不到（我就白跑了一輪）。背景頁被回收時那一項會從清單裡消失，只剩 `Web Extension Fallback Document`，這本身就是個好用的判斷訊號。
10. **`<all_urls>` 權限不必碰 doorhanger**：`about:addons` → 擴充套件 → 該套件 → 「權限與資料」分頁 → 切「存取您所有網站中的資料」的開關（授予後擴充套件會自己 `runtime.reload()`）。
11. **勾選框點不到**（見上面的小問題）—— 自動化點擊要點卡片本體，不要點左上角那個框，否則會以為「勾選壞了」。
12. **確認提示裡的核取方塊一勾一取消會改變版面高度**（那行「按下『移入』時會請求瀏覽記錄權限。」會消失），按鈕位置跟著上移約 22px。取消勾選之後要重新截圖定位，照舊座標點下去會落在 popover 外面而把它關掉。
14. **要搜尋書籤時搜網址，不要打中文。** `searchTree` 連網址一起比對，所以搜 `8899` 就是
    全部 11 筆本地 fixture。`xdotool type` 打 CJK 不可靠，能用 ASCII 就用 ASCII。
15. **第一次開設定頁會跳 Firefox 內建的翻譯彈窗**（「試用保護隱私的 Firefox 翻譯功能」），
    蓋在頁面中央約 y=100～390，先按「取消」。它是一般的內容彈窗，點得到。
16. **連續驗好幾個 fixture 頁之後，`/embed` 與 `/declared` 的判定會自己翻掉。**
    fixture 之間**共用同一批圖檔**（`cover.png` 同時是 `/declared` 的 og:image 與
    `/embed` 的 poster 參數），而「同一張圖在同一網域的兩頁以上出現過就是全站共用圖」
    是會學習的 —— 逛過幾頁之後 `cover.png` 就被降級到 logo 之下，`/embed` 於是顯示
    `SITE LOGO`。**那不是缺陷**（2026-08-12 為此追了很久）。每一輪驗證前先按設定頁的
    「重置全站共用圖判定」；按完 `/embed` 立刻恢復成 `COVER`。
17. **背景頁 console 的 context 預設就是錯的。** 2026-08-12 實測：從 `about:debugging` →
    檢測開起來的 toolbox，主控台預設指到 `/sidebar/index.html`，不是背景頁。最快的確認
    方式是先跑 `location.pathname`（比翻右下角那個下拉選單快，而且不會看錯）。
18. **`browser.tabs.query({ url })` 的 url 是 match pattern，不能帶連接埠。**
    `http://127.0.0.1:8899/hotlink` 查不到任何東西（安靜地回空陣列）。要找本地 fixture 的
    分頁就 `query({})` 再自己比對 —— `refresh-thumb.ts` 的 `findOpenTab` 就是這樣做的。
19. **驗證「快取／訂閱」這類東西時，要讓目標那幾列真的卸載。** 虛擬滾動只掛載看得到的
    幾列，所以「捲到底再捲回來」與「離開搜尋」是兩件不同的事：前者仍留在同一份清單裡。
    最乾淨的做法是清掉搜尋回到**最上層**——那裡只有兩個資料夾，一列書籤都沒有。

20. **要讀寫擴充套件的狀態，用 WebDriver BiDi 比在 DevTools 主控台打字快得多**（2026-10-16 D 期）：
    `FF_REMOTE_PORT=9222 ./scripts/ff.sh start` 開遠端協定，然後用網址列打開設定頁
    （`moz-extension://<UUID>/options/index.html`；**BiDi 自己不准導覽到 moz-extension:**，所以要用 `ff.sh key ctrl+t type … key Return`），
    再連 `ws://127.0.0.1:9222/session` → `session.new` → `browsingContext.getTree` 找那個分頁 → `script.evaluate`（`awaitPromise: true`）。
    在設定頁裡 `browser.storage.*`、`browser.bookmarks.*` 都能用，送訊息給背景頁是
    `browser.runtime.sendMessage({ channel: 'request', kind, payload })`（回 `{ ok, data | error }`），收廣播就掛 `runtime.onMessage`。
    **每次都要 `session.end`**，否則下一次 `session.new` 會得到「Maximum number of active sessions」，只能重開 Firefox。
    D 期用的腳本（約 60 行 node，Node 22 內建 WebSocket）沒有放進版本庫。

**驗證封面排序不必載入擴充套件。** 要改 `cover.ts` 的評分時，走擴充套件那條路很貴（得先在 `about:addons` 授予 `<all_urls>`，而權限彈出面板點不到）。改用這個方式快得多：

- `cover.ts` **沒有任何 import**，所以 `npx esbuild src/background/cover.ts --format=esm` 就是一支自足的模組（注意輸入檔已是 `.ts`，不要再加 `--loader=ts`，會報錯）。
- 在轉譯輸出後面接一段程式碼，呼叫 `collectCoverCandidates()` 並把結果 POST 回一支臨時 node 伺服器；該伺服器提供 `tests/fixtures/site/` 並在每個 HTML 回應的 `</head>` 前注入這支 module script。
- 用一般的 Firefox（不載入 dist）開那個網址，候選清單與分數就會印在伺服器的 stdout。真實版面配置、真實 `getBoundingClientRect`，但完全不必碰權限。
- **要等 `load` 事件後再多留一拍**（實測 900ms 夠）：`scoreVisual` 依賴 `naturalWidth`，圖片載入完成前那是 0，太早跑會什麼都選不到。
- 注意**嵌入的 iframe 也會執行被注入的 script**（`/player` 會自己回報一次空清單），計算「預期收到幾份結果」時要把它算進去。

---

## 不要重蹈的覆轍（都是實測換來的）

- **直接 grep profile 驗不出「有沒有以明文寫到 IndexedDB」**：Firefox 把 IndexedDB 的值用 snappy 壓過，
  明文寫進去的字串（實測：原生書籤的群組名稱）grep 也找不到。用 `./scripts/idb-grep.py <字串…>` 解壓之後再找，
  而且**一定要放一個明知是明文的對照組**，對照組找得到才算數。（2026-10-07）
- **算「新成員要排在哪」要用加入之前的成員資格**：群組顯示在第一個成員的位置，先記下新成員再算順序，
  新成員就成了第一個成員，整組跟著跳到它原本的地方。（2026-10-07，隱私空間實機抓到）
- **`bookmarks.move` 的 `index` 在 Firefox 是「移除後」的最終位置**（2026-10-07 實測，Firefox 153）：index 0 的書籤
  `move` 到錨點的 index 2，結果落在錨點**後面**；要放在錨點前面得傳 `錨點 index - 1`（同資料夾往後移時）。
  Chrome 是「移除前」。`src/background/bookmark-order.ts` 照 Firefox 的語意算，搬完再讀回來核對一次。
- **Firefox 在 HTML5 拖拽進行中照樣送 `mousemove`**（Linux／Xvfb 實測）。拿「拖完之後的第一個 mousemove」當
  「拖拽已結束」的訊號，結果是拖拽一開始狀態就被清掉、dragover 全部被忽略。殘留狀態改用 `pointerdown` 與視窗層級的
  `drop` 收。
- **`web-ext run` 在 `dist/` 重建之後會重新載入頁面，但背景頁可能還在跑舊的程式碼**（2026-10-07：改了背景頁、
  `npm run build`、F5 全頁瀏覽，背景頁的回應還是舊版的）。動到 `src/background/` 之後**一律 `ff.sh stop` 再 `start`**，
  否則會花時間追一個根本沒載入的修改。
- **把書籤卡片拖到分頁列開出的新分頁，過一下子會搶走焦點**，接下來依座標的點擊全部落在那個網頁上。拖完分頁列
  要先切回原分頁再繼續。
- **Linux 上的 Firefox 不把滑鼠側鍵（X 的 8/9 鍵）交給網頁內容**，連 `mousedown` 都沒有 —— 它直接變成瀏覽器的「上一頁」，
  導覽的是目前的分頁（游標停在側邊欄上按也一樣）。要「側鍵＝上一層」只能靠 `history`，側邊欄沒有歷史就做不到。（2026-10-07）
- **Firefox 的「上一頁」會跳過沒有使用者互動就 `pushState` 的項目**（`browser.navigation.requireUserInteraction`）。
  探針頁在載入時 push 一筆，按上一頁直接越過它回到前一個網址。全頁瀏覽的 push 都在點擊／按鍵處理裡，所以沒事；
  **之後若在 effect 或計時器裡 push，上一頁會像壞掉一樣跳過那幾筆**。（2026-10-07）
- **驗「隱私資訊有沒有寫到磁碟」直接看 session restore 的檔案**：`./scripts/session-entries.py --grep <資料夾名>`
  列出每個分頁的歷史項目（網址＋state）並回報整份檔案有沒有那個字串。Firefox 約 15 秒寫一次，操作完要等一下。
  第 2、3 期的拖拽 `dataTransfer` 與群組名稱也可以這樣驗。（2026-10-07）
- **`tabs.captureTab` 在 Firefox 153 已不存在**，型別定義還留著，執行期丟 `is not a function`。用 `tabs.captureVisibleTab`。
- **`captureVisibleTab` 的可用性由字面上的 `<all_urls>` 決定**，改用等價的 `*://*/*` 會讓它永遠不出現，即使權限已授予、即使重啟瀏覽器。
- **WebExtension 的 API 表面是依「context 建立時已授予的權限」計算的。** 選用權限授予後不會補進已建立的 API 物件，必須 `runtime.reload()`。`src/background/capture.ts` 的 `startPermissionWatcher` 已處理 `<all_urls>` 與 `history` 兩者。
- **`fetch` 的 `referrer` 選項在擴充套件裡會被丟掉** —— 無法自行設定跨來源 Referer，所以防盜連擋不掉。這是 `src/background/image-grab.ts` 要三段策略的原因。**推論：背景頁那次 fetch 永遠帶不到 Referer**，所以 `cover-grab.ts` 也不要再設那個選項（設了只會讓下一個人以為防盜連已經處理了）。
- **注入到頁面裡跑的程式不要碰位元組。** `executeScript({ func })` 那段程式跨在 Xray 邊界上，`String.fromCharCode(...bytes.subarray(…))` 這種展開需要取得迭代器，Firefox 會丟 `Permission denied to access property "constructor"`。編碼交給瀏覽器（`FileReader.readAsDataURL`），回傳字串。**這個失敗完全安靜**：請求成功、伺服器回 200，位元組卻回不來，`catch` 把它變成「這張圖抓不到」。第二段策略就這樣壞了很久（2026-08-12 才發現）。
- **驗「跨界的資料有沒有回來」時，判準不能落在網路層。** 當初驗證頁面內下載只看伺服器的請求記錄（403 之後一個 200），那只證明請求成功。判準要落在**最後那張縮圖是哪一張** —— 否則後面還有退路的策略會替壞掉的那一段掩護（畫面裁切的結果與原圖幾乎一樣，看起來就像成功了）。
- **MV3 事件頁閒置約 30 秒就卸載**，記憶體中的金鑰會跟著消失。port 斷開後要留寬限期（1.5 秒）才上鎖，否則每次重新渲染都會誤觸上鎖。
  **「開著一條 port 就能讓事件頁保持存活」是錯的**（2026-08-05 實測，Firefox 153）：port 連著、側邊欄開著、隱私空間解鎖中，事件頁照樣在 30～50 秒後被終止，Firefox 自己在 console 說它「判定閒置且可終止」。**存活要靠定期活動** —— 現在是 UI 每 15 秒送一則 port 訊息，背景頁那邊有一個什麼都不做的 `onMessage` listener（**收到訊息這件事本身就是目的；沒有人聽的話 Firefox 不會為它喚醒任何東西，別把那個空 listener 當成沒用的程式碼刪掉**）。port 本身保留它可靠的那個用途：斷開時 UI 去重問狀態。
- **分辨「事件頁被回收」與「自己決定上鎖」：看 `port.onDisconnect` 有沒有觸發。** 被回收的話 port 一定會斷；閒置自動上鎖則是背景頁還活著、自己呼叫 `lockVault()`。少了這個判準，兩者在畫面上長得一模一樣（分頁列消失），很容易把預設 5 分鐘的自動上鎖誤判成 keepalive 壞掉 —— 複驗時就發生過。
- **孤兒縮圖清理在隱私空間上鎖時必須跳過**，否則會把隱私書籤的縮圖全部當孤兒刪掉（`src/background/maintenance.ts`）。
- **註解裡不要寫萬用網址樣式**（含 star-slash），會提早關閉區塊註解。用行註解。
- **全站共用圖的學習，計數單位是「同網域下有幾個不同的頁面網址宣告過這張圖」，不是「抓過幾次」。** 對同一頁反覆重抓永遠不會讓計數前進（`pages.includes(page)` 直接擋掉），所以「重抓幾次看看」對這個機制完全無效 —— 要另一個**不同頁面**被擷取過。
- **無痕視窗的擴充套件頁面拿到的是另一個、空的 IndexedDB。** 側邊欄「直接讀 IndexedDB 省掉序列化」那個最佳化在無痕視窗永遠讀到 undefined —— 縮圖確實抓到並寫進背景頁那一份了，畫面卻只有色卡，看起來像抓取失敗。隱私書籤反而正常，因為那條路本來就是向背景頁索取位元組。現在 `useThumb` 只在 `browser.extension.inIncognitoContext` 時改走 `thumbs/get` 訊息，一般視窗維持快路徑。**任何「兩個 context 共用同一個儲存」的假設都要記得無痕是例外。**
- **`normalizeUrl` 不准放寬。** 它同時是縮圖的鍵（`urlKey`），放寬一次就等於全體使用者的
  預覽圖一次全部對不上 —— 圖還在 IndexedDB 裡，只是誰也找不到。要放寬的是**比對**
  （`shared/url-match.ts`），而且配上之後一律用**書籤自己的**網址算鍵。
- **轉址要在頁面的脈絡裡問，背景頁問到的是另一個答案。** `https://poedb.tw/` 帶著 cookie
  停在 `/tw/`，無 cookie 的背景請求得到 `/us/`。這與「防盜連的圖只有在頁面裡抓得到」
  是同一件事的兩個面：**背景頁沒有使用者的身分。**
- **廣播的接收端要和「被作廢的那份狀態」同一層，不要放在元件的 `useEffect` 裡。**
  「每一條寫入或刪除縮圖的路徑都必須廣播」這條規則只做了一半 —— 廣播發了，但接收端
  跟著元件生死，模組層的快取於是留著過期答案（1.1.1 缺陷 1）。判準很簡單：**被作廢的
  狀態活多久，訂閱就要活多久。** 模組層的狀態就在模組層訂閱一次、不解除。
- **「機制是通的」不等於「它問的問題是對的」。** 自動上鎖的 `browser.idle` 監聽器一直都正常
  觸發（實測放 345 秒就鎖了），所以很容易得到「上鎖沒壞」的結論。但 `browser.idle` 問的是
  「整台電腦有沒有鍵鼠輸入」，而使用者要的是「有沒有在用隱私空間」—— 人還在用電腦時前者永遠
  不成立，於是功能在**最常見的使用情境下等於不存在**。診斷這類回報時，先分清楚「觸發條件沒
  發生」與「觸發之後沒作用」，前者的修法是換條件，不是去修監聽器。
- **改 `suggested_key` 對已經安裝過的 profile 沒有作用。** Firefox 在第一次安裝時把快捷鍵記進
  profile，之後改 manifest 不會更新它。測新按鍵一定要用全新的 profile，否則你看到的是「舊鍵
  還在動、新鍵沒反應」—— 與「新鍵無效」完全一樣的表現。
- **快捷鍵撞到別的擴充套件時 Firefox 完全不出聲。** 兩個擴充套件要同一個組合時，先註冊的那個
  拿到，另一個靜靜地什麼都不會發生。所以挑預設值要避開熱門組合（`Ctrl+Shift+L` 是好幾個密碼
  管理器的預設自動填入鍵），而且文件要寫清楚怎麼自己改鍵。
- **MV3 事件頁被卸載時金鑰無聲消失，沒有任何廣播。** 那條路沒有程式碼跑得到，所以 UI 會一直顯示「已解鎖」而實際上早就鎖了（移不進隱私空間，但畫面看起來正常）。修法是三道：keepalive port 的 `onDisconnect` 重新問狀態（那是唯一可靠的「背景頁還活著嗎」訊號）、`visibilitychange` / `focus` 時重新問（補上瀏覽器被系統暫停的情況）、以及觸發字串進入隱私空間前一律問一次權威狀態而不信快取。
- **通知框也要跟著畫面走，否則等於沒有回報。** `moveResult` 只渲染在「書籤」分頁那個分支裡，於是所有從隱私空間分頁觸發的訊息（重新抓預覽圖的結果、移出的結果、批量移動的錯誤）都設進了 state 卻沒有地方顯示 —— 使用者看到的是「按了完全沒反應」。這與下面那條「廣播了不代表畫面會更新」是同一類錯誤的第三種變形：**訊息產生了，但顯示它的元件不在使用者當下看得到的那半邊**。
- **「可以點的東西」與「看起來可以點的東西」要是同一個。** 勾選框（`.row__check` / `.card__check`）是列按鈕的**兄弟元素**、絕對定位疊在縮圖左上角，又沒有 `pointer-events: none` —— 結果是點那個框沒有任何反應，得點卡片其他部位才會勾選。純視覺的疊加元素一律要讓點擊穿透過去。
- **廣播了不代表畫面會更新 —— 接收端也得訂閱。** `VaultThumb` 當初只在掛載時取一次縮圖、沒有訂閱 `thumbs/updated`，所以隱私空間的補抓與「重新抓預覽圖」都確實寫進去也廣播了，畫面卻永遠停在舊圖，看起來像抓取失敗。一般書籤那邊由 `useThumb` 訂閱，這條路漏掉了（已修）。縮圖鍵的格式也移到 `shared/url.ts` 的 `vaultThumbKey`，避免兩端各自寫死 `vault:` 前綴而靜默失效。
- **「記憶體裡的一份快取」也算一個接收端。** 縮圖有兩層：IndexedDB 與 `lib/thumb-cache.ts`。
  設定頁的「清除所有預覽圖」清掉了前者卻沒有通知後者，於是開著的側邊欄繼續顯示已經不存在的
  圖，使用者按了清除卻看不出任何變化。**一次清空不能用逐一 `thumbs/updated` 代替**（那會是
  幾千則訊息），要另一則 `thumbs/cleared`。加快取的時候要順手想一遍「有哪些路徑會讓底層資料
  失效」，不是只有更新那一條。
- **每一條寫入或刪除縮圖的路徑都必須 `broadcast('thumbs/updated', { key })`。** 漏掉的表現非常誤導：圖確實抓到並寫進 IndexedDB 了，訊息也說成功，但畫面停在舊圖 —— 看起來像「抓取壞了」，其實是通知漏了。`refresh-thumb.ts` 的 og 退路就漏了這一行（已修）。`useThumb` 在 key 還沒算出來時收到廣播會一律重讀，寧可多讀一次也不要漏掉。
- **`type="password"` 的輸入框不能包在 `<form>` 裡。** 表單送出會觸發 Firefox 的「要儲存密碼嗎？」提示 —— 對搜尋框兼隱私空間入口來說，那既在畫面上洩漏、又會把主密碼存進密碼管理員。`SearchBar` 與全頁瀏覽的搜尋框都改用 `onKeyDown` 處理 Enter，沒有表單就沒有送出事件。
- **側邊欄與全頁瀏覽的重疊功能要共用元件，不要各寫一份。** 全頁瀏覽原本整組缺了「預覽圖來源 / 補抓 / 進度與診斷那一行」，因為它自己刻了一套頂部工具列。現在共用 `PreviewOptionsMenu` 與 `useBackfill`，「兩邊功能不能有缺少」變成結構上的保證而不是靠記得同步。
- **同一列要服務兩個模式時，先把「目前模式的狀態與動作」收斂成同一組值**（`activeSelecting` / `activeSelectedCount` / `selectionActions`），不要在每個按鈕裡各寫一次三元運算 —— 那正是兩個模式的工具列會長得不一樣的成因。
- **書籤頁與隱私空間頁共用同一個 `Toolbar`，所以「這個動作作用在哪一邊」必須是參數而不是寫死。** 補抓原本固定送 `thumbs/backfill`，於是站在隱私空間按下去只會去抓一般書籤 —— 表現成「按了沒反應」。現在用 `backfillKind` 決定；多選的動作也用 `selectionActions` 以資料傳入，因為兩邊要的動作不同。
- **隱私空間的資料夾與原生書籤資料夾是兩套 id，不能混用。** 所以有兩個選擇器元件（`FolderPicker` / `VaultFolderPicker`），不是同一個加參數。
- **`VaultGate` 只處理 `locked`，其他狀態一律落到「建立」表單。** 所以在解鎖狀態下把它叫出來會跳出「建立隱私空間」。呼叫端要自己先判斷 `status === 'unlocked'` 並改成直接切到隱私空間（`App` 與 `Gallery` 的觸發字串處理都這樣做）。
- **搜尋框裡的縮排用的是不斷行空白（U+00A0）而不是普通空格**（`FolderPicker` 之前在 `RowMenu` 裡的那段）。改那幾行時字串比對會莫名對不上，要注意。
- **主密碼不要打進搜尋框。** 搜尋框是明文顯示的，旁邊的人直接讀得到；密碼外洩不可挽回，比「被人知道有隱私空間」嚴重得多。現在改成觸發字串跳出獨立的密碼畫面，密碼全程不進入搜尋狀態。
- **`vault/changed` 廣播抵達時要一併重讀清單，不能只 `setState`。** 否則另一個頁面（全頁瀏覽）改動 vault 之後，這個頁面只有計數會變，清單停在舊資料 —— 症狀是「標頭寫 0 個隱私書籤，底下卻列著兩筆」。也**不能**改成讓 keepalive 的 effect 依賴整個 state 物件來達成：每則廣播都是新物件，那會讓 port 反覆斷開重連，背景頁在空隙看到連線數歸零就上鎖。
- **`sidebarAction.toggle()` 那條路已經放棄**，改用 Firefox 內建的 `commands._execute_sidebar_action`（現在的預設是 `Ctrl+Shift+Period`）。`Alt+Shift+*` 會撞到 Linux 的 GTK 選單助記鍵；`Ctrl+Shift+L` 則會撞到密碼管理器。
- **模組層的 `payload` 一旦會被「換掉」（而不是只被改內容），每一個握著它的操作都變成潛在的資料遺失。** 合併會產生全新的物件；同時進行的修改操作握著舊的那份，改完之後存檔寫出的是不含該修改的新 payload。移入隱私空間那條路最嚴重：加密資料沒落地，原生書籤卻已經被移除。**判斷法則是「這個函式有沒有在 await 之間持有 payload 或其中的某筆記錄」**，有就必須進 `exclusive` 佇列。
- **「批量操作要呼叫 `*Locked`」這條規則漏一個地方就會靜默卡死整個佇列。** `moveManyToFolder` 就是漏掉的那一個（2026-08-05 才發現）：它在 `exclusive` 裡呼叫了會自己取鎖的 `moveFolderToParent` 與 `moveBookmarkToFolder`，內外互等。表現是「按了沒反應」，而且**之後每一個 vault 寫入都跟著失效**，直到背景頁重啟 —— 從畫面上完全看不出發生了什麼。新增任何 `exclusive` 函式時要順手檢查：它有沒有被另一個 `exclusive` 函式呼叫？（一條 grep 就能查完，值得在改動 `vault.ts` 之後跑一次。）
- **「可重入的鎖」在這裡是個陷阱。** 為了讓批量操作呼叫單筆操作而加一個「目前在鎖裡」的旗標，聽起來合理，實際上完全不互斥：那個旗標在持有者的每一次 await 期間都是 true，而它分辨不出「巢狀呼叫」與「剛好在這時抵達的無關操作」。正確做法是鎖不可重入，批量操作呼叫不取鎖的 `*Locked` 內部函式。**而且這種鎖一定要有測試** —— 壞掉的版本通過型別檢查與當時全部 87 項測試，因為沒有一項測到它。測試要讓第二個工作在第一個**已經開始跑之後**才送出，兩個同時送出的話連壞掉的實作也會乖乖排隊。
- **「跟資料一起存」勝過「用的時候重算」。** 同步的內容指紋一度是需要時從記憶體的 payload 重算，而密文是另外讀的 —— 兩者只要有一瞬間不同步（修改已套用但 persist 還沒完成、或 persist 失敗），就會上傳「舊密文配新指紋」。之後每次同步都比對出「相同」而跳過上傳，那筆修改永遠傳不出去，兩邊還都顯示正常。改成與密文寫在同一次 `storage.local.set` 裡，這個窗口就不存在了。
- **`lockVault()` 是同步的，而且隨時會發生**（閒置偵測與側邊欄關閉都會呼叫它）。任何在 await 之後才寫回 `payload` 的程式碼都必須重新確認金鑰還是原來那把，否則會在上鎖後把明文塞回記憶體 —— 狀態顯示「上鎖」，書籤明文卻還在。
- **不能用密文判斷「兩邊內容是否相同」。** 每次 `seal` 都用新的 IV，同一份資料每次加密出來的位元組都不同。用密文比對決定「要不要上傳」的後果是兩台裝置無止盡地互相覆蓋（每次覆蓋又觸發對方再覆蓋）。要另外算一個與加密無關的**內容指紋**，而且它必須與陣列順序無關 —— 合併是用 Map 收斂的，兩台裝置的順序不會一致。
- **`storage.sync` 是逐筆傳播的，所以「中介資料到了、資料塊還沒到齊」是常態。** 任何「遠端有東西時要小心」的把關都必須涵蓋這個狀態，不能只寫在「遠端完整」那個分支裡 —— 否則最該保守的時刻（新裝置正在接收唯一的一份副本）反而變成無條件覆蓋。而且**只比長度擋不住新舊塊混雜**（兩代密文長度常常一樣），要放整份的雜湊。
- **`storage.onChanged` 對「移除」也會觸發，而 `newValue` 是 undefined。** 沒有特別處理的話，「移除雲端副本」會立刻被自己的移除事件觸發一次同步、把副本原封不動地推回去 —— 使用者按了移除、訊息說成功，東西還在。
- **「先落地、後驗證」會把使用者鎖在門外。** 換裝置第一次解鎖時若先把雲端副本寫進本機再驗證密碼，打錯一次就讓本機從此有一份 meta：狀態變成「上鎖」，而刪除要先解鎖、建立說已經建立過。順序必須是先驗證再落地。
- **清空遠端之前要先確認新的那份放得進去。** 「清空 → 上傳 → 因為超過配額而失敗」的結果是兩邊都沒有副本，而使用者按下那顆按鈕的處境往往正是「資料很多」。
- **刪除整個隱私空間必須在雲端留下標記，否則其他裝置會把它推回來。** 標記只讓其他裝置停下來詢問 —— 遠端的一個旗標不該有權銷毀本機資料。標記要帶寫入者的 deviceId，否則刪除的那台裝置日後重建時會被自己的標記擋住。
- **背景頁在背景改動的狀態，UI 只能靠廣播知道。** 自動同步會改動錯誤訊息與時間戳，少了 `vault/sync-changed` 廣播的話，一次失敗的自動同步在畫面上與「還沒同步過」一模一樣。這是「廣播了不代表畫面會更新」的反方向：接收端訂閱了，但沒有人廣播。
- **「什麼都沒做」不可以回報成「完成」。** 同步在上鎖、還沒建立隱私空間、遠端傳輸中這幾種情況下都會安靜地什麼都不做。一律顯示「同步完成」會讓使用者以為資料已經上去了 —— 那正是最不能誤導的一件事。所以 `syncVault` 回傳的是結果種類，訊息由它決定。

---

## 使用者已表達的偏好

- 預覽圖要**內容封面**（漫畫／影片封面），不是網頁截圖 —— 已實作為預設，且封面不裁切。
- 通用解優先於個別站台特例。目前判定完全不看網域，這個性質要保持。
- 隱私空間要**隱密**，不能有顯眼的入口 —— 預設 `vaultEntry: 'hidden'`。
- 書籤列要有原生書籤欄該有的右鍵操作。
- **新功能每一期都要讓書籤與隱私空間兩邊都能用**（2026-10-07），不接受「先做書籤、隱私空間之後補」。
- 群組就是 tag，一個書籤只能有一個；拖拽排序要改到 Firefox 原生順序（2026-10-07，見「下一個版本」那節）。
