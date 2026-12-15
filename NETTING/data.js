/**
 * Oracle Fusion ERP Financials 26D (OEDMF準拠)
 * AP/AR相殺（ネッティング ＆ AR入金活動相殺）データフロー定義
 * CASE 1: 標準ネッティング（AP/AR Netting: JE_NET_*）による自動相殺 (NETTING_STD)
 * CASE 2: AR入金活動（0円入金＋Receivables Activity）＆ APクリアリング支払による相殺 (AR_ACTIVITY_OFFSET)
 * 準拠: https://docs.oracle.com/en/cloud/saas/financials/26d/oedmf/index.html
 */

const AFF_SEGMENTS = [
  { idx: 1, col: 'SEGMENT1', name: '会社', codeExample: '10', desc: '法的エンティティ・企業コード（10=株式会社テスト商事）' },
  { idx: 2, col: 'SEGMENT2', name: '部門', codeExample: '0000 / 1000 / 2000', desc: '部門（0000=全社共通, 1000=営業部, 2000=購買部）' },
  { idx: 3, col: 'SEGMENT3', name: '勘定科目', codeExample: '11310 / 11910 / 21110', desc: '自然勘定（11310=売掛金, 11910=AP/AR相殺クリアリング, 21110=買掛金, 41110=売上高, 51110=仕入高）' },
  { idx: 4, col: 'SEGMENT4', name: '補助科目', codeExample: '000', desc: '補助内訳コード（000=共通）' },
  { idx: 5, col: 'SEGMENT5', name: '税コード', codeExample: 'T00 / T10', desc: '税区分（T00=対象外, T10=消費税標準10%）' },
  { idx: 6, col: 'SEGMENT6', name: '管理コード', codeExample: 'C00 / NET', desc: '管理コード（C00=一般取引, NET=AP/AR相殺管理）' },
  { idx: 7, col: 'SEGMENT7', name: '備考1', codeExample: '000', desc: '拡張セグメント1' },
  { idx: 8, col: 'SEGMENT8', name: '備考2', codeExample: '000', desc: '拡張セグメント2' },
  { idx: 9, col: 'SEGMENT9', name: '備考3', codeExample: '000', desc: '拡張セグメント3' }
];

const CCID_LIST = {
  1001: { ccid: 1001, concat: '10-0000-11110-000-T00-C00-000-000-000', name: '普通預金（みずほ銀行・本店）', type: 'ASSET' },
  1110: { ccid: 1110, concat: '10-1000-11310-000-T00-C00-000-000-000', name: '売掛金（営業部）', type: 'ASSET' },
  1190: { ccid: 1190, concat: '10-0000-11910-000-T00-NET-000-000-000', name: 'AP/AR相殺クリアリング（ネッティング仮勘定）', type: 'ASSET' },
  1501: { ccid: 1501, concat: '10-0000-15110-000-T10-C00-000-000-000', name: '仮払消費税（標準10%）', type: 'ASSET' },
  2101: { ccid: 2101, concat: '10-2000-21110-000-T00-C00-000-000-000', name: '買掛金（購買部）', type: 'LIABILITY' },
  2150: { ccid: 2150, concat: '10-0000-21510-000-T00-C00-000-000-000', name: '仮受金（未消込入金 UNAPP）', type: 'LIABILITY' },
  2501: { ccid: 2501, concat: '10-0000-25110-000-T10-C00-000-000-000', name: '仮受消費税（標準10%）', type: 'LIABILITY' },
  4101: { ccid: 4101, concat: '10-1000-41110-000-T10-C00-000-000-000', name: '売上高（標準10%）', type: 'REVENUE' },
  5101: { ccid: 5101, concat: '10-2000-51110-000-T10-C00-000-000-000', name: '仕入高（標準10%）', type: 'EXPENSE' }
};

// AP/AR相殺の業務入門ガイド（6大ポイント）
const NETTING_PROCESS_GUIDE = [
  {
    no: 1,
    title: '① 同一取引先の債権・債務',
    badge: 'TCA 顧客×仕入先',
    meaning: '顧客（AR）かつ仕入先（AP）である同一取引先に対し、売掛金と買掛金が同時に発生した際、現金のやり取りを省いて同額を相殺する業務です。',
    tables: 'HZ_PARTIES / HZ_CUST_ACCOUNTS / POZ_SUPPLIERS',
    example: '株式会社アルファ商事：売掛 1,100,000円 vs 買掛 550,000円 → 550,000円を相殺。'
  },
  {
    no: 2,
    title: '② パターン1：標準ネッティング機能',
    badge: 'JE_NET_* 自動統制',
    meaning: 'Oracle Fusion標準の「顧客およびサプライヤ残高ネッティング」を使い、契約マスタに基づき対象AP/ARを一括抽出して自動決済します（26DはJE_NET_*表を使用）。',
    tables: 'JE_NET_AGREEMENTS / JE_NET_BATCHES / JE_NET_AP_INVS / JE_NET_AR_TXNS',
    example: 'ネッティング決済実行だけでAP支払とAR入金消込が自動同時生成され、IDも相互記録。'
  },
  {
    no: 3,
    title: '③ パターン2：AR入金活動＋AP手動支払',
    badge: '0円入金＋ACTIVITY',
    meaning: 'ネッティング契約を使わず、AR側で0円入金を作成し「売掛管理活動(Receivables Activity)」でマイナス適用して相殺仮勘定へ振替、AP側で同額のクリアリング支払を行います。',
    tables: 'AR_RECEIVABLES_TRX_ALL / AR_CASH_RECEIPTS_ALL(0円) / AR_RECEIVABLE_APPLICATIONS_ALL(ACTIVITY)',
    example: 'AR: 0円入金に請求書+55万＆活動-55万を適用 / AP: 相殺クリアリング口座で55万支払。'
  },
  {
    no: 4,
    title: '④ 相殺クリアリング仮勘定の均衡',
    badge: 'CCID 1190 残高0検証',
    meaning: '両パターンとも「AP/AR相殺クリアリング勘定（11910）」を中継します。AR側が借方55万円、AP側が貸方55万円を計上し、GL上で必ず純残高0円になります。',
    tables: 'CE_BANK_ACCOUNTS(NETTING_ACCT_FLAG) / AR_RECEIVABLES_TRX_ALL',
    example: 'AR借方 550,000 − AP貸方 550,000 ＝ 相殺クリアリング期末残高 0円。'
  },
  {
    no: 5,
    title: '⑤ 一部相殺による残高管理',
    badge: 'AP完済 / AR残高残存',
    meaning: 'AR(110万円) ＞ AP(55万円) のため、小さい方の55万円が相殺額となります。AP請求書は全額決済(残高0)となり、AR請求書は一部消込で55万円が未回収残高として残ります。',
    tables: 'AP_PAYMENT_SCHEDULES_ALL(0) / AR_PAYMENT_SCHEDULES_ALL(550,000)',
    example: 'AP: PAYMENT_STATUS_FLAG=Y / AR: STATUS=OP, AMOUNT_DUE_REMAINING=550,000。'
  },
  {
    no: 6,
    title: '⑥ SLA会計作成 ＆ GL残高確定',
    badge: 'AP:200 / AR:222 → GL',
    meaning: 'AP・AR双方のイベントをSLA(XLA)で仕訳化しGLへ転記します。パターン1・2は途中の業務テーブルは異なりますが、最終的なGL期末残高は1円単位で完全一致します。',
    tables: 'XLA_TRANSACTION_ENTITIES / XLA_AE_LINES / GL_JE_LINES / GL_BALANCES',
    example: '売掛金残 550,000 / 買掛金残 0 / クリアリング残 0 / DR計=CR計=2,750,000円。'
  }
];

