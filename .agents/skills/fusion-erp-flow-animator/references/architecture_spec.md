# UIレイアウト・SVGアニメーション・CSS設計リファレンス

本リファレンスは、Oracle Fusion ERP 26D の業務データフローを可視化する Web アプリケーション（`index.html`, `styles.css`, `app.js`）の標準アーキテクチャを定義する。参照実装として、単一シナリオ型は [AR_RECON](../../../AR_RECON/index.html)、マルチケース型は [LA](../../../LA/index.html) / [FA](../../../FA/index.html) を基準とする。

---

## 1. ディレクトリおよびファイル構成

新規モジュール `<MOD_DIR>` をプロジェクトルート直下に作成する場合の標準構成：

```text
<WORKSPACE>/<MOD_DIR>/
├── index.html                           # 画面骨格・ポータルサブナビ・タイムライン・SVG・インスペクタ・モーダル
├── styles.css                           # ステータス色・パルス/破線アニメーション・レスポンシブレイアウト
├── data.js                              # AFF/CCID/DOMAINS/TABLES/RELATIONS/STEPS(or CASES)/computeStateAtStep
├── app.js                               # SVG描画・粒子アニメーション・自動再生・差分表示・フィルタ・モーダル制御
├── generate_excel.py                    # data.js を Node.js 評価して Excel を生成するスクリプト
└── FusionERP_26D_<MOD_DIR>_DataFlow.xlsx # 生成された同期 Excel ブック
```

---

## 2. 画面セクション構成（`index.html`）

上から順に以下の領域を配置する。

1. **ポータルサブナビゲーション（`.portal-subnav`）**
   - 左側：`../index.html` への「🏠 メインページへ戻る」ボタン（`.psnav-home`）
   - 右側（`.psnav-pager`）：「◀ 前のページ」「`N / Total：モジュール名`（`.psnav-pos`）」「次のページ ▶」
2. **アプリケーションヘッダ（`.app-header`）**
   - 左側：`.brand-badge`（`Oracle Fusion ERP Financials 26D (OEDMF準拠)`）、`<h1>` タイトル、`.header-sub`（対象テーブル数・AFF 9軸構成・代表伝票番号と金額サマリ）
   - 右側（`.header-actions`）：
     - （マルチケース型など入門解説が必要な場合）業務プロセス解説モーダルボタン
     - `🧾 AFF 9セグメント体系` モーダルボタン（`#btn-aff-modal`）
     - `🔗 ER結合関係一覧` モーダルボタン（`#btn-er-modal`）
     - `📊 Excelダウンロード (.xlsx)` ダウンロードリンク（`.btn-excel`）
     - `📖 26D OEDMF公式 ↗` 外部リンク（`https://docs.oracle.com/en/cloud/saas/financials/26d/oedmf/index.html`）
3. **（マルチケース型のみ）業務入門ガイド帯 ＆ ケース切替バー**
   - 折り畳み可能な業務プロセス入門カード帯（`#btn-toggle-guide` で開閉）
   - ケース切替タブ（`.case-tab-btn`、`data-case="<CASE_ID>"`）＋ URLクエリ `?case=<CASE_ID>` での初期選択対応＋ケース要約バナー（`#case-summary-banner`）
4. **スティッキー・タイムラインバー（`.timeline-bar`, `position: sticky; top: 0`）**
   - 再生コントロール：`⏮` (`#btn-first`), `◀ 前へ` (`#btn-prev`), `▶ 自動再生` / `⏸ 一時停止` (`#btn-play`), `次へ ▶` (`#btn-next`), `⏭` (`#btn-last`)
   - 再生速度セレクト（`#speed-select`）：`4500`（ゆっくり 4.5秒）/ `2800`（標準 2.8秒、デフォルト）/ `1500`（速い 1.5秒）
   - ステップピル一覧（`#step-pills`）：各ステップへ直接ジャンプ可能
5. **カラー凡例・バッジ凡例バー（`.legend-bar`）**
   - ノード状態凡例：新規登録 `INSERT`（緑 `#16a34a`）/ 更新 `UPDATE`（橙 `#ea580c`）/ 参照 `READ`（青 `#0284c7`）/ 作成済 `EXISTING`（グレー `#64748b`）/ 未作成 `NOT_CREATED`（破線 `#cbd5e1`）
   - カラム役割バッジ：`PK` / `FK` / `FLAG` / `AMT`
