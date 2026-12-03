# fonts

`allseto-*.woff2`：**cjkFonts 全瀨體 v1.11**，由網站擁有者提供，已轉成網頁用的 woff2，並只保留繁體中文常用字（Big5 範圍）、英數與標點。

- `allseto-preview.woff2`：只有「記帳幫手 0123456789全瀨體」幾個字，給「設定 → 字體」的預覽用（幾 KB）。
- `allseto-1.woff2`：常用字加本站用到的字（約 2.5MB）；`allseto-2.woff2`：罕用字（約 3.4MB，輸入罕見字才會載入）。`allseto.css` 用 unicode-range 讓瀏覽器只下載畫面上用得到的那一份。
- 只有選了「全瀨體」才會載入 `allseto.css`。

授權：全瀨體字型檔本身沒有附授權文字，請以字型來源網站（cjkFonts）公告的授權條款為準，再決定是否繼續公開放在這個 repo。

## 隨峰體（The Peak Font Beta V0.102）

- 作者：阿坤（cjkFonts，https://cjkfonts.io），授權：**SIL Open Font License 1.1**（字型檔內有寫）。
- `thepeak-preview.woff2`：「設定 → 字體」預覽用（約 10KB）。
- `thepeak-1.woff2`：本站畫面用到的字、英數、標點（約 0.6MB），預設字體，開頁就會載入。
- `thepeak-2.woff2`：其他常用字（約 3MB），記帳項目等畫面上出現這些字才會載入。`thepeak.css` 用 unicode-range 分流。
- 字型沒有的字，會自動用思源黑體補。

## 馬路口圓體（Maruko Gothic CJK TC Medium）

- 來源：https://github.com/max32002/maruko-gothic（max32002，Zen Maru Gothic 的補字計畫，補了約 3 萬多個繁體中文字），授權：**SIL Open Font License 1.1**（授權全文在 `OFL-maruko-gothic.txt`）。
- 取代了原本的「粗黑體」。轉成 woff2，並只保留繁體中文常用字（Big5）、英數、標點。
- `maruko-preview.woff2`：預覽卡片用（約 10KB）；`maruko-1.woff2`：常用字加本站用字（約 2.2MB）；`maruko-2.woff2`：罕用字（約 3.2MB，輸入罕見字才會載入）；`maruko.css` 用 unicode-range 分流。選了這個字體才會載入。

## 朱雀仿宋（Zhuque Fangsong, technical preview 0.212）

- 作者：TrionesType／JadeFoci，授權：**SIL Open Font License 1.1**（字型檔內有寫）。取代了原本的「粉圓體」。
- `zhuque-preview.woff2`：預覽卡片用（約 7KB）；`zhuque-1.woff2`：常用字加本站用字（約 2.3MB）；`zhuque-2.woff2`：次常用字（約 1.1MB，畫面出現這些字才載入）；`zhuque.css` 用 unicode-range 分流。選了這個字體才會載入。
- 字型沒有的字（例如「暱」），會自動用思源黑體補。