const DOMAINS = {
  ORG_GL_MASTER: { id: 'ORG_GL_MASTER', label: 'A. 組織・元帳・AFFマスタ (4)', x: 16, y: 16, w: 280, h: 316, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  PARTNER_CONFIG_MASTER: { id: 'PARTNER_CONFIG_MASTER', label: 'B. 取引先・銀行・AR/AP設定・税 (7)', x: 16, y: 348, w: 280, h: 716, color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
  JE_NETTING: { id: 'JE_NETTING', label: 'C. 標準ネッティング JE_NET_* (6)', x: 312, y: 16, w: 304, h: 1048, color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  AR_AP_TXNS: { id: 'AR_AP_TXNS', label: 'D. AR(売掛・入金活動) ＆ AP(買掛・支払) 取引 (10)', x: 632, y: 16, w: 636, h: 1048, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  SLA_XLA: { id: 'SLA_XLA', label: 'E. SLA（XLA: AP 200 / AR 222） (5)', x: 1284, y: 16, w: 520, h: 448, color: '#be185d', bg: '#fdf2f8', border: '#fbcfe8' },
  GL_LEDGER: { id: 'GL_LEDGER', label: 'F. GL（総勘定元帳・残高） (6)', x: 1284, y: 480, w: 520, h: 584, color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' }
};

const TABLES = {
  // === A. ORG_GL_MASTER (4) ===
  XLE_ENTITY_PROFILES: {
    id: 'XLE_ENTITY_PROFILES', name: 'XLE_ENTITY_PROFILES', jpName: '法的エンティティ', domain: 'ORG_GL_MASTER',
    x: 28, y: 56, w: 256, h: 52, pk: 'LEGAL_ENTITY_ID', fks: [],
    desc: 'ネッティング契約・AP/AR取引の帰属主体となる法的エンティティ（株式会社テスト商事）。',
    keyCols: [
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'PK', desc: '法的エンティティID' },
      { name: 'NAME', type: 'VARCHAR2(240)', role: '', desc: '法人名' },
      { name: 'COUNTRY', type: 'VARCHAR2(60)', role: '', desc: '国コード (JP)' }
    ]
  },
  FUN_ALL_BUSINESS_UNITS_V: {
    id: 'FUN_ALL_BUSINESS_UNITS_V', name: 'FUN_ALL_BUSINESS_UNITS_V', jpName: 'ビジネス・ユニット (BU)', domain: 'ORG_GL_MASTER',
    x: 28, y: 120, w: 256, h: 52, pk: 'BU_ID', fks: ['LEGAL_ENTITY_ID', 'PRIMARY_LEDGER_ID'],
    desc: 'AP請求・支払およびAR請求・入金処理を行うビジネス・ユニット（ORG_ID）。',
    keyCols: [
      { name: 'BU_ID', type: 'NUMBER(18)', role: 'PK', desc: 'ビジネス・ユニットID' },
      { name: 'BU_NAME', type: 'VARCHAR2(240)', role: '', desc: 'BU名称' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'FK', desc: '法的エンティティID' },
      { name: 'PRIMARY_LEDGER_ID', type: 'NUMBER(18)', role: 'FK', desc: 'プライマリ元帳ID' }
    ]
  },
  GL_LEDGERS: {
    id: 'GL_LEDGERS', name: 'GL_LEDGERS', jpName: 'プライマリ元帳マスタ', domain: 'ORG_GL_MASTER',
    x: 28, y: 184, w: 256, h: 52, pk: 'LEDGER_ID', fks: [],
    desc: 'AP/ARの仕訳を集約転記するプライマリ元帳（JPY・AFF 9セグメント体系）。',
    keyCols: [
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'PK', desc: '元帳ID' },
      { name: 'NAME', type: 'VARCHAR2(30)', role: '', desc: '元帳名' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: '', desc: '機能通貨 (JPY)' },
      { name: 'CHART_OF_ACCOUNTS_ID', type: 'NUMBER(18)', role: '', desc: '勘定体系ID' }
    ]
  },
  GL_CODE_COMBINATIONS: {
    id: 'GL_CODE_COMBINATIONS', name: 'GL_CODE_COMBINATIONS', jpName: '勘定組合せ (AFF 9軸)', domain: 'ORG_GL_MASTER',
    x: 28, y: 248, w: 256, h: 52, pk: 'CODE_COMBINATION_ID', fks: [],
    desc: 'AFF 9セグメント（会社-部門-勘定科目-補助科目-税-管理-備考1〜3）の勘定組合せマスタ。',
    keyCols: [
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'PK', desc: 'CCID' },
      { name: 'SEGMENT_CONCAT', type: 'VARCHAR2(120)', role: '', desc: '9セグメント連結' },
      { name: 'ACCOUNT_NAME', type: 'VARCHAR2(120)', role: '', desc: '勘定科目名' },
      { name: 'ACCOUNT_TYPE', type: 'VARCHAR2(15)', role: '', desc: '勘定区分' }
    ]
  },

  // === B. PARTNER_CONFIG_MASTER (7) ===
  HZ_PARTIES: {
    id: 'HZ_PARTIES', name: 'HZ_PARTIES', jpName: 'TCAパーティ(取引先共通)', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 392, w: 256, h: 60, pk: 'PARTY_ID', fks: [],
    desc: '顧客(AR)かつ仕入先(AP)である同一取引先「株式会社アルファ商事」の共通パーティ情報。',
    keyCols: [
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'PK', desc: 'パーティID' },
      { name: 'PARTY_NUMBER', type: 'VARCHAR2(30)', role: '', desc: 'パーティ番号' },
      { name: 'PARTY_NAME', type: 'VARCHAR2(360)', role: '', desc: '取引先名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'FLAG', desc: '有効ステータス (A)' }
    ]
  },
  HZ_CUST_ACCOUNTS: {
    id: 'HZ_CUST_ACCOUNTS', name: 'HZ_CUST_ACCOUNTS', jpName: 'AR顧客アカウント', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 486, w: 256, h: 60, pk: 'CUST_ACCOUNT_ID', fks: ['PARTY_ID'],
    desc: 'AR売掛請求およびネッティング契約の顧客側エンティティ。',
    keyCols: [
      { name: 'CUST_ACCOUNT_ID', type: 'NUMBER(18)', role: 'PK', desc: '顧客アカウントID' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'FK', desc: 'パーティID' },
      { name: 'ACCOUNT_NUMBER', type: 'VARCHAR2(30)', role: '', desc: '顧客番号' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'ステータス (A)' }
    ]
  },
  POZ_SUPPLIERS: {
    id: 'POZ_SUPPLIERS', name: 'POZ_SUPPLIERS', jpName: 'AP仕入先マスタ', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 580, w: 256, h: 60, pk: 'VENDOR_ID', fks: ['PARTY_ID'],
    desc: 'AP買掛請求およびネッティング契約の仕入先側エンティティ。',
    keyCols: [
      { name: 'VENDOR_ID', type: 'NUMBER(18)', role: 'PK', desc: '仕入先ID' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'FK', desc: 'パーティID' },
      { name: 'SEGMENT1', type: 'VARCHAR2(30)', role: '', desc: '仕入先番号' },
      { name: 'ENABLED_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: '有効フラグ' }
    ]
  },
  CE_BANK_ACCOUNTS: {
    id: 'CE_BANK_ACCOUNTS', name: 'CE_BANK_ACCOUNTS', jpName: '銀行口座(Netting/ｸﾘｱﾘﾝｸﾞ)', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 674, w: 256, h: 60, pk: 'BANK_ACCOUNT_ID', fks: ['ACCOUNT_OWNER_ORG_ID', 'ASSET_CODE_COMBINATION_ID'],
    desc: '相殺用仮想銀行口座。Case1はNETTING_ACCT_FLAG=Y、Case2はAP相殺支払用クリアリング口座を使用（共にCCID=1190）。',
    keyCols: [
      { name: 'BANK_ACCOUNT_ID', type: 'NUMBER(18)', role: 'PK', desc: '銀行口座ID' },
      { name: 'BANK_ACCOUNT_NAME', type: 'VARCHAR2(100)', role: '', desc: '口座名' },
      { name: 'NETTING_ACCT_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'ネッティング専用口座フラグ' },
      { name: 'ASSET_CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'FK', desc: '現金/クリアリングCCID' }
    ]
  },
  AR_RECEIPT_METHODS: {
    id: 'AR_RECEIPT_METHODS', name: 'AR_RECEIPT_METHODS', jpName: 'AR入金方法マスタ', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 768, w: 256, h: 60, pk: 'RECEIPT_METHOD_ID', fks: [],
    desc: 'Case1ではシード済「AP/AR Netting」、Case2では0円入金用の標準入金方法（MANUAL）を定義。',
    keyCols: [
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'PK', desc: '入金方法ID' },
      { name: 'NAME', type: 'VARCHAR2(30)', role: '', desc: '入金方法名' },
      { name: 'PAYMENT_CHANNEL_CODE', type: 'VARCHAR2(30)', role: '', desc: '支払チャネル' }
    ]
  },
  AR_RECEIVABLES_TRX_ALL: {
    id: 'AR_RECEIVABLES_TRX_ALL', name: 'AR_RECEIVABLES_TRX_ALL', jpName: 'AR売掛管理活動(相殺Activity)', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 862, w: 256, h: 60, pk: 'RECEIVABLES_TRX_ID', fks: ['ORG_ID', 'GL_CODE_COMBINATION_ID'],
    desc: 'Case2の核心設定。0円入金に適用して売掛金を「AP/AR相殺クリアリング(1190)」へ振替える売掛管理活動。',
    keyCols: [
      { name: 'RECEIVABLES_TRX_ID', type: 'NUMBER(18)', role: 'PK', desc: '売掛管理活動ID' },
      { name: 'NAME', type: 'VARCHAR2(50)', role: '', desc: '活動名 (AP/AR相殺クリアリング)' },
      { name: 'TYPE', type: 'VARCHAR2(30)', role: 'FLAG', desc: '活動タイプ (WRITEOFF/ACTIVITY)' },
      { name: 'GL_CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'FK', desc: '相殺クリアリングCCID (1190)' }
    ]
  },
  ZX_RATES_B: {
    id: 'ZX_RATES_B', name: 'ZX_RATES_B', jpName: '税率マスタ (消費税10%)', domain: 'PARTNER_CONFIG_MASTER',
    x: 28, y: 956, w: 256, h: 60, pk: 'TAX_RATE_ID', fks: [],
    desc: 'AR売上（仮受消費税10%）およびAP仕入（仮払消費税10%）の税計算に使用する税率定義。',
    keyCols: [
      { name: 'TAX_RATE_ID', type: 'NUMBER(18)', role: 'PK', desc: '税率ID' },
      { name: 'TAX_RATE_CODE', type: 'VARCHAR2(50)', role: '', desc: '税率コード' },
      { name: 'PERCENTAGE_RATE', type: 'NUMBER', role: 'AMT', desc: '税率 (%)' }
    ]
  },

  // === C. JE_NETTING (6) ===
  JE_NET_AGREEMENTS: {
    id: 'JE_NET_AGREEMENTS', name: 'JE_NET_AGREEMENTS', jpName: 'ネッティング契約ヘッダ', domain: 'JE_NETTING',
    x: 324, y: 80, w: 280, h: 64, pk: 'AGREEMENT_ID', fks: ['LEGAL_ENTITY_ID', 'BANK_ACCOUNT_ID'],
    desc: 'Oracle Fusion 26D標準ネッティング契約（JEスキーマ）。相殺ルール・通貨・専用口座・処理中フラグを管理。',
    keyCols: [
      { name: 'AGREEMENT_ID', type: 'NUMBER(18)', role: 'PK', desc: 'ネッティング契約ID' },
      { name: 'AGREEMENT_NAME', type: 'VARCHAR2(250)', role: '', desc: '契約名称' },
      { name: 'NET_BALANCE_RULE_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: '残高ルール (NET_ALWAYS等)' },
      { name: 'IN_PROCESS_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'バッチ実行中ロックフラグ' },
      { name: 'BANK_ACCOUNT_ID', type: 'NUMBER(18)', role: 'FK', desc: 'ネッティング専用口座ID' }
    ]
  },
  JE_NET_SUPPLIERS: {
    id: 'JE_NET_SUPPLIERS', name: 'JE_NET_SUPPLIERS', jpName: 'ネッティング対象仕入先', domain: 'JE_NETTING',
    x: 324, y: 190, w: 280, h: 64, pk: 'NETTING_SUPPLIER_ID', fks: ['AGREEMENT_ID', 'VENDOR_ID', 'LEGAL_ENTITY_ID'],
    desc: 'ネッティング契約に紐づくAP仕入先と相殺優先順位（SUPPLIER_PRIORITY）を定義。',
    keyCols: [
      { name: 'NETTING_SUPPLIER_ID', type: 'NUMBER(18)', role: 'PK', desc: 'ネッティング仕入先ID' },
      { name: 'AGREEMENT_ID', type: 'NUMBER(18)', role: 'FK', desc: 'ネッティング契約ID' },
      { name: 'VENDOR_ID', type: 'NUMBER(18)', role: 'FK', desc: '仕入先ID' },
      { name: 'SUPPLIER_PRIORITY', type: 'NUMBER(18)', role: '', desc: '優先順位' }
    ]
  },
  JE_NET_CUSTOMERS: {
    id: 'JE_NET_CUSTOMERS', name: 'JE_NET_CUSTOMERS', jpName: 'ネッティング対象顧客', domain: 'JE_NETTING',
    x: 324, y: 300, w: 280, h: 64, pk: 'NETTING_CUSTOMER_ID', fks: ['AGREEMENT_ID', 'CUST_ACCOUNT_ID', 'LEGAL_ENTITY_ID'],
    desc: 'ネッティング契約に紐づくAR顧客と相殺優先順位（CUST_PRIORITY）を定義。',
    keyCols: [
      { name: 'NETTING_CUSTOMER_ID', type: 'NUMBER(18)', role: 'PK', desc: 'ネッティング顧客ID' },
      { name: 'AGREEMENT_ID', type: 'NUMBER(18)', role: 'FK', desc: 'ネッティング契約ID' },
      { name: 'CUST_ACCOUNT_ID', type: 'NUMBER(18)', role: 'FK', desc: '顧客アカウントID' },
      { name: 'CUST_PRIORITY', type: 'NUMBER(18)', role: '', desc: '優先順位' }
    ]
  },
  JE_NET_BATCHES: {
    id: 'JE_NET_BATCHES', name: 'JE_NET_BATCHES', jpName: 'ネッティング・バッチヘッダ', domain: 'JE_NETTING',
    x: 324, y: 540, w: 280, h: 64, pk: 'BATCH_ID', fks: ['AGREEMENT_ID', 'LEGAL_ENTITY_ID'],
    desc: 'ネッティング実行単位のヘッダ。ステータス（SELECTED→COMPLETE）と総相殺額(550,000円)を管理。',
    keyCols: [
      { name: 'BATCH_ID', type: 'NUMBER(18)', role: 'PK', desc: 'バッチID' },
      { name: 'BATCH_NAME', type: 'VARCHAR2(180)', role: '', desc: 'バッチ名' },
      { name: 'AGREEMENT_ID', type: 'NUMBER(18)', role: 'FK', desc: 'ネッティング契約ID' },
      { name: 'BATCH_STATUS_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'バッチステータス' },
      { name: 'TOTAL_NETTED_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '相殺合計額' }
    ]
  },
  JE_NET_AP_INVS: {
    id: 'JE_NET_AP_INVS', name: 'JE_NET_AP_INVS', jpName: 'バッチ対象AP請求書明細', domain: 'JE_NETTING',
    x: 324, y: 680, w: 280, h: 64, pk: 'BATCH_ID, INVOICE_ID', fks: ['BATCH_ID', 'INVOICE_ID', 'CHECK_ID'],
    desc: 'バッチに抽出されたAP請求書と相殺額を管理。決済完了時に生成されたCHECK_IDが書き戻される。',
    keyCols: [
      { name: 'BATCH_ID', type: 'NUMBER(18)', role: 'PK', desc: 'バッチID' },
      { name: 'INVOICE_ID', type: 'NUMBER(18)', role: 'PK', desc: 'AP請求書ID' },
      { name: 'OPEN_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '未決済残高' },
      { name: 'NETTED_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '相殺額' },
      { name: 'CHECK_ID', type: 'NUMBER(18)', role: 'FK', desc: '自動生成AP支払ID' }
    ]
  },
  JE_NET_AR_TXNS: {
    id: 'JE_NET_AR_TXNS', name: 'JE_NET_AR_TXNS', jpName: 'バッチ対象AR取引明細', domain: 'JE_NETTING',
    x: 324, y: 820, w: 280, h: 64, pk: 'BATCH_ID, CUSTOMER_TRX_ID', fks: ['BATCH_ID', 'CUSTOMER_TRX_ID', 'CASH_RECEIPT_ID'],
    desc: 'バッチに抽出されたAR請求書と一部相殺額(550,000円)を管理。決済完了時にCASH_RECEIPT_IDが書き戻される。',
    keyCols: [
      { name: 'BATCH_ID', type: 'NUMBER(18)', role: 'PK', desc: 'バッチID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'PK', desc: 'AR取引ID' },
      { name: 'OPEN_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '未消込残高' },
      { name: 'NETTED_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '相殺額' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'FK', desc: '自動生成AR入金ID' }
    ]
  },

  // === D. AR_AP_TXNS (10: Left=AR 5, Right=AP 5) ===
  RA_CUSTOMER_TRX_ALL: {
    id: 'RA_CUSTOMER_TRX_ALL', name: 'RA_CUSTOMER_TRX_ALL', jpName: 'AR売掛請求書ヘッダ', domain: 'AR_AP_TXNS',
    x: 648, y: 80, w: 296, h: 64, pk: 'CUSTOMER_TRX_ID', fks: ['BILL_TO_CUSTOMER_ID', 'ORG_ID'],
    desc: '株式会社アルファ商事宛のAR売掛請求書（税抜100万円＋税10万円＝110万円）。',
    keyCols: [
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'PK', desc: 'AR取引ID' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(20)', role: '', desc: '請求書番号' },
      { name: 'BILL_TO_CUSTOMER_ID', type: 'NUMBER(18)', role: 'FK', desc: '請求先顧客ID' },
      { name: 'COMPLETE_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: '完了フラグ (Y)' }
    ]
  },
  AR_PAYMENT_SCHEDULES_ALL: {
    id: 'AR_PAYMENT_SCHEDULES_ALL', name: 'AR_PAYMENT_SCHEDULES_ALL', jpName: 'AR支払スケジュール(債権残)', domain: 'AR_AP_TXNS',
    x: 648, y: 260, w: 296, h: 64, pk: 'PAYMENT_SCHEDULE_ID', fks: ['CUSTOMER_TRX_ID', 'CUSTOMER_ID'],
    desc: 'AR債権の未回収残高を管理。55万円の相殺消込により 1,100,000 → 550,000（STATUS=OP継続）へ更新。',
    keyCols: [
      { name: 'PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'PK', desc: '支払スケジュールID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'FK', desc: 'AR取引ID' },
      { name: 'AMOUNT_DUE_ORIGINAL', type: 'NUMBER', role: 'AMT', desc: '当初債権額' },
      { name: 'AMOUNT_DUE_REMAINING', type: 'NUMBER', role: 'AMT', desc: '未回収残高' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'OP(未済)/CL(済)' }
    ]
  },
  AR_CASH_RECEIPTS_ALL: {
    id: 'AR_CASH_RECEIPTS_ALL', name: 'AR_CASH_RECEIPTS_ALL', jpName: 'AR入金ヘッダ(Netting/0円)', domain: 'AR_AP_TXNS',
    x: 648, y: 440, w: 296, h: 64, pk: 'CASH_RECEIPT_ID', fks: ['PAY_FROM_CUSTOMER', 'RECEIPT_METHOD_ID'],
    desc: 'Case1はネッティング自動入金(55万円)、Case2は0円入金(AMOUNT=0)を作成し入金活動相殺の器とする。',
    keyCols: [
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'PK', desc: '入金ID' },
      { name: 'RECEIPT_NUMBER', type: 'VARCHAR2(30)', role: '', desc: '入金番号' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'AMT', desc: '入金額 (55万 or 0)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'FLAG', desc: '入金ステータス (APP)' }
    ]
  },
  AR_RECEIVABLE_APPLICATIONS_ALL: {
    id: 'AR_RECEIVABLE_APPLICATIONS_ALL', name: 'AR_RECEIVABLE_APPLICATIONS_ALL', jpName: 'AR消込・入金活動適用', domain: 'AR_AP_TXNS',
    x: 648, y: 620, w: 296, h: 64, pk: 'RECEIVABLE_APPLICATION_ID', fks: ['CASH_RECEIPT_ID', 'APPLIED_CUSTOMER_TRX_ID', 'RECEIVABLES_TRX_ID'],
    desc: 'Case1は請求書へAPP(+55万)1行。Case2は請求書へAPP(+55万)と売掛管理活動へACTIVITY(-55万)の2行で0円均衡。',
    keyCols: [
      { name: 'RECEIVABLE_APPLICATION_ID', type: 'NUMBER(18)', role: 'PK', desc: '消込ID' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'FK', desc: '入金ID' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'APP / ACTIVITY' },
      { name: 'AMOUNT_APPLIED', type: 'NUMBER', role: 'AMT', desc: '適用額 (+55万 / -55万)' },
      { name: 'RECEIVABLES_TRX_ID', type: 'NUMBER(18)', role: 'FK', desc: '売掛管理活動ID' }
    ]
  },
  AR_DISTRIBUTIONS_ALL: {
    id: 'AR_DISTRIBUTIONS_ALL', name: 'AR_DISTRIBUTIONS_ALL', jpName: 'AR入金会計配賦', domain: 'AR_AP_TXNS',
    x: 648, y: 800, w: 296, h: 64, pk: 'LINE_ID', fks: ['SOURCE_ID', 'CODE_COMBINATION_ID'],
    desc: 'AR入金・活動適用の補助元帳配賦（借方：相殺クリアリング1190 55万 / 貸方：売掛金1110 55万）。SLA連携元。',
    keyCols: [
      { name: 'LINE_ID', type: 'NUMBER(18)', role: 'PK', desc: '配賦行ID' },
      { name: 'SOURCE_TABLE', type: 'VARCHAR2(30)', role: '', desc: '元テーブル (RA / CRH)' },
      { name: 'SOURCE_TYPE', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'CASH / ACTIVITY / REC' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'FK', desc: 'CCID' },
      { name: 'AMOUNT_DR', type: 'NUMBER', role: 'AMT', desc: '借方金額' },
      { name: 'AMOUNT_CR', type: 'NUMBER', role: 'AMT', desc: '貸方金額' }
    ]
  },

  AP_INVOICES_ALL: {
    id: 'AP_INVOICES_ALL', name: 'AP_INVOICES_ALL', jpName: 'AP買掛請求書ヘッダ', domain: 'AR_AP_TXNS',
    x: 960, y: 80, w: 296, h: 64, pk: 'INVOICE_ID', fks: ['VENDOR_ID', 'ORG_ID'],
    desc: '株式会社アルファ商事からのAP買掛請求書（税抜50万円＋税5万円＝55万円）。相殺後 PAYMENT_STATUS_FLAG=Y。',
    keyCols: [
      { name: 'INVOICE_ID', type: 'NUMBER(18)', role: 'PK', desc: 'AP請求書ID' },
      { name: 'INVOICE_NUM', type: 'VARCHAR2(50)', role: '', desc: '請求書番号' },
      { name: 'INVOICE_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '請求金額 (550,000)' },
      { name: 'AMOUNT_PAID', type: 'NUMBER', role: 'AMT', desc: '支払済金額' },
      { name: 'PAYMENT_STATUS_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'N→Y(支払済)' }
    ]
  },
  AP_INVOICE_DISTRIBUTIONS_ALL: {
    id: 'AP_INVOICE_DISTRIBUTIONS_ALL', name: 'AP_INVOICE_DISTRIBUTIONS_ALL', jpName: 'AP請求書会計配賦', domain: 'AR_AP_TXNS',
    x: 960, y: 260, w: 296, h: 64, pk: 'INVOICE_DISTRIBUTION_ID', fks: ['INVOICE_ID', 'DIST_CODE_COMBINATION_ID'],
    desc: 'AP請求書の費用（仕入高 500,000）および仮払消費税（50,000）の会計配賦明細。',
    keyCols: [
      { name: 'INVOICE_DISTRIBUTION_ID', type: 'NUMBER(18)', role: 'PK', desc: 'AP配賦ID' },
      { name: 'INVOICE_ID', type: 'NUMBER(18)', role: 'FK', desc: 'AP請求書ID' },
      { name: 'LINE_TYPE_LOOKUP_CODE', type: 'VARCHAR2(25)', role: 'FLAG', desc: 'ITEM / REC_TAX' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'AMT', desc: '配賦金額' },
      { name: 'DIST_CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'FK', desc: 'CCID' }
    ]
  },
  AP_PAYMENT_SCHEDULES_ALL: {
    id: 'AP_PAYMENT_SCHEDULES_ALL', name: 'AP_PAYMENT_SCHEDULES_ALL', jpName: 'AP支払スケジュール(債務残)', domain: 'AR_AP_TXNS',
    x: 960, y: 440, w: 296, h: 64, pk: 'INVOICE_ID, PAYMENT_NUM', fks: ['INVOICE_ID'],
    desc: 'AP債務の未払残高を管理。55万円の相殺支払完了時に AMOUNT_REMAINING が 550,000 → 0 へ更新。',
    keyCols: [
      { name: 'INVOICE_ID', type: 'NUMBER(18)', role: 'PK', desc: 'AP請求書ID' },
      { name: 'PAYMENT_NUM', type: 'NUMBER(15)', role: 'PK', desc: '支払回数' },
      { name: 'GROSS_AMOUNT', type: 'NUMBER', role: 'AMT', desc: '当初債務額' },
      { name: 'AMOUNT_REMAINING', type: 'NUMBER', role: 'AMT', desc: '未払残高' },
      { name: 'PAYMENT_STATUS_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'N→Y' }
    ]
  },
  AP_CHECKS_ALL: {
    id: 'AP_CHECKS_ALL', name: 'AP_CHECKS_ALL', jpName: 'AP支払ヘッダ(Netting/手動)', domain: 'AR_AP_TXNS',
    x: 960, y: 620, w: 296, h: 64, pk: 'CHECK_ID', fks: ['VENDOR_ID', 'CE_BANK_ACCT_USE_ID'],
    desc: 'Case1はネッティング自動支払（PAYMENT_TYPE_FLAG=N）、Case2はクリアリング口座の手動クイック支払（Q）。',
    keyCols: [
      { name: 'CHECK_ID', type: 'NUMBER(18)', role: 'PK', desc: '支払ID' },
      { name: 'CHECK_NUMBER', type: 'NUMBER(15)', role: '', desc: '支払番号' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'AMT', desc: '支払額 (550,000)' },
      { name: 'PAYMENT_TYPE_FLAG', type: 'VARCHAR2(25)', role: 'FLAG', desc: 'N(Netting) / Q(Quick)' },
      { name: 'STATUS_LOOKUP_CODE', type: 'VARCHAR2(25)', role: 'FLAG', desc: 'NEGOTIABLE / CLEARED' }
    ]
  },
  AP_INVOICE_PAYMENTS_ALL: {
    id: 'AP_INVOICE_PAYMENTS_ALL', name: 'AP_INVOICE_PAYMENTS_ALL', jpName: 'AP請求書支払消込明細', domain: 'AR_AP_TXNS',
    x: 960, y: 800, w: 296, h: 64, pk: 'INVOICE_PAYMENT_ID', fks: ['CHECK_ID', 'INVOICE_ID'],
    desc: 'AP支払とAP請求書を紐づける支払消込明細（550,000円）。SLA支払イベントのソース。',
    keyCols: [
      { name: 'INVOICE_PAYMENT_ID', type: 'NUMBER(18)', role: 'PK', desc: '支払消込ID' },
      { name: 'CHECK_ID', type: 'NUMBER(18)', role: 'FK', desc: '支払ID' },
      { name: 'INVOICE_ID', type: 'NUMBER(18)', role: 'FK', desc: 'AP請求書ID' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'AMT', desc: '消込金額 (550,000)' },
      { name: 'POSTED_FLAG', type: 'VARCHAR2(1)', role: 'FLAG', desc: '会計計上済フラグ' }
    ]
  },

  // === E. SLA_XLA (5) ===
  XLA_TRANSACTION_ENTITIES: {
    id: 'XLA_TRANSACTION_ENTITIES', name: 'XLA_TRANSACTION_ENTITIES', jpName: 'SLA取引エンティティ', domain: 'SLA_XLA',
    x: 1296, y: 72, w: 242, h: 60, pk: 'ENTITY_ID', fks: ['LEDGER_ID'],
    desc: 'AP(200: 請求・支払)およびAR(222: 請求・入金)の各業務取引をSLAへ紐づけるエンティティ。',
    keyCols: [
      { name: 'ENTITY_ID', type: 'NUMBER(18)', role: 'PK', desc: 'エンティティID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: '', desc: '200(AP) / 222(AR)' },
      { name: 'ENTITY_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'TRANSACTIONS / RECEIPTS / AP_INVOICES / AP_PAYMENTS' },
      { name: 'TRANSACTION_NUMBER', type: 'VARCHAR2(240)', role: '', desc: '元伝票番号' }
    ]
  },
  XLA_EVENTS: {
    id: 'XLA_EVENTS', name: 'XLA_EVENTS', jpName: 'SLA会計イベント', domain: 'SLA_XLA',
    x: 1296, y: 196, w: 242, h: 60, pk: 'EVENT_ID', fks: ['ENTITY_ID'],
    desc: 'AR請求・AP請求・AR相殺消込・AP相殺支払の4会計イベント（EVENT_STATUS_CODE=P）。',
    keyCols: [
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'PK', desc: 'イベントID' },
      { name: 'ENTITY_ID', type: 'NUMBER(18)', role: 'FK', desc: 'エンティティID' },
      { name: 'EVENT_TYPE_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'イベントタイプ' },
      { name: 'EVENT_STATUS_CODE', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'P (Processed)' }
    ]
  },
  XLA_AE_HEADERS: {
    id: 'XLA_AE_HEADERS', name: 'XLA_AE_HEADERS', jpName: 'SLA仕訳ヘッダ', domain: 'SLA_XLA',
    x: 1296, y: 320, w: 242, h: 60, pk: 'AE_HEADER_ID', fks: ['EVENT_ID', 'LEDGER_ID'],
    desc: 'Create Accountingで生成された補助元帳仕訳ヘッダ（GL転記ステータス N→Y）。',
    keyCols: [
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'PK', desc: '仕訳ヘッダID' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'FK', desc: 'イベントID' },
      { name: 'JE_CATEGORY_NAME', type: 'VARCHAR2(30)', role: '', desc: '仕訳カテゴリ' },
      { name: 'GL_TRANSFER_STATUS_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: 'N→Y(GL転記済)' }
    ]
  },
  XLA_AE_LINES: {
    id: 'XLA_AE_LINES', name: 'XLA_AE_LINES', jpName: 'SLA仕訳明細 (Dr=Cr)', domain: 'SLA_XLA',
    x: 1550, y: 134, w: 242, h: 60, pk: 'AE_HEADER_ID, AE_LINE_NUM', fks: ['AE_HEADER_ID', 'CODE_COMBINATION_ID'],
    desc: '全10行・借方合計 2,750,000円 ＝ 貸方合計 2,750,000円。クリアリング勘定1190が借貸55万で相殺ゼロ。',
    keyCols: [
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'PK', desc: '仕訳ヘッダID' },
      { name: 'AE_LINE_NUM', type: 'NUMBER(18)', role: 'PK', desc: '行番号' },
      { name: 'ACCOUNTING_CLASS_CODE', type: 'VARCHAR2(30)', role: 'FLAG', desc: '会計クラス' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'FK', desc: 'CCID' },
      { name: 'ACCOUNTED_DR', type: 'NUMBER', role: 'AMT', desc: '借方金額' },
      { name: 'ACCOUNTED_CR', type: 'NUMBER', role: 'AMT', desc: '貸方金額' }
    ]
  },
  XLA_DISTRIBUTION_LINKS: {
    id: 'XLA_DISTRIBUTION_LINKS', name: 'XLA_DISTRIBUTION_LINKS', jpName: 'SLA配賦ドリルダウン', domain: 'SLA_XLA',
    x: 1550, y: 274, w: 242, h: 60, pk: 'AE_HEADER_ID, AE_LINE_NUM, SOURCE_DISTRIBUTION_ID_NUM_1', fks: ['AE_HEADER_ID', 'EVENT_ID'],
    desc: 'SLA仕訳行とAP/AR元配賦行（AR_DISTRIBUTIONS_ALL / AP_INVOICE_PAYMENTS_ALL等）を繋ぐ監査証跡。',
    keyCols: [
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'PK', desc: '仕訳ヘッダID' },
      { name: 'AE_LINE_NUM', type: 'NUMBER(18)', role: 'PK', desc: '行番号' },
      { name: 'SOURCE_DISTRIBUTION_TYPE', type: 'VARCHAR2(30)', role: '', desc: '元配賦タイプ' },
      { name: 'SOURCE_DISTRIBUTION_ID_NUM_1', type: 'NUMBER(18)', role: 'PK', desc: '元配賦ID' }
    ]
  },

  // === F. GL_LEDGER (6) ===
  GL_INTERFACE: {
    id: 'GL_INTERFACE', name: 'GL_INTERFACE', jpName: 'GL仕訳インタフェース', domain: 'GL_LEDGER',
    x: 1296, y: 540, w: 242, h: 60, pk: 'GROUP_ID, REFERENCE26', fks: ['LEDGER_ID', 'CODE_COMBINATION_ID'],
    desc: 'SLAからGLへ転送される中間仕訳データ（STATUS=PROCESSED）。',
    keyCols: [
      { name: 'GROUP_ID', type: 'NUMBER(18)', role: 'PK', desc: 'グループID' },
      { name: 'REFERENCE26', type: 'VARCHAR2(30)', role: 'PK', desc: 'XLAイベントID参照' },
      { name: 'STATUS', type: 'VARCHAR2(50)', role: 'FLAG', desc: 'PROCESSED' },
      { name: 'ACCOUNTED_DR', type: 'NUMBER', role: 'AMT', desc: '借方金額' },
      { name: 'ACCOUNTED_CR', type: 'NUMBER', role: 'AMT', desc: '貸方金額' }
    ]
  },
  GL_JE_BATCHES: {
    id: 'GL_JE_BATCHES', name: 'GL_JE_BATCHES', jpName: 'GL仕訳バッチ', domain: 'GL_LEDGER',
    x: 1296, y: 690, w: 242, h: 60, pk: 'JE_BATCH_ID', fks: [],
    desc: 'APおよびARの仕訳バッチ（STATUS=P：転記完了）。',
    keyCols: [
      { name: 'JE_BATCH_ID', type: 'NUMBER(18)', role: 'PK', desc: 'GLバッチID' },
      { name: 'NAME', type: 'VARCHAR2(100)', role: '', desc: 'バッチ名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'P (Posted)' },
      { name: 'RUNNING_TOTAL_ACCOUNTED_DR', type: 'NUMBER', role: 'AMT', desc: '借方計' }
    ]
  },
  GL_JE_HEADERS: {
    id: 'GL_JE_HEADERS', name: 'GL_JE_HEADERS', jpName: 'GL仕訳ヘッダ', domain: 'GL_LEDGER',
    x: 1296, y: 840, w: 242, h: 60, pk: 'JE_HEADER_ID', fks: ['JE_BATCH_ID', 'LEDGER_ID'],
    desc: 'GL総勘定元帳の仕訳ヘッダ（Receivables / Payables 各2ヘッダ）。',
    keyCols: [
      { name: 'JE_HEADER_ID', type: 'NUMBER(18)', role: 'PK', desc: 'GLヘッダID' },
      { name: 'JE_BATCH_ID', type: 'NUMBER(18)', role: 'FK', desc: 'GLバッチID' },
      { name: 'JE_SOURCE', type: 'VARCHAR2(25)', role: '', desc: 'Receivables / Payables' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'FLAG', desc: 'P (Posted)' }
    ]
  },
  GL_JE_LINES: {
    id: 'GL_JE_LINES', name: 'GL_JE_LINES', jpName: 'GL仕訳明細 (Dr=Cr)', domain: 'GL_LEDGER',
    x: 1550, y: 540, w: 242, h: 60, pk: 'JE_HEADER_ID, JE_LINE_NUM', fks: ['JE_HEADER_ID', 'CODE_COMBINATION_ID'],
    desc: 'GL総勘定元帳の確定仕訳明細（10行、借方合計=貸方合計=2,750,000円）。',
    keyCols: [
      { name: 'JE_HEADER_ID', type: 'NUMBER(18)', role: 'PK', desc: 'GLヘッダID' },
      { name: 'JE_LINE_NUM', type: 'NUMBER(15)', role: 'PK', desc: '行番号' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'FK', desc: 'CCID' },
      { name: 'ACCOUNTED_DR', type: 'NUMBER', role: 'AMT', desc: '借方金額' },
      { name: 'ACCOUNTED_CR', type: 'NUMBER', role: 'AMT', desc: '貸方金額' }
    ]
  },
  GL_IMPORT_REFERENCES: {
    id: 'GL_IMPORT_REFERENCES', name: 'GL_IMPORT_REFERENCES', jpName: 'GL-SLAリンク参照', domain: 'GL_LEDGER',
    x: 1550, y: 690, w: 242, h: 60, pk: 'JE_HEADER_ID, JE_LINE_NUM, GL_SL_LINK_ID', fks: ['JE_HEADER_ID', 'GL_SL_LINK_ID'],
    desc: 'GL仕訳明細とXLA_AE_LINESをGL_SL_LINK_IDで結ぶ相互ドリルダウンキー。',
    keyCols: [
      { name: 'JE_HEADER_ID', type: 'NUMBER(18)', role: 'PK', desc: 'GLヘッダID' },
      { name: 'JE_LINE_NUM', type: 'NUMBER(15)', role: 'PK', desc: 'GL行番号' },
      { name: 'GL_SL_LINK_ID', type: 'NUMBER(18)', role: 'PK', desc: 'SLAリンクID' },
      { name: 'GL_SL_LINK_TABLE', type: 'VARCHAR2(30)', role: '', desc: 'XLAJEL' }
    ]
  },
  GL_BALANCES: {
    id: 'GL_BALANCES', name: 'GL_BALANCES', jpName: 'GL勘定残高 (期末確定)', domain: 'GL_LEDGER',
    x: 1550, y: 840, w: 242, h: 60, pk: 'LEDGER_ID, CODE_COMBINATION_ID, PERIOD_NAME', fks: ['LEDGER_ID', 'CODE_COMBINATION_ID'],
    desc: '最終勘定残高。売掛金 550,000 / 買掛金 0 / 相殺クリアリング 0（全勘定貸借ネット 0円）。',
    keyCols: [
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'PK', desc: 'CCID' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'PK', desc: '会計期間 (2026-12)' },
      { name: 'PERIOD_NET_DR', type: 'NUMBER', role: 'AMT', desc: '当期借方合計' },
      { name: 'PERIOD_NET_CR', type: 'NUMBER', role: 'AMT', desc: '当期貸方合計' },
      { name: 'END_BALANCE', type: 'NUMBER', role: 'AMT', desc: '期末残高' }
    ]
  }
};

const RELATIONS = [
  // マスタ関連
  { id: 'R01', from: 'XLE_ENTITY_PROFILES', to: 'FUN_ALL_BUSINESS_UNITS_V', label: 'LEGAL_ENTITY_ID', cases: ['ALL'] },
  { id: 'R02', from: 'GL_LEDGERS', to: 'FUN_ALL_BUSINESS_UNITS_V', label: 'PRIMARY_LEDGER_ID', cases: ['ALL'] },
  { id: 'R03', from: 'HZ_PARTIES', to: 'HZ_CUST_ACCOUNTS', label: 'PARTY_ID (顧客)', cases: ['ALL'] },
  { id: 'R04', from: 'HZ_PARTIES', to: 'POZ_SUPPLIERS', label: 'PARTY_ID (仕入先)', cases: ['ALL'] },
  { id: 'R05', from: 'GL_CODE_COMBINATIONS', to: 'CE_BANK_ACCOUNTS', label: 'ASSET_CCID=1190', cases: ['ALL'] },
  { id: 'R06', from: 'GL_CODE_COMBINATIONS', to: 'AR_RECEIVABLES_TRX_ALL', label: 'GL_CCID=1190', cases: ['AR_ACTIVITY_OFFSET'] },

  // ネッティング設定・バッチ (Case 1)
  { id: 'R07', from: 'CE_BANK_ACCOUNTS', to: 'JE_NET_AGREEMENTS', label: 'BANK_ACCOUNT_ID', cases: ['NETTING_STD'] },
  { id: 'R08', from: 'JE_NET_AGREEMENTS', to: 'JE_NET_SUPPLIERS', label: 'AGREEMENT_ID', cases: ['NETTING_STD'] },
  { id: 'R09', from: 'JE_NET_AGREEMENTS', to: 'JE_NET_CUSTOMERS', label: 'AGREEMENT_ID', cases: ['NETTING_STD'] },
  { id: 'R10', from: 'POZ_SUPPLIERS', to: 'JE_NET_SUPPLIERS', label: 'VENDOR_ID', cases: ['NETTING_STD'] },
  { id: 'R11', from: 'HZ_CUST_ACCOUNTS', to: 'JE_NET_CUSTOMERS', label: 'CUST_ACCOUNT_ID', cases: ['NETTING_STD'] },
  { id: 'R12', from: 'JE_NET_AGREEMENTS', to: 'JE_NET_BATCHES', label: 'AGREEMENT_ID', cases: ['NETTING_STD'] },
  { id: 'R13', from: 'JE_NET_BATCHES', to: 'JE_NET_AP_INVS', label: 'BATCH_ID', cases: ['NETTING_STD'] },
  { id: 'R14', from: 'JE_NET_BATCHES', to: 'JE_NET_AR_TXNS', label: 'BATCH_ID', cases: ['NETTING_STD'] },
  { id: 'R15', from: 'AP_INVOICES_ALL', to: 'JE_NET_AP_INVS', label: 'INVOICE_ID 抽出', cases: ['NETTING_STD'] },
  { id: 'R16', from: 'RA_CUSTOMER_TRX_ALL', to: 'JE_NET_AR_TXNS', label: 'CUSTOMER_TRX_ID 抽出', cases: ['NETTING_STD'] },
  { id: 'R17', from: 'JE_NET_AP_INVS', to: 'AP_CHECKS_ALL', label: 'CHECK_ID 自動支払', cases: ['NETTING_STD'] },
  { id: 'R18', from: 'JE_NET_AR_TXNS', to: 'AR_CASH_RECEIPTS_ALL', label: 'CASH_RECEIPT_ID 自動入金', cases: ['NETTING_STD'] },

  // AR・AP取引内部
  { id: 'R19', from: 'HZ_CUST_ACCOUNTS', to: 'RA_CUSTOMER_TRX_ALL', label: 'BILL_TO_CUSTOMER_ID', cases: ['ALL'] },
  { id: 'R20', from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'CUSTOMER_TRX_ID', cases: ['ALL'] },
  { id: 'R21', from: 'AR_RECEIPT_METHODS', to: 'AR_CASH_RECEIPTS_ALL', label: 'RECEIPT_METHOD_ID', cases: ['ALL'] },
  { id: 'R22', from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: 'CASH_RECEIPT_ID', cases: ['ALL'] },
  { id: 'R23', from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'APPLIED_PAYMENT_SCHEDULE_ID', cases: ['ALL'] },
  { id: 'R24', from: 'AR_RECEIVABLES_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: 'RECEIVABLES_TRX_ID (ACTIVITY)', cases: ['AR_ACTIVITY_OFFSET'] },
  { id: 'R25', from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: 'SOURCE_ID (配賦生成)', cases: ['ALL'] },
  { id: 'R26', from: 'POZ_SUPPLIERS', to: 'AP_INVOICES_ALL', label: 'VENDOR_ID', cases: ['ALL'] },
  { id: 'R27', from: 'AP_INVOICES_ALL', to: 'AP_INVOICE_DISTRIBUTIONS_ALL', label: 'INVOICE_ID', cases: ['ALL'] },
  { id: 'R28', from: 'AP_INVOICES_ALL', to: 'AP_PAYMENT_SCHEDULES_ALL', label: 'INVOICE_ID', cases: ['ALL'] },
  { id: 'R29', from: 'CE_BANK_ACCOUNTS', to: 'AP_CHECKS_ALL', label: 'CE_BANK_ACCT_USE_ID', cases: ['ALL'] },
  { id: 'R30', from: 'AP_CHECKS_ALL', to: 'AP_INVOICE_PAYMENTS_ALL', label: 'CHECK_ID', cases: ['ALL'] },
  { id: 'R31', from: 'AP_INVOICE_PAYMENTS_ALL', to: 'AP_PAYMENT_SCHEDULES_ALL', label: 'INVOICE_ID (残高更新)', cases: ['ALL'] },

  // SLA・GL連携
  { id: 'R32', from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'AR(222) 会計連携', cases: ['ALL'] },
  { id: 'R33', from: 'AP_INVOICE_PAYMENTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'AP(200) 会計連携', cases: ['ALL'] },
  { id: 'R34', from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'ENTITY_ID', cases: ['ALL'] },
  { id: 'R35', from: 'XLA_EVENTS', to: 'XLA_AE_HEADERS', label: 'EVENT_ID', cases: ['ALL'] },
  { id: 'R36', from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', label: 'AE_HEADER_ID', cases: ['ALL'] },
  { id: 'R37', from: 'XLA_AE_LINES', to: 'XLA_DISTRIBUTION_LINKS', label: 'AE_HEADER_ID + LINE_NUM', cases: ['ALL'] },
  { id: 'R38', from: 'XLA_AE_LINES', to: 'GL_INTERFACE', label: 'GL_TRANSFER (GL_SL_LINK_ID)', cases: ['ALL'] },
  { id: 'R39', from: 'GL_INTERFACE', to: 'GL_JE_BATCHES', label: 'Journal Import', cases: ['ALL'] },
  { id: 'R40', from: 'GL_JE_BATCHES', to: 'GL_JE_HEADERS', label: 'JE_BATCH_ID', cases: ['ALL'] },
  { id: 'R41', from: 'GL_JE_HEADERS', to: 'GL_JE_LINES', label: 'JE_HEADER_ID', cases: ['ALL'] },
  { id: 'R42', from: 'GL_JE_LINES', to: 'GL_IMPORT_REFERENCES', label: 'GL_SL_LINK_ID', cases: ['ALL'] },
  { id: 'R43', from: 'GL_JE_LINES', to: 'GL_BALANCES', label: 'Posting (残高確定)', cases: ['ALL'] }
];

const CASES = {
  NETTING_STD: {
    id: 'NETTING_STD',
    shortTitle: 'CASE 1：標準ネッティング機能（JE_NET_*）による自動相殺',
    title: 'CASE 1：標準ネッティング（AP/AR Netting: JE_NET_*）による自動相殺フロー',
    subtitle: 'ネッティング契約＆専用口座設定 → AR(110万)/AP(55万)計上 → バッチ自動抽出 → 一括決済(AP支払＆AR入金自動生成) → SLA → GL転記',
    badgeColor: '#7c3aed',
    steps: [
      {
        id: 'STEP 0',
        date: '2026-12-01',
        badge: '契約・口座設定',
        title: 'STEP 0: マスタ ＆ ネッティング契約・専用口座設定',
        desc: '同一取引先「株式会社アルファ商事」を顧客(HZ_CUST_ACCOUNTS)かつ仕入先(POZ_SUPPLIERS)として設定し、ネッティング専用銀行口座（CE_BANK_ACCOUNTS.NETTING_ACCT_FLAG=Y、勘定=1190 AP/AR相殺クリアリング）を作成します。その上で JE_NET_AGREEMENTS / JE_NET_SUPPLIERS / JE_NET_CUSTOMERS にネッティング契約を登録します。',
        focusTables: ['XLE_ENTITY_PROFILES', 'FUN_ALL_BUSINESS_UNITS_V', 'GL_LEDGERS', 'GL_CODE_COMBINATIONS', 'HZ_PARTIES', 'HZ_CUST_ACCOUNTS', 'POZ_SUPPLIERS', 'CE_BANK_ACCOUNTS', 'AR_RECEIPT_METHODS', 'ZX_RATES_B', 'JE_NET_AGREEMENTS', 'JE_NET_SUPPLIERS', 'JE_NET_CUSTOMERS'],
        activeRelIds: ['R01', 'R02', 'R03', 'R04', 'R05', 'R07', 'R08', 'R09', 'R10', 'R11'],
        flows: [
          { from: 'CE_BANK_ACCOUNTS', to: 'JE_NET_AGREEMENTS', label: 'Netting専用口座紐付' },
          { from: 'POZ_SUPPLIERS', to: 'JE_NET_SUPPLIERS', label: '対象仕入先登録' },
          { from: 'HZ_CUST_ACCOUNTS', to: 'JE_NET_CUSTOMERS', label: '対象顧客登録' }
        ]
      },
      {
        id: 'STEP 1',
        date: '2026-12-05',
        badge: 'AR/AP請求計上',
        title: 'STEP 1: AR請求書(110万円) ＆ AP請求書(55万円) 計上',
        desc: '株式会社アルファ商事に対して、AR売掛請求書 AR-2026-1201（売上100万円＋仮受消費税10万円＝110万円、COMPLETE_FLAG=Y）と、AP買掛請求書 AP-2026-1201（仕入50万円＋仮払消費税5万円＝55万円、検証済・未払）をそれぞれ計上します。',
        focusTables: ['RA_CUSTOMER_TRX_ALL', 'AR_PAYMENT_SCHEDULES_ALL', 'AP_INVOICES_ALL', 'AP_INVOICE_DISTRIBUTIONS_ALL', 'AP_PAYMENT_SCHEDULES_ALL'],
        activeRelIds: ['R19', 'R20', 'R26', 'R27', 'R28'],
        flows: [
          { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'AR債権 +1,100,000' },
          { from: 'AP_INVOICES_ALL', to: 'AP_PAYMENT_SCHEDULES_ALL', label: 'AP債務 +550,000' }
        ]
      },
      {
        id: 'STEP 2',
        date: '2026-12-10',
        badge: 'バッチ抽出',
        title: 'STEP 2: ネッティング・バッチ作成 ＆ 対象取引自動抽出',
        desc: '「ネッティング決済の作成」プロセスを実行します。JE_NET_BATCHES（STATUS=SELECTED）が生成され、未消込のAP請求書 550,000円（JE_NET_AP_INVS）とAR請求書 1,100,000円（JE_NET_AR_TXNS）を自動抽出。両者の小さい方である 550,000円 を相殺金額（TOTAL_NETTED_AMOUNT）として確定し、契約の重複実行を防ぐため IN_PROCESS_FLAG=Y にロックされます。',
        focusTables: ['JE_NET_AGREEMENTS', 'JE_NET_BATCHES', 'JE_NET_AP_INVS', 'JE_NET_AR_TXNS', 'AP_INVOICES_ALL', 'RA_CUSTOMER_TRX_ALL'],
        activeRelIds: ['R12', 'R13', 'R14', 'R15', 'R16'],
        flows: [
          { from: 'JE_NET_AGREEMENTS', to: 'JE_NET_BATCHES', label: 'バッチ作成(SELECTED)' },
          { from: 'AP_INVOICES_ALL', to: 'JE_NET_AP_INVS', label: 'AP 55万 全額抽出' },
          { from: 'RA_CUSTOMER_TRX_ALL', to: 'JE_NET_AR_TXNS', label: 'AR 110万中 55万抽出' }
        ]
      },
      {
        id: 'STEP 3',
        date: '2026-12-12',
        badge: '自動一括決済',
        title: 'STEP 3: バッチ決済(Settle) → AP支払＆AR入金自動同時生成',
        desc: 'ネッティング・バッチを決済（Settle）すると、システムが単一トランザクションでAP支払とAR入金を自動同時生成します。AP側では支払タイプ N（Netting）の AP_CHECKS_ALL（55万円）が作成されAP債務残高は0円・PAYMENT_STATUS_FLAG=Yへ。AR側では入金方法 AP/AR Netting の AR_CASH_RECEIPTS_ALL（55万円）と消込明細が作成されAR債権残高が 1,100,000→550,000円（OP）へ更新。生成された CHECK_ID / CASH_RECEIPT_ID は JE_NET_AP_INVS / JE_NET_AR_TXNS に書き戻されます。',
        focusTables: ['JE_NET_AGREEMENTS', 'JE_NET_BATCHES', 'JE_NET_AP_INVS', 'JE_NET_AR_TXNS', 'AP_CHECKS_ALL', 'AP_INVOICE_PAYMENTS_ALL', 'AP_INVOICES_ALL', 'AP_PAYMENT_SCHEDULES_ALL', 'AR_CASH_RECEIPTS_ALL', 'AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'AR_PAYMENT_SCHEDULES_ALL'],
        activeRelIds: ['R17', 'R18', 'R21', 'R22', 'R23', 'R25', 'R29', 'R30', 'R31'],
        flows: [
          { from: 'JE_NET_AP_INVS', to: 'AP_CHECKS_ALL', label: 'AP自動支払(55万/残0)' },
          { from: 'JE_NET_AR_TXNS', to: 'AR_CASH_RECEIPTS_ALL', label: 'AR自動入金(55万/残55万)' },
          { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: '借:相殺ｸﾘｱﾘﾝｸﾞ/貸:売掛' }
        ]
      },
      {
        id: 'STEP 4',
        date: '2026-12-15',
        badge: 'SLA会計作成',
        title: 'STEP 4: SLA会計作成（AP:200 ＆ AR:222 一括仕訳化）',
        desc: 'AR（222：請求計上・ネッティング入金消込）および AP（200：請求計上・ネッティング支払）の計4イベントについて Create Accounting を実行します。XLA_AE_LINES に10行（借方＝貸方＝2,750,000円）が生成され、AP側貸方 550,000円とAR側借方 550,000円の「AP/AR相殺クリアリング(1190)」が完全に相殺ゼロとなることが確認できます。',
        focusTables: ['XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS', 'XLA_AE_HEADERS', 'XLA_AE_LINES', 'XLA_DISTRIBUTION_LINKS', 'AP_INVOICE_DISTRIBUTIONS_ALL', 'AP_INVOICE_PAYMENTS_ALL', 'AR_DISTRIBUTIONS_ALL'],
        activeRelIds: ['R32', 'R33', 'R34', 'R35', 'R36', 'R37'],
        flows: [
          { from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'AR(222) 2イベント' },
          { from: 'AP_INVOICE_PAYMENTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'AP(200) 2イベント' },
          { from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', label: '10行 Dr=Cr 275万' }
        ]
      },
      {
        id: 'STEP 5',
        date: '2026-12-20',
        badge: 'GL転記・確定',
        title: 'STEP 5: GL仕訳インポート・転記 ＆ 期末残高確定',
        desc: 'SLA仕訳を GL_INTERFACE 経由で総勘定元帳へインポート・転記（STATUS=P）し、XLA_AE_HEADERS.GL_TRANSFER_STATUS_CODE を Y へ更新します。GL_BALANCES の期末残高は 売掛金 550,000円・買掛金 0円・AP/AR相殺クリアリング 0円・仮払消費税 50,000円・仮受消費税 -100,000円・仕入高 500,000円・売上高 -1,000,000円 で完全一致します。',
        focusTables: ['XLA_AE_HEADERS', 'GL_INTERFACE', 'GL_JE_BATCHES', 'GL_JE_HEADERS', 'GL_JE_LINES', 'GL_IMPORT_REFERENCES', 'GL_BALANCES'],
        activeRelIds: ['R38', 'R39', 'R40', 'R41', 'R42', 'R43'],
        flows: [
          { from: 'XLA_AE_LINES', to: 'GL_INTERFACE', label: 'GL転送 (GL_SL_LINK_ID)' },
          { from: 'GL_JE_HEADERS', to: 'GL_JE_LINES', label: '仕訳転記 (STATUS=P)' },
          { from: 'GL_JE_LINES', to: 'GL_BALANCES', label: '残高確定 (ｸﾘｱﾘﾝｸﾞ=0)' }
        ]
      }
    ]
  },

  AR_ACTIVITY_OFFSET: {
    id: 'AR_ACTIVITY_OFFSET',
    shortTitle: 'CASE 2：AR入金活動（0円入金＋Activity）＆ APクリアリング支払相殺',
    title: 'CASE 2：AR入金活動（Receivables Activity）＆ APクリアリング支払による相殺フロー',
    subtitle: 'AR売掛管理活動＆APクリアリング口座設定 → AR(110万)/AP(55万)計上 → AR 0円入金＋活動相殺 → AP手動支払 → SLA → GL転記',
    badgeColor: '#0284c7',
    steps: [
      {
        id: 'STEP 0',
        date: '2026-12-01',
        badge: '活動・口座設定',
        title: 'STEP 0: マスタ ＆ AR売掛管理活動・APクリアリング口座設定',
        desc: '標準ネッティング契約（JE_NET_*）を使わずに相殺を行う準備として、AR側に売掛管理活動（AR_RECEIVABLES_TRX_ALL：名称「AP/AR相殺クリアリング」、勘定=1190）を定義し、AP側に相殺支払用のクリアリング銀行口座（CE_BANK_ACCOUNTS：NETTING_ACCT_FLAG=N、勘定=1190）を設定します。',
        focusTables: ['XLE_ENTITY_PROFILES', 'FUN_ALL_BUSINESS_UNITS_V', 'GL_LEDGERS', 'GL_CODE_COMBINATIONS', 'HZ_PARTIES', 'HZ_CUST_ACCOUNTS', 'POZ_SUPPLIERS', 'CE_BANK_ACCOUNTS', 'AR_RECEIPT_METHODS', 'AR_RECEIVABLES_TRX_ALL', 'ZX_RATES_B'],
        activeRelIds: ['R01', 'R02', 'R03', 'R04', 'R05', 'R06'],
        flows: [
          { from: 'GL_CODE_COMBINATIONS', to: 'AR_RECEIVABLES_TRX_ALL', label: 'AR活動CCID=1190設定' },
          { from: 'GL_CODE_COMBINATIONS', to: 'CE_BANK_ACCOUNTS', label: 'APｸﾘｱﾘﾝｸﾞ口座=1190' }
        ]
      },
      {
        id: 'STEP 1',
        date: '2026-12-05',
        badge: 'AR/AP請求計上',
        title: 'STEP 1: AR請求書(110万円) ＆ AP請求書(55万円) 計上',
        desc: 'Case 1 と全く同一の取引（株式会社アルファ商事宛 AR請求書 1,100,000円 ＆ AP請求書 550,000円）を計上します。同一条件で2パターンのテーブル経路と仕訳構造を比較できます。',
        focusTables: ['RA_CUSTOMER_TRX_ALL', 'AR_PAYMENT_SCHEDULES_ALL', 'AP_INVOICES_ALL', 'AP_INVOICE_DISTRIBUTIONS_ALL', 'AP_PAYMENT_SCHEDULES_ALL'],
        activeRelIds: ['R19', 'R20', 'R26', 'R27', 'R28'],
        flows: [
          { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'AR債権 +1,100,000' },
          { from: 'AP_INVOICES_ALL', to: 'AP_PAYMENT_SCHEDULES_ALL', label: 'AP債務 +550,000' }
        ]
      },
      {
        id: 'STEP 2',
        date: '2026-12-10',
        badge: 'AR 0円入金＋活動',
        title: 'STEP 2: AR側 0円入金登録 ＆ 売掛消込＋入金活動(ACTIVITY)相殺',
        desc: 'AR側で金額 0円 の入金（RCPT-ZERO-1201, AMOUNT=0）を作成し、AR_RECEIVABLE_APPLICATIONS_ALL に①請求書消込（STATUS=APP, +550,000円）と②入金活動適用（STATUS=ACTIVITY, RECEIVABLES_TRX_ID=AP/AR相殺クリアリング, -550,000円）を登録します。合計0円で完全バランスし、預金を動かさずに「借：AP/AR相殺クリアリング 55万 / 貸：売掛金 55万」を形成（AR残高 110万→55万）。※差額55万円が実際に銀行入金される場合は、55万円の入金に対して請求書+110万・活動-55万と適用すれば全額一括消込も応用可能です。',
        focusTables: ['AR_RECEIVABLES_TRX_ALL', 'AR_CASH_RECEIPTS_ALL', 'AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'AR_PAYMENT_SCHEDULES_ALL'],
        activeRelIds: ['R21', 'R22', 'R23', 'R24', 'R25'],
        flows: [
          { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '0円入金(APP+55万/ACT-55万)' },
          { from: 'AR_RECEIVABLES_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '相殺Activity適用(-55万)' },
          { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: '借:相殺ｸﾘｱﾘﾝｸﾞ/貸:売掛' }
        ]
      },
      {
        id: 'STEP 3',
        date: '2026-12-12',
        badge: 'APクリアリング支払',
        title: 'STEP 3: AP側 相殺クリアリング口座による手動クイック支払',
        desc: 'AR側で計上した相殺クリアリング仮勘定（借方55万円）を消し込むため、AP側で対象請求書 AP-2026-1201（550,000円）に対し、相殺クリアリング口座を指定したクイック支払（AP_CHECKS_ALL.PAYMENT_TYPE_FLAG=Q）を実行します。AP債務残高は 550,000→0円（PAYMENT_STATUS_FLAG=Y）となり、貸方に相殺クリアリング 550,000円が計上され仮勘定が均衡します。',
        focusTables: ['CE_BANK_ACCOUNTS', 'AP_CHECKS_ALL', 'AP_INVOICE_PAYMENTS_ALL', 'AP_INVOICES_ALL', 'AP_PAYMENT_SCHEDULES_ALL'],
        activeRelIds: ['R29', 'R30', 'R31'],
        flows: [
          { from: 'CE_BANK_ACCOUNTS', to: 'AP_CHECKS_ALL', label: 'ｸﾘｱﾘﾝｸﾞ口座クイック支払' },
          { from: 'AP_CHECKS_ALL', to: 'AP_INVOICE_PAYMENTS_ALL', label: 'AP支払消込 550,000' },
          { from: 'AP_INVOICE_PAYMENTS_ALL', to: 'AP_PAYMENT_SCHEDULES_ALL', label: 'AP残高 55万→0 (完済)' }
        ]
      },
      {
        id: 'STEP 4',
        date: '2026-12-15',
        badge: 'SLA会計作成',
        title: 'STEP 4: SLA会計作成（AP:200 ＆ AR:222 一括仕訳化）',
        desc: 'AR（請求計上・0円入金ACTIVITY相殺）および AP（請求計上・クリアリング支払）の計4イベントについて Create Accounting を実行します。AR相殺の借方行の会計クラスが Case 1 の CASH ではなく ACTIVITY として記録される点が特徴です。借方合計＝貸方合計＝2,750,000円で、クリアリング勘定1190は完全ゼロ均衡します。',
        focusTables: ['XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS', 'XLA_AE_HEADERS', 'XLA_AE_LINES', 'XLA_DISTRIBUTION_LINKS', 'AP_INVOICE_DISTRIBUTIONS_ALL', 'AP_INVOICE_PAYMENTS_ALL', 'AR_DISTRIBUTIONS_ALL'],
        activeRelIds: ['R32', 'R33', 'R34', 'R35', 'R36', 'R37'],
        flows: [
          { from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'AR(222) ACTIVITY仕訳' },
          { from: 'AP_INVOICE_PAYMENTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'AP(200) クイック支払仕訳' },
          { from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', label: '10行 Dr=Cr 275万' }
        ]
      },
      {
        id: 'STEP 5',
        date: '2026-12-20',
        badge: 'GL転記・確定',
        title: 'STEP 5: GL仕訳インポート・転記 ＆ 期末残高確定（Case 1と完全一致）',
        desc: 'GL_INTERFACE 経由で総勘定元帳へ転記（STATUS=P）し、GL_BALANCES を確定します。最終的な勘定残高（売掛金 550,000円 / 買掛金 0円 / 相殺クリアリング 0円 / 仮払税 50,000円 / 仮受税 -100,000円 / 仕入 500,000円 / 売上 -1,000,000円）は Case 1 と完全に一致し、「自動バッチ統制(JE_NET_*)」と「柔軟なスポット運用(AR入金活動＋AP手動支払)」の違いを明確に対比できます。',
        focusTables: ['XLA_AE_HEADERS', 'GL_INTERFACE', 'GL_JE_BATCHES', 'GL_JE_HEADERS', 'GL_JE_LINES', 'GL_IMPORT_REFERENCES', 'GL_BALANCES'],
        activeRelIds: ['R38', 'R39', 'R40', 'R41', 'R42', 'R43'],
        flows: [
          { from: 'XLA_AE_LINES', to: 'GL_INTERFACE', label: 'GL転送 (GL_SL_LINK_ID)' },
          { from: 'GL_JE_HEADERS', to: 'GL_JE_LINES', label: '仕訳転記 (STATUS=P)' },
          { from: 'GL_JE_LINES', to: 'GL_BALANCES', label: 'Case1と同額残高確定' }
        ]
      }
    ]
  }
};

function makeBaseMasters(caseId) {
  const isNetting = caseId === 'NETTING_STD';
  const st = {};
  Object.keys(TABLES).forEach(tid => { st[tid] = []; });

  st.XLE_ENTITY_PROFILES = [
    { LEGAL_ENTITY_ID: 20101, NAME: '株式会社テスト商事', COUNTRY: 'JP', LEGAL_ENTITY_IDENTIFIER: 'JP-1000012345678' }
  ];
  st.FUN_ALL_BUSINESS_UNITS_V = [
    { BU_ID: 30001, BU_NAME: 'KGJPN_東京本社BU', LEGAL_ENTITY_ID: 20101, PRIMARY_LEDGER_ID: 1001, STATUS: 'A' }
  ];
  st.GL_LEDGERS = [
    { LEDGER_ID: 1001, NAME: 'KGJPN_主元帳(JPY)', CURRENCY_CODE: 'JPY', CHART_OF_ACCOUNTS_ID: 101, PERIOD_SET_NAME: 'KGJPN_CAL' }
  ];
  st.GL_CODE_COMBINATIONS = Object.values(CCID_LIST).map(c => ({
    CODE_COMBINATION_ID: c.ccid,
    SEGMENT_CONCAT: c.concat,
    ACCOUNT_NAME: c.name,
    ACCOUNT_TYPE: c.type,
    ENABLED_FLAG: 'Y'
  }));
  st.HZ_PARTIES = [
    { PARTY_ID: 50001, PARTY_NUMBER: 'PTY-ALPHA-001', PARTY_NAME: '株式会社アルファ商事', PARTY_TYPE: 'ORGANIZATION', STATUS: 'A' }
  ];
  st.HZ_CUST_ACCOUNTS = [
    { CUST_ACCOUNT_ID: 60001, PARTY_ID: 50001, ACCOUNT_NUMBER: 'CUST-ALPHA-01', ACCOUNT_NAME: '株式会社アルファ商事(顧客)', STATUS: 'A' }
  ];
  st.POZ_SUPPLIERS = [
    { VENDOR_ID: 70001, PARTY_ID: 50001, SEGMENT1: 'SUPP-ALPHA-01', VENDOR_NAME: '株式会社アルファ商事(仕入先)', ENABLED_FLAG: 'Y' }
  ];
  st.CE_BANK_ACCOUNTS = [
    {
      BANK_ACCOUNT_ID: 40001,
      BANK_ACCOUNT_NAME: 'みずほ銀行_本店普通口座',
      BANK_ACCOUNT_NUM: '001-1234567',
      CURRENCY_CODE: 'JPY',
      NETTING_ACCT_FLAG: 'N',
      ASSET_CODE_COMBINATION_ID: 1001,
      ACCOUNT_OWNER_ORG_ID: 20101
    },
    isNetting
      ? {
          BANK_ACCOUNT_ID: 40090,
          BANK_ACCOUNT_NAME: 'AP/ARネッティング専用口座',
          BANK_ACCOUNT_NUM: 'NET-9999001',
          CURRENCY_CODE: 'JPY',
          NETTING_ACCT_FLAG: 'Y',
          ASSET_CODE_COMBINATION_ID: 1190,
          ACCOUNT_OWNER_ORG_ID: 20101
        }
      : {
          BANK_ACCOUNT_ID: 40095,
          BANK_ACCOUNT_NAME: 'AP相殺クリアリング仮想口座',
          BANK_ACCOUNT_NUM: 'CLR-9999002',
          CURRENCY_CODE: 'JPY',
          NETTING_ACCT_FLAG: 'N',
          ASSET_CODE_COMBINATION_ID: 1190,
          ACCOUNT_OWNER_ORG_ID: 20101
        }
  ];
  st.AR_RECEIPT_METHODS = [
    isNetting
      ? { RECEIPT_METHOD_ID: 9001, NAME: 'AP/AR Netting', PAYMENT_CHANNEL_CODE: 'NETTING', START_DATE: '2026-01-01' }
      : { RECEIPT_METHOD_ID: 9002, NAME: '銀行振込・0円相殺用(MANUAL)', PAYMENT_CHANNEL_CODE: 'MANUAL', START_DATE: '2026-01-01' }
  ];
  st.AR_RECEIVABLES_TRX_ALL = isNetting
    ? []
    : [
        {
          RECEIVABLES_TRX_ID: 8501,
          ORG_ID: 30001,
          NAME: 'AP/AR相殺クリアリング',
          TYPE: 'WRITEOFF',
          STATUS: 'A',
          GL_CODE_COMBINATION_ID: 1190,
          ACCOUNTING_AFFECT_FLAG: 'Y'
        }
      ];
  st.ZX_RATES_B = [
    { TAX_RATE_ID: 1010, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX_RATE_CODE: 'JP_STD_10', PERCENTAGE_RATE: 10, ACTIVE_FLAG: 'Y' }
  ];

  if (isNetting) {
    st.JE_NET_AGREEMENTS = [
      {
        AGREEMENT_ID: 75001,
        AGREEMENT_NAME: 'AGR_アルファ商事_AP_AR相殺契約',
        LEGAL_ENTITY_ID: 20101,
        BANK_ACCOUNT_ID: 40090,
        NET_CURRENCY_RULE_CODE: 'SINGLE_CURRENCY',
        NET_ORDER_RULE_CODE: 'DUE_DATE',
        NET_BALANCE_RULE_CODE: 'NET_ALWAYS',
        NET_CURRENCY_CODE: 'JPY',
        SHIKYU_RULE_CODE: 'N',
        IN_PROCESS_FLAG: 'N',
        AGREEMENT_START_DATE: '2026-01-01'
      }
    ];
    st.JE_NET_SUPPLIERS = [
      { NETTING_SUPPLIER_ID: 75101, AGREEMENT_ID: 75001, VENDOR_ID: 70001, VENDOR_SITE_ID: 70101, SUPPLIER_PRIORITY: 1, LEGAL_ENTITY_ID: 20101 }
    ];
    st.JE_NET_CUSTOMERS = [
      { NETTING_CUSTOMER_ID: 75201, AGREEMENT_ID: 75001, CUST_ACCOUNT_ID: 60001, CUST_SITE_USE_ID: 60101, CUST_PRIORITY: 1, LEGAL_ENTITY_ID: 20101 }
    ];
  }

  return st;
}

function buildSlaAndGl(st, caseId, includeGl) {
  const isNetting = caseId === 'NETTING_STD';
  const rcptNum = isNetting ? 'NET-RCPT-1201' : 'RCPT-ZERO-1201';
  const rcptId = isNetting ? 910001 : 910101;
  const chkId = isNetting ? 800001 : 800101;
  const chkNum = isNetting ? 800001 : 800101;
  const arClearClass = isNetting ? 'CASH' : 'ACTIVITY';
  const arClearDesc = isNetting ? 'ARネッティング自動入金(相殺クリアリング)' : 'AR 0円入金・売掛管理活動(AP/AR相殺クリアリング)';
  const apPayDesc = isNetting ? 'APネッティング自動支払(相殺クリアリング)' : 'APクリアリング口座クイック支払(相殺)';
  const transferStatus = includeGl ? 'Y' : 'N';

  st.XLA_TRANSACTION_ENTITIES = [
    { ENTITY_ID: 50001, APPLICATION_ID: 222, LEDGER_ID: 1001, ENTITY_CODE: 'TRANSACTIONS', SOURCE_ID_INT_1: 610001, TRANSACTION_NUMBER: 'AR-2026-1201' },
    { ENTITY_ID: 50002, APPLICATION_ID: 200, LEDGER_ID: 1001, ENTITY_CODE: 'AP_INVOICES', SOURCE_ID_INT_1: 710001, TRANSACTION_NUMBER: 'AP-2026-1201' },
    { ENTITY_ID: 50003, APPLICATION_ID: 222, LEDGER_ID: 1001, ENTITY_CODE: 'RECEIPTS', SOURCE_ID_INT_1: rcptId, TRANSACTION_NUMBER: rcptNum },
    { ENTITY_ID: 50004, APPLICATION_ID: 200, LEDGER_ID: 1001, ENTITY_CODE: 'AP_PAYMENTS', SOURCE_ID_INT_1: chkId, TRANSACTION_NUMBER: String(chkNum) }
  ];

  st.XLA_EVENTS = [
    { EVENT_ID: 51001, APPLICATION_ID: 222, ENTITY_ID: 50001, EVENT_TYPE_CODE: 'INV_CREATE', EVENT_DATE: '2026-12-05', EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' },
    { EVENT_ID: 51002, APPLICATION_ID: 200, ENTITY_ID: 50002, EVENT_TYPE_CODE: 'INVOICE_VALIDATED', EVENT_DATE: '2026-12-05', EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' },
    { EVENT_ID: 51003, APPLICATION_ID: 222, ENTITY_ID: 50003, EVENT_TYPE_CODE: 'RECP_CREATE', EVENT_DATE: isNetting ? '2026-12-12' : '2026-12-10', EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' },
    { EVENT_ID: 51004, APPLICATION_ID: 200, ENTITY_ID: 50004, EVENT_TYPE_CODE: 'PAYMENT_CREATED', EVENT_DATE: '2026-12-12', EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' }
  ];

  st.XLA_AE_HEADERS = [
    { AE_HEADER_ID: 52001, APPLICATION_ID: 222, LEDGER_ID: 1001, EVENT_ID: 51001, ACCOUNTING_DATE: '2026-12-05', JE_CATEGORY_NAME: 'Sales Invoices', GL_TRANSFER_STATUS_CODE: transferStatus, ACCOUNTING_ENTRY_STATUS_CODE: 'F' },
    { AE_HEADER_ID: 52002, APPLICATION_ID: 200, LEDGER_ID: 1001, EVENT_ID: 51002, ACCOUNTING_DATE: '2026-12-05', JE_CATEGORY_NAME: 'Purchase Invoices', GL_TRANSFER_STATUS_CODE: transferStatus, ACCOUNTING_ENTRY_STATUS_CODE: 'F' },
    { AE_HEADER_ID: 52003, APPLICATION_ID: 222, LEDGER_ID: 1001, EVENT_ID: 51003, ACCOUNTING_DATE: isNetting ? '2026-12-12' : '2026-12-10', JE_CATEGORY_NAME: 'Receipts', GL_TRANSFER_STATUS_CODE: transferStatus, ACCOUNTING_ENTRY_STATUS_CODE: 'F' },
    { AE_HEADER_ID: 52004, APPLICATION_ID: 200, LEDGER_ID: 1001, EVENT_ID: 51004, ACCOUNTING_DATE: '2026-12-12', JE_CATEGORY_NAME: 'Payments', GL_TRANSFER_STATUS_CODE: transferStatus, ACCOUNTING_ENTRY_STATUS_CODE: 'F' }
  ];

  const aeLines = [
    // AR請求 (52001): 1,100,000
    { AE_HEADER_ID: 52001, AE_LINE_NUM: 1, ACCOUNTING_CLASS_CODE: 'RECEIVABLE', CODE_COMBINATION_ID: 1110, ACCOUNTED_DR: 1100000, ACCOUNTED_CR: 0, GL_SL_LINK_ID: 60001, DESCRIPTION: 'AR請求書 AR-2026-1201 売掛金計上' },
    { AE_HEADER_ID: 52001, AE_LINE_NUM: 2, ACCOUNTING_CLASS_CODE: 'REVENUE', CODE_COMBINATION_ID: 4101, ACCOUNTED_DR: 0, ACCOUNTED_CR: 1000000, GL_SL_LINK_ID: 60002, DESCRIPTION: 'AR請求書 AR-2026-1201 売上高(標準10%)' },
    { AE_HEADER_ID: 52001, AE_LINE_NUM: 3, ACCOUNTING_CLASS_CODE: 'TAX', CODE_COMBINATION_ID: 2501, ACCOUNTED_DR: 0, ACCOUNTED_CR: 100000, GL_SL_LINK_ID: 60003, DESCRIPTION: 'AR請求書 AR-2026-1201 仮受消費税10%' },
    // AP請求 (52002): 550,000
    { AE_HEADER_ID: 52002, AE_LINE_NUM: 1, ACCOUNTING_CLASS_CODE: 'ITEM_EXPENSE', CODE_COMBINATION_ID: 5101, ACCOUNTED_DR: 500000, ACCOUNTED_CR: 0, GL_SL_LINK_ID: 60004, DESCRIPTION: 'AP請求書 AP-2026-1201 仕入高(標準10%)' },
    { AE_HEADER_ID: 52002, AE_LINE_NUM: 2, ACCOUNTING_CLASS_CODE: 'TAX', CODE_COMBINATION_ID: 1501, ACCOUNTED_DR: 50000, ACCOUNTED_CR: 0, GL_SL_LINK_ID: 60005, DESCRIPTION: 'AP請求書 AP-2026-1201 仮払消費税10%' },
    { AE_HEADER_ID: 52002, AE_LINE_NUM: 3, ACCOUNTING_CLASS_CODE: 'LIABILITY', CODE_COMBINATION_ID: 2101, ACCOUNTED_DR: 0, ACCOUNTED_CR: 550000, GL_SL_LINK_ID: 60006, DESCRIPTION: 'AP請求書 AP-2026-1201 買掛金計上' },
    // AR相殺消込 (52003): 550,000
    { AE_HEADER_ID: 52003, AE_LINE_NUM: 1, ACCOUNTING_CLASS_CODE: arClearClass, CODE_COMBINATION_ID: 1190, ACCOUNTED_DR: 550000, ACCOUNTED_CR: 0, GL_SL_LINK_ID: 60007, DESCRIPTION: arClearDesc },
    { AE_HEADER_ID: 52003, AE_LINE_NUM: 2, ACCOUNTING_CLASS_CODE: 'RECEIVABLE', CODE_COMBINATION_ID: 1110, ACCOUNTED_DR: 0, ACCOUNTED_CR: 550000, GL_SL_LINK_ID: 60008, DESCRIPTION: 'AR請求書 AR-2026-1201 売掛金一部相殺消込' },
    // AP相殺支払 (52004): 550,000
    { AE_HEADER_ID: 52004, AE_LINE_NUM: 1, ACCOUNTING_CLASS_CODE: 'LIABILITY', CODE_COMBINATION_ID: 2101, ACCOUNTED_DR: 550000, ACCOUNTED_CR: 0, GL_SL_LINK_ID: 60009, DESCRIPTION: 'AP請求書 AP-2026-1201 買掛金全額相殺' },
    { AE_HEADER_ID: 52004, AE_LINE_NUM: 2, ACCOUNTING_CLASS_CODE: 'CASH', CODE_COMBINATION_ID: 1190, ACCOUNTED_DR: 0, ACCOUNTED_CR: 550000, GL_SL_LINK_ID: 60010, DESCRIPTION: apPayDesc }
  ].map(l => ({
    ...l,
    SEGMENT_CONCAT: CCID_LIST[l.CODE_COMBINATION_ID].concat,
    ACCOUNT_NAME: CCID_LIST[l.CODE_COMBINATION_ID].name
  }));
  st.XLA_AE_LINES = aeLines;

  st.XLA_DISTRIBUTION_LINKS = [
    { AE_HEADER_ID: 52001, AE_LINE_NUM: 1, EVENT_ID: 51001, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 611001 },
    { AE_HEADER_ID: 52001, AE_LINE_NUM: 2, EVENT_ID: 51001, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 611002 },
    { AE_HEADER_ID: 52001, AE_LINE_NUM: 3, EVENT_ID: 51001, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 611003 },
    { AE_HEADER_ID: 52002, AE_LINE_NUM: 1, EVENT_ID: 51002, SOURCE_DISTRIBUTION_TYPE: 'AP_INV_DIST', SOURCE_DISTRIBUTION_ID_NUM_1: 711001 },
    { AE_HEADER_ID: 52002, AE_LINE_NUM: 2, EVENT_ID: 51002, SOURCE_DISTRIBUTION_TYPE: 'AP_INV_DIST', SOURCE_DISTRIBUTION_ID_NUM_1: 711002 },
    { AE_HEADER_ID: 52002, AE_LINE_NUM: 3, EVENT_ID: 51002, SOURCE_DISTRIBUTION_TYPE: 'AP_INV_DIST', SOURCE_DISTRIBUTION_ID_NUM_1: 711003 },
    { AE_HEADER_ID: 52003, AE_LINE_NUM: 1, EVENT_ID: 51003, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 930001 },
    { AE_HEADER_ID: 52003, AE_LINE_NUM: 2, EVENT_ID: 51003, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 930002 },
    { AE_HEADER_ID: 52004, AE_LINE_NUM: 1, EVENT_ID: 51004, SOURCE_DISTRIBUTION_TYPE: 'AP_PMT_DIST', SOURCE_DISTRIBUTION_ID_NUM_1: 810001 },
    { AE_HEADER_ID: 52004, AE_LINE_NUM: 2, EVENT_ID: 51004, SOURCE_DISTRIBUTION_TYPE: 'AP_PMT_DIST', SOURCE_DISTRIBUTION_ID_NUM_1: 810002 }
  ];

  // 請求・支払明細のPOSTED_FLAG更新
  st.AP_INVOICE_DISTRIBUTIONS_ALL.forEach(r => { r.POSTED_FLAG = 'Y'; });
  st.AP_INVOICE_PAYMENTS_ALL.forEach(r => { r.POSTED_FLAG = 'Y'; });

  if (!includeGl) return;

  st.GL_INTERFACE = aeLines.map((l, i) => ({
    GROUP_ID: 99001,
    REFERENCE26: `${l.AE_HEADER_ID}-${l.AE_LINE_NUM}`,
    LEDGER_ID: 1001,
    STATUS: 'PROCESSED',
    USER_JE_SOURCE_NAME: (l.AE_HEADER_ID === 52001 || l.AE_HEADER_ID === 52003) ? 'Receivables' : 'Payables',
    CODE_COMBINATION_ID: l.CODE_COMBINATION_ID,
    ACCOUNTED_DR: l.ACCOUNTED_DR,
    ACCOUNTED_CR: l.ACCOUNTED_CR,
    GL_SL_LINK_ID: l.GL_SL_LINK_ID,
    ACCOUNTING_DATE: (l.AE_HEADER_ID <= 52002) ? '2026-12-05' : '2026-12-12'
  }));

  st.GL_JE_BATCHES = [
    { JE_BATCH_ID: 70001, NAME: `AR_${caseId}_2026-12`, STATUS: 'P', DEFAULT_PERIOD_NAME: '2026-12', RUNNING_TOTAL_ACCOUNTED_DR: 1650000, RUNNING_TOTAL_ACCOUNTED_CR: 1650000 },
    { JE_BATCH_ID: 70002, NAME: `AP_${caseId}_2026-12`, STATUS: 'P', DEFAULT_PERIOD_NAME: '2026-12', RUNNING_TOTAL_ACCOUNTED_DR: 1100000, RUNNING_TOTAL_ACCOUNTED_CR: 1100000 }
  ];

  st.GL_JE_HEADERS = [
    { JE_HEADER_ID: 71001, JE_BATCH_ID: 70001, LEDGER_ID: 1001, JE_SOURCE: 'Receivables', JE_CATEGORY: 'Sales Invoices', PERIOD_NAME: '2026-12', STATUS: 'P', RUNNING_TOTAL_DR: 1100000, RUNNING_TOTAL_CR: 1100000 },
    { JE_HEADER_ID: 71002, JE_BATCH_ID: 70002, LEDGER_ID: 1001, JE_SOURCE: 'Payables', JE_CATEGORY: 'Purchase Invoices', PERIOD_NAME: '2026-12', STATUS: 'P', RUNNING_TOTAL_DR: 550000, RUNNING_TOTAL_CR: 550000 },
    { JE_HEADER_ID: 71003, JE_BATCH_ID: 70001, LEDGER_ID: 1001, JE_SOURCE: 'Receivables', JE_CATEGORY: 'Receipts', PERIOD_NAME: '2026-12', STATUS: 'P', RUNNING_TOTAL_DR: 550000, RUNNING_TOTAL_CR: 550000 },
    { JE_HEADER_ID: 71004, JE_BATCH_ID: 70002, LEDGER_ID: 1001, JE_SOURCE: 'Payables', JE_CATEGORY: 'Payments', PERIOD_NAME: '2026-12', STATUS: 'P', RUNNING_TOTAL_DR: 550000, RUNNING_TOTAL_CR: 550000 }
  ];

  const hdrMap = { 52001: 71001, 52002: 71002, 52003: 71003, 52004: 71004 };
  st.GL_JE_LINES = aeLines.map(l => ({
    JE_HEADER_ID: hdrMap[l.AE_HEADER_ID],
    JE_LINE_NUM: l.AE_LINE_NUM,
    LEDGER_ID: 1001,
    PERIOD_NAME: '2026-12',
    CODE_COMBINATION_ID: l.CODE_COMBINATION_ID,
    SEGMENT_CONCAT: l.SEGMENT_CONCAT,
    ACCOUNT_NAME: l.ACCOUNT_NAME,
    ACCOUNTED_DR: l.ACCOUNTED_DR,
    ACCOUNTED_CR: l.ACCOUNTED_CR,
    STATUS: 'P',
    DESCRIPTION: l.DESCRIPTION
  }));

  st.GL_IMPORT_REFERENCES = aeLines.map(l => ({
    JE_HEADER_ID: hdrMap[l.AE_HEADER_ID],
    JE_LINE_NUM: l.AE_LINE_NUM,
    JE_BATCH_ID: (l.AE_HEADER_ID === 52001 || l.AE_HEADER_ID === 52003) ? 70001 : 70002,
    GL_SL_LINK_ID: l.GL_SL_LINK_ID,
    GL_SL_LINK_TABLE: 'XLAJEL',
    REFERENCE_5: String(l.AE_HEADER_ID)
  }));

  const balOrder = [1110, 1190, 1501, 2101, 2501, 4101, 5101];
  st.GL_BALANCES = balOrder.map(ccid => {
    const pDr = aeLines.filter(l => l.CODE_COMBINATION_ID === ccid).reduce((s, l) => s + l.ACCOUNTED_DR, 0);
    const pCr = aeLines.filter(l => l.CODE_COMBINATION_ID === ccid).reduce((s, l) => s + l.ACCOUNTED_CR, 0);
    return {
      LEDGER_ID: 1001,
      CODE_COMBINATION_ID: ccid,
      SEGMENT_CONCAT: CCID_LIST[ccid].concat,
      ACCOUNT_NAME: CCID_LIST[ccid].name,
      PERIOD_NAME: '2026-12',
      CURRENCY_CODE: 'JPY',
      BEGIN_BALANCE_DR: 0,
      BEGIN_BALANCE_CR: 0,
      PERIOD_NET_DR: pDr,
      PERIOD_NET_CR: pCr,
      END_BALANCE: pDr - pCr
    };
  });
}

function computeStateAtStep(caseId, stepIndex) {
  const st = makeBaseMasters(caseId);

  // STEP 1 以降: 共通の AR請求書(110万円) ＆ AP請求書(55万円) 計上
  if (stepIndex >= 1) {
    st.RA_CUSTOMER_TRX_ALL = [
      {
        CUSTOMER_TRX_ID: 610001,
        TRX_NUMBER: 'AR-2026-1201',
        TRX_DATE: '2026-12-05',
        BILL_TO_CUSTOMER_ID: 60001,
        INVOICE_CURRENCY_CODE: 'JPY',
        COMPLETE_FLAG: 'Y',
        ORG_ID: 30001
      }
    ];
    st.AR_PAYMENT_SCHEDULES_ALL = [
      {
        PAYMENT_SCHEDULE_ID: 620001,
        CUSTOMER_TRX_ID: 610001,
        CUSTOMER_ID: 60001,
        TRX_NUMBER: 'AR-2026-1201',
        DUE_DATE: '2026-12-31',
        AMOUNT_DUE_ORIGINAL: 1100000,
        AMOUNT_DUE_REMAINING: 1100000,
        AMOUNT_APPLIED: 0,
        STATUS: 'OP',
        ORG_ID: 30001
      }
    ];
    st.AP_INVOICES_ALL = [
      {
        INVOICE_ID: 710001,
        INVOICE_NUM: 'AP-2026-1201',
        VENDOR_ID: 70001,
        VENDOR_SITE_ID: 70101,
        INVOICE_DATE: '2026-12-05',
        GL_DATE: '2026-12-05',
        INVOICE_CURRENCY_CODE: 'JPY',
        INVOICE_AMOUNT: 550000,
        AMOUNT_PAID: 0,
        PAYMENT_STATUS_FLAG: 'N',
        APPROVAL_STATUS: 'APPROVED',
        ORG_ID: 30001
      }
    ];
    st.AP_INVOICE_DISTRIBUTIONS_ALL = [
      {
        INVOICE_DISTRIBUTION_ID: 711001,
        INVOICE_ID: 710001,
        LINE_TYPE_LOOKUP_CODE: 'ITEM',
        AMOUNT: 500000,
        DIST_CODE_COMBINATION_ID: 5101,
        ACCOUNTING_DATE: '2026-12-05',
        POSTED_FLAG: 'N',
        ORG_ID: 30001
      },
      {
        INVOICE_DISTRIBUTION_ID: 711002,
        INVOICE_ID: 710001,
        LINE_TYPE_LOOKUP_CODE: 'REC_TAX',
        AMOUNT: 50000,
        DIST_CODE_COMBINATION_ID: 1501,
        ACCOUNTING_DATE: '2026-12-05',
        POSTED_FLAG: 'N',
        ORG_ID: 30001
      }
    ];
    st.AP_PAYMENT_SCHEDULES_ALL = [
      {
        INVOICE_ID: 710001,
        PAYMENT_NUM: 1,
        DUE_DATE: '2026-12-31',
        GROSS_AMOUNT: 550000,
        AMOUNT_REMAINING: 550000,
        PAYMENT_STATUS_FLAG: 'N',
        ORG_ID: 30001
      }
    ];
  }

  // === CASE 1: 標準ネッティング（JE_NET_*） ===
  if (caseId === 'NETTING_STD') {
    if (stepIndex >= 2) {
      st.JE_NET_AGREEMENTS[0].IN_PROCESS_FLAG = stepIndex === 2 ? 'Y' : 'N';
      st.JE_NET_BATCHES = [
        {
          BATCH_ID: 76001,
          BATCH_NUMBER: 20261201,
          BATCH_NAME: 'NET_BATCH_202612_ALPHA',
          AGREEMENT_ID: 75001,
          BATCH_STATUS_CODE: stepIndex === 2 ? 'SELECTED' : 'COMPLETE',
          BATCH_CURRENCY_CODE: 'JPY',
          TOTAL_NETTED_AMOUNT: 550000,
          SETTLEMENT_DATE: '2026-12-12',
          GL_DATE: '2026-12-12',
          REVIEW_NETTING_BATCH_FLAG: 'Y',
          CHECKRUN_ID: stepIndex >= 3 ? 88001 : null,
          LEGAL_ENTITY_ID: 20101
        }
      ];
      st.JE_NET_AP_INVS = [
        {
          BATCH_ID: 76001,
          INVOICE_ID: 710001,
          AP_TXN_RANK: 1,
          INVOICE_AMOUNT: 550000,
          OPEN_AMOUNT: 550000,
          NETTED_AMOUNT: 550000,
          CHECK_ID: stepIndex >= 3 ? 800001 : null,
          LEGAL_ENTITY_ID: 20101
        }
      ];
      st.JE_NET_AR_TXNS = [
        {
          BATCH_ID: 76001,
          CUSTOMER_TRX_ID: 610001,
          AR_TXN_RANK: 1,
          TRANSACTION_AMOUNT: 1100000,
          OPEN_AMOUNT: 1100000,
          NETTED_AMOUNT: 550000,
          CASH_RECEIPT_ID: stepIndex >= 3 ? 910001 : null,
          LEGAL_ENTITY_ID: 20101
        }
      ];
    }

    if (stepIndex >= 3) {
      // AP自動ネッティング支払
      st.AP_CHECKS_ALL = [
        {
          CHECK_ID: 800001,
          CHECK_NUMBER: 800001,
          VENDOR_ID: 70001,
          VENDOR_NAME: '株式会社アルファ商事(仕入先)',
          AMOUNT: 550000,
          CURRENCY_CODE: 'JPY',
          PAYMENT_TYPE_FLAG: 'N',
          STATUS_LOOKUP_CODE: 'CLEARED',
          CE_BANK_ACCT_USE_ID: 40090,
          CHECK_DATE: '2026-12-12',
          ORG_ID: 30001
        }
      ];
      st.AP_INVOICE_PAYMENTS_ALL = [
        {
          INVOICE_PAYMENT_ID: 810001,
          CHECK_ID: 800001,
          INVOICE_ID: 710001,
          PAYMENT_NUM: 1,
          AMOUNT: 550000,
          ACCOUNTING_DATE: '2026-12-12',
          POSTED_FLAG: 'N',
          ORG_ID: 30001
        }
      ];
      st.AP_INVOICES_ALL[0].AMOUNT_PAID = 550000;
      st.AP_INVOICES_ALL[0].PAYMENT_STATUS_FLAG = 'Y';
      st.AP_PAYMENT_SCHEDULES_ALL[0].AMOUNT_REMAINING = 0;
      st.AP_PAYMENT_SCHEDULES_ALL[0].PAYMENT_STATUS_FLAG = 'Y';

      // AR自動ネッティング入金消込
      st.AR_CASH_RECEIPTS_ALL = [
        {
          CASH_RECEIPT_ID: 910001,
          RECEIPT_NUMBER: 'NET-RCPT-1201',
          AMOUNT: 550000,
          CURRENCY_CODE: 'JPY',
          TYPE: 'CASH',
          STATUS: 'APP',
          RECEIPT_METHOD_ID: 9001,
          PAY_FROM_CUSTOMER: 60001,
          REMIT_BANK_ACCT_USE_ID: 40090,
          RECEIPT_DATE: '2026-12-12',
          ORG_ID: 30001
        }
      ];
      st.AR_RECEIVABLE_APPLICATIONS_ALL = [
        {
          RECEIVABLE_APPLICATION_ID: 920001,
          CASH_RECEIPT_ID: 910001,
          STATUS: 'APP',
          APPLICATION_TYPE: 'CASH',
          AMOUNT_APPLIED: 550000,
          APPLIED_CUSTOMER_TRX_ID: 610001,
          APPLIED_PAYMENT_SCHEDULE_ID: 620001,
          RECEIVABLES_TRX_ID: null,
          GL_DATE: '2026-12-12',
          DISPLAY: 'Y',
          ORG_ID: 30001
        }
      ];
      st.AR_DISTRIBUTIONS_ALL = [
        {
          LINE_ID: 930001,
          SOURCE_ID: 910001,
          SOURCE_TABLE: 'CRH',
          SOURCE_TYPE: 'CASH',
          CODE_COMBINATION_ID: 1190,
          AMOUNT_DR: 550000,
          AMOUNT_CR: 0,
          ACCTD_AMOUNT_DR: 550000,
          ACCTD_AMOUNT_CR: 0
        },
        {
          LINE_ID: 930002,
          SOURCE_ID: 920001,
          SOURCE_TABLE: 'RA',
          SOURCE_TYPE: 'REC',
          CODE_COMBINATION_ID: 1110,
          AMOUNT_DR: 0,
          AMOUNT_CR: 550000,
          ACCTD_AMOUNT_DR: 0,
          ACCTD_AMOUNT_CR: 550000
        }
      ];
      st.AR_PAYMENT_SCHEDULES_ALL[0].AMOUNT_APPLIED = 550000;
      st.AR_PAYMENT_SCHEDULES_ALL[0].AMOUNT_DUE_REMAINING = 550000;
    }

    if (stepIndex >= 4) {
      buildSlaAndGl(st, caseId, stepIndex >= 5);
    }
  }

  // === CASE 2: AR入金活動（0円入金＋Activity）＆ APクリアリング支払 ===
  if (caseId === 'AR_ACTIVITY_OFFSET') {
    if (stepIndex >= 2) {
      st.AR_CASH_RECEIPTS_ALL = [
        {
          CASH_RECEIPT_ID: 910101,
          RECEIPT_NUMBER: 'RCPT-ZERO-1201',
          AMOUNT: 0,
          CURRENCY_CODE: 'JPY',
          TYPE: 'CASH',
          STATUS: 'APP',
          RECEIPT_METHOD_ID: 9002,
          PAY_FROM_CUSTOMER: 60001,
          REMIT_BANK_ACCT_USE_ID: 40001,
          RECEIPT_DATE: '2026-12-10',
          ORG_ID: 30001
        }
      ];
      st.AR_RECEIVABLE_APPLICATIONS_ALL = [
        {
          RECEIVABLE_APPLICATION_ID: 920101,
          CASH_RECEIPT_ID: 910101,
          STATUS: 'APP',
          APPLICATION_TYPE: 'CASH',
          AMOUNT_APPLIED: 550000,
          APPLIED_CUSTOMER_TRX_ID: 610001,
          APPLIED_PAYMENT_SCHEDULE_ID: 620001,
          RECEIVABLES_TRX_ID: null,
          GL_DATE: '2026-12-10',
          DISPLAY: 'Y',
          ORG_ID: 30001
        },
        {
          RECEIVABLE_APPLICATION_ID: 920102,
          CASH_RECEIPT_ID: 910101,
          STATUS: 'ACTIVITY',
          APPLICATION_TYPE: 'CASH',
          AMOUNT_APPLIED: -550000,
          APPLIED_CUSTOMER_TRX_ID: null,
          APPLIED_PAYMENT_SCHEDULE_ID: -3,
          RECEIVABLES_TRX_ID: 8501,
          GL_DATE: '2026-12-10',
          DISPLAY: 'Y',
          ORG_ID: 30001
        }
      ];
      st.AR_DISTRIBUTIONS_ALL = [
        {
          LINE_ID: 930001,
          SOURCE_ID: 920102,
          SOURCE_TABLE: 'RA',
          SOURCE_TYPE: 'ACTIVITY',
          CODE_COMBINATION_ID: 1190,
          AMOUNT_DR: 550000,
          AMOUNT_CR: 0,
          ACCTD_AMOUNT_DR: 550000,
          ACCTD_AMOUNT_CR: 0
        },
        {
          LINE_ID: 930002,
          SOURCE_ID: 920101,
          SOURCE_TABLE: 'RA',
          SOURCE_TYPE: 'REC',
          CODE_COMBINATION_ID: 1110,
          AMOUNT_DR: 0,
          AMOUNT_CR: 550000,
          ACCTD_AMOUNT_DR: 0,
          ACCTD_AMOUNT_CR: 550000
        }
      ];
      st.AR_PAYMENT_SCHEDULES_ALL[0].AMOUNT_APPLIED = 550000;
      st.AR_PAYMENT_SCHEDULES_ALL[0].AMOUNT_DUE_REMAINING = 550000;
    }

    if (stepIndex >= 3) {
      st.AP_CHECKS_ALL = [
        {
          CHECK_ID: 800101,
          CHECK_NUMBER: 800101,
          VENDOR_ID: 70001,
          VENDOR_NAME: '株式会社アルファ商事(仕入先)',
          AMOUNT: 550000,
          CURRENCY_CODE: 'JPY',
          PAYMENT_TYPE_FLAG: 'Q',
          STATUS_LOOKUP_CODE: 'NEGOTIABLE',
          CE_BANK_ACCT_USE_ID: 40095,
          CHECK_DATE: '2026-12-12',
          ORG_ID: 30001
        }
      ];
      st.AP_INVOICE_PAYMENTS_ALL = [
        {
          INVOICE_PAYMENT_ID: 810001,
          CHECK_ID: 800101,
          INVOICE_ID: 710001,
          PAYMENT_NUM: 1,
          AMOUNT: 550000,
          ACCOUNTING_DATE: '2026-12-12',
          POSTED_FLAG: 'N',
          ORG_ID: 30001
        }
      ];
      st.AP_INVOICES_ALL[0].AMOUNT_PAID = 550000;
      st.AP_INVOICES_ALL[0].PAYMENT_STATUS_FLAG = 'Y';
      st.AP_PAYMENT_SCHEDULES_ALL[0].AMOUNT_REMAINING = 0;
      st.AP_PAYMENT_SCHEDULES_ALL[0].PAYMENT_STATUS_FLAG = 'Y';
    }

    if (stepIndex >= 4) {
      buildSlaAndGl(st, caseId, stepIndex >= 5);
    }
  }

  return { state: st };
}

const EXPORT_OBJ = {
  AFF_SEGMENTS,
  CCID_LIST,
  NETTING_PROCESS_GUIDE,
  DOMAINS,
  TABLES,
  RELATIONS,
  CASES,
  computeStateAtStep
};

if (typeof window !== 'undefined') {
  window.FusionNetting = EXPORT_OBJ;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EXPORT_OBJ;
}
