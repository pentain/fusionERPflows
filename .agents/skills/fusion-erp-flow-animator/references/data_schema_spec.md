# `data.js` 厳密データスキーマ仕様リファレンス

`data.js` は **Webアニメーション (`app.js`)** と **Excel出力 (`generate_excel.py`)** の双方から参照される単一データソース（Single Source of Truth）である。末尾で必ず **Browser グローバル（`window.Fusion<Mod>`）** と **Node.js CommonJS（`module.exports`）** の両方をエクスポートすること。

```javascript
if (typeof window !== 'undefined') {
  window.Fusion<MOD> = { ... };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ... };
}
```

---

## 1. 共通マスター定義

### 1.1 `AFF_SEGMENTS`（会計フレックスフィールド 9セグメント）
必ず **9セグメント** で定義する。第2セグメント名はユーザー指示に合わせ「部門」または「コストセンター」で統一する。

- 構成順：`会社 (SEGMENT1)` - `部門/コストセンター (SEGMENT2)` - `勘定科目 (SEGMENT3)` - `補助科目 (SEGMENT4)` - `税コード (SEGMENT5)` - `管理コード (SEGMENT6)` - `備考1 (SEGMENT7)` - `備考2 (SEGMENT8)` - `備考3 (SEGMENT9)`

### 1.2 `CCID_LIST`（代表勘定組合せマスタ）
- `CODE_COMBINATION_ID`（または `ccid`）、9セグメント連結文字列（`CONCAT` / `concat`）、`NAME`（`name`）、`ACCOUNT_TYPE`（`ASSET` / `LIABILITY` / `EQUITY` / `REVENUE` / `EXPENSE`）を保持する。
- トランザクション・XLA・GLで登場するすべての `CODE_COMBINATION_ID`（または `*_CCID`）は必ず `CCID_LIST` に定義し、インスペクタおよび仕訳プレビューで9軸展開表示できるようにする。

### 1.3 `DOMAINS`（SVGドメイン領域定義）
原則として左から右へ業務データの流れ（マスタ → トランザクション → 会計/決済連携 → SLA → GL）に沿った **A〜Fの6ドメイン構成** とする。

- `viewBox` 標準サイズ：
  - 単一シナリオ型：`0 0 1560 1040`（`AR_RECON` 準拠）
  - 大規模マルチケース型：`0 0 1820 1080`（`LA` 準拠）
- 各ドメインオブジェクトの必須プロパティ：`id`, `label`, `x`, `y`, `w`, `h`, `color`, `bg`, `border`
- **座標余白ルール**：各ドメインの上部ヘッダバーは高さ `28px` のため、ドメイン内の先頭テーブルの `y` 座標は必ず `domain.y + 36` 以上に設定し、下端 `table.y + table.h` は `domain.y + domain.h - 8` 以内に収めること。

---

## 2. パターン別スキーマ仕様

ヒアリングで確定したシナリオ構成に応じて、以下の2パターンのいずれかを選択する。

### パターンA：単一シナリオ深掘り型（`AR_RECON` / `AP_STD` 型）
1つの業務シナリオ（例：黒伝→赤伝→0円入金相殺、標準AP請求→支払→Void→再支払）を深く追跡する場合に採用する。

- **`DOMAINS`**: 配列 `[{ id, label, x, y, w, h, color, bg, border }, ...]`
- **`TABLES`**: 配列
  ```javascript
  {
    id: 'RA_CUSTOMER_TRX_ALL',
    name: 'RA_CUSTOMER_TRX_ALL',
    jpName: 'AR請求書ヘッダ',
    domain: 'AR_TXN',
    pk: ['CUSTOMER_TRX_ID'],
    fks: ['BILL_TO_CUSTOMER_ID'],
    pos: { x: 422, y: 52, w: 206, h: 46 },
    description: '...',
    columns: [
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'pk', desc: '...' },
      { name: 'COMPLETE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '...' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '...' }
    ]
  }
  ```
- **`RELATIONS`**: `[{ id, from, to, label, joinCondition }, ...]`（ERモーダル表示用にも `joinCondition` を持たせる）
- **`TABLE_RECORDS`**: `{ [tableId]: [{ createdAtStep: 0, data: {...}, updates: { [stepIdx]: { COL: newVal } } }] }`
- **`STEPS`**: 配列
  ```javascript
  {
    id: 0,
    code: 'STEP 0',
    shortTitle: 'マスタ事前準備',
    title: 'ステップ0：...',
    subTitle: '...',
    dateLabel: '2026-11-01',
    description: ['段落1', '段落2'],
    flagChanges: [{ table, key, column, before, after, note }],
    journalPreview: [],
    activeTables: { inserted: [], updated: [], referenced: [] },
    flowEdges: [{ from, to, label, type: 'insert' | 'update' | 'ref' }]
  }
  ```