6. **メインステージ（`.main-stage`: 2カラムグリッド）**
   - 左（`.diagram-panel`）：リアルタイム・テーブル連携アニメーション図（`<svg id="flow-svg" viewBox="0 0 1560 1040">` または大規模時 `0 0 1820 1080`）、全体表示リセット（`#btn-fit-svg`）、現在ステップ表示（`#svg-step-indicator`）
   - 右（`.info-panel`）：
     - ステップヘッダカード（`#info-step-code`, `#info-step-date`, `#info-step-title`, `#info-step-subtitle`）
     - `📝 プロセス解説`（`#info-description`）
     - `🚩 このステップで更新・設定される状態・フラグ`（`#info-flag-changes`）
     - `📒 会計仕訳・SLA/GL残高インパクト（AFF 9セグメント）`（`#info-journal-preview`）
7. **下段：全テーブル・全項目データインスペクタ（`.inspector-section`）**
   - 切替タブ：`⚡ このステップで更新・注目されたテーブル`（デフォルト `changed`） / `📚 全テーブル網羅表示`（`all`）
   - フィルタ：ドメインドロップダウン（`#domain-filter`）、フリーワード検索（`#table-search`：テーブル名・カラム名・値対象）、`CCIDにAFF 9セグメント併記` トグル（`#chk-show-aff`、デフォルトON）
   - 図ノードクリック時の選択バナー（`#selected-banner`＋選択解除ボタン `#btn-clear-selection`）
   - テーブルカード群（`#tables-container`）：各テーブル行の差分（緑行 INSERT / 橙ハイライトセルに `旧値 → 新値` インライン表示）
8. **モーダル群（`.modal`）**
   - `aff-modal`：AFF 9セグメント表 ＋ CCID一覧表
   - `er-modal`：全テーブル間 PK/FK 結合関係（`RELATIONS`）一覧表
   - （必要時）業務プロセス解説モーダル

---

## 3. SVGアニメーション描画仕様（`app.js` ＆ `styles.css`）

### 3.1 ノード状態とCSSアニメーション
`styles.css` に以下のステートクラスと `@keyframes` を必ず定義する。

- `.svg-node.state-inserted rect.node-box`: 塗り `#dcfce7`, 枠 `#16a34a`, `stroke-width: 2.4`, `animation: pulseGreen 1.8s infinite;`
- `.svg-node.state-updated rect.node-box`: 塗り `#ffedd5`, 枠 `#ea580c`, `stroke-width: 2.4`, `animation: pulseOrange 1.8s infinite;`
- `.svg-node.state-referenced rect.node-box`: 塗り `#e0f2fe`, 枠 `#0284c7`, `stroke-width: 2;`
- `.svg-node.state-existing rect.node-box`: 塗り `#ffffff`, 枠 `#64748b`, `stroke-width: 1.2;`
- `.svg-node.state-not_created`: `opacity: 0.42;`、枠 `#cbd5e1`、`stroke-dasharray: 4 2;`
- `.svg-node.selected rect.node-box`: 枠 `#be123c !important; stroke-width: 3.2 !important;`

### 3.2 エッジ（結合線）と粒子フローアニメーション
- 非アクティブエッジ：`<path d="..." fill="none" stroke="#cbd5e1" stroke-width="1.15" marker-end="url(#arrow-base)" opacity="0.7"/>`
- アクティブエッジ：
  1. ベジェ曲線（同一列付近 `Math.abs(x1 - x2) < 20` の場合は2次ベジェ `Q` で右へ膨らませ、それ以外は3次ベジェ `C` で滑らかに接続）
  2. `.flow-edge-active`（`stroke-dasharray: 7 4; animation: dashFlow 1.2s linear infinite;`）＋種別クラス（`.flow-edge-insert` 緑 / `.flow-edge-update` 橙 / `.flow-edge-ref` 青）
  3. データの流れを視覚化する移動粒子：
     ```xml
     <circle r="4.2" fill="#ea580c" stroke="#fff" stroke-width="1.2">
       <animateMotion dur="1.7s" repeatCount="indefinite" path="${dPath}"/>
     </circle>
     ```
  4. 中間点付近にステップフローピル（黒背景 `#0f172a`・金枠 `#f59e0b`・ラベル文字 `#fde68a`）を描画し、`idx` の偶奇で上下オフセットをつけて重なりを軽減する。

### 3.3 SVGテキストのはみ出し防止（必須品質対策）
`estSvgTextWidth`（半角 `0.62〜0.65 * fontSize`、全角 `1.06 * fontSize`）と `fitSvgText`（幅超過時はフォント縮小または `…` 省略）を使用し、さらに各ノードに `<clipPath>` を設定してテーブル名・日本語名がノード矩形からはみ出さないように制御する。全角名称が欠けないよう `w` は十分に確保する（目安 `w >= 210〜260`）。
