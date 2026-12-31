# ez99小遊戲

復古遊戲入口網站風格的手機網頁遊戲。非官方粉絲創作，內容純屬虛構，不營利。

打開 `index.html` 就能玩，不需要安裝或編譯。

## 要改東西時

| 想改什麼 | 改哪裡 |
| --- | --- |
| 任何文字、台詞 | `js/text.js` |
| 換成自己的圖 | 把圖放進 `assets/`，在 `assets/manifest.js` 填上路徑 |
| 單一遊戲的玩法 | `js/games/` 裡對應的檔案 |
| 首頁、維修、管理員、劇情進度 | `js/main.js` |
| 音樂音效 | `js/audio.js` |

目前的美術（`js/art.js`）和音樂都是程式產生的暫用版本。

## 換裝遊戲的照片

`assets/dress/item1`～`item12` 是右邊格子的 1:1 照片，`look1`～`look12` 是按下後左邊顯示的 3:4 照片，號碼相同的是一組。要加一組，把檔案登記在 `assets/manifest.js`，再改 `js/games/dress.js` 最上面的 `N`。

## 測試

網址最後加上 `#test`，首頁右下角會出現「測試」選單，可以直接跳到任何階段或重置進度。

企劃內容在 `docs/plan.html`。

## 字體

俐方體 11 號（Cubic 11），採 SIL Open Font License 1.1：https://github.com/ACh-K/Cubic-11

更新任何 js 或 css 後，要把 `index.html` 裡所有 `?v=` 後面的數字換成新的，玩家的瀏覽器才會抓新版。