- **`computeStateAtStep(stepIndex)`**: `{ step: stepMeta, tablesState }` を返す。

### パターンB：マルチケース切替型（`LA` / `FA` / `DENSAI` 型）
複数バリエーション（例：新規登録・契約修正・中途解約・収益転貸）を切り替えて比較する場合に採用する。

- **（任意）プロセス入門ガイド定数**（例：`LA_PROCESS_GUIDE`）：業務初心者向けに①〜⑥の流れを説明する配列
- **`DOMAINS`**: マップ `{ [domainId]: { id, label, x, y, w, h, color, bg, border } }`
- **`TABLES`**: マップ
  ```javascript
  TABLES.FLA_LEASES_ALL = {
    id: 'FLA_LEASES_ALL',
    name: 'FLA_LEASES_ALL',
    jpName: 'リース契約ヘッダ',
    domain: 'LA_CONTRACT_SCHEDULE',
    x: 324, y: 244, w: 280, h: 48,
    pk: 'LEASE_ID',
    fks: ['ORG_ID', 'LESSOR_PARTY_ID'],
    desc: '...',
    keyCols: [
      { name: 'LEASE_ID', type: 'NUMBER(18)', role: 'PK', desc: '...' },
      { name: 'LEASE_STATUS_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: '...' }
    ]
  };
  ```
- **`RELATIONS`**: `[{ id: 'R1', from: '...', to: '...', label: 'PK=FK条件', cases: ['ALL'] }, ...]`（`cases` に `'ALL'` または対象 `caseId` の配列を指定）
- **`CASES`**: マップ
  ```javascript
  CASES.LA_BOOK_AP_ACCRUAL = {
    id: 'LA_BOOK_AP_ACCRUAL',
    shortLabel: '...',
    title: '...',
    summary: '...',
    badgeColor: '#0e7490',
    steps: [
      {
        code: 'STEP 0',
        date: '2026-04-01',
        title: '...',
        subtitle: '...',
        description: ['...'],
        focusTables: ['XLE_ENTITY_PROFILES', ...],
        activeRelIds: ['R1', ...],
        flows: [{ from: '...', to: '...', label: '...' }]
      }
    ]
  };
  ```
- **`computeStateAtStep(caseId, stepIndex)`**: `{ state }` を返す（`state` は `{ [tableId]: [ rowObj, ... ] }`）。`app.js` 側の `analyzeStepDiff(caseId, stepIndex)` が前ステップと `pk` ベースで自動比較し、`inserted` / `updated` / `referenced` / `existing` / `not_created` およびセル変更差分を自動計算する。

---

## 3. 整合性・会計バランス設計ルール（必須）

1. **主キー（PK）の単調一意性**:
   マルチケース型では `analyzeStepDiff` が `pk` の結合キーで前後ステップの行を対応付けるため、同一レコードの更新時に PK カラム値を変更してはならない。
2. **複式簿記・SLA/GL 完全一致**:
   - 各イベント単位および `XLA_AE_LINES` / `GL_JE_LINES` の全行合計において、必ず **借方合計（`ACCOUNTED_DR`）＝ 貸方合計（`ACCOUNTED_CR`）** を一致させる。
   - `GL_BALANCES` は `BEGIN_BALANCE_DR - BEGIN_BALANCE_CR + PERIOD_NET_DR - PERIOD_NET_CR = END_BALANCE` とし、全勘定合算の純残高（`SUM(DR) - SUM(CR)`）が 0 になること。
3. **26D OEDMF 実在テーブル・カラム準拠**:
   - すべてのテーブル名（例：`AP_INVOICES_ALL`, `RA_CUSTOMER_TRX_ALL`, `FLA_LEASES_ALL`, `FA_ADDITIONS_B`, `XLA_AE_LINES`, `GL_JE_LINES`, `GL_BALANCES` 等）とカラム名は 26D OEDMF 公式仕様に実在するもののみを用いる。
   - 同一業務の明細IDと会計配賦リンク（`XLA_DISTRIBUTION_LINKS.SOURCE_DISTRIBUTION_ID_NUM_1` 等）および `GL_IMPORT_REFERENCES.GL_SL_LINK_ID` を整合させ、ドリルダウン関係を追跡可能にする。
