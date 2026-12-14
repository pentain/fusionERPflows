// Oracle Fusion ERP Financials 26D (OEDMF) 完全準拠データ定義
// ARプラス明細(黒伝票)登録 → ARマイナス明細(赤伝票)登録 → 0円入金登録 → 0円入金による黒赤相殺消込 → SLA会計作成 → GL転記
// AFF 9セグメント体系: 会社-部門-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3

const AFF_SEGMENTS = [
  { seg: 'SEGMENT1', name: '会社', sample: '01', desc: 'フュージョン株式会社 (プライマリ貸借一致セグメント)' },
  { seg: 'SEGMENT2', name: '部門', sample: '1100 / 9000 / 0000', desc: '1100:第一営業部 / 9000:財務経理部 / 0000:共通部門' },
  { seg: 'SEGMENT3', name: '勘定科目', sample: '1110 / 1210 / 2150 / 2180 / 4110', desc: '1110:普通預金 / 1210:売掛金 / 2150:仮受金(UNAPP) / 2180:仮受消費税 / 4110:売上高' },
  { seg: 'SEGMENT4', name: '補助科目', sample: '000 / 001 / 010 / 008 / 100 / 200', desc: '001:みずほ銀行 / 010:消費税10% / 008:消費税8% / 100:標準売上 / 200:軽減売上' },
  { seg: 'SEGMENT5', name: '税コード', sample: '00 / T10 / T08', desc: '00:対象外 / T10:課税売上10% / T08:課税売上8%(軽減)' },
  { seg: 'SEGMENT6', name: '管理コード', sample: 'PJ003 / 00000', desc: 'PJ003:西日本システムズ案件 / 00000:共通' },
  { seg: 'SEGMENT7', name: '備考1', sample: '0000', desc: '予備分析セグメント1 (デフォルト 0000)' },
  { seg: 'SEGMENT8', name: '備考2', sample: '0000', desc: '予備分析セグメント2 (デフォルト 0000)' },
  { seg: 'SEGMENT9', name: '備考3', sample: '0000', desc: '予備分析セグメント3 (デフォルト 0000)' }
];

const CCID_LIST = [
  {
    CODE_COMBINATION_ID: 1001,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'A',
    ACCOUNT_TYPE_JP: '資産 (Asset)',
    NAME: '普通預金（みずほ銀行東京営業部）',
    SEGMENT1: '01', SEGMENT2: '9000', SEGMENT3: '1110', SEGMENT4: '001', SEGMENT5: '00', SEGMENT6: '00000', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-9000-1110-001-00-00000-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 3001,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'A',
    ACCOUNT_TYPE_JP: '資産 (Asset)',
    NAME: '売掛金（第一営業部・PJ003）',
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '1210', SEGMENT4: '000', SEGMENT5: '00', SEGMENT6: 'PJ003', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-1210-000-00-PJ003-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 2009,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'L',
    ACCOUNT_TYPE_JP: '負債 (Liability)',
    NAME: '仮受金（未消込入金 UNAPP）',
    SEGMENT1: '01', SEGMENT2: '9000', SEGMENT3: '2150', SEGMENT4: '000', SEGMENT5: '00', SEGMENT6: '00000', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-9000-2150-000-00-00000-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 2001,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'L',
    ACCOUNT_TYPE_JP: '負債 (Liability)',
    NAME: '仮受消費税（標準税率10%）',
    SEGMENT1: '01', SEGMENT2: '0000', SEGMENT3: '2180', SEGMENT4: '010', SEGMENT5: 'T10', SEGMENT6: '00000', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-0000-2180-010-T10-00000-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 2002,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'L',
    ACCOUNT_TYPE_JP: '負債 (Liability)',
    NAME: '仮受消費税（軽減税率8%）',
    SEGMENT1: '01', SEGMENT2: '0000', SEGMENT3: '2180', SEGMENT4: '008', SEGMENT5: 'T08', SEGMENT6: '00000', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-0000-2180-008-T08-00000-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 4001,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'R',
    ACCOUNT_TYPE_JP: '収益 (Revenue)',
    NAME: '売上高（明細1: 標準税率10%対象）',
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '4110', SEGMENT4: '100', SEGMENT5: 'T10', SEGMENT6: 'PJ003', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-4110-100-T10-PJ003-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 4002,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'R',
    ACCOUNT_TYPE_JP: '収益 (Revenue)',
    NAME: '売上高（明細2: 軽減税率8%対象）',
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '4110', SEGMENT4: '200', SEGMENT5: 'T08', SEGMENT6: 'PJ003', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-4110-200-T08-PJ003-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  }
];

const DOMAINS = [
  { id: 'ORG_GL_MASTER', name: 'A. 企業構造・元帳・期間・AFFマスタ (6)', shortName: '組織 / 元帳 / AFF', color: '#475569', bg: '#f1f5f9', x: 20, y: 20, w: 360, h: 186 },
  { id: 'TCA_MASTER', name: 'B. 顧客・プロファイルマスタ TCA (8)', shortName: '顧客 / プロファイル (TCA)', color: '#0284c7', bg: '#e0f2fe', x: 20, y: 216, w: 360, h: 232 },
  { id: 'AR_TAX_CE_MASTER', name: 'C. AR・自動会計・税・銀行マスタ (19)', shortName: 'AR / 自動会計 / 税 / 銀行', color: '#0d9488', bg: '#ccfbf1', x: 20, y: 458, w: 360, h: 562 },
  { id: 'AR_TRX_RECEIPT', name: 'D. 黒伝票・赤伝票・0円入金・相殺消込 (11)', shortName: '黒伝 / 赤伝 / 0円入金 / 消込', color: '#2563eb', bg: '#dbeafe', x: 400, y: 20, w: 460, h: 1000 },
  { id: 'SLA_XLA', name: 'E. SLA 補助元帳会計 (5)', shortName: 'SLA (補助元帳会計)', color: '#7c3aed', bg: '#ede9fe', x: 880, y: 20, w: 320, h: 1000 },
  { id: 'GL_LEDGER', name: 'F. GL 総勘定元帳 (6)', shortName: 'GL (総勘定元帳)', color: '#d97706', bg: '#fef3c7', x: 1220, y: 20, w: 320, h: 1000 }
];

// 全55テーブルの完全メタデータ（Oracle Fusion ERP Financials 26D OEDMF準拠）
const TABLES = [
  // === A. 企業構造・元帳・期間・AFFマスタ (6) ===
  {
    id: 'XLE_ENTITY_PROFILES', name: 'XLE_ENTITY_PROFILES', jpName: '法的エンティティ・プロファイル',
    domain: 'ORG_GL_MASTER', pk: ['LEGAL_ENTITY_ID'], fks: [],
    pos: { x: 34, y: 52, w: 160, h: 40 },
    description: '法的実体（会社）を定義するXLEマスタ。銀行口座・請求・入金の法的主体と税務報告単位を保持する。',
    columns: [
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'pk', desc: '法的エンティティID' },
      { name: 'NAME', type: 'VARCHAR2(240)', role: 'normal', desc: '法的エンティティ名' },
      { name: 'LEGAL_ENTITY_IDENTIFIER', type: 'VARCHAR2(30)', role: 'normal', desc: '法的識別子' },
      { name: 'TRANSACTING_ENTITY_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '取引エンティティフラグ' },
      { name: 'EFFECTIVE_FROM', type: 'DATE', role: 'normal', desc: '有効開始日' }
    ]
  },
  {
    id: 'GL_LEDGERS', name: 'GL_LEDGERS', jpName: '元帳マスタ',
    domain: 'ORG_GL_MASTER', pk: ['LEDGER_ID'], fks: ['CHART_OF_ACCOUNTS_ID'],
    pos: { x: 206, y: 52, w: 160, h: 40 },
    description: '会計通貨、カレンダ、勘定体系(COA)、SLA会計方式(STANDARD_ACCRUAL)を定義するGL元帳マスタ。',
    columns: [
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'pk', desc: '元帳ID' },
      { name: 'NAME', type: 'VARCHAR2(30)', role: 'normal', desc: '元帳名称' },
      { name: 'SHORT_NAME', type: 'VARCHAR2(20)', role: 'normal', desc: '短縮名' },
      { name: 'LEDGER_CATEGORY_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '元帳カテゴリ (PRIMARY等)' },
      { name: 'CHART_OF_ACCOUNTS_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定体系ID (AFF構造)' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '機能通貨コード' },
      { name: 'PERIOD_SET_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '会計カレンダ名' },
      { name: 'ACCOUNTED_PERIOD_TYPE', type: 'VARCHAR2(15)', role: 'normal', desc: '会計期間タイプ' },
      { name: 'SLA_ACCOUNTING_METHOD_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: 'SLA補助元帳会計方式' }
    ]
  },
  {
    id: 'FUN_ALL_BUSINESS_UNITS_V', name: 'FUN_ALL_BUSINESS_UNITS_V', jpName: 'ビジネス・ユニット定義',
    domain: 'ORG_GL_MASTER', pk: ['BU_ID'], fks: ['LEGAL_ENTITY_ID', 'PRIMARY_LEDGER_ID'],
    pos: { x: 34, y: 98, w: 160, h: 40 },
    description: '請求・入金業務を実行するビジネス・ユニット(BU: ORG_ID=401)と元帳・法的エンティティ・参照データセットの紐付け。',
    columns: [
      { name: 'BU_ID', type: 'NUMBER(18)', role: 'pk', desc: 'ビジネス・ユニットID (ORG_ID)' },
      { name: 'BU_NAME', type: 'VARCHAR2(240)', role: 'normal', desc: 'ビジネス・ユニット名' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' },
      { name: 'PRIMARY_LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: 'プライマリ元帳ID' },
      { name: 'DEFAULT_SET_ID', type: 'NUMBER(18)', role: 'normal', desc: '参照データセットID' },
      { name: 'DEFAULT_CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: 'デフォルト通貨' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' }
    ]
  },
  {
    id: 'GL_PERIOD_STATUSES', name: 'GL_PERIOD_STATUSES', jpName: '会計期間ステータス',
    domain: 'ORG_GL_MASTER', pk: ['APPLICATION_ID', 'LEDGER_ID', 'PERIOD_NAME'], fks: ['LEDGER_ID'],
    pos: { x: 206, y: 98, w: 160, h: 40 },
    description: 'AR(222)およびGL(101)の会計期間(2026-11)が開設済(CLOSING_STATUS=O)であることを管理。',
    columns: [
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: 'アプリID (222=AR / 101=GL)' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'pk', desc: '元帳ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID (互換)' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'pk', desc: '会計期間名 (2026-11)' },
      { name: 'CLOSING_STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: '期間状態 (O=Open)' },
      { name: 'START_DATE', type: 'DATE', role: 'normal', desc: '期間開始日' },
      { name: 'END_DATE', type: 'DATE', role: 'normal', desc: '期間終了日' },
      { name: 'PERIOD_YEAR', type: 'NUMBER(15)', role: 'normal', desc: '会計年度' },
      { name: 'PERIOD_NUM', type: 'NUMBER(15)', role: 'normal', desc: '期間番号' }
    ]
  },
  {
    id: 'FND_KF_STR_INSTANCES_B', name: 'FND_KF_STR_INSTANCES_B', jpName: 'AFF 勘定体系構造インスタンス',
    domain: 'ORG_GL_MASTER', pk: ['STRUCTURE_INSTANCE_ID'], fks: [],
    pos: { x: 34, y: 144, w: 160, h: 40 },
    description: 'Key Flexfield (GL#) の9セグメント構成（会社-部門-勘定科目-補助科目-税コード-管理コード-備考1-2-3）を定義。',
    columns: [
      { name: 'STRUCTURE_INSTANCE_ID', type: 'NUMBER(18)', role: 'pk', desc: '構造インスタンスID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (101=GL)' },
      { name: 'KEY_FLEXFIELD_CODE', type: 'VARCHAR2(4)', role: 'normal', desc: 'KFFコード (GL#)' },
      { name: 'STRUCTURE_INSTANCE_NUMBER', type: 'NUMBER(18)', role: 'normal', desc: '構造インスタンス番号 (101)' },
      { name: 'STRUCTURE_INSTANCE_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '構造コード' },
      { name: 'STRUCTURE_ID', type: 'NUMBER(18)', role: 'normal', desc: '構造ID' },
      { name: 'ENABLED_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '有効フラグ' }
    ]
  },
  {
    id: 'GL_CODE_COMBINATIONS', name: 'GL_CODE_COMBINATIONS', jpName: '勘定コード組合せ (7 CCID)',
    domain: 'ORG_GL_MASTER', pk: ['CODE_COMBINATION_ID'], fks: ['CHART_OF_ACCOUNTS_ID'],
    pos: { x: 206, y: 144, w: 160, h: 40 },
    description: 'AFF 9セグメントの実データ（SEGMENT1〜SEGMENT9）を保持する勘定組合せマスタ。全7つのCCIDを保持。',
    columns: [
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'pk', desc: '勘定組合せID (CCID)' },
      { name: 'CHART_OF_ACCOUNTS_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定体系ID (101)' },
      { name: 'ACCOUNT_TYPE', type: 'VARCHAR2(1)', role: 'flag', desc: '勘定タイプ (A/L/R)' },
      { name: 'ENABLED_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '有効フラグ' },
      { name: 'DETAIL_POSTING_ALLOWED_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '明細転記許可' },
      { name: 'SEGMENT1', type: 'VARCHAR2(25)', role: 'normal', desc: '会社' },
      { name: 'SEGMENT2', type: 'VARCHAR2(25)', role: 'normal', desc: '部門' },
      { name: 'SEGMENT3', type: 'VARCHAR2(25)', role: 'normal', desc: '勘定科目' },
      { name: 'SEGMENT4', type: 'VARCHAR2(25)', role: 'normal', desc: '補助科目' },
      { name: 'SEGMENT5', type: 'VARCHAR2(25)', role: 'normal', desc: '税コード' },
      { name: 'SEGMENT6', type: 'VARCHAR2(25)', role: 'normal', desc: '管理コード' },
      { name: 'SEGMENT7', type: 'VARCHAR2(25)', role: 'normal', desc: '備考1' },
      { name: 'SEGMENT8', type: 'VARCHAR2(25)', role: 'normal', desc: '備考2' },
      { name: 'SEGMENT9', type: 'VARCHAR2(25)', role: 'normal', desc: '備考3' }
    ]
  },

  // === B. 顧客・プロファイルマスタ TCA (8) ===
  {
    id: 'HZ_PARTIES', name: 'HZ_PARTIES', jpName: 'TCA パーティ (顧客マスタ)',
    domain: 'TCA_MASTER', pk: ['PARTY_ID'], fks: [],
    pos: { x: 34, y: 248, w: 160, h: 40 },
    description: '取引先法人（株式会社西日本システムズ）のTCA基本パーティ情報。SLA仕訳明細PARTY_IDの参照元。',
    columns: [
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'pk', desc: 'パーティID (10003)' },
      { name: 'PARTY_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: 'パーティ番号' },
      { name: 'PARTY_NAME', type: 'VARCHAR2(360)', role: 'normal', desc: '顧客法人名' },
      { name: 'PARTY_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: 'タイプ (ORGANIZATION)' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' }
    ]
  },
  {
    id: 'HZ_LOCATIONS', name: 'HZ_LOCATIONS', jpName: 'TCA 所在地マスタ',
    domain: 'TCA_MASTER', pk: ['LOCATION_ID'], fks: [],
    pos: { x: 206, y: 248, w: 160, h: 40 },
    description: '顧客の物理住所情報を保持するTCA所在地マスタ。税務判定の請求先住所としても利用。',
    columns: [
      { name: 'LOCATION_ID', type: 'NUMBER(18)', role: 'pk', desc: '所在地ID (10403)' },
      { name: 'ADDRESS1', type: 'VARCHAR2(240)', role: 'normal', desc: '住所1' },
      { name: 'CITY', type: 'VARCHAR2(60)', role: 'normal', desc: '市区町村' },
      { name: 'STATE', type: 'VARCHAR2(60)', role: 'normal', desc: '都道府県' },
      { name: 'POSTAL_CODE', type: 'VARCHAR2(60)', role: 'normal', desc: '郵便番号' },
      { name: 'COUNTRY', type: 'VARCHAR2(60)', role: 'normal', desc: '国コード (JP)' }
    ]
  },
  {
    id: 'HZ_PARTY_SITES', name: 'HZ_PARTY_SITES', jpName: 'TCA パーティサイト',
    domain: 'TCA_MASTER', pk: ['PARTY_SITE_ID'], fks: ['PARTY_ID', 'LOCATION_ID'],
    pos: { x: 34, y: 294, w: 160, h: 40 },
    description: 'パーティ(HZ_PARTIES)と所在地(HZ_LOCATIONS)を結びつけるTCAサイト。XLA_AE_LINESのPARTY_SITE_ID参照先。',
    columns: [
      { name: 'PARTY_SITE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'パーティサイトID (10503)' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'パーティID' },
      { name: 'LOCATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '所在地ID' },
      { name: 'PARTY_SITE_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: 'サイト番号' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' },
      { name: 'IDENTIFYING_ADDRESS_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '識別住所フラグ' }
    ]
  },
  {
    id: 'HZ_CUST_ACCOUNTS', name: 'HZ_CUST_ACCOUNTS', jpName: '顧客アカウント',
    domain: 'TCA_MASTER', pk: ['CUST_ACCOUNT_ID'], fks: ['PARTY_ID'],
    pos: { x: 206, y: 294, w: 160, h: 40 },
    description: 'AR請求書・入金で指定される顧客アカウント（CUST-11003 / CUST_ACCOUNT_ID=11003）。',
    columns: [
      { name: 'CUST_ACCOUNT_ID', type: 'NUMBER(18)', role: 'pk', desc: '顧客アカウントID (11003)' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'パーティID (10003)' },
      { name: 'ACCOUNT_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: 'アカウント番号' },
      { name: 'ACCOUNT_NAME', type: 'VARCHAR2(240)', role: 'normal', desc: 'アカウント名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' },
      { name: 'CUSTOMER_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '顧客タイプ (R=外部)' }
    ]
  },
  {
    id: 'HZ_CUST_ACCT_SITES_ALL', name: 'HZ_CUST_ACCT_SITES_ALL', jpName: '顧客アカウントサイト',
    domain: 'TCA_MASTER', pk: ['CUST_ACCT_SITE_ID'], fks: ['CUST_ACCOUNT_ID', 'PARTY_SITE_ID'],
    pos: { x: 34, y: 340, w: 160, h: 40 },
    description: '顧客アカウントに紐付くビジネスユニット/参照データセット単位のサイト情報。',
    columns: [
      { name: 'CUST_ACCT_SITE_ID', type: 'NUMBER(18)', role: 'pk', desc: '顧客アカウントサイトID' },
      { name: 'CUST_ACCOUNT_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客アカウントID' },
      { name: 'PARTY_SITE_ID', type: 'NUMBER(18)', role: 'fk', desc: 'パーティサイトID' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス' },
      { name: 'BILL_TO_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '請求先サイトフラグ (P=主)' },
      { name: 'SHIP_TO_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '出荷先サイトフラグ (P=主)' }
    ]
  },
  {
    id: 'HZ_CUST_SITE_USES_ALL', name: 'HZ_CUST_SITE_USES_ALL', jpName: '顧客サイト用途 (BILL_TO)',
    domain: 'TCA_MASTER', pk: ['SITE_USE_ID'], fks: ['CUST_ACCT_SITE_ID'],
    pos: { x: 206, y: 340, w: 160, h: 40 },
    description: '顧客サイトの請求用途 (BILL_TO)。請求書 (BILL_TO_SITE_USE_ID) および入金 (CUSTOMER_SITE_USE_ID) の参照先。',
    columns: [
      { name: 'SITE_USE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'サイト用途ID (13003)' },
      { name: 'CUST_ACCT_SITE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客アカウントサイトID' },
      { name: 'SITE_USE_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '用途コード (BILL_TO)' },
      { name: 'PRIMARY_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: 'プライマリフラグ' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス' },
      { name: 'LOCATION', type: 'VARCHAR2(40)', role: 'normal', desc: 'ロケーションコード' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' }
    ]
  },
  {
    id: 'HZ_CUST_PROFILE_CLASSES', name: 'HZ_CUST_PROFILE_CLASSES', jpName: '顧客プロファイルクラス',
    domain: 'TCA_MASTER', pk: ['PROFILE_CLASS_ID'], fks: ['STANDARD_TERMS'],
    pos: { x: 34, y: 386, w: 160, h: 40 },
    description: '標準与信設定・支払条件 (STANDARD_TERMS=22001) の既定値を保持するプロファイルクラス。',
    columns: [
      { name: 'PROFILE_CLASS_ID', type: 'NUMBER(18)', role: 'pk', desc: 'プロファイルクラスID' },
      { name: 'NAME', type: 'VARCHAR2(30)', role: 'normal', desc: 'プロファイルクラス名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' },
      { name: 'STANDARD_TERMS', type: 'NUMBER(18)', role: 'fk', desc: '標準支払条件ID (22001)' },
      { name: 'CREDIT_CHECKING', type: 'VARCHAR2(1)', role: 'flag', desc: '与信チェックフラグ' }
    ]
  },
  {
    id: 'HZ_CUSTOMER_PROFILES_F', name: 'HZ_CUSTOMER_PROFILES_F', jpName: '顧客プロファイル (有効期間管理)',
    domain: 'TCA_MASTER', pk: ['CUST_ACCOUNT_PROFILE_ID', 'EFFECTIVE_START_DATE', 'EFFECTIVE_END_DATE'], fks: ['PARTY_ID', 'CUST_ACCOUNT_ID', 'SITE_USE_ID', 'PROFILE_CLASS_ID', 'STANDARD_TERMS'],
    pos: { x: 206, y: 386, w: 160, h: 40 },
    description: '顧客アカウント単位の日付有効管理(_F)プロファイル。請求書登録時の支払条件デフォルト等を提供。',
    columns: [
      { name: 'CUST_ACCOUNT_PROFILE_ID', type: 'NUMBER(18)', role: 'pk', desc: '顧客プロファイルID' },
      { name: 'EFFECTIVE_START_DATE', type: 'DATE', role: 'pk', desc: '有効開始日' },
      { name: 'EFFECTIVE_END_DATE', type: 'DATE', role: 'pk', desc: '有効終了日' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'パーティID (10003)' },
      { name: 'CUST_ACCOUNT_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客アカウントID (11003)' },
      { name: 'SITE_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: 'サイト用途ID (NULL=口座レベル)' },
      { name: 'PROFILE_CLASS_ID', type: 'NUMBER(18)', role: 'fk', desc: 'プロファイルクラスID' },
      { name: 'STANDARD_TERMS', type: 'NUMBER(18)', role: 'fk', desc: '標準支払条件ID (22001)' },
      { name: 'CREDIT_CHECKING', type: 'VARCHAR2(1)', role: 'flag', desc: '与信チェック' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' }
    ]
  },

  // === C. AR・自動会計・税・銀行マスタ (19) ===
  {
    id: 'AR_SYSTEM_PARAMETERS_ALL', name: 'AR_SYSTEM_PARAMETERS_ALL', jpName: 'ARシステムオプション',
    domain: 'AR_TAX_CE_MASTER', pk: ['ORG_ID'], fks: ['SET_OF_BOOKS_ID'],
    pos: { x: 34, y: 490, w: 160, h: 40 },
    description: 'BU単位のAR基本設定（会計基準=ACCRUAL、消込ルール、使用元帳）を保持する。',
    columns: [
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'pk', desc: 'ビジネス・ユニットID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'ACCOUNTING_METHOD', type: 'VARCHAR2(30)', role: 'flag', desc: '会計基準 (ACCRUAL)' },
      { name: 'DEFAULT_COUNTRY', type: 'VARCHAR2(60)', role: 'normal', desc: 'デフォルト国コード' },
      { name: 'PAYMENT_APPLICATION_RULE', type: 'VARCHAR2(1)', role: 'flag', desc: '消込配分ルール (H=ヘッダ)' }
    ]
  },
  {
    id: 'RA_BATCH_SOURCES_ALL', name: 'RA_BATCH_SOURCES_ALL', jpName: 'トランザクションソース',
    domain: 'AR_TAX_CE_MASTER', pk: ['BATCH_SOURCE_SEQ_ID'], fks: [],
    pos: { x: 206, y: 490, w: 160, h: 40 },
    description: '請求書の発番ルールや入力元（手動/自動インポート）を定義。26D主キーは BATCH_SOURCE_SEQ_ID。',
    columns: [
      { name: 'BATCH_SOURCE_SEQ_ID', type: 'NUMBER(18)', role: 'pk', desc: 'バッチソース連番ID' },
      { name: 'BATCH_SOURCE_ID', type: 'NUMBER(18)', role: 'normal', desc: 'バッチソースID' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' },
      { name: 'NAME', type: 'VARCHAR2(50)', role: 'normal', desc: 'ソース名' },
      { name: 'BATCH_SOURCE_TYPE', type: 'VARCHAR2(10)', role: 'flag', desc: 'ソースタイプ (INV)' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス' },
      { name: 'AUTO_TRX_NUMBERING_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '自動採番フラグ' }
    ]
  },
  {
    id: 'RA_CUST_TRX_TYPES_ALL', name: 'RA_CUST_TRX_TYPES_ALL', jpName: '取引タイプ (黒伝P / 赤伝N)',
    domain: 'AR_TAX_CE_MASTER', pk: ['CUST_TRX_TYPE_SEQ_ID'], fks: ['GL_ID_REC', 'GL_ID_REV', 'GL_ID_TAX'],
    pos: { x: 34, y: 536, w: 160, h: 40 },
    description: '黒伝用(CREATION_SIGN=P)と赤伝用(CREATION_SIGN=N)の2タイプを定義。両者ともTYPE=INV・符号制約を制御。',
    columns: [
      { name: 'CUST_TRX_TYPE_SEQ_ID', type: 'NUMBER(18)', role: 'pk', desc: '取引タイプ連番ID (21001/21002)' },
      { name: 'CUST_TRX_TYPE_ID', type: 'NUMBER(18)', role: 'normal', desc: '取引タイプID' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' },
      { name: 'NAME', type: 'VARCHAR2(20)', role: 'normal', desc: '取引タイプ名称' },
      { name: 'TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: 'クラス (INV)' },
      { name: 'CREATION_SIGN', type: 'VARCHAR2(30)', role: 'flag', desc: '作成符号 (P=プラス黒 / N=マイナス赤)' },
      { name: 'NATURAL_APPLICATION_ONLY_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '自然消込のみフラグ (Y)' },
      { name: 'ALLOW_OVERAPPLICATION_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '超過消込許可フラグ (N)' },
      { name: 'ACCOUNTING_AFFECT_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '会計影響フラグ' },
      { name: 'POST_TO_GL', type: 'VARCHAR2(1)', role: 'flag', desc: 'GL転記対象フラグ' },
      { name: 'TAX_CALCULATION_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '税計算フラグ' },
      { name: 'GL_ID_REC', type: 'NUMBER(18)', role: 'fk', desc: '売掛金CCID (3001)' },
      { name: 'GL_ID_REV', type: 'NUMBER(18)', role: 'fk', desc: '標準売上CCID (4001)' },
      { name: 'GL_ID_TAX', type: 'NUMBER(18)', role: 'fk', desc: '標準税CCID (2001)' }
    ]
  },
  {
    id: 'AR_MEMO_LINES_ALL_B', name: 'AR_MEMO_LINES_ALL_B', jpName: '標準メモ明細マスタ',
    domain: 'AR_TAX_CE_MASTER', pk: ['MEMO_LINE_SEQ_ID'], fks: ['GL_ID_REV'],
    pos: { x: 206, y: 536, w: 160, h: 40 },
    description: '明細1 (10%対象・単価20万・CCID 4001) と明細2 (8%軽減対象・単価10万・CCID 4002) を定義。',
    columns: [
      { name: 'MEMO_LINE_SEQ_ID', type: 'NUMBER(18)', role: 'pk', desc: 'メモ明細連番ID' },
      { name: 'MEMO_LINE_ID', type: 'NUMBER(18)', role: 'normal', desc: 'メモ明細ID' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' },
      { name: 'LINE_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '明細タイプ (LINE)' },
      { name: 'UOM_CODE', type: 'VARCHAR2(3)', role: 'normal', desc: '単位コード' },
      { name: 'UNIT_STD_PRICE', type: 'NUMBER', role: 'amount', desc: '標準単価' },
      { name: 'GL_ID_REV', type: 'NUMBER(18)', role: 'fk', desc: '売上勘定CCID' },
      { name: 'TAX_PRODUCT_CATEGORY', type: 'VARCHAR2(240)', role: 'normal', desc: '税製品カテゴリ' }
    ]
  },
  {
    id: 'RA_ACCOUNT_DEFAULTS_ALL', name: 'RA_ACCOUNT_DEFAULTS_ALL', jpName: '自動会計ヘッダ (REC/REV/TAX)',
    domain: 'AR_TAX_CE_MASTER', pk: ['GL_DEFAULT_ID'], fks: ['ORG_ID'],
    pos: { x: 34, y: 582, w: 160, h: 40 },
    description: 'AutoAccountingの勘定クラス (REC / REV / TAX) ごとの自動導出ルールヘッダを定義。',
    columns: [
      { name: 'GL_DEFAULT_ID', type: 'NUMBER(18)', role: 'pk', desc: 'デフォルト勘定ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ビジネス・ユニットID' },
      { name: 'TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: '勘定クラス (REC / REV / TAX)' }
    ]
  },
  {
    id: 'RA_ACCOUNT_DEFAULT_SEGMENTS', name: 'RA_ACCOUNT_DEFAULT_SEGMENTS', jpName: '自動会計セグメント規則',
    domain: 'AR_TAX_CE_MASTER', pk: ['GL_DEFAULT_SEGMENT_ID'], fks: ['GL_DEFAULT_ID'],
    pos: { x: 206, y: 582, w: 160, h: 40 },
    description: 'AutoAccountingで取引タイプ・標準メモ明細・税率等のどのテーブルから各AFFセグメント値を取得するかを定義。',
    columns: [
      { name: 'GL_DEFAULT_SEGMENT_ID', type: 'NUMBER(18)', role: 'pk', desc: 'デフォルトセグメントID' },
      { name: 'GL_DEFAULT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'デフォルト勘定ID' },
      { name: 'SEGMENT', type: 'VARCHAR2(30)', role: 'normal', desc: 'セグメント名' },
      { name: 'SEGMENT_NUM', type: 'NUMBER(3)', role: 'normal', desc: 'セグメント番号' },
      { name: 'TABLE_NAME', type: 'VARCHAR2(30)', role: 'flag', desc: '導出元テーブル名' },
      { name: 'CONSTANT', type: 'VARCHAR2(25)', role: 'normal', desc: '固定値' }
    ]
  },
  {
    id: 'RA_TERMS_B', name: 'RA_TERMS_B', jpName: '支払条件ヘッダ',
    domain: 'AR_TAX_CE_MASTER', pk: ['TERM_ID'], fks: [],
    pos: { x: 34, y: 628, w: 160, h: 40 },
    description: '請求書の支払期日・分割ルール計算のための支払条件ヘッダ。',
    columns: [
      { name: 'TERM_ID', type: 'NUMBER(18)', role: 'pk', desc: '支払条件ID' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' },
      { name: 'BILLING_CYCLE_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求サイクルID' },
      { name: 'PRINTING_LEAD_DAYS', type: 'NUMBER(15)', role: 'normal', desc: '印刷リード日数' },
      { name: 'START_DATE_ACTIVE', type: 'DATE', role: 'normal', desc: '有効開始日' }
    ]
  },
  {
    id: 'RA_TERMS_TL', name: 'RA_TERMS_TL', jpName: '支払条件翻訳マスタ',
    domain: 'AR_TAX_CE_MASTER', pk: ['TERM_ID', 'LANGUAGE'], fks: ['TERM_ID'],
    pos: { x: 206, y: 628, w: 160, h: 40 },
    description: '支払条件の多言語表示名称（30日ネット等）を格納するOEDMF翻訳テーブル。',
    columns: [
      { name: 'TERM_ID', type: 'NUMBER(18)', role: 'pk', desc: '支払条件ID' },
      { name: 'LANGUAGE', type: 'VARCHAR2(4)', role: 'pk', desc: '言語コード (JA)' },
      { name: 'SOURCE_LANG', type: 'VARCHAR2(4)', role: 'normal', desc: '元言語コード' },
      { name: 'NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '支払条件名' },
      { name: 'DESCRIPTION', type: 'VARCHAR2(240)', role: 'normal', desc: '説明' }
    ]
  },
  {
    id: 'RA_TERMS_LINES', name: 'RA_TERMS_LINES', jpName: '支払条件明細',
    domain: 'AR_TAX_CE_MASTER', pk: ['TERM_ID', 'SEQUENCE_NUM'], fks: ['TERM_ID'],
    pos: { x: 34, y: 674, w: 160, h: 40 },
    description: '支払条件の分割割合と期日日数 (DUE_DAYS = 30 → 請求日+30日で DUE_DATE を算出)。',
    columns: [
      { name: 'TERM_ID', type: 'NUMBER(18)', role: 'pk', desc: '支払条件ID' },
      { name: 'SEQUENCE_NUM', type: 'NUMBER(15)', role: 'pk', desc: '分割順番' },
      { name: 'RELATIVE_AMOUNT', type: 'NUMBER', role: 'normal', desc: '相対金額割合 (100)' },
      { name: 'DUE_DAYS', type: 'NUMBER(15)', role: 'normal', desc: '期日日数 (30日後)' }
    ]
  },
  {
    id: 'ZX_REGIMES_B', name: 'ZX_REGIMES_B', jpName: '税制度マスタ (Fusion Tax)',
    domain: 'AR_TAX_CE_MASTER', pk: ['TAX_REGIME_ID'], fks: [],
    pos: { x: 206, y: 674, w: 160, h: 40 },
    description: '国別の税制度 (JP_CONSUMPTION_TAX) を定義するFusion Taxの最上位設定マスタ。',
    columns: [
      { name: 'TAX_REGIME_ID', type: 'NUMBER(18)', role: 'pk', desc: '税制度ID' },
      { name: 'TAX_REGIME_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税制度コード' },
      { name: 'TAX_REGIME_TYPE_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税制度タイプ' },
      { name: 'COUNTRY_CODE', type: 'VARCHAR2(2)', role: 'normal', desc: '国コード (JP)' },
      { name: 'EFFECTIVE_FROM', type: 'DATE', role: 'normal', desc: '有効開始日' },
      { name: 'ALLOW_RECOVERABILITY_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '控除許可フラグ' }
    ]
  },
  {
    id: 'ZX_TAXES_B', name: 'ZX_TAXES_B', jpName: '税金定義マスタ (Fusion Tax)',
    domain: 'AR_TAX_CE_MASTER', pk: ['TAX_ID'], fks: ['TAX_REGIME_CODE'],
    pos: { x: 34, y: 720, w: 160, h: 40 },
    description: '税制度配下の消費税 (VAT) 定義を保持するマスタ。',
    columns: [
      { name: 'TAX_ID', type: 'NUMBER(18)', role: 'pk', desc: '税金ID' },
      { name: 'TAX_REGIME_CODE', type: 'VARCHAR2(30)', role: 'fk', desc: '税制度コード' },
      { name: 'TAX', type: 'VARCHAR2(30)', role: 'normal', desc: '税金コード' },
      { name: 'TAX_TYPE_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '税種別 (VAT)' },
      { name: 'LIVE_FOR_PROCESSING_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '処理有効フラグ (Y)' },
      { name: 'EFFECTIVE_FROM', type: 'DATE', role: 'normal', desc: '有効開始日' }
    ]
  },
  {
    id: 'ZX_STATUS_B', name: 'ZX_STATUS_B', jpName: '税ステータスマスタ',
    domain: 'AR_TAX_CE_MASTER', pk: ['TAX_STATUS_ID'], fks: ['TAX'],
    pos: { x: 206, y: 720, w: 160, h: 40 },
    description: '標準税率 (STANDARD) と軽減税率 (REDUCED) の税ステータス階層を定義。',
    columns: [
      { name: 'TAX_STATUS_ID', type: 'NUMBER(18)', role: 'pk', desc: '税ステータスID' },
      { name: 'TAX_REGIME_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税制度コード' },
      { name: 'TAX', type: 'VARCHAR2(30)', role: 'fk', desc: '税金コード' },
      { name: 'TAX_STATUS_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '税ステータス (STANDARD/REDUCED)' },
      { name: 'DEFAULT_STATUS_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: 'デフォルトフラグ' },
      { name: 'EFFECTIVE_FROM', type: 'DATE', role: 'normal', desc: '有効開始日' }
    ]
  },
  {
    id: 'ZX_RATES_B', name: 'ZX_RATES_B', jpName: '税率マスタ (10% / 8%)',
    domain: 'AR_TAX_CE_MASTER', pk: ['TAX_RATE_ID'], fks: ['TAX_STATUS_CODE'],
    pos: { x: 34, y: 766, w: 160, h: 40 },
    description: '消費税10% (JP_OUT_10 / 24010) と軽減消費税8% (JP_OUT_8 / 24008) の税率定義を保持。',
    columns: [
      { name: 'TAX_RATE_ID', type: 'NUMBER(18)', role: 'pk', desc: '税率ID' },
      { name: 'TAX_REGIME_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税制度コード' },
      { name: 'TAX', type: 'VARCHAR2(30)', role: 'normal', desc: '税金コード' },
      { name: 'TAX_STATUS_CODE', type: 'VARCHAR2(30)', role: 'fk', desc: '税ステータス' },
      { name: 'TAX_RATE_CODE', type: 'VARCHAR2(50)', role: 'normal', desc: '税率コード' },
      { name: 'PERCENTAGE_RATE', type: 'NUMBER', role: 'amount', desc: '税率 (%)' },
      { name: 'RATE_TYPE_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税率タイプ' },
      { name: 'EFFECTIVE_FROM', type: 'DATE', role: 'normal', desc: '有効開始日' },
      { name: 'ACTIVE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '有効フラグ' }
    ]
  },
  {
    id: 'ZX_ACCOUNTS', name: 'ZX_ACCOUNTS', jpName: '税勘定マスタ (10% / 8%)',
    domain: 'AR_TAX_CE_MASTER', pk: ['TAX_ACCOUNT_ID'], fks: ['TAX_ACCOUNT_ENTITY_ID', 'LEDGER_ID', 'INTERNAL_ORGANIZATION_ID', 'TAX_ACCOUNT_CCID'],
    pos: { x: 206, y: 766, w: 160, h: 40 },
    description: '各税率 (JP_OUT_10=24010 / JP_OUT_8=24008) に紐付く仮受消費税CCID (2001 / 2002) を定義。',
    columns: [
      { name: 'TAX_ACCOUNT_ID', type: 'NUMBER(18)', role: 'pk', desc: '税勘定ID' },
      { name: 'TAX_ACCOUNT_ENTITY_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '対象エンティティ (RATES)' },
      { name: 'TAX_ACCOUNT_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '対象税率ID (24010/24008)' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID (3001)' },
      { name: 'INTERNAL_ORGANIZATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '内部組織ID (BU: 401)' },
      { name: 'TAX_ACCOUNT_CCID', type: 'NUMBER(18)', role: 'fk', desc: '仮受消費税CCID (2001/2002)' }
    ]
  },
  {
    id: 'AR_RECEIPT_CLASSES', name: 'AR_RECEIPT_CLASSES', jpName: '入金クラス',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIPT_CLASS_ID'], fks: [],
    pos: { x: 34, y: 812, w: 160, h: 40 },
    description: '相殺消込用の手動入金クラス (MANUAL・CLEAR_FLAG=N で即時決済済 CLEARED) を定義。',
    columns: [
      { name: 'RECEIPT_CLASS_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金クラスID' },
      { name: 'NAME', type: 'VARCHAR2(30)', role: 'normal', desc: '入金クラス名' },
      { name: 'CREATION_METHOD_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '作成方法 (MANUAL)' },
      { name: 'CONFIRM_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '確認要否フラグ' },
      { name: 'REMIT_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '送金要否フラグ' },
      { name: 'CLEAR_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '決済要否フラグ (N=即時決済)' },
      { name: 'REMIT_METHOD_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '送金方法コード' }
    ]
  },
  {
    id: 'AR_RECEIPT_METHODS', name: 'AR_RECEIPT_METHODS', jpName: '入金方法マスタ (0円消込用)',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIPT_METHOD_ID'], fks: ['RECEIPT_CLASS_ID'],
    pos: { x: 206, y: 812, w: 160, h: 40 },
    description: '0円相殺消込に利用する入金方法マスタ。入金クラスと銀行口座別勘定に紐付く。',
    columns: [
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金方法ID' },
      { name: 'RECEIPT_CLASS_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金クラスID' },
      { name: 'NAME', type: 'VARCHAR2(30)', role: 'normal', desc: '入金方法名' },
      { name: 'PAYMENT_CHANNEL_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '支払チャネル' },
      { name: 'START_DATE', type: 'DATE', role: 'normal', desc: '有効開始日' }
    ]
  },
  {
    id: 'CE_BANK_ACCOUNTS', name: 'CE_BANK_ACCOUNTS', jpName: '銀行口座マスタ (CE)',
    domain: 'AR_TAX_CE_MASTER', pk: ['BANK_ACCOUNT_ID'], fks: ['ACCOUNT_OWNER_ORG_ID', 'ASSET_CODE_COMBINATION_ID'],
    pos: { x: 34, y: 858, w: 160, h: 40 },
    description: 'Cash Management上の自社銀行口座マスタ。0円入金作成時に送金先口座の器として参照（残高変動なし）。',
    columns: [
      { name: 'BANK_ACCOUNT_ID', type: 'NUMBER(18)', role: 'pk', desc: '銀行口座ID' },
      { name: 'BANK_ACCOUNT_NAME', type: 'VARCHAR2(100)', role: 'normal', desc: '銀行口座名' },
      { name: 'BANK_ACCOUNT_NUM', type: 'VARCHAR2(100)', role: 'normal', desc: '口座番号' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'ACCOUNT_OWNER_ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: '所有者法的エンティティID' },
      { name: 'CASH_CLEARING_CCID', type: 'NUMBER(18)', role: 'fk', desc: '現金決済CCID' },
      { name: 'ASSET_CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '現金資産CCID (1001)' }
    ]
  },
  {
    id: 'CE_BANK_ACCT_USES_ALL', name: 'CE_BANK_ACCT_USES_ALL', jpName: '銀行口座利用設定',
    domain: 'AR_TAX_CE_MASTER', pk: ['BANK_ACCT_USE_ID'], fks: ['BANK_ACCOUNT_ID', 'ORG_ID', 'LEGAL_ENTITY_ID'],
    pos: { x: 206, y: 858, w: 160, h: 40 },
    description: '銀行口座を特定のBU (ORG_ID=401) のAR入金送金口座として使用可能にする紐付けテーブル。',
    columns: [
      { name: 'BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'pk', desc: '銀行口座利用ID' },
      { name: 'BANK_ACCOUNT_ID', type: 'NUMBER(18)', role: 'fk', desc: '銀行口座ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ビジネス・ユニットID' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' },
      { name: 'AR_USE_ENABLE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: 'AR利用有効フラグ' },
      { name: 'AP_USE_ENABLE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: 'AP利用有効フラグ' },
      { name: 'PRIMARY_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: 'プライマリフラグ' }
    ]
  },
  {
    id: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', name: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', jpName: '入金方法別勘定 (CASH=1001 / UNAPP=2009)',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIPT_METHOD_ID', 'REMIT_BANK_ACCT_USE_ID'], fks: ['CASH_CCID', 'UNIDENTIFIED_CCID', 'UNAPPLIED_CCID'],
    pos: { x: 34, y: 904, w: 332, h: 42 },
    description: '入金方法×銀行口座ごとの現金預金CCID(1001)と未消込仮受金UNAPPLIED_CCID(2009)を定義。0円入金の中間相殺勘定として利用。',
    columns: [
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金方法ID' },
      { name: 'REMIT_BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'pk', desc: '銀行口座利用ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ビジネス・ユニットID' },
      { name: 'CASH_CCID', type: 'NUMBER(18)', role: 'fk', desc: '現金・預金CCID (1001)' },
      { name: 'UNIDENTIFIED_CCID', type: 'NUMBER(18)', role: 'fk', desc: '不明入金CCID (2009)' },
      { name: 'UNAPPLIED_CCID', type: 'NUMBER(18)', role: 'fk', desc: '未消込仮受金CCID (2009)' },
      { name: 'ON_ACCOUNT_CCID', type: 'NUMBER(18)', role: 'fk', desc: 'オンアカウントCCID (2009)' },
      { name: 'REMITTANCE_CCID', type: 'NUMBER(18)', role: 'fk', desc: '送金中CCID (1001)' }
    ]
  },

  // === D. 黒伝票・赤伝票・0円入金・相殺消込 (11) ===
  {
    id: 'RA_CUSTOMER_TRX_ALL', name: 'RA_CUSTOMER_TRX_ALL', jpName: 'ARトランザクションヘッダ (黒伝/赤伝 2件)',
    domain: 'AR_TRX_RECEIPT', pk: ['CUSTOMER_TRX_ID'], fks: ['CUST_TRX_TYPE_SEQ_ID', 'BATCH_SOURCE_SEQ_ID', 'BILL_TO_CUSTOMER_ID', 'BILL_TO_SITE_USE_ID', 'TERM_ID', 'ORG_ID', 'SET_OF_BOOKS_ID', 'LEGAL_ENTITY_ID'],
    pos: { x: 416, y: 60, w: 428, h: 62 },
    description: '黒伝票 INV-2026-0061 (+328,000円) と赤伝票 INV-2026-0062 (-328,000円) のヘッダ。両者とも下書 COMPLETE_FLAG=N → 確定で Y へ遷移。',
    columns: [
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'pk', desc: '顧客トランザクションID (40001/40002)' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(20)', role: 'normal', desc: '請求書番号' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '請求日' },
      { name: 'CUST_TRX_TYPE_SEQ_ID', type: 'NUMBER(18)', role: 'fk', desc: '取引タイプ (21001黒 / 21002赤)' },
      { name: 'BATCH_SOURCE_SEQ_ID', type: 'NUMBER(18)', role: 'fk', desc: 'バッチソース連番ID' },
      { name: 'BILL_TO_CUSTOMER_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求先顧客ID (11003)' },
      { name: 'BILL_TO_SITE_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求先サイト用途ID' },
      { name: 'TERM_ID', type: 'NUMBER(18)', role: 'fk', desc: '支払条件ID' },
      { name: 'INVOICE_CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '請求通貨' },
      { name: 'COMPLETE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '完了フラグ (N→Y)' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' }
    ]
  },
  {
    id: 'RA_CUSTOMER_TRX_LINES_ALL', name: 'RA_CUSTOMER_TRX_LINES_ALL', jpName: 'ARトランザクション明細 (黒4行 + 赤4行)',
    domain: 'AR_TRX_RECEIPT', pk: ['CUSTOMER_TRX_LINE_ID'], fks: ['CUSTOMER_TRX_ID', 'MEMO_LINE_SEQ_ID', 'LINK_TO_CUST_TRX_LINE_ID', 'TAX_LINE_ID'],
    pos: { x: 416, y: 142, w: 428, h: 62 },
    description: '黒伝(LINE:+20万/+10万, TAX:+2万/+8千) と 赤伝(LINE:-20万/-10万, TAX:-2万/-8千) の計8明細を保持。',
    columns: [
      { name: 'CUSTOMER_TRX_LINE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'トランザクション明細ID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ヘッダID' },
      { name: 'LINE_NUMBER', type: 'NUMBER', role: 'normal', desc: '明細番号' },
      { name: 'LINE_TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: '明細タイプ (LINE / TAX)' },
      { name: 'DESCRIPTION', type: 'VARCHAR2(240)', role: 'normal', desc: '摘要・明細内容' },
      { name: 'MEMO_LINE_SEQ_ID', type: 'NUMBER(18)', role: 'fk', desc: '標準メモ明細連番ID' },
      { name: 'QUANTITY_INVOICED', type: 'NUMBER', role: 'normal', desc: '請求数量 (+1 / -1)' },
      { name: 'UNIT_SELLING_PRICE', type: 'NUMBER', role: 'amount', desc: '販売単価' },
      { name: 'EXTENDED_AMOUNT', type: 'NUMBER', role: 'amount', desc: '明細金額 (+/-)' },
      { name: 'REVENUE_AMOUNT', type: 'NUMBER', role: 'amount', desc: '収益金額 (+/-)' },
      { name: 'TAX_CLASSIFICATION_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税分類コード' },
      { name: 'VAT_TAX_ID', type: 'NUMBER(18)', role: 'fk', desc: '税率ID参照' },
      { name: 'LINK_TO_CUST_TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '親明細ID (TAX行のみ)' },
      { name: 'TAX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ZX_LINES税明細ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'ZX_LINES_DET_FACTORS', name: 'ZX_LINES_DET_FACTORS', jpName: '税判定ファクタ (黒2 + 赤2)',
    domain: 'AR_TRX_RECEIPT', pk: ['LINES_DET_FACTOR_ID'], fks: ['TRX_ID', 'TRX_LINE_ID', 'INTERNAL_ORGANIZATION_ID'],
    pos: { x: 416, y: 224, w: 208, h: 62 },
    description: '黒伝(+)・赤伝(-)の明細1(10%)・明細2(8%)に対する税務ファクタ明細。',
    columns: [
      { name: 'LINES_DET_FACTOR_ID', type: 'NUMBER(18)', role: 'pk', desc: '税判定ファクタID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222=AR)' },
      { name: 'ENTITY_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'エンティティ (TRANSACTIONS)' },
      { name: 'EVENT_CLASS_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'イベントクラス (INVOICE)' },
      { name: 'TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書明細ID' },
      { name: 'TAX_CLASSIFICATION_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '税分類コード (JP_OUT_10/8)' },
      { name: 'LINE_AMT', type: 'NUMBER', role: 'amount', desc: '対象明細金額 (+/-)' },
      { name: 'INTERNAL_ORGANIZATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '内部組織ID (BU)' }
    ]
  },
  {
    id: 'ZX_LINES', name: 'ZX_LINES', jpName: '税計算明細 (10%/8% 計4行)',
    domain: 'AR_TRX_RECEIPT', pk: ['TAX_LINE_ID'], fks: ['TRX_ID', 'TRX_LINE_ID', 'TAX_RATE_ID'],
    pos: { x: 636, y: 224, w: 208, h: 62 },
    description: '黒伝(+20,000 / +8,000)と赤伝(-20,000 / -8,000)の消費税計算明細を保持。',
    columns: [
      { name: 'TAX_LINE_ID', type: 'NUMBER(18)', role: 'pk', desc: '税明細ID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222=AR)' },
      { name: 'ENTITY_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'エンティティ (TRANSACTIONS)' },
      { name: 'EVENT_CLASS_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'イベントクラス (INVOICE)' },
      { name: 'TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '対象請求書明細ID' },
      { name: 'TRX_LEVEL_TYPE', type: 'VARCHAR2(30)', role: 'normal', desc: 'レベルタイプ (LINE)' },
      { name: 'TAX_LINE_NUMBER', type: 'NUMBER(15)', role: 'normal', desc: '税行番号' },
      { name: 'TAX_REGIME_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税制度コード' },
      { name: 'TAX', type: 'VARCHAR2(30)', role: 'normal', desc: '税金コード' },
      { name: 'TAX_STATUS_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '税ステータス' },
      { name: 'TAX_RATE_ID', type: 'NUMBER(18)', role: 'fk', desc: '税率ID' },
      { name: 'TAX_RATE_CODE', type: 'VARCHAR2(50)', role: 'normal', desc: '税率コード' },
      { name: 'TAX_RATE', type: 'NUMBER', role: 'amount', desc: '適用税率 (%)' },
      { name: 'TAXABLE_AMT', type: 'NUMBER', role: 'amount', desc: '課税対象額 (+/-)' },
      { name: 'TAX_AMT', type: 'NUMBER', role: 'amount', desc: '算出税額 (+/-)' },
      { name: 'LINE_AMT', type: 'NUMBER', role: 'amount', desc: '明細金額 (+/-)' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(150)', role: 'normal', desc: '請求書番号' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '請求日' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'INTERNAL_ORGANIZATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '内部組織ID (BU)' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' }
    ]
  },
  {
    id: 'RA_CUST_TRX_LINE_GL_DIST_ALL', name: 'RA_CUST_TRX_LINE_GL_DIST_ALL', jpName: 'AR請求書会計配賦 (黒5行 + 赤5行)',
    domain: 'AR_TRX_RECEIPT', pk: ['CUST_TRX_LINE_GL_DIST_ID'], fks: ['CUSTOMER_TRX_ID', 'CUSTOMER_TRX_LINE_ID', 'CODE_COMBINATION_ID', 'EVENT_ID'],
    pos: { x: 416, y: 306, w: 428, h: 62 },
    description: '黒伝(+328k/+200k/+100k/+20k/+8k) と 赤伝(-328k/-200k/-100k/-20k/-8k) の計10配賦行を保持。',
    columns: [
      { name: 'CUST_TRX_LINE_GL_DIST_ID', type: 'NUMBER(18)', role: 'pk', desc: 'AR配賦ID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'CUSTOMER_TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書明細ID (RECはNULL)' },
      { name: 'ACCOUNT_CLASS', type: 'VARCHAR2(20)', role: 'flag', desc: '勘定クラス (REC/REV/TAX)' },
      { name: 'ACCOUNT_SET_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '勘定セットフラグ (Y→N)' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '取引通貨金額 (+/-)' },
      { name: 'ACCTD_AMOUNT', type: 'NUMBER', role: 'amount', desc: '機能通貨金額 (+/-)' },
      { name: 'PERCENT', type: 'NUMBER', role: 'normal', desc: '配賦率 (%)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL計上日' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAイベントID (80001/80002)' },
      { name: 'POSTING_CONTROL_ID', type: 'NUMBER(18)', role: 'flag', desc: '転記制御ID (-3→9001)' },
      { name: 'GL_POSTED_DATE', type: 'DATE', role: 'normal', desc: 'GL会計済日' },
      { name: 'LATEST_REC_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '最新RECフラグ (NULL→Y)' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'AR_PAYMENT_SCHEDULES_ALL', name: 'AR_PAYMENT_SCHEDULES_ALL', jpName: '支払予定・債権残高 (黒INV / 赤INV / 0円PMT)',
    domain: 'AR_TRX_RECEIPT', pk: ['PAYMENT_SCHEDULE_ID'], fks: ['CUSTOMER_ID', 'CUSTOMER_SITE_USE_ID', 'CUSTOMER_TRX_ID', 'CASH_RECEIPT_ID', 'TERM_ID'],
    pos: { x: 416, y: 392, w: 428, h: 66 },
    description: '黒伝(55001: +328k OP→CL)、赤伝(55002: -328k OP→CL)、0円入金(55003: 0 OP→CL)。Step 6相殺消込で3行すべてSTATUS=CL・残高0確定。',
    columns: [
      { name: 'PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'pk', desc: '支払予定ID' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: '取引番号 (請求/入金番号)' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '取引日' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'GL_DATE_CLOSED', type: 'DATE', role: 'flag', desc: 'GLクローズ日' },
      { name: 'ACTUAL_DATE_CLOSED', type: 'DATE', role: 'flag', desc: '実クローズ日' },
      { name: 'CLASS', type: 'VARCHAR2(20)', role: 'flag', desc: 'クラス (INV=請求, PMT=入金)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (OP→CL)' },
      { name: 'CUSTOMER_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客ID (11003)' },
      { name: 'CUSTOMER_SITE_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客サイト用途ID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金ID' },
      { name: 'TERM_ID', type: 'NUMBER(18)', role: 'fk', desc: '支払条件ID' },
      { name: 'TERMS_SEQUENCE_NUMBER', type: 'NUMBER(15)', role: 'normal', desc: '分割番号' },
      { name: 'DUE_DATE', type: 'DATE', role: 'normal', desc: '支払期日' },
      { name: 'INVOICE_CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'AMOUNT_DUE_ORIGINAL', type: 'NUMBER', role: 'amount', desc: '当初額 (+328k / -328k / 0)' },
      { name: 'AMOUNT_DUE_REMAINING', type: 'NUMBER', role: 'amount', desc: '未決済残高 (→0)' },
      { name: 'AMOUNT_LINE_ITEMS_ORIGINAL', type: 'NUMBER', role: 'amount', desc: '当初品目金額' },
      { name: 'AMOUNT_LINE_ITEMS_REMAINING', type: 'NUMBER', role: 'amount', desc: '残品目金額 (→0)' },
      { name: 'TAX_ORIGINAL', type: 'NUMBER', role: 'amount', desc: '当初消費税額' },
      { name: 'TAX_REMAINING', type: 'NUMBER', role: 'amount', desc: '残消費税額 (→0)' },
      { name: 'AMOUNT_APPLIED', type: 'NUMBER', role: 'amount', desc: '消込済金額' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' }
    ]
  },
  {
    id: 'AR_BATCHES_ALL', name: 'AR_BATCHES_ALL', jpName: 'AR入金バッチ (0円統制)',
    domain: 'AR_TRX_RECEIPT', pk: ['BATCH_ID'], fks: ['RECEIPT_CLASS_ID', 'RECEIPT_METHOD_ID', 'REMIT_BANK_ACCT_USE_ID'],
    pos: { x: 416, y: 484, w: 208, h: 62 },
    description: '0円入金 RCPT-2026-0061 を登録した入金バッチ管理ヘッダ。CONTROL_COUNT=1 / CONTROL_AMOUNT=0。',
    columns: [
      { name: 'BATCH_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金バッチID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'NAME', type: 'VARCHAR2(20)', role: 'normal', desc: 'バッチ名' },
      { name: 'TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: 'バッチタイプ (MANUAL)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (CL)' },
      { name: 'BATCH_DATE', type: 'DATE', role: 'normal', desc: 'バッチ日付' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨' },
      { name: 'CONTROL_COUNT', type: 'NUMBER(15)', role: 'normal', desc: '統制件数 (1)' },
      { name: 'CONTROL_AMOUNT', type: 'NUMBER', role: 'amount', desc: '統制金額 (0)' },
      { name: 'RECEIPT_CLASS_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金クラスID' },
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金方法ID' },
      { name: 'REMIT_BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '送金銀行利用ID' }
    ]
  },
  {
    id: 'AR_CASH_RECEIPTS_ALL', name: 'AR_CASH_RECEIPTS_ALL', jpName: '0円入金ヘッダ (AMOUNT=0)',
    domain: 'AR_TRX_RECEIPT', pk: ['CASH_RECEIPT_ID'], fks: ['PAY_FROM_CUSTOMER', 'CUSTOMER_SITE_USE_ID', 'RECEIPT_METHOD_ID', 'REMIT_BANK_ACCT_USE_ID'],
    pos: { x: 636, y: 484, w: 208, h: 62 },
    description: '黒赤相殺ブリッジ用の0円入金 (AMOUNT=0)。Step 5登録時 STATUS=UNAPP → Step 6黒赤同時消込で APP へ遷移。',
    columns: [
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'pk', desc: '現金入金ID (50001)' },
      { name: 'RECEIPT_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: '入金番号 (RCPT-2026-0061)' },
      { name: 'RECEIPT_DATE', type: 'DATE', role: 'normal', desc: '入金日' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '入金額 (0)' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨' },
      { name: 'TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '入金タイプ (CASH)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (UNAPP→APP)' },
      { name: 'PAY_FROM_CUSTOMER', type: 'NUMBER(18)', role: 'fk', desc: '入金元顧客ID (11003)' },
      { name: 'CUSTOMER_SITE_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客サイト用途ID (13003)' },
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金方法ID' },
      { name: 'REMIT_BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '銀行口座利用ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' }
    ]
  },
  {
    id: 'AR_CASH_RECEIPT_HISTORY_ALL', name: 'AR_CASH_RECEIPT_HISTORY_ALL', jpName: '入金ライフサイクル履歴 (0円 CLEARED)',
    domain: 'AR_TRX_RECEIPT', pk: ['CASH_RECEIPT_HISTORY_ID'], fks: ['CASH_RECEIPT_ID', 'ACCOUNT_CODE_COMBINATION_ID', 'BATCH_ID', 'EVENT_ID'],
    pos: { x: 416, y: 568, w: 428, h: 62 },
    description: '0円入金の履歴(STATUS=CLEARED, AMOUNT=0)。現金預金勘定(1001)への影響額は0円のまま即時消込可能状態となる。',
    columns: [
      { name: 'CASH_RECEIPT_HISTORY_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金履歴ID (51001)' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'fk', desc: '現金入金ID' },
      { name: 'BATCH_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金バッチID' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: '履歴ステータス (CLEARED)' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '取引日' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '入金額 (0)' },
      { name: 'ACCTD_AMOUNT', type: 'NUMBER', role: 'amount', desc: '機能通貨換算額 (0)' },
      { name: 'ACCOUNT_CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '普通預金CCID (1001)' },
      { name: 'CURRENT_RECORD_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '現行レコードフラグ' },
      { name: 'POSTABLE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '転記対象フラグ' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAイベントID (80003)' },
      { name: 'POSTING_CONTROL_ID', type: 'NUMBER(18)', role: 'flag', desc: '転記制御ID (-3→9001)' },
      { name: 'GL_POSTED_DATE', type: 'DATE', role: 'normal', desc: 'GL会計済日' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' }
    ]
  },
  {
    id: 'AR_RECEIVABLE_APPLICATIONS_ALL', name: 'AR_RECEIVABLE_APPLICATIONS_ALL', jpName: '債権消込・黒赤相殺明細 (全5行)',
    domain: 'AR_TRX_RECEIPT', pk: ['RECEIVABLE_APPLICATION_ID'], fks: ['CASH_RECEIPT_ID', 'CASH_RECEIPT_HISTORY_ID', 'PAYMENT_SCHEDULE_ID', 'APPLIED_CUSTOMER_TRX_ID', 'APPLIED_PAYMENT_SCHEDULE_ID', 'CODE_COMBINATION_ID', 'EVENT_ID'],
    pos: { x: 416, y: 654, w: 428, h: 66 },
    description: 'Step 5で初期UNAPP(0円)1行、Step 6で黒伝消込(+328k APP / -328k UNAPP)と赤伝消込(-328k APP / +328k UNAPP)の4行を追記しネット0円で相殺完結。',
    columns: [
      { name: 'RECEIVABLE_APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: '債権消込ID' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'fk', desc: '現金入金ID' },
      { name: 'CASH_RECEIPT_HISTORY_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金履歴ID' },
      { name: 'PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金側の支払予定ID (55003)' },
      { name: 'APPLIED_CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '消込先請求ID (40001黒 / 40002赤)' },
      { name: 'APPLIED_PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'fk', desc: '消込先支払予定ID (55001黒 / 55002赤)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (UNAPP / APP)' },
      { name: 'APPLICATION_TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: '消込タイプ (CASH)' },
      { name: 'APPLICATION_RULE', type: 'VARCHAR2(30)', role: 'normal', desc: '内部ルールコード' },
      { name: 'AMOUNT_APPLIED', type: 'NUMBER', role: 'amount', desc: '消込金額 (+328k / -328k)' },
      { name: 'ACCTD_AMOUNT_APPLIED_FROM', type: 'NUMBER', role: 'amount', desc: '入金側換算金額' },
      { name: 'ACCTD_AMOUNT_APPLIED_TO', type: 'NUMBER', role: 'amount', desc: '消込先換算金額' },
      { name: 'LINE_APPLIED', type: 'NUMBER', role: 'amount', desc: '品目充当額 (+/-300k)' },
      { name: 'TAX_APPLIED', type: 'NUMBER', role: 'amount', desc: '税充当額 (+/-28k)' },
      { name: 'APPLY_DATE', type: 'DATE', role: 'normal', desc: '消込日' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID (2009 / 3001)' },
      { name: 'DISPLAY', type: 'VARCHAR2(1)', role: 'flag', desc: 'UI表示対象フラグ (Y/N)' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAイベントID' },
      { name: 'POSTING_CONTROL_ID', type: 'NUMBER(18)', role: 'flag', desc: '転記制御ID (-3→9001)' },
      { name: 'GL_POSTED_DATE', type: 'DATE', role: 'normal', desc: 'GL会計済日' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'AR_DISTRIBUTIONS_ALL', name: 'AR_DISTRIBUTIONS_ALL', jpName: '0円入金・黒赤消込サブレジャー配賦 (6行)',
    domain: 'AR_TRX_RECEIPT', pk: ['LINE_ID'], fks: ['SOURCE_ID', 'CODE_COMBINATION_ID'],
    pos: { x: 416, y: 744, w: 428, h: 64 },
    description: '0円入金(0円2行)＋黒伝消込(仮受金DR 328k / 売掛金CR 328k)＋赤伝消込(売掛金DR 328k / 仮受金CR 328k)の計6配賦明細。',
    columns: [
      { name: 'LINE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'AR配賦明細ID' },
      { name: 'SOURCE_ID', type: 'NUMBER(18)', role: 'fk', desc: '親ID (CRH_ID or RA_ID)' },
      { name: 'SOURCE_TABLE', type: 'VARCHAR2(10)', role: 'flag', desc: '親テーブル識別 (CRH / RA)' },
      { name: 'SOURCE_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: 'ソースタイプ (CASH/UNAPP/REC)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'AMOUNT_DR', type: 'NUMBER', role: 'amount', desc: '借方金額' },
      { name: 'AMOUNT_CR', type: 'NUMBER', role: 'amount', desc: '貸方金額' },
      { name: 'ACCTD_AMOUNT_DR', type: 'NUMBER', role: 'amount', desc: '機能通貨借方' },
      { name: 'ACCTD_AMOUNT_CR', type: 'NUMBER', role: 'amount', desc: '機能通貨貸方' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' }
    ]
  },

  // === E. SLA (Subledger Accounting) (5) ===
  {
    id: 'XLA_TRANSACTION_ENTITIES', name: 'XLA_TRANSACTION_ENTITIES', jpName: 'SLAエンティティ (黒伝 / 赤伝 / 入金 3件)',
    domain: 'SLA_XLA', pk: ['ENTITY_ID'], fks: ['LEGAL_ENTITY_ID', 'SOURCE_ID_INT_1', 'LEDGER_ID'],
    pos: { x: 898, y: 90, w: 284, h: 76 },
    description: '黒伝(40001)、赤伝(40002)、0円入金(50001)の3つのSLA取引エンティティを管理。',
    columns: [
      { name: 'ENTITY_ID', type: 'NUMBER(18)', role: 'pk', desc: 'SLAエンティティID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222=AR)' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' },
      { name: 'ENTITY_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: 'エンティティ種別' },
      { name: 'SOURCE_ID_INT_1', type: 'NUMBER(38)', role: 'fk', desc: '元取引主キー (TRX_ID/RCPT_ID)' },
      { name: 'TRANSACTION_NUMBER', type: 'VARCHAR2(240)', role: 'normal', desc: '取引番号' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'XLA_EVENTS', name: 'XLA_EVENTS', jpName: 'SLA会計イベント (4イベント U→P)',
    domain: 'SLA_XLA', pk: ['EVENT_ID'], fks: ['ENTITY_ID'],
    pos: { x: 898, y: 250, w: 284, h: 76 },
    description: '80001(黒伝確定) / 80002(赤伝確定) / 80003(0円入金) / 80004(黒赤相殺消込) の4イベントを保持。Step 7で U→P。',
    columns: [
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'pk', desc: '会計イベントID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222=AR)' },
      { name: 'ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAエンティティID' },
      { name: 'EVENT_TYPE_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: 'イベント種別コード' },
      { name: 'EVENT_NUMBER', type: 'NUMBER(18)', role: 'normal', desc: 'イベント番号' },
      { name: 'EVENT_DATE', type: 'DATE', role: 'normal', desc: 'イベント日' },
      { name: 'EVENT_STATUS_CODE', type: 'VARCHAR2(1)', role: 'flag', desc: 'イベントステータス (U→P)' },
      { name: 'PROCESS_STATUS_CODE', type: 'VARCHAR2(1)', role: 'flag', desc: '処理ステータス (U→P)' },
      { name: 'ON_HOLD_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '保留フラグ' },
      { name: 'TRANSACTION_DATE', type: 'DATE', role: 'normal', desc: '取引日' }
    ]
  },
  {
    id: 'XLA_AE_HEADERS', name: 'XLA_AE_HEADERS', jpName: 'SLA補助元帳仕訳ヘッダ (4件)',
    domain: 'SLA_XLA', pk: ['AE_HEADER_ID'], fks: ['LEDGER_ID', 'ENTITY_ID', 'EVENT_ID'],
    pos: { x: 898, y: 410, w: 284, h: 76 },
    description: 'Step 7 Create Accountingで生成される4件の仕訳ヘッダ。Step 8 GL転送時に GL_TRANSFER_STATUS_CODE が N→Y に更新。',
    columns: [
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '補助元帳仕訳ヘッダID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222)' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAエンティティID' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: '会計イベントID' },
      { name: 'EVENT_TYPE_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'イベント種別' },
      { name: 'ACCOUNTING_DATE', type: 'DATE', role: 'normal', desc: '会計日付' },
      { name: 'GL_TRANSFER_STATUS_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: 'GL転送状況 (N→Y)' },
      { name: 'GL_TRANSFER_DATE', type: 'DATE', role: 'normal', desc: 'GL転送日' },
      { name: 'JE_CATEGORY_NAME', type: 'VARCHAR2(30)', role: 'normal', desc: '仕訳カテゴリ' },
      { name: 'ACCOUNTING_ENTRY_STATUS_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '仕訳状態 (F=最終)' },
      { name: 'BALANCE_TYPE_CODE', type: 'VARCHAR2(1)', role: 'flag', desc: '残高タイプ (A=実績)' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '会計期間' }
    ]
  },
  {
    id: 'XLA_AE_LINES', name: 'XLA_AE_LINES', jpName: 'SLA補助元帳仕訳明細 (16行)',
    domain: 'SLA_XLA', pk: ['AE_HEADER_ID', 'AE_LINE_NUM', 'APPLICATION_ID'], fks: ['AE_HEADER_ID', 'CODE_COMBINATION_ID', 'GL_SL_LINK_ID', 'PARTY_ID', 'PARTY_SITE_ID'],
    pos: { x: 898, y: 570, w: 284, h: 76 },
    description: '黒伝(5行)・赤伝(5行)・0円入金(2行)・黒赤消込(4行)の全16仕訳明細 (総計 1,312,000円)。GL_SL_LINK_ID=86001〜86016。',
    columns: [
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '補助元帳仕訳ヘッダID' },
      { name: 'AE_LINE_NUM', type: 'NUMBER(18)', role: 'pk', desc: '仕訳明細番号' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: 'アプリID (222)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'GL_TRANSFER_MODE_CODE', type: 'VARCHAR2(1)', role: 'flag', desc: 'GL転送モード (D=明細)' },
      { name: 'GL_SL_LINK_ID', type: 'NUMBER(18)', role: 'fk', desc: 'GL-SLAリンクID' },
      { name: 'GL_SL_LINK_TABLE', type: 'VARCHAR2(30)', role: 'normal', desc: 'リンク元テーブル (XLAJEL)' },
      { name: 'ACCOUNTING_CLASS_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '会計クラス' },
      { name: 'ENTERED_DR', type: 'NUMBER', role: 'amount', desc: '入力借方金額' },
      { name: 'ENTERED_CR', type: 'NUMBER', role: 'amount', desc: '入力貸方金額' },
      { name: 'ACCOUNTED_DR', type: 'NUMBER', role: 'amount', desc: '機能通貨借方金額' },
      { name: 'ACCOUNTED_CR', type: 'NUMBER', role: 'amount', desc: '機能通貨貸方金額' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客パーティID' },
      { name: 'PARTY_SITE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客サイトID' },
      { name: 'DESCRIPTION', type: 'VARCHAR2(1996)', role: 'normal', desc: '仕訳明細摘要' }
    ]
  },
  {
    id: 'XLA_DISTRIBUTION_LINKS', name: 'XLA_DISTRIBUTION_LINKS', jpName: 'SLA配賦リンク (監査証跡 16行)',
    domain: 'SLA_XLA', pk: ['APPLICATION_ID', 'AE_HEADER_ID', 'AE_LINE_NUM', 'SOURCE_DISTRIBUTION_TYPE', 'SOURCE_DISTRIBUTION_ID_NUM_1'], fks: ['EVENT_ID', 'AE_HEADER_ID', 'SOURCE_DISTRIBUTION_ID_NUM_1'],
    pos: { x: 898, y: 730, w: 284, h: 76 },
    description: 'SLA仕訳16明細と RA_CUST_TRX_LINE_GL_DIST_ALL (10行) / AR_DISTRIBUTIONS_ALL (6行) を完全に結びつける監査証跡。',
    columns: [
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: 'アプリID (222)' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: '会計イベントID' },
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '補助元帳仕訳ヘッダID' },
      { name: 'AE_LINE_NUM', type: 'NUMBER(18)', role: 'pk', desc: '仕訳明細番号' },
      { name: 'SOURCE_DISTRIBUTION_TYPE', type: 'VARCHAR2(30)', role: 'pk', desc: '配賦ソースタイプ' },
      { name: 'SOURCE_DISTRIBUTION_ID_NUM_1', type: 'NUMBER(38)', role: 'pk', desc: '元配賦PK ID' },
      { name: 'APPLIED_TO_SOURCE_ID_NUM_1', type: 'NUMBER(18)', role: 'fk', desc: '消込先請求ID (40001黒/40002赤)' },
      { name: 'EVENT_CLASS_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'イベントクラス' },
      { name: 'EVENT_TYPE_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'イベントタイプ' },
      { name: 'ROUNDING_CLASS_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '端数丸めクラス' },
      { name: 'MERGE_DUPLICATE_CODE', type: 'VARCHAR2(1)', role: 'flag', desc: 'マージ区分' },
      { name: 'UNROUNDED_ACCOUNTED_DR', type: 'NUMBER', role: 'amount', desc: '未丸め機能通貨借方' },
      { name: 'UNROUNDED_ACCOUNTED_CR', type: 'NUMBER', role: 'amount', desc: '未丸め機能通貨貸方' }
    ]
  },

  // === F. GL (General Ledger) (6) ===
  {
    id: 'GL_INTERFACE', name: 'GL_INTERFACE', jpName: 'GL仕訳インタフェース (16行)',
    domain: 'GL_LEDGER', pk: ['GROUP_ID', 'GL_SL_LINK_ID'], fks: ['LEDGER_ID', 'CODE_COMBINATION_ID', 'GL_SL_LINK_ID'],
    pos: { x: 1238, y: 75, w: 284, h: 70 },
    description: 'SLAから転送された16明細を受け取り、Journal ImportでGL仕訳へ変換（STATUS=PROCESSED, GROUP_ID=94061）。',
    columns: [
      { name: 'STATUS', type: 'VARCHAR2(50)', role: 'flag', desc: '処理ステータス (PROCESSED)' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'ACCOUNTING_DATE', type: 'DATE', role: 'normal', desc: '会計日付' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'DATE_CREATED', type: 'DATE', role: 'normal', desc: '作成日' },
      { name: 'ACTUAL_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '残高タイプ (A=実績)' },
      { name: 'USER_JE_CATEGORY_NAME', type: 'VARCHAR2(25)', role: 'normal', desc: '仕訳カテゴリ名' },
      { name: 'USER_JE_SOURCE_NAME', type: 'VARCHAR2(25)', role: 'normal', desc: '仕訳ソース名 (Receivables)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'ENTERED_DR', type: 'NUMBER', role: 'amount', desc: '入力借方' },
      { name: 'ENTERED_CR', type: 'NUMBER', role: 'amount', desc: '入力貸方' },
      { name: 'ACCOUNTED_DR', type: 'NUMBER', role: 'amount', desc: '機能通貨借方' },
      { name: 'ACCOUNTED_CR', type: 'NUMBER', role: 'amount', desc: '機能通貨貸方' },
      { name: 'GROUP_ID', type: 'NUMBER(18)', role: 'pk', desc: 'インポートグループID' },
      { name: 'GL_SL_LINK_ID', type: 'NUMBER(18)', role: 'pk', desc: 'GL-SLAリンクID' },
      { name: 'GL_SL_LINK_TABLE', type: 'VARCHAR2(30)', role: 'normal', desc: 'リンク元テーブル' }
    ]
  },
  {
    id: 'GL_JE_BATCHES', name: 'GL_JE_BATCHES', jpName: 'GL仕訳バッチ',
    domain: 'GL_LEDGER', pk: ['JE_BATCH_ID'], fks: ['CHART_OF_ACCOUNTS_ID'],
    pos: { x: 1238, y: 215, w: 284, h: 70 },
    description: 'GL仕訳バッチ (95061)。Post Journals完了後の STATUS=P、借貸合計 1,312,000円。',
    columns: [
      { name: 'JE_BATCH_ID', type: 'NUMBER(18)', role: 'pk', desc: '仕訳バッチID' },
      { name: 'NAME', type: 'VARCHAR2(100)', role: 'normal', desc: 'バッチ名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: '転記ステータス (P)' },
      { name: 'DEFAULT_PERIOD_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: 'デフォルト会計期間' },
      { name: 'POSTED_DATE', type: 'DATE', role: 'normal', desc: '転記日' },
      { name: 'RUNNING_TOTAL_DR', type: 'NUMBER', role: 'amount', desc: 'バッチ借方合計 (1,312,000)' },
      { name: 'RUNNING_TOTAL_CR', type: 'NUMBER', role: 'amount', desc: 'バッチ貸方合計 (1,312,000)' },
      { name: 'CHART_OF_ACCOUNTS_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定体系ID (101)' },
      { name: 'PERIOD_SET_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '会計カレンダ' },
      { name: 'ACCOUNTED_PERIOD_TYPE', type: 'VARCHAR2(15)', role: 'normal', desc: '期間タイプ' },
      { name: 'ACTUAL_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '実績フラグ (A)' }
    ]
  },
  {
    id: 'GL_JE_HEADERS', name: 'GL_JE_HEADERS', jpName: 'GL仕訳ヘッダ (2伝票)',
    domain: 'GL_LEDGER', pk: ['JE_HEADER_ID'], fks: ['JE_BATCH_ID', 'LEDGER_ID'],
    pos: { x: 1238, y: 355, w: 284, h: 70 },
    description: 'Sales Invoices (656,000円: 黒伝+赤伝) と Receipts (656,000円: 0円入金+相殺消込) の2伝票ヘッダ (STATUS=P)。',
    columns: [
      { name: 'JE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '仕訳ヘッダID' },
      { name: 'JE_BATCH_ID', type: 'NUMBER(18)', role: 'fk', desc: '仕訳バッチID' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'JE_CATEGORY', type: 'VARCHAR2(25)', role: 'normal', desc: '仕訳カテゴリ' },
      { name: 'JE_SOURCE', type: 'VARCHAR2(25)', role: 'normal', desc: '仕訳ソース (Receivables)' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '会計期間' },
      { name: 'NAME', type: 'VARCHAR2(100)', role: 'normal', desc: '仕訳伝票名' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (P)' },
      { name: 'DATE_CREATED', type: 'DATE', role: 'normal', desc: '作成日' },
      { name: 'POSTED_DATE', type: 'DATE', role: 'normal', desc: '転記日' },
      { name: 'ACTUAL_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '実績フラグ (A)' },
      { name: 'RUNNING_TOTAL_DR', type: 'NUMBER', role: 'amount', desc: '借方合計' },
      { name: 'RUNNING_TOTAL_CR', type: 'NUMBER', role: 'amount', desc: '貸方合計' }
    ]
  },
  {
    id: 'GL_JE_LINES', name: 'GL_JE_LINES', jpName: 'GL仕訳明細 (16行)',
    domain: 'GL_LEDGER', pk: ['JE_HEADER_ID', 'JE_LINE_NUM'], fks: ['JE_HEADER_ID', 'LEDGER_ID', 'CODE_COMBINATION_ID'],
    pos: { x: 1238, y: 495, w: 284, h: 70 },
    description: '総勘定元帳の全16本の仕訳明細行 (STATUS=P)。各CCIDの GL_BALANCES へ集計される。',
    columns: [
      { name: 'JE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '仕訳ヘッダID' },
      { name: 'JE_LINE_NUM', type: 'NUMBER(15)', role: 'pk', desc: '仕訳明細番号' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '会計期間' },
      { name: 'EFFECTIVE_DATE', type: 'DATE', role: 'normal', desc: '有効日 (会計日)' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (P)' },
      { name: 'ENTERED_DR', type: 'NUMBER', role: 'amount', desc: '入力借方' },
      { name: 'ENTERED_CR', type: 'NUMBER', role: 'amount', desc: '入力貸方' },
      { name: 'ACCOUNTED_DR', type: 'NUMBER', role: 'amount', desc: '機能通貨借方' },
      { name: 'ACCOUNTED_CR', type: 'NUMBER', role: 'amount', desc: '機能通貨貸方' },
      { name: 'DESCRIPTION', type: 'VARCHAR2(240)', role: 'normal', desc: '明細摘要' }
    ]
  },
  {
    id: 'GL_IMPORT_REFERENCES', name: 'GL_IMPORT_REFERENCES', jpName: 'GL仕訳インポート参照 (16行)',
    domain: 'GL_LEDGER', pk: ['JE_HEADER_ID', 'JE_LINE_NUM', 'GL_SL_LINK_ID'], fks: ['JE_BATCH_ID', 'JE_HEADER_ID', 'GL_SL_LINK_ID'],
    pos: { x: 1238, y: 635, w: 284, h: 70 },
    description: 'GL明細とSLA明細を GL_SL_LINK_ID (86001〜86016) で1対1に結び、GLからの完全ドリルスルーを実現。',
    columns: [
      { name: 'JE_BATCH_ID', type: 'NUMBER(18)', role: 'fk', desc: '仕訳バッチID' },
      { name: 'JE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '仕訳ヘッダID' },
      { name: 'JE_LINE_NUM', type: 'NUMBER(15)', role: 'pk', desc: '仕訳明細番号' },
      { name: 'REFERENCE_5', type: 'VARCHAR2(240)', role: 'fk', desc: 'ENTITY_ID (参照5)' },
      { name: 'REFERENCE_6', type: 'VARCHAR2(240)', role: 'fk', desc: 'EVENT_ID (参照6)' },
      { name: 'REFERENCE_7', type: 'VARCHAR2(240)', role: 'fk', desc: 'AE_HEADER_ID (参照7)' },
      { name: 'GL_SL_LINK_ID', type: 'NUMBER(18)', role: 'pk', desc: 'GL-SLAリンクID' },
      { name: 'GL_SL_LINK_TABLE', type: 'VARCHAR2(30)', role: 'normal', desc: 'リンク元テーブル (XLAJEL)' }
    ]
  },
  {
    id: 'GL_BALANCES', name: 'GL_BALANCES', jpName: 'GL総勘定元帳残高 (7勘定 全純額0)',
    domain: 'GL_LEDGER', pk: ['LEDGER_ID', 'CODE_COMBINATION_ID', 'CURRENCY_CODE', 'PERIOD_NAME', 'ACTUAL_FLAG'], fks: ['LEDGER_ID', 'CODE_COMBINATION_ID'],
    pos: { x: 1238, y: 775, w: 284, h: 72 },
    description: '全7勘定の試算表残高。黒伝と赤伝が0円入金で完全相殺消込されるため、全7勘定とも期末純残高 0円 で綺麗に完結する。',
    columns: [
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'pk', desc: '元帳ID' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'pk', desc: '勘定CCID' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'pk', desc: '通貨コード' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'pk', desc: '会計期間' },
      { name: 'ACTUAL_FLAG', type: 'VARCHAR2(1)', role: 'pk', desc: '実績フラグ (A)' },
      { name: 'BEGIN_BALANCE_DR', type: 'NUMBER', role: 'amount', desc: '期首借方残高' },
      { name: 'BEGIN_BALANCE_CR', type: 'NUMBER', role: 'amount', desc: '期首貸方残高' },
      { name: 'PERIOD_NET_DR', type: 'NUMBER', role: 'amount', desc: '当期借方発生' },
      { name: 'PERIOD_NET_CR', type: 'NUMBER', role: 'amount', desc: '当期貸方発生' }
    ]
  }
];

const RELATIONS = [
  { from: 'XLE_ENTITY_PROFILES', to: 'FUN_ALL_BUSINESS_UNITS_V', join: 'XLE.LEGAL_ENTITY_ID = BU.LEGAL_ENTITY_ID', label: '法的実体→BU' },
  { from: 'GL_LEDGERS', to: 'FUN_ALL_BUSINESS_UNITS_V', join: 'GL.LEDGER_ID = BU.PRIMARY_LEDGER_ID', label: '元帳→BU' },
  { from: 'GL_LEDGERS', to: 'GL_PERIOD_STATUSES', join: 'GL.LEDGER_ID = GPS.LEDGER_ID', label: '会計期間開閉' },
  { from: 'FND_KF_STR_INSTANCES_B', to: 'GL_CODE_COMBINATIONS', join: 'KFF.STRUCTURE_INSTANCE_NUMBER = GCC.CHART_OF_ACCOUNTS_ID', label: 'AFF9軸構造→組合せ' },
  { from: 'HZ_PARTIES', to: 'HZ_PARTY_SITES', join: 'HP.PARTY_ID = HPS.PARTY_ID', label: '取引先→拠点' },
  { from: 'HZ_LOCATIONS', to: 'HZ_PARTY_SITES', join: 'HL.LOCATION_ID = HPS.LOCATION_ID', label: '住所→拠点' },
  { from: 'HZ_PARTIES', to: 'HZ_CUST_ACCOUNTS', join: 'HP.PARTY_ID = HCA.PARTY_ID', label: '取引先→顧客口座' },
  { from: 'HZ_CUST_ACCOUNTS', to: 'HZ_CUST_ACCT_SITES_ALL', join: 'HCA.CUST_ACCOUNT_ID = HCAS.CUST_ACCOUNT_ID', label: '口座→サイト' },
  { from: 'HZ_CUST_ACCT_SITES_ALL', to: 'HZ_CUST_SITE_USES_ALL', join: 'HCAS.CUST_ACCT_SITE_ID = HCSU.CUST_ACCT_SITE_ID', label: 'サイト→用途' },
  { from: 'HZ_CUST_PROFILE_CLASSES', to: 'HZ_CUSTOMER_PROFILES_F', join: 'HCPC.PROFILE_CLASS_ID = HCPF.PROFILE_CLASS_ID', label: 'クラス→プロファイル' },
  { from: 'HZ_CUST_ACCOUNTS', to: 'HZ_CUSTOMER_PROFILES_F', join: 'HCA.CUST_ACCOUNT_ID = HCPF.CUST_ACCOUNT_ID', label: '顧客→プロファイル' },
  { from: 'RA_TERMS_B', to: 'RA_TERMS_TL', join: 'RTB.TERM_ID = RTT.TERM_ID', label: '条件ヘッダ→翻訳' },
  { from: 'RA_TERMS_B', to: 'RA_TERMS_LINES', join: 'RTB.TERM_ID = RTL.TERM_ID', label: '条件ヘッダ→明細' },
  { from: 'RA_ACCOUNT_DEFAULTS_ALL', to: 'RA_ACCOUNT_DEFAULT_SEGMENTS', join: 'RAD.GL_DEFAULT_ID = RADS.GL_DEFAULT_ID', label: '自動会計→セグメント' },
  { from: 'ZX_REGIMES_B', to: 'ZX_TAXES_B', join: 'ZXRG.TAX_REGIME_CODE = ZXT.TAX_REGIME_CODE', label: '税制度→税金' },
  { from: 'ZX_TAXES_B', to: 'ZX_STATUS_B', join: 'ZXT.TAX = ZXS.TAX', label: '税金→ステータス' },
  { from: 'ZX_STATUS_B', to: 'ZX_RATES_B', join: 'ZXS.TAX_STATUS_CODE = ZXR.TAX_STATUS_CODE', label: 'ステータス→税率' },
  { from: 'ZX_RATES_B', to: 'ZX_ACCOUNTS', join: "ZXR.TAX_RATE_ID = ZXA.TAX_ACCOUNT_ENTITY_ID AND ZXA.TAX_ACCOUNT_ENTITY_CODE='RATES'", label: '税率→税勘定(2001/2002)' },
  { from: 'CE_BANK_ACCOUNTS', to: 'CE_BANK_ACCT_USES_ALL', join: 'CBA.BANK_ACCOUNT_ID = CBAU.BANK_ACCOUNT_ID', label: '銀行口座→BU利用' },
  { from: 'AR_RECEIPT_CLASSES', to: 'AR_RECEIPT_METHODS', join: 'ARC.RECEIPT_CLASS_ID = ARM.RECEIPT_CLASS_ID', label: '入金クラス→方法' },
  { from: 'AR_RECEIPT_METHODS', to: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', join: 'ARM.RECEIPT_METHOD_ID = ARMA.RECEIPT_METHOD_ID', label: '入金方法→勘定' },
  { from: 'CE_BANK_ACCT_USES_ALL', to: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', join: 'CBAU.BANK_ACCT_USE_ID = ARMA.REMIT_BANK_ACCT_USE_ID', label: '銀行利用→入金勘定' },
  { from: 'HZ_CUST_ACCOUNTS', to: 'RA_CUSTOMER_TRX_ALL', join: 'HCA.CUST_ACCOUNT_ID = RCT.BILL_TO_CUSTOMER_ID', label: '顧客→請求ヘッダ' },
  { from: 'RA_CUST_TRX_TYPES_ALL', to: 'RA_CUSTOMER_TRX_ALL', join: 'RCTT.CUST_TRX_TYPE_SEQ_ID = RCT.CUST_TRX_TYPE_SEQ_ID', label: '取引タイプ(P/N)→請求' },
  { from: 'RA_BATCH_SOURCES_ALL', to: 'RA_CUSTOMER_TRX_ALL', join: 'RBS.BATCH_SOURCE_SEQ_ID = RCT.BATCH_SOURCE_SEQ_ID', label: 'ソース→請求' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUSTOMER_TRX_LINES_ALL', join: 'RCT.CUSTOMER_TRX_ID = RCTL.CUSTOMER_TRX_ID', label: '請求ヘッダ→明細' },
  { from: 'AR_MEMO_LINES_ALL_B', to: 'RA_CUSTOMER_TRX_LINES_ALL', join: 'AML.MEMO_LINE_SEQ_ID = RCTL.MEMO_LINE_SEQ_ID', label: '標準メモ→明細' },
  { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES_DET_FACTORS', join: 'RCTL.CUSTOMER_TRX_LINE_ID = ZLDF.TRX_LINE_ID', label: '請求明細→税ファクタ' },
  { from: 'ZX_LINES_DET_FACTORS', to: 'ZX_LINES', join: 'ZLDF.TRX_LINE_ID = ZXL.TRX_LINE_ID', label: '税ファクタ→税計算' },
  { from: 'ZX_RATES_B', to: 'ZX_LINES', join: 'ZXR.TAX_RATE_ID = ZXL.TAX_RATE_ID', label: '税率(10%/8%)→税明細' },
  { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES', join: 'RCTL.TAX_LINE_ID = ZXL.TAX_LINE_ID', label: '請求明細↔税明細' },
  { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', join: 'RCTL.CUSTOMER_TRX_LINE_ID = DIST.CUSTOMER_TRX_LINE_ID', label: '請求明細→会計配賦' },
  { from: 'RA_ACCOUNT_DEFAULTS_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', join: 'AutoAccounting規則に基づき CCID(3001/4001/4002/2001/2002) 導出', label: '自動会計→配賦CCID' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', join: 'RCT.CUSTOMER_TRX_ID = APS.CUSTOMER_TRX_ID', label: '請求確定→支払予定(黒/赤INV)' },
  { from: 'AR_RECEIPT_METHODS', to: 'AR_CASH_RECEIPTS_ALL', join: 'ARM.RECEIPT_METHOD_ID = ACR.RECEIPT_METHOD_ID', label: '入金方法→0円入金' },
  { from: 'AR_BATCHES_ALL', to: 'AR_CASH_RECEIPT_HISTORY_ALL', join: 'AB.BATCH_ID = ACRH.BATCH_ID', label: '0円バッチ→履歴' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_CASH_RECEIPT_HISTORY_ALL', join: 'ACR.CASH_RECEIPT_ID = ACRH.CASH_RECEIPT_ID', label: '0円入金→履歴(CRH)' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', join: 'ACR.CASH_RECEIPT_ID = APS.CASH_RECEIPT_ID', label: '0円入金→支払予定(PMT)' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'ACR.CASH_RECEIPT_ID = ARA.CASH_RECEIPT_ID', label: '0円入金→相殺消込(RA)' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'RCT.CUSTOMER_TRX_ID = ARA.APPLIED_CUSTOMER_TRX_ID', label: '黒伝/赤伝←相殺充当' },
  { from: 'AR_PAYMENT_SCHEDULES_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'APS.PAYMENT_SCHEDULE_ID = ARA.APPLIED_PAYMENT_SCHEDULE_ID', label: '黒/赤予定←相殺消込' },
  { from: 'AR_CASH_RECEIPT_HISTORY_ALL', to: 'AR_DISTRIBUTIONS_ALL', join: "ACRH.CASH_RECEIPT_HISTORY_ID = ARD.SOURCE_ID AND ARD.SOURCE_TABLE='CRH'", label: 'CRH→AR配賦' },
  { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', join: "ARA.RECEIVABLE_APPLICATION_ID = ARD.SOURCE_ID AND ARD.SOURCE_TABLE='RA'", label: 'RA→AR配賦' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'XLA_TRANSACTION_ENTITIES', join: "RCT.CUSTOMER_TRX_ID = XTE.SOURCE_ID_INT_1 AND XTE.ENTITY_CODE='TRANSACTIONS'", label: '黒/赤請求→SLAエンティティ' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', join: "ACR.CASH_RECEIPT_ID = XTE.SOURCE_ID_INT_1 AND XTE.ENTITY_CODE='RECEIPTS'", label: '0円入金→SLAエンティティ' },
  { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', join: 'XTE.ENTITY_ID = XE.ENTITY_ID', label: 'エンティティ→イベント' },
  { from: 'XLA_EVENTS', to: 'XLA_AE_HEADERS', join: 'XE.EVENT_ID = XAH.EVENT_ID', label: 'イベント→SLA仕訳ヘッダ' },
  { from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', join: 'XAH.AE_HEADER_ID = XAL.AE_HEADER_ID', label: 'SLAヘッダ→明細' },
  { from: 'XLA_AE_LINES', to: 'XLA_DISTRIBUTION_LINKS', join: 'XAL.AE_HEADER_ID = XDL.AE_HEADER_ID AND XAL.AE_LINE_NUM = XDL.AE_LINE_NUM', label: 'SLA明細→配賦リンク' },
  { from: 'RA_CUST_TRX_LINE_GL_DIST_ALL', to: 'XLA_DISTRIBUTION_LINKS', join: "DIST.CUST_TRX_LINE_GL_DIST_ID = XDL.SOURCE_DISTRIBUTION_ID_NUM_1 AND XDL.SOURCE_DISTRIBUTION_TYPE='RA_CUST_TRX_LINE_GL_DIST_ALL'", label: '請求配賦→XDL' },
  { from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_DISTRIBUTION_LINKS', join: "ARD.LINE_ID = XDL.SOURCE_DISTRIBUTION_ID_NUM_1 AND XDL.SOURCE_DISTRIBUTION_TYPE='AR_DISTRIBUTIONS_ALL'", label: 'AR配賦→XDL' },
  { from: 'XLA_AE_LINES', to: 'GL_INTERFACE', join: 'XAL.GL_SL_LINK_ID = GI.GL_SL_LINK_ID AND XAL.GL_SL_LINK_TABLE = GI.GL_SL_LINK_TABLE', label: 'SLA→GLインタフェース' },
  { from: 'GL_INTERFACE', to: 'GL_JE_BATCHES', join: 'Journal Import → バッチ生成', label: 'I/F→GLバッチ' },
  { from: 'GL_JE_BATCHES', to: 'GL_JE_HEADERS', join: 'GJB.JE_BATCH_ID = GJH.JE_BATCH_ID', label: 'バッチ→GL仕訳ヘッダ' },
  { from: 'GL_JE_HEADERS', to: 'GL_JE_LINES', join: 'GJH.JE_HEADER_ID = GJL.JE_HEADER_ID', label: 'GLヘッダ→明細' },
  { from: 'GL_JE_LINES', to: 'GL_IMPORT_REFERENCES', join: 'GJL.JE_HEADER_ID = GIR.JE_HEADER_ID AND GJL.JE_LINE_NUM = GIR.JE_LINE_NUM', label: 'GL明細→参照リンク' },
  { from: 'XLA_AE_LINES', to: 'GL_IMPORT_REFERENCES', join: 'XAL.GL_SL_LINK_ID = GIR.GL_SL_LINK_ID', label: 'SLA↔GLドリルスルー' },
  { from: 'GL_JE_LINES', to: 'GL_BALANCES', join: 'GJL.CODE_COMBINATION_ID = GB.CODE_COMBINATION_ID AND GJL.PERIOD_NAME = GB.PERIOD_NAME', label: 'GL転記→元帳残高更新' }
];

// 各テーブルのレコードとステップ別ライフサイクル (STEP 0 〜 STEP 8)
const TABLE_RECORDS = {
  XLE_ENTITY_PROFILES: [
    { createdAtStep: 0, data: { LEGAL_ENTITY_ID: 201, NAME: 'フュージョン株式会社', LEGAL_ENTITY_IDENTIFIER: 'JP201', TRANSACTING_ENTITY_FLAG: 'Y', EFFECTIVE_FROM: '2020-04-01' } }
  ],
  GL_LEDGERS: [
    { createdAtStep: 0, data: { LEDGER_ID: 3001, NAME: 'JP Primary Ledger', SHORT_NAME: 'JP_PL', LEDGER_CATEGORY_CODE: 'PRIMARY', CHART_OF_ACCOUNTS_ID: 101, CURRENCY_CODE: 'JPY', PERIOD_SET_NAME: 'JP_CALENDAR', ACCOUNTED_PERIOD_TYPE: 'MONTH', SLA_ACCOUNTING_METHOD_CODE: 'STANDARD_ACCRUAL' } }
  ],
  FUN_ALL_BUSINESS_UNITS_V: [
    { createdAtStep: 0, data: { BU_ID: 401, BU_NAME: 'JP Business Unit', LEGAL_ENTITY_ID: 201, PRIMARY_LEDGER_ID: 3001, DEFAULT_SET_ID: 501, DEFAULT_CURRENCY_CODE: 'JPY', STATUS: 'A' } }
  ],
  GL_PERIOD_STATUSES: [
    { createdAtStep: 0, data: { APPLICATION_ID: 222, LEDGER_ID: 3001, SET_OF_BOOKS_ID: 3001, PERIOD_NAME: '2026-11', CLOSING_STATUS: 'O', START_DATE: '2026-11-01', END_DATE: '2026-11-30', PERIOD_YEAR: 2026, PERIOD_NUM: 11 } },
    { createdAtStep: 0, data: { APPLICATION_ID: 101, LEDGER_ID: 3001, SET_OF_BOOKS_ID: 3001, PERIOD_NAME: '2026-11', CLOSING_STATUS: 'O', START_DATE: '2026-11-01', END_DATE: '2026-11-30', PERIOD_YEAR: 2026, PERIOD_NUM: 11 } }
  ],
  FND_KF_STR_INSTANCES_B: [
    { createdAtStep: 0, data: { STRUCTURE_INSTANCE_ID: 101, APPLICATION_ID: 101, KEY_FLEXFIELD_CODE: 'GL#', STRUCTURE_INSTANCE_NUMBER: 101, STRUCTURE_INSTANCE_CODE: 'JP_AFF_9SEG', STRUCTURE_ID: 101, ENABLED_FLAG: 'Y' } }
  ],
  GL_CODE_COMBINATIONS: CCID_LIST.map(c => ({
    createdAtStep: 0,
    data: {
      CODE_COMBINATION_ID: c.CODE_COMBINATION_ID,
      CHART_OF_ACCOUNTS_ID: c.CHART_OF_ACCOUNTS_ID,
      ACCOUNT_TYPE: c.ACCOUNT_TYPE,
      ENABLED_FLAG: c.ENABLED_FLAG,
      DETAIL_POSTING_ALLOWED_FLAG: c.DETAIL_POSTING_ALLOWED_FLAG,
      SEGMENT1: c.SEGMENT1, SEGMENT2: c.SEGMENT2, SEGMENT3: c.SEGMENT3,
      SEGMENT4: c.SEGMENT4, SEGMENT5: c.SEGMENT5, SEGMENT6: c.SEGMENT6,
      SEGMENT7: c.SEGMENT7, SEGMENT8: c.SEGMENT8, SEGMENT9: c.SEGMENT9
    }
  })),
  HZ_PARTIES: [
    { createdAtStep: 0, data: { PARTY_ID: 10003, PARTY_NUMBER: 'P-10003', PARTY_NAME: '株式会社西日本システムズ', PARTY_TYPE: 'ORGANIZATION', STATUS: 'A' } }
  ],
  HZ_LOCATIONS: [
    { createdAtStep: 0, data: { LOCATION_ID: 10403, ADDRESS1: '北区梅田1-13-1', CITY: '大阪市', STATE: '大阪府', POSTAL_CODE: '530-0001', COUNTRY: 'JP' } }
  ],
  HZ_PARTY_SITES: [
    { createdAtStep: 0, data: { PARTY_SITE_ID: 10503, PARTY_ID: 10003, LOCATION_ID: 10403, PARTY_SITE_NUMBER: 'PS-10503', STATUS: 'A', IDENTIFYING_ADDRESS_FLAG: 'Y' } }
  ],
  HZ_CUST_ACCOUNTS: [
    { createdAtStep: 0, data: { CUST_ACCOUNT_ID: 11003, PARTY_ID: 10003, ACCOUNT_NUMBER: 'CUST-11003', ACCOUNT_NAME: '西日本システムズ売掛口座', STATUS: 'A', CUSTOMER_TYPE: 'R' } }
  ],
  HZ_CUST_ACCT_SITES_ALL: [
    { createdAtStep: 0, data: { CUST_ACCT_SITE_ID: 12003, CUST_ACCOUNT_ID: 11003, PARTY_SITE_ID: 10503, SET_ID: 501, STATUS: 'A', BILL_TO_FLAG: 'P', SHIP_TO_FLAG: 'P' } }
  ],
  HZ_CUST_SITE_USES_ALL: [
    { createdAtStep: 0, data: { SITE_USE_ID: 13003, CUST_ACCT_SITE_ID: 12003, SITE_USE_CODE: 'BILL_TO', PRIMARY_FLAG: 'Y', STATUS: 'A', LOCATION: 'OSAKA-UMEDA-BILL', SET_ID: 501 } }
  ],
  HZ_CUST_PROFILE_CLASSES: [
    { createdAtStep: 0, data: { PROFILE_CLASS_ID: 14001, NAME: 'DEFAULT', STATUS: 'A', STANDARD_TERMS: 22001, CREDIT_CHECKING: 'Y' } }
  ],
  HZ_CUSTOMER_PROFILES_F: [
    { createdAtStep: 0, data: { CUST_ACCOUNT_PROFILE_ID: 14103, EFFECTIVE_START_DATE: '2020-04-01', EFFECTIVE_END_DATE: '4712-12-31', PARTY_ID: 10003, CUST_ACCOUNT_ID: 11003, SITE_USE_ID: null, PROFILE_CLASS_ID: 14001, STANDARD_TERMS: 22001, CREDIT_CHECKING: 'Y', STATUS: 'A' } }
  ],
  AR_SYSTEM_PARAMETERS_ALL: [
    { createdAtStep: 0, data: { ORG_ID: 401, SET_OF_BOOKS_ID: 3001, ACCOUNTING_METHOD: 'ACCRUAL', DEFAULT_COUNTRY: 'JP', PAYMENT_APPLICATION_RULE: 'H' } }
  ],
  RA_BATCH_SOURCES_ALL: [
    { createdAtStep: 0, data: { BATCH_SOURCE_SEQ_ID: 20001, BATCH_SOURCE_ID: 1001, SET_ID: 501, NAME: 'MANUAL_SOURCE', BATCH_SOURCE_TYPE: 'INV', STATUS: 'A', AUTO_TRX_NUMBERING_FLAG: 'Y' } }
  ],
  RA_CUST_TRX_TYPES_ALL: [
    { createdAtStep: 0, data: { CUST_TRX_TYPE_SEQ_ID: 21001, CUST_TRX_TYPE_ID: 2001, SET_ID: 501, NAME: '国内標準請求(黒伝)', TYPE: 'INV', CREATION_SIGN: 'P', NATURAL_APPLICATION_ONLY_FLAG: 'Y', ALLOW_OVERAPPLICATION_FLAG: 'N', ACCOUNTING_AFFECT_FLAG: 'Y', POST_TO_GL: 'Y', TAX_CALCULATION_FLAG: 'Y', GL_ID_REC: 3001, GL_ID_REV: 4001, GL_ID_TAX: 2001 } },
    { createdAtStep: 0, data: { CUST_TRX_TYPE_SEQ_ID: 21002, CUST_TRX_TYPE_ID: 2002, SET_ID: 501, NAME: '国内赤伝請求(赤伝)', TYPE: 'INV', CREATION_SIGN: 'N', NATURAL_APPLICATION_ONLY_FLAG: 'Y', ALLOW_OVERAPPLICATION_FLAG: 'N', ACCOUNTING_AFFECT_FLAG: 'Y', POST_TO_GL: 'Y', TAX_CALCULATION_FLAG: 'Y', GL_ID_REC: 3001, GL_ID_REV: 4001, GL_ID_TAX: 2001 } }
  ],
  AR_MEMO_LINES_ALL_B: [
    { createdAtStep: 0, data: { MEMO_LINE_SEQ_ID: 23001, MEMO_LINE_ID: 301, SET_ID: 501, LINE_TYPE: 'LINE', UOM_CODE: 'EA', UNIT_STD_PRICE: 200000, GL_ID_REV: 4001, TAX_PRODUCT_CATEGORY: 'STD_10' } },
    { createdAtStep: 0, data: { MEMO_LINE_SEQ_ID: 23002, MEMO_LINE_ID: 302, SET_ID: 501, LINE_TYPE: 'LINE', UOM_CODE: 'SET', UNIT_STD_PRICE: 100000, GL_ID_REV: 4002, TAX_PRODUCT_CATEGORY: 'RED_8' } }
  ],
  RA_ACCOUNT_DEFAULTS_ALL: [
    { createdAtStep: 0, data: { GL_DEFAULT_ID: 21501, ORG_ID: 401, TYPE: 'REC' } },
    { createdAtStep: 0, data: { GL_DEFAULT_ID: 21502, ORG_ID: 401, TYPE: 'REV' } },
    { createdAtStep: 0, data: { GL_DEFAULT_ID: 21503, ORG_ID: 401, TYPE: 'TAX' } }
  ],
  RA_ACCOUNT_DEFAULT_SEGMENTS: [
    { createdAtStep: 0, data: { GL_DEFAULT_SEGMENT_ID: 21601, GL_DEFAULT_ID: 21501, SEGMENT: 'SEGMENT3', SEGMENT_NUM: 3, TABLE_NAME: 'RA_CUST_TRX_TYPES', CONSTANT: null } },
    { createdAtStep: 0, data: { GL_DEFAULT_SEGMENT_ID: 21602, GL_DEFAULT_ID: 21502, SEGMENT: 'SEGMENT3', SEGMENT_NUM: 3, TABLE_NAME: 'AR_MEMO_LINES', CONSTANT: null } },
    { createdAtStep: 0, data: { GL_DEFAULT_SEGMENT_ID: 21603, GL_DEFAULT_ID: 21503, SEGMENT: 'SEGMENT3', SEGMENT_NUM: 3, TABLE_NAME: 'ZX_ACCOUNTS', CONSTANT: null } }
  ],
  RA_TERMS_B: [
    { createdAtStep: 0, data: { TERM_ID: 22001, SET_ID: 501, BILLING_CYCLE_ID: null, PRINTING_LEAD_DAYS: 0, START_DATE_ACTIVE: '2020-04-01' } }
  ],
  RA_TERMS_TL: [
    { createdAtStep: 0, data: { TERM_ID: 22001, LANGUAGE: 'JA', SOURCE_LANG: 'JA', NAME: '30日ネット', DESCRIPTION: '請求日より30日後支払' } }
  ],
  RA_TERMS_LINES: [
    { createdAtStep: 0, data: { TERM_ID: 22001, SEQUENCE_NUM: 1, RELATIVE_AMOUNT: 100, DUE_DAYS: 30 } }
  ],
  ZX_REGIMES_B: [
    { createdAtStep: 0, data: { TAX_REGIME_ID: 24001, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX_REGIME_TYPE_CODE: 'TAX', COUNTRY_CODE: 'JP', EFFECTIVE_FROM: '2019-10-01', ALLOW_RECOVERABILITY_FLAG: 'Y' } }
  ],
  ZX_TAXES_B: [
    { createdAtStep: 0, data: { TAX_ID: 24002, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_TYPE_CODE: 'VAT', LIVE_FOR_PROCESSING_FLAG: 'Y', EFFECTIVE_FROM: '2019-10-01' } }
  ],
  ZX_STATUS_B: [
    { createdAtStep: 0, data: { TAX_STATUS_ID: 24011, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'STANDARD', DEFAULT_STATUS_FLAG: 'Y', EFFECTIVE_FROM: '2019-10-01' } },
    { createdAtStep: 0, data: { TAX_STATUS_ID: 24012, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'REDUCED', DEFAULT_STATUS_FLAG: 'N', EFFECTIVE_FROM: '2019-10-01' } }
  ],
  ZX_RATES_B: [
    { createdAtStep: 0, data: { TAX_RATE_ID: 24010, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'STANDARD', TAX_RATE_CODE: 'JP_OUT_10', PERCENTAGE_RATE: 10, RATE_TYPE_CODE: 'PERCENTAGE', EFFECTIVE_FROM: '2019-10-01', ACTIVE_FLAG: 'Y' } },
    { createdAtStep: 0, data: { TAX_RATE_ID: 24008, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'REDUCED', TAX_RATE_CODE: 'JP_OUT_8', PERCENTAGE_RATE: 8, RATE_TYPE_CODE: 'PERCENTAGE', EFFECTIVE_FROM: '2019-10-01', ACTIVE_FLAG: 'Y' } }
  ],
  ZX_ACCOUNTS: [
    { createdAtStep: 0, data: { TAX_ACCOUNT_ID: 24501, TAX_ACCOUNT_ENTITY_CODE: 'RATES', TAX_ACCOUNT_ENTITY_ID: 24010, LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, TAX_ACCOUNT_CCID: 2001 } },
    { createdAtStep: 0, data: { TAX_ACCOUNT_ID: 24502, TAX_ACCOUNT_ENTITY_CODE: 'RATES', TAX_ACCOUNT_ENTITY_ID: 24008, LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, TAX_ACCOUNT_CCID: 2002 } }
  ],
  AR_RECEIPT_CLASSES: [
    { createdAtStep: 0, data: { RECEIPT_CLASS_ID: 25001, NAME: '相殺消込入金クラス', CREATION_METHOD_CODE: 'MANUAL', CONFIRM_FLAG: 'N', REMIT_FLAG: 'N', CLEAR_FLAG: 'N', REMIT_METHOD_CODE: 'NO_REMITTANCE' } }
  ],
  AR_RECEIPT_METHODS: [
    { createdAtStep: 0, data: { RECEIPT_METHOD_ID: 26001, RECEIPT_CLASS_ID: 25001, NAME: '相殺消込(0円入金用)', PAYMENT_CHANNEL_CODE: 'BANK_ACCT_XFER', START_DATE: '2020-04-01' } }
  ],
  CE_BANK_ACCOUNTS: [
    { createdAtStep: 0, data: { BANK_ACCOUNT_ID: 27001, BANK_ACCOUNT_NAME: 'みずほ銀行東京営業部_普通', BANK_ACCOUNT_NUM: '1234567', CURRENCY_CODE: 'JPY', ACCOUNT_OWNER_ORG_ID: 201, CASH_CLEARING_CCID: 1001, ASSET_CODE_COMBINATION_ID: 1001 } }
  ],
  CE_BANK_ACCT_USES_ALL: [
    { createdAtStep: 0, data: { BANK_ACCT_USE_ID: 28001, BANK_ACCOUNT_ID: 27001, ORG_ID: 401, LEGAL_ENTITY_ID: 201, AR_USE_ENABLE_FLAG: 'Y', AP_USE_ENABLE_FLAG: 'Y', PRIMARY_FLAG: 'Y' } }
  ],
  AR_RECEIPT_METHOD_ACCOUNTS_ALL: [
    { createdAtStep: 0, data: { RECEIPT_METHOD_ID: 26001, REMIT_BANK_ACCT_USE_ID: 28001, ORG_ID: 401, CASH_CCID: 1001, UNIDENTIFIED_CCID: 2009, UNAPPLIED_CCID: 2009, ON_ACCOUNT_CCID: 2009, REMITTANCE_CCID: 1001 } }
  ],

  // === D. 黒伝票・赤伝票・0円入金・相殺消込 ===
  RA_CUSTOMER_TRX_ALL: [
    // 黒伝票 (+328,000円)
    {
      createdAtStep: 1,
      data: {
        CUSTOMER_TRX_ID: 40001, TRX_NUMBER: 'INV-2026-0061', TRX_DATE: '2026-11-10',
        CUST_TRX_TYPE_SEQ_ID: 21001, BATCH_SOURCE_SEQ_ID: 20001,
        BILL_TO_CUSTOMER_ID: 11003, BILL_TO_SITE_USE_ID: 13003, TERM_ID: 22001,
        INVOICE_CURRENCY_CODE: 'JPY', COMPLETE_FLAG: 'N',
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001, LEGAL_ENTITY_ID: 201
      },
      updates: { 2: { COMPLETE_FLAG: 'Y' } }
    },
    // 赤伝票 (-328,000円)
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_ID: 40002, TRX_NUMBER: 'INV-2026-0062', TRX_DATE: '2026-11-15',
        CUST_TRX_TYPE_SEQ_ID: 21002, BATCH_SOURCE_SEQ_ID: 20001,
        BILL_TO_CUSTOMER_ID: 11003, BILL_TO_SITE_USE_ID: 13003, TERM_ID: 22001,
        INVOICE_CURRENCY_CODE: 'JPY', COMPLETE_FLAG: 'N',
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001, LEGAL_ENTITY_ID: 201
      },
      updates: { 4: { COMPLETE_FLAG: 'Y' } }
    }
  ],
  RA_CUSTOMER_TRX_LINES_ALL: [
    // Step 1: 黒伝票明細 (+200k +10% tax, +100k +8% tax)
    {
      createdAtStep: 1,
      data: {
        CUSTOMER_TRX_LINE_ID: 41001, CUSTOMER_TRX_ID: 40001, LINE_NUMBER: 1, LINE_TYPE: 'LINE',
        DESCRIPTION: 'クラウド会計ライセンス利用料 (標準税率10%)', MEMO_LINE_SEQ_ID: 23001,
        QUANTITY_INVOICED: 1, UNIT_SELLING_PRICE: 200000, EXTENDED_AMOUNT: 200000, REVENUE_AMOUNT: 200000,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_10', VAT_TAX_ID: null, LINK_TO_CUST_TRX_LINE_ID: null, TAX_LINE_ID: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 1,
      data: {
        CUSTOMER_TRX_LINE_ID: 41002, CUSTOMER_TRX_ID: 40001, LINE_NUMBER: 2, LINE_TYPE: 'LINE',
        DESCRIPTION: '軽減税率対象 社員食堂向け食材納品 (軽減税率8%)', MEMO_LINE_SEQ_ID: 23002,
        QUANTITY_INVOICED: 1, UNIT_SELLING_PRICE: 100000, EXTENDED_AMOUNT: 100000, REVENUE_AMOUNT: 100000,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_8', VAT_TAX_ID: null, LINK_TO_CUST_TRX_LINE_ID: null, TAX_LINE_ID: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 1,
      data: {
        CUSTOMER_TRX_LINE_ID: 41003, CUSTOMER_TRX_ID: 40001, LINE_NUMBER: 1, LINE_TYPE: 'TAX',
        DESCRIPTION: '消費税 10% (標準税率)', MEMO_LINE_SEQ_ID: null,
        QUANTITY_INVOICED: null, UNIT_SELLING_PRICE: null, EXTENDED_AMOUNT: 20000, REVENUE_AMOUNT: null,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_10', VAT_TAX_ID: 24010, LINK_TO_CUST_TRX_LINE_ID: 41001, TAX_LINE_ID: 42001,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 1,
      data: {
        CUSTOMER_TRX_LINE_ID: 41004, CUSTOMER_TRX_ID: 40001, LINE_NUMBER: 1, LINE_TYPE: 'TAX',
        DESCRIPTION: '消費税 8% (軽減税率)', MEMO_LINE_SEQ_ID: null,
        QUANTITY_INVOICED: null, UNIT_SELLING_PRICE: null, EXTENDED_AMOUNT: 8000, REVENUE_AMOUNT: null,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_8', VAT_TAX_ID: 24008, LINK_TO_CUST_TRX_LINE_ID: 41002, TAX_LINE_ID: 42002,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    // Step 3: 赤伝票明細 (-200k -10% tax, -100k -8% tax)
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 41005, CUSTOMER_TRX_ID: 40002, LINE_NUMBER: 1, LINE_TYPE: 'LINE',
        DESCRIPTION: '[赤伝取消] クラウド会計ライセンス利用料 (標準税率10%)', MEMO_LINE_SEQ_ID: 23001,
        QUANTITY_INVOICED: -1, UNIT_SELLING_PRICE: 200000, EXTENDED_AMOUNT: -200000, REVENUE_AMOUNT: -200000,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_10', VAT_TAX_ID: null, LINK_TO_CUST_TRX_LINE_ID: null, TAX_LINE_ID: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 41006, CUSTOMER_TRX_ID: 40002, LINE_NUMBER: 2, LINE_TYPE: 'LINE',
        DESCRIPTION: '[赤伝取消] 軽減税率対象 社員食堂向け食材納品 (軽減税率8%)', MEMO_LINE_SEQ_ID: 23002,
        QUANTITY_INVOICED: -1, UNIT_SELLING_PRICE: 100000, EXTENDED_AMOUNT: -100000, REVENUE_AMOUNT: -100000,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_8', VAT_TAX_ID: null, LINK_TO_CUST_TRX_LINE_ID: null, TAX_LINE_ID: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 41007, CUSTOMER_TRX_ID: 40002, LINE_NUMBER: 1, LINE_TYPE: 'TAX',
        DESCRIPTION: '[赤伝取消] 消費税 10% (標準税率)', MEMO_LINE_SEQ_ID: null,
        QUANTITY_INVOICED: null, UNIT_SELLING_PRICE: null, EXTENDED_AMOUNT: -20000, REVENUE_AMOUNT: null,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_10', VAT_TAX_ID: 24010, LINK_TO_CUST_TRX_LINE_ID: 41005, TAX_LINE_ID: 42003,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 41008, CUSTOMER_TRX_ID: 40002, LINE_NUMBER: 1, LINE_TYPE: 'TAX',
        DESCRIPTION: '[赤伝取消] 消費税 8% (軽減税率)', MEMO_LINE_SEQ_ID: null,
        QUANTITY_INVOICED: null, UNIT_SELLING_PRICE: null, EXTENDED_AMOUNT: -8000, REVENUE_AMOUNT: null,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_8', VAT_TAX_ID: 24008, LINK_TO_CUST_TRX_LINE_ID: 41006, TAX_LINE_ID: 42004,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    }
  ],
  ZX_LINES_DET_FACTORS: [
    { createdAtStep: 1, data: { LINES_DET_FACTOR_ID: 41501, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40001, TRX_LINE_ID: 41001, TAX_CLASSIFICATION_CODE: 'JP_OUT_10', LINE_AMT: 200000, INTERNAL_ORGANIZATION_ID: 401 } },
    { createdAtStep: 1, data: { LINES_DET_FACTOR_ID: 41502, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40001, TRX_LINE_ID: 41002, TAX_CLASSIFICATION_CODE: 'JP_OUT_8', LINE_AMT: 100000, INTERNAL_ORGANIZATION_ID: 401 } },
    { createdAtStep: 3, data: { LINES_DET_FACTOR_ID: 41503, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40002, TRX_LINE_ID: 41005, TAX_CLASSIFICATION_CODE: 'JP_OUT_10', LINE_AMT: -200000, INTERNAL_ORGANIZATION_ID: 401 } },
    { createdAtStep: 3, data: { LINES_DET_FACTOR_ID: 41504, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40002, TRX_LINE_ID: 41006, TAX_CLASSIFICATION_CODE: 'JP_OUT_8', LINE_AMT: -100000, INTERNAL_ORGANIZATION_ID: 401 } }
  ],
  ZX_LINES: [
    { createdAtStep: 1, data: { TAX_LINE_ID: 42001, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40001, TRX_LINE_ID: 41001, TRX_LEVEL_TYPE: 'LINE', TAX_LINE_NUMBER: 1, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'STANDARD', TAX_RATE_ID: 24010, TAX_RATE_CODE: 'JP_OUT_10', TAX_RATE: 10, TAXABLE_AMT: 200000, TAX_AMT: 20000, LINE_AMT: 200000, TRX_NUMBER: 'INV-2026-0061', TRX_DATE: '2026-11-10', LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, LEGAL_ENTITY_ID: 201 } },
    { createdAtStep: 1, data: { TAX_LINE_ID: 42002, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40001, TRX_LINE_ID: 41002, TRX_LEVEL_TYPE: 'LINE', TAX_LINE_NUMBER: 1, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'REDUCED', TAX_RATE_ID: 24008, TAX_RATE_CODE: 'JP_OUT_8', TAX_RATE: 8, TAXABLE_AMT: 100000, TAX_AMT: 8000, LINE_AMT: 100000, TRX_NUMBER: 'INV-2026-0061', TRX_DATE: '2026-11-10', LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, LEGAL_ENTITY_ID: 201 } },
    { createdAtStep: 3, data: { TAX_LINE_ID: 42003, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40002, TRX_LINE_ID: 41005, TRX_LEVEL_TYPE: 'LINE', TAX_LINE_NUMBER: 1, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'STANDARD', TAX_RATE_ID: 24010, TAX_RATE_CODE: 'JP_OUT_10', TAX_RATE: 10, TAXABLE_AMT: -200000, TAX_AMT: -20000, LINE_AMT: -200000, TRX_NUMBER: 'INV-2026-0062', TRX_DATE: '2026-11-15', LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, LEGAL_ENTITY_ID: 201 } },
    { createdAtStep: 3, data: { TAX_LINE_ID: 42004, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 40002, TRX_LINE_ID: 41006, TRX_LEVEL_TYPE: 'LINE', TAX_LINE_NUMBER: 1, TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'REDUCED', TAX_RATE_ID: 24008, TAX_RATE_CODE: 'JP_OUT_8', TAX_RATE: 8, TAXABLE_AMT: -100000, TAX_AMT: -8000, LINE_AMT: -100000, TRX_NUMBER: 'INV-2026-0062', TRX_DATE: '2026-11-15', LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, LEGAL_ENTITY_ID: 201 } }
  ],
  RA_CUST_TRX_LINE_GL_DIST_ALL: [
    // Step 1: 黒伝配賦 (Step 2確定 EVENT_ID=80001)
    { createdAtStep: 1, data: { CUST_TRX_LINE_GL_DIST_ID: 43001, CUSTOMER_TRX_ID: 40001, CUSTOMER_TRX_LINE_ID: null, ACCOUNT_CLASS: 'REC', ACCOUNT_SET_FLAG: 'Y', AMOUNT: 328000, ACCTD_AMOUNT: 328000, PERCENT: 100, CODE_COMBINATION_ID: 3001, GL_DATE: '2026-11-10', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 2: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80001, LATEST_REC_FLAG: 'Y' }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 1, data: { CUST_TRX_LINE_GL_DIST_ID: 43002, CUSTOMER_TRX_ID: 40001, CUSTOMER_TRX_LINE_ID: 41001, ACCOUNT_CLASS: 'REV', ACCOUNT_SET_FLAG: 'Y', AMOUNT: 200000, ACCTD_AMOUNT: 200000, PERCENT: 100, CODE_COMBINATION_ID: 4001, GL_DATE: '2026-11-10', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 2: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80001 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 1, data: { CUST_TRX_LINE_GL_DIST_ID: 43003, CUSTOMER_TRX_ID: 40001, CUSTOMER_TRX_LINE_ID: 41002, ACCOUNT_CLASS: 'REV', ACCOUNT_SET_FLAG: 'Y', AMOUNT: 100000, ACCTD_AMOUNT: 100000, PERCENT: 100, CODE_COMBINATION_ID: 4002, GL_DATE: '2026-11-10', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 2: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80001 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 1, data: { CUST_TRX_LINE_GL_DIST_ID: 43004, CUSTOMER_TRX_ID: 40001, CUSTOMER_TRX_LINE_ID: 41003, ACCOUNT_CLASS: 'TAX', ACCOUNT_SET_FLAG: 'Y', AMOUNT: 20000, ACCTD_AMOUNT: 20000, PERCENT: 100, CODE_COMBINATION_ID: 2001, GL_DATE: '2026-11-10', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 2: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80001 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 1, data: { CUST_TRX_LINE_GL_DIST_ID: 43005, CUSTOMER_TRX_ID: 40001, CUSTOMER_TRX_LINE_ID: 41004, ACCOUNT_CLASS: 'TAX', ACCOUNT_SET_FLAG: 'Y', AMOUNT: 8000, ACCTD_AMOUNT: 8000, PERCENT: 100, CODE_COMBINATION_ID: 2002, GL_DATE: '2026-11-10', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 2: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80001 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    // Step 3: 赤伝配賦 (Step 4確定 EVENT_ID=80002)
    { createdAtStep: 3, data: { CUST_TRX_LINE_GL_DIST_ID: 43006, CUSTOMER_TRX_ID: 40002, CUSTOMER_TRX_LINE_ID: null, ACCOUNT_CLASS: 'REC', ACCOUNT_SET_FLAG: 'Y', AMOUNT: -328000, ACCTD_AMOUNT: -328000, PERCENT: 100, CODE_COMBINATION_ID: 3001, GL_DATE: '2026-11-15', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 4: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80002, LATEST_REC_FLAG: 'Y' }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 3, data: { CUST_TRX_LINE_GL_DIST_ID: 43007, CUSTOMER_TRX_ID: 40002, CUSTOMER_TRX_LINE_ID: 41005, ACCOUNT_CLASS: 'REV', ACCOUNT_SET_FLAG: 'Y', AMOUNT: -200000, ACCTD_AMOUNT: -200000, PERCENT: 100, CODE_COMBINATION_ID: 4001, GL_DATE: '2026-11-15', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 4: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80002 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 3, data: { CUST_TRX_LINE_GL_DIST_ID: 43008, CUSTOMER_TRX_ID: 40002, CUSTOMER_TRX_LINE_ID: 41006, ACCOUNT_CLASS: 'REV', ACCOUNT_SET_FLAG: 'Y', AMOUNT: -100000, ACCTD_AMOUNT: -100000, PERCENT: 100, CODE_COMBINATION_ID: 4002, GL_DATE: '2026-11-15', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 4: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80002 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 3, data: { CUST_TRX_LINE_GL_DIST_ID: 43009, CUSTOMER_TRX_ID: 40002, CUSTOMER_TRX_LINE_ID: 41007, ACCOUNT_CLASS: 'TAX', ACCOUNT_SET_FLAG: 'Y', AMOUNT: -20000, ACCTD_AMOUNT: -20000, PERCENT: 100, CODE_COMBINATION_ID: 2001, GL_DATE: '2026-11-15', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 4: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80002 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } },
    { createdAtStep: 3, data: { CUST_TRX_LINE_GL_DIST_ID: 43010, CUSTOMER_TRX_ID: 40002, CUSTOMER_TRX_LINE_ID: 41008, ACCOUNT_CLASS: 'TAX', ACCOUNT_SET_FLAG: 'Y', AMOUNT: -8000, ACCTD_AMOUNT: -8000, PERCENT: 100, CODE_COMBINATION_ID: 2002, GL_DATE: '2026-11-15', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 }, updates: { 4: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80002 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } } }
  ],
  AR_PAYMENT_SCHEDULES_ALL: [
    // Step 2: 黒伝票支払予定 (55001)
    {
      createdAtStep: 2,
      data: {
        PAYMENT_SCHEDULE_ID: 55001, TRX_NUMBER: 'INV-2026-0061', TRX_DATE: '2026-11-10', GL_DATE: '2026-11-10',
        GL_DATE_CLOSED: '4712-12-31', ACTUAL_DATE_CLOSED: '4712-12-31',
        CLASS: 'INV', STATUS: 'OP', CUSTOMER_ID: 11003, CUSTOMER_SITE_USE_ID: 13003,
        CUSTOMER_TRX_ID: 40001, CASH_RECEIPT_ID: null, TERM_ID: 22001, TERMS_SEQUENCE_NUMBER: 1, DUE_DATE: '2026-12-10',
        INVOICE_CURRENCY_CODE: 'JPY', AMOUNT_DUE_ORIGINAL: 328000, AMOUNT_DUE_REMAINING: 328000,
        AMOUNT_LINE_ITEMS_ORIGINAL: 300000, AMOUNT_LINE_ITEMS_REMAINING: 300000,
        TAX_ORIGINAL: 28000, TAX_REMAINING: 28000, AMOUNT_APPLIED: 0, ORG_ID: 401
      },
      updates: {
        6: { GL_DATE_CLOSED: '2026-11-20', ACTUAL_DATE_CLOSED: '2026-11-20', STATUS: 'CL', AMOUNT_DUE_REMAINING: 0, AMOUNT_LINE_ITEMS_REMAINING: 0, TAX_REMAINING: 0, AMOUNT_APPLIED: 328000 }
      }
    },
    // Step 4: 赤伝票支払予定 (55002)
    {
      createdAtStep: 4,
      data: {
        PAYMENT_SCHEDULE_ID: 55002, TRX_NUMBER: 'INV-2026-0062', TRX_DATE: '2026-11-15', GL_DATE: '2026-11-15',
        GL_DATE_CLOSED: '4712-12-31', ACTUAL_DATE_CLOSED: '4712-12-31',
        CLASS: 'INV', STATUS: 'OP', CUSTOMER_ID: 11003, CUSTOMER_SITE_USE_ID: 13003,
        CUSTOMER_TRX_ID: 40002, CASH_RECEIPT_ID: null, TERM_ID: 22001, TERMS_SEQUENCE_NUMBER: 1, DUE_DATE: '2026-12-15',
        INVOICE_CURRENCY_CODE: 'JPY', AMOUNT_DUE_ORIGINAL: -328000, AMOUNT_DUE_REMAINING: -328000,
        AMOUNT_LINE_ITEMS_ORIGINAL: -300000, AMOUNT_LINE_ITEMS_REMAINING: -300000,
        TAX_ORIGINAL: -28000, TAX_REMAINING: -28000, AMOUNT_APPLIED: 0, ORG_ID: 401
      },
      updates: {
        6: { GL_DATE_CLOSED: '2026-11-20', ACTUAL_DATE_CLOSED: '2026-11-20', STATUS: 'CL', AMOUNT_DUE_REMAINING: 0, AMOUNT_LINE_ITEMS_REMAINING: 0, TAX_REMAINING: 0, AMOUNT_APPLIED: -328000 }
      }
    },
    // Step 5: 0円入金支払予定 (55003)
    {
      createdAtStep: 5,
      data: {
        PAYMENT_SCHEDULE_ID: 55003, TRX_NUMBER: 'RCPT-2026-0061', TRX_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        GL_DATE_CLOSED: '4712-12-31', ACTUAL_DATE_CLOSED: '4712-12-31',
        CLASS: 'PMT', STATUS: 'OP', CUSTOMER_ID: 11003, CUSTOMER_SITE_USE_ID: 13003,
        CUSTOMER_TRX_ID: null, CASH_RECEIPT_ID: 50001, TERM_ID: null, TERMS_SEQUENCE_NUMBER: 1, DUE_DATE: '2026-11-20',
        INVOICE_CURRENCY_CODE: 'JPY', AMOUNT_DUE_ORIGINAL: 0, AMOUNT_DUE_REMAINING: 0,
        AMOUNT_LINE_ITEMS_ORIGINAL: null, AMOUNT_LINE_ITEMS_REMAINING: null,
        TAX_ORIGINAL: null, TAX_REMAINING: null, AMOUNT_APPLIED: 0, ORG_ID: 401
      },
      updates: {
        6: { GL_DATE_CLOSED: '2026-11-20', ACTUAL_DATE_CLOSED: '2026-11-20', STATUS: 'CL' }
      }
    }
  ],
  AR_BATCHES_ALL: [
    {
      createdAtStep: 5,
      data: { BATCH_ID: 49001, ORG_ID: 401, SET_OF_BOOKS_ID: 3001, NAME: 'ZERO_REC_20261120', TYPE: 'MANUAL', STATUS: 'CL', BATCH_DATE: '2026-11-20', GL_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', CONTROL_COUNT: 1, CONTROL_AMOUNT: 0, RECEIPT_CLASS_ID: 25001, RECEIPT_METHOD_ID: 26001, REMIT_BANK_ACCT_USE_ID: 28001 }
    }
  ],
  AR_CASH_RECEIPTS_ALL: [
    {
      createdAtStep: 5,
      data: {
        CASH_RECEIPT_ID: 50001, RECEIPT_NUMBER: 'RCPT-2026-0061', RECEIPT_DATE: '2026-11-20',
        AMOUNT: 0, CURRENCY_CODE: 'JPY', TYPE: 'CASH', STATUS: 'UNAPP',
        PAY_FROM_CUSTOMER: 11003, CUSTOMER_SITE_USE_ID: 13003,
        RECEIPT_METHOD_ID: 26001, REMIT_BANK_ACCT_USE_ID: 28001,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001, LEGAL_ENTITY_ID: 201
      },
      updates: { 6: { STATUS: 'APP' } }
    }
  ],
  AR_CASH_RECEIPT_HISTORY_ALL: [
    {
      createdAtStep: 5,
      data: {
        CASH_RECEIPT_HISTORY_ID: 51001, CASH_RECEIPT_ID: 50001, BATCH_ID: 49001, STATUS: 'CLEARED',
        TRX_DATE: '2026-11-20', GL_DATE: '2026-11-20', AMOUNT: 0, ACCTD_AMOUNT: 0,
        ACCOUNT_CODE_COMBINATION_ID: 1001, CURRENT_RECORD_FLAG: 'Y', POSTABLE_FLAG: 'Y',
        EVENT_ID: 80003, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, ORG_ID: 401
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } }
    }
  ],
  AR_RECEIVABLE_APPLICATIONS_ALL: [
    // Step 5: 0円入金登録時の初期 UNAPP (0円)
    {
      createdAtStep: 5,
      data: {
        RECEIVABLE_APPLICATION_ID: 52001, CASH_RECEIPT_ID: 50001, CASH_RECEIPT_HISTORY_ID: 51001,
        PAYMENT_SCHEDULE_ID: 55003, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.0',
        AMOUNT_APPLIED: 0, ACCTD_AMOUNT_APPLIED_FROM: 0, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80003, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } }
    },
    // Step 6: 黒伝票 INV-2026-0061 (+328,000) の消込 (UNAPP -328,000 + APP +328,000)
    {
      createdAtStep: 6,
      data: {
        RECEIVABLE_APPLICATION_ID: 52002, CASH_RECEIPT_ID: 50001, CASH_RECEIPT_HISTORY_ID: 51001,
        PAYMENT_SCHEDULE_ID: 55003, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.2',
        AMOUNT_APPLIED: -328000, ACCTD_AMOUNT_APPLIED_FROM: -328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80004, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } }
    },
    {
      createdAtStep: 6,
      data: {
        RECEIVABLE_APPLICATION_ID: 52003, CASH_RECEIPT_ID: 50001, CASH_RECEIPT_HISTORY_ID: 51001,
        PAYMENT_SCHEDULE_ID: 55003, APPLIED_CUSTOMER_TRX_ID: 40001, APPLIED_PAYMENT_SCHEDULE_ID: 55001,
        STATUS: 'APP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.1',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: 328000,
        LINE_APPLIED: 300000, TAX_APPLIED: 28000, APPLY_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        CODE_COMBINATION_ID: 3001, DISPLAY: 'Y', EVENT_ID: 80004, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } }
    },
    // Step 6: 赤伝票 INV-2026-0062 (-328,000) の同時相殺消込 (UNAPP +328,000 + APP -328,000)
    {
      createdAtStep: 6,
      data: {
        RECEIVABLE_APPLICATION_ID: 52004, CASH_RECEIPT_ID: 50001, CASH_RECEIPT_HISTORY_ID: 51001,
        PAYMENT_SCHEDULE_ID: 55003, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.2',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80004, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } }
    },
    {
      createdAtStep: 6,
      data: {
        RECEIVABLE_APPLICATION_ID: 52005, CASH_RECEIPT_ID: 50001, CASH_RECEIPT_HISTORY_ID: 51001,
        PAYMENT_SCHEDULE_ID: 55003, APPLIED_CUSTOMER_TRX_ID: 40002, APPLIED_PAYMENT_SCHEDULE_ID: 55002,
        STATUS: 'APP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.1',
        AMOUNT_APPLIED: -328000, ACCTD_AMOUNT_APPLIED_FROM: -328000, ACCTD_AMOUNT_APPLIED_TO: -328000,
        LINE_APPLIED: -300000, TAX_APPLIED: -28000, APPLY_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        CODE_COMBINATION_ID: 3001, DISPLAY: 'Y', EVENT_ID: 80004, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-30' } }
    }
  ],
  AR_DISTRIBUTIONS_ALL: [
    // Step 5: 0円入金登録 (0円 2行)
    { createdAtStep: 5, data: { LINE_ID: 53001, SOURCE_ID: 51001, SOURCE_TABLE: 'CRH', SOURCE_TYPE: 'CASH', CODE_COMBINATION_ID: 1001, AMOUNT_DR: 0, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 0, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 5, data: { LINE_ID: 53002, SOURCE_ID: 52001, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: null, AMOUNT_CR: 0, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 0, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    // Step 6: 黒伝消込 (DR 仮受金 328k / CR 売掛金 328k) + 赤伝消込 (CR 仮受金 328k / DR 売掛金 328k)
    { createdAtStep: 6, data: { LINE_ID: 53003, SOURCE_ID: 52002, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 6, data: { LINE_ID: 53004, SOURCE_ID: 52003, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'REC', CODE_COMBINATION_ID: 3001, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 6, data: { LINE_ID: 53005, SOURCE_ID: 52004, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 6, data: { LINE_ID: 53006, SOURCE_ID: 52005, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'REC', CODE_COMBINATION_ID: 3001, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } }
  ],

  // === E. SLA (Subledger Accounting) ===
  XLA_TRANSACTION_ENTITIES: [
    { createdAtStep: 2, data: { ENTITY_ID: 60001, APPLICATION_ID: 222, LEGAL_ENTITY_ID: 201, ENTITY_CODE: 'TRANSACTIONS', SOURCE_ID_INT_1: 40001, TRANSACTION_NUMBER: 'INV-2026-0061', LEDGER_ID: 3001 } },
    { createdAtStep: 4, data: { ENTITY_ID: 60002, APPLICATION_ID: 222, LEGAL_ENTITY_ID: 201, ENTITY_CODE: 'TRANSACTIONS', SOURCE_ID_INT_1: 40002, TRANSACTION_NUMBER: 'INV-2026-0062', LEDGER_ID: 3001 } },
    { createdAtStep: 5, data: { ENTITY_ID: 60003, APPLICATION_ID: 222, LEGAL_ENTITY_ID: 201, ENTITY_CODE: 'RECEIPTS', SOURCE_ID_INT_1: 50001, TRANSACTION_NUMBER: 'RCPT-2026-0061', LEDGER_ID: 3001 } }
  ],
  XLA_EVENTS: [
    { createdAtStep: 2, data: { EVENT_ID: 80001, APPLICATION_ID: 222, ENTITY_ID: 60001, EVENT_TYPE_CODE: 'INV_CREATE', EVENT_NUMBER: 1, EVENT_DATE: '2026-11-10', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-10' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 4, data: { EVENT_ID: 80002, APPLICATION_ID: 222, ENTITY_ID: 60002, EVENT_TYPE_CODE: 'INV_CREATE', EVENT_NUMBER: 1, EVENT_DATE: '2026-11-15', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-15' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 5, data: { EVENT_ID: 80003, APPLICATION_ID: 222, ENTITY_ID: 60003, EVENT_TYPE_CODE: 'RECP_CREATE', EVENT_NUMBER: 1, EVENT_DATE: '2026-11-20', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-20' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 6, data: { EVENT_ID: 80004, APPLICATION_ID: 222, ENTITY_ID: 60003, EVENT_TYPE_CODE: 'RECP_UPDATE', EVENT_NUMBER: 2, EVENT_DATE: '2026-11-20', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-20' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } }
  ],
  XLA_AE_HEADERS: [
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 60001, EVENT_ID: 80001, EVENT_TYPE_CODE: 'INV_CREATE', ACCOUNTING_DATE: '2026-11-10', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Sales Invoices', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-30' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 60002, EVENT_ID: 80002, EVENT_TYPE_CODE: 'INV_CREATE', ACCOUNTING_DATE: '2026-11-15', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Sales Invoices', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-30' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 60003, EVENT_ID: 80003, EVENT_TYPE_CODE: 'RECP_CREATE', ACCOUNTING_DATE: '2026-11-20', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Receipts', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-30' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 60003, EVENT_ID: 80004, EVENT_TYPE_CODE: 'RECP_UPDATE', ACCOUNTING_DATE: '2026-11-20', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Receipts', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-30' } } }
  ],
  XLA_AE_LINES: [
    // Header 81001: Step 2 黒伝票確定 (+328,000)
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 3001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86001, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIVABLE', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '黒伝確定 売掛金 INV-2026-0061 (+328,000)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 4001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86002, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'REVENUE', ENTERED_DR: null, ENTERED_CR: 200000, ACCOUNTED_DR: null, ACCOUNTED_CR: 200000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '売上計上 黒伝 明細1(10%)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 3, APPLICATION_ID: 222, CODE_COMBINATION_ID: 4002, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86003, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'REVENUE', ENTERED_DR: null, ENTERED_CR: 100000, ACCOUNTED_DR: null, ACCOUNTED_CR: 100000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '売上計上 黒伝 明細2(8%軽減)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 4, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86004, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'TAX', ENTERED_DR: null, ENTERED_CR: 20000, ACCOUNTED_DR: null, ACCOUNTED_CR: 20000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '仮受消費税(10%) 黒伝 明細1' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 5, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2002, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86005, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'TAX', ENTERED_DR: null, ENTERED_CR: 8000, ACCOUNTED_DR: null, ACCOUNTED_CR: 8000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '仮受消費税(8%軽減) 黒伝 明細2' } },
    // Header 81002: Step 4 赤伝票確定 (-328,000 → 貸借反転仕訳)
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 4001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86006, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'REVENUE', ENTERED_DR: 200000, ENTERED_CR: null, ACCOUNTED_DR: 200000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '売上取消 赤伝 INV-2026-0062 明細1(10%)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 4002, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86007, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'REVENUE', ENTERED_DR: 100000, ENTERED_CR: null, ACCOUNTED_DR: 100000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '売上取消 赤伝 INV-2026-0062 明細2(8%軽減)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 3, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86008, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'TAX', ENTERED_DR: 20000, ENTERED_CR: null, ACCOUNTED_DR: 20000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '仮受消費税(10%)取消 赤伝 明細1' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 4, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2002, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86009, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'TAX', ENTERED_DR: 8000, ENTERED_CR: null, ACCOUNTED_DR: 8000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '仮受消費税(8%軽減)取消 赤伝 明細2' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 5, APPLICATION_ID: 222, CODE_COMBINATION_ID: 3001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86010, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIVABLE', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '赤伝確定 売掛金減少 INV-2026-0062 (-328,000)' } },
    // Header 81003: Step 5 0円入金登録 (0円 2行)
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 1001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86011, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'CASH', ENTERED_DR: 0, ENTERED_CR: null, ACCOUNTED_DR: 0, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '0円入金登録 普通預金変動なし RCPT-2026-0061' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86012, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: null, ENTERED_CR: 0, ACCOUNTED_DR: null, ACCOUNTED_CR: 0, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '0円入金仮受金 初期登録 (UNAPP 0円)' } },
    // Header 81004: Step 6 黒赤相殺消込 (4行 ネット0)
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86013, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '仮受金振替 (黒伝 INV-2026-0061 消込)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 3001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86014, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIVABLE', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '売掛金消込 (黒伝 +328,000 相殺完済)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, AE_LINE_NUM: 3, APPLICATION_ID: 222, CODE_COMBINATION_ID: 3001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86015, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIVABLE', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '売掛金相殺消込 (赤伝 -328,000 相殺完済)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, AE_LINE_NUM: 4, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 86016, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10003, PARTY_SITE_ID: 10503, DESCRIPTION: '仮受金相殺完了 (UNAPP純額 0)' } }
  ],
  XLA_DISTRIBUTION_LINKS: [
    // Header 81001 (黒伝 RA_CUST_TRX_LINE_GL_DIST_ALL 43001..43005)
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43001, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'RECEIVABLE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43002, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'REVENUE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 200000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 3, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43003, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'REVENUE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 100000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 4, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43004, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'TAX', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 20000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 5, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43005, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'TAX', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 8000 } },
    // Header 81002 (赤伝 RA_CUST_TRX_LINE_GL_DIST_ALL 43007..43010 & 43006)
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43007, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'REVENUE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 200000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43008, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'REVENUE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 100000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 3, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43009, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'TAX', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 20000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 4, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43010, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'TAX', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 8000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 5, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 43006, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'RECEIVABLE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } },
    // Header 81003 (0円入金 AR_DISTRIBUTIONS_ALL 53001..53002)
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 53001, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_CREATE', ROUNDING_CLASS_CODE: 'CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 0, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 53002, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_CREATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 0 } },
    // Header 81004 (黒赤相殺消込 AR_DISTRIBUTIONS_ALL 53003..53006)
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80004, AE_HEADER_ID: 81004, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 53003, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80004, AE_HEADER_ID: 81004, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 53004, APPLIED_TO_SOURCE_ID_NUM_1: 40001, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'RECEIVABLE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80004, AE_HEADER_ID: 81004, AE_LINE_NUM: 3, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 53006, APPLIED_TO_SOURCE_ID_NUM_1: 40002, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'RECEIVABLE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80004, AE_HEADER_ID: 81004, AE_LINE_NUM: 4, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 53005, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } }
  ],

  // === F. GL (General Ledger) ===
  GL_INTERFACE: [
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 3001, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86001, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 4001, ENTERED_DR: null, ENTERED_CR: 200000, ACCOUNTED_DR: null, ACCOUNTED_CR: 200000, GROUP_ID: 94061, GL_SL_LINK_ID: 86002, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 4002, ENTERED_DR: null, ENTERED_CR: 100000, ACCOUNTED_DR: null, ACCOUNTED_CR: 100000, GROUP_ID: 94061, GL_SL_LINK_ID: 86003, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2001, ENTERED_DR: null, ENTERED_CR: 20000, ACCOUNTED_DR: null, ACCOUNTED_CR: 20000, GROUP_ID: 94061, GL_SL_LINK_ID: 86004, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2002, ENTERED_DR: null, ENTERED_CR: 8000, ACCOUNTED_DR: null, ACCOUNTED_CR: 8000, GROUP_ID: 94061, GL_SL_LINK_ID: 86005, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-15', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 4001, ENTERED_DR: 200000, ENTERED_CR: null, ACCOUNTED_DR: 200000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86006, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-15', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 4002, ENTERED_DR: 100000, ENTERED_CR: null, ACCOUNTED_DR: 100000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86007, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-15', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2001, ENTERED_DR: 20000, ENTERED_CR: null, ACCOUNTED_DR: 20000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86008, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-15', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2002, ENTERED_DR: 8000, ENTERED_CR: null, ACCOUNTED_DR: 8000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86009, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-15', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 3001, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94061, GL_SL_LINK_ID: 86010, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 1001, ENTERED_DR: 0, ENTERED_CR: null, ACCOUNTED_DR: 0, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86011, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: null, ENTERED_CR: 0, ACCOUNTED_DR: null, ACCOUNTED_CR: 0, GROUP_ID: 94061, GL_SL_LINK_ID: 86012, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86013, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 3001, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94061, GL_SL_LINK_ID: 86014, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 3001, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94061, GL_SL_LINK_ID: 86015, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-30', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94061, GL_SL_LINK_ID: 86016, GL_SL_LINK_TABLE: 'XLAJEL' } }
  ],
  GL_JE_BATCHES: [
    {
      createdAtStep: 8,
      data: {
        JE_BATCH_ID: 95061, NAME: 'Receivables A 94061 2026-11-30', STATUS: 'P',
        DEFAULT_PERIOD_NAME: '2026-11', POSTED_DATE: '2026-11-30',
        RUNNING_TOTAL_DR: 1312000, RUNNING_TOTAL_CR: 1312000,
        CHART_OF_ACCOUNTS_ID: 101, PERIOD_SET_NAME: 'JP_CALENDAR', ACCOUNTED_PERIOD_TYPE: 'MONTH', ACTUAL_FLAG: 'A'
      }
    }
  ],
  GL_JE_HEADERS: [
    {
      createdAtStep: 8,
      data: { JE_HEADER_ID: 96061, JE_BATCH_ID: 95061, LEDGER_ID: 3001, JE_CATEGORY: 'Sales Invoices', JE_SOURCE: 'Receivables', PERIOD_NAME: '2026-11', NAME: 'Sales Invoices JPY (黒伝+赤伝)', CURRENCY_CODE: 'JPY', STATUS: 'P', DATE_CREATED: '2026-11-30', POSTED_DATE: '2026-11-30', ACTUAL_FLAG: 'A', RUNNING_TOTAL_DR: 656000, RUNNING_TOTAL_CR: 656000 }
    },
    {
      createdAtStep: 8,
      data: { JE_HEADER_ID: 96062, JE_BATCH_ID: 95061, LEDGER_ID: 3001, JE_CATEGORY: 'Receipts', JE_SOURCE: 'Receivables', PERIOD_NAME: '2026-11', NAME: 'Receipts JPY (0円入金+黒赤相殺消込)', CURRENCY_CODE: 'JPY', STATUS: 'P', DATE_CREATED: '2026-11-30', POSTED_DATE: '2026-11-30', ACTUAL_FLAG: 'A', RUNNING_TOTAL_DR: 656000, RUNNING_TOTAL_CR: 656000 }
    }
  ],
  GL_JE_LINES: [
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 1, LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '黒伝確定 売掛金 INV-2026-0061 (+328,000)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 2, LEDGER_ID: 3001, CODE_COMBINATION_ID: 4001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 200000, ACCOUNTED_DR: null, ACCOUNTED_CR: 200000, DESCRIPTION: '売上計上 黒伝 明細1(10%)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 3, LEDGER_ID: 3001, CODE_COMBINATION_ID: 4002, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 100000, ACCOUNTED_DR: null, ACCOUNTED_CR: 100000, DESCRIPTION: '売上計上 黒伝 明細2(8%軽減)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 4, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 20000, ACCOUNTED_DR: null, ACCOUNTED_CR: 20000, DESCRIPTION: '仮受消費税(10%) 黒伝 明細1' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 5, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2002, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 8000, ACCOUNTED_DR: null, ACCOUNTED_CR: 8000, DESCRIPTION: '仮受消費税(8%軽減) 黒伝 明細2' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 6, LEDGER_ID: 3001, CODE_COMBINATION_ID: 4001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-15', STATUS: 'P', ENTERED_DR: 200000, ENTERED_CR: null, ACCOUNTED_DR: 200000, ACCOUNTED_CR: null, DESCRIPTION: '売上取消 赤伝 INV-2026-0062 明細1(10%)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 7, LEDGER_ID: 3001, CODE_COMBINATION_ID: 4002, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-15', STATUS: 'P', ENTERED_DR: 100000, ENTERED_CR: null, ACCOUNTED_DR: 100000, ACCOUNTED_CR: null, DESCRIPTION: '売上取消 赤伝 INV-2026-0062 明細2(8%軽減)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 8, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-15', STATUS: 'P', ENTERED_DR: 20000, ENTERED_CR: null, ACCOUNTED_DR: 20000, ACCOUNTED_CR: null, DESCRIPTION: '仮受消費税(10%)取消 赤伝 明細1' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 9, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2002, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-15', STATUS: 'P', ENTERED_DR: 8000, ENTERED_CR: null, ACCOUNTED_DR: 8000, ACCOUNTED_CR: null, DESCRIPTION: '仮受消費税(8%軽減)取消 赤伝 明細2' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96061, JE_LINE_NUM: 10, LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-15', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '赤伝確定 売掛金減少 INV-2026-0062 (-328,000)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96062, JE_LINE_NUM: 1, LEDGER_ID: 3001, CODE_COMBINATION_ID: 1001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: 0, ENTERED_CR: null, ACCOUNTED_DR: 0, ACCOUNTED_CR: null, DESCRIPTION: '0円入金登録 普通預金変動なし RCPT-2026-0061' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96062, JE_LINE_NUM: 2, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 0, ACCOUNTED_DR: null, ACCOUNTED_CR: 0, DESCRIPTION: '0円入金仮受金 初期登録 (UNAPP 0円)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96062, JE_LINE_NUM: 3, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '仮受金振替 (黒伝 INV-2026-0061 消込)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96062, JE_LINE_NUM: 4, LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '売掛金消込 (黒伝 +328,000 相殺完済)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96062, JE_LINE_NUM: 5, LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '売掛金相殺消込 (赤伝 -328,000 相殺完済)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96062, JE_LINE_NUM: 6, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '仮受金相殺完了 (UNAPP純額 0)' } }
  ],
  GL_IMPORT_REFERENCES: [
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 1, REFERENCE_5: '60001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 86001, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 2, REFERENCE_5: '60001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 86002, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 3, REFERENCE_5: '60001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 86003, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 4, REFERENCE_5: '60001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 86004, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 5, REFERENCE_5: '60001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 86005, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 6, REFERENCE_5: '60002', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 86006, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 7, REFERENCE_5: '60002', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 86007, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 8, REFERENCE_5: '60002', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 86008, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 9, REFERENCE_5: '60002', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 86009, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96061, JE_LINE_NUM: 10, REFERENCE_5: '60002', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 86010, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96062, JE_LINE_NUM: 1, REFERENCE_5: '60003', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 86011, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96062, JE_LINE_NUM: 2, REFERENCE_5: '60003', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 86012, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96062, JE_LINE_NUM: 3, REFERENCE_5: '60003', REFERENCE_6: '80004', REFERENCE_7: '81004', GL_SL_LINK_ID: 86013, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96062, JE_LINE_NUM: 4, REFERENCE_5: '60003', REFERENCE_6: '80004', REFERENCE_7: '81004', GL_SL_LINK_ID: 86014, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96062, JE_LINE_NUM: 5, REFERENCE_5: '60003', REFERENCE_6: '80004', REFERENCE_7: '81004', GL_SL_LINK_ID: 86015, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95061, JE_HEADER_ID: 96062, JE_LINE_NUM: 6, REFERENCE_5: '60003', REFERENCE_6: '80004', REFERENCE_7: '81004', GL_SL_LINK_ID: 86016, GL_SL_LINK_TABLE: 'XLAJEL' } }
  ],
  GL_BALANCES: [
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 1001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 328000, PERIOD_NET_CR: 328000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 656000, PERIOD_NET_CR: 656000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 4001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 200000, PERIOD_NET_CR: 200000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 4002, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 100000, PERIOD_NET_CR: 100000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 20000, PERIOD_NET_CR: 20000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2002, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 8000, PERIOD_NET_CR: 8000 } } }
  ]
};

const STEPS = [
  {
    id: 0,
    code: 'STEP 0',
    shortTitle: 'マスタ事前準備',
    title: 'ステップ0：組織・顧客プロファイル・黒伝/赤伝タイプ・自動会計・税・銀行マスタ準備',
    subTitle: '事前セットアップ（企業構造 / TCA 8表 / RA_CUST_TRX_TYPES_ALL P・N / AutoAccounting / ZX / 銀行）',
    dateLabel: '2026-11-01',
    description: [
      '取引開始前に、企業構造・元帳（GL_LEDGERS）・会計期間（2026-11 Open）・AFF 9セグメント体系（7 CCID）と、顧客マスタ TCA 8テーブル（株式会社西日本システムズ：CUST-11003、プロファイル HZ_CUSTOMER_PROFILES_F）をセットアップします。',
      'トランザクションタイプ（RA_CUST_TRX_TYPES_ALL）には、黒伝票用の 21001（TYPE=INV, CREATION_SIGN=P）と、マイナス請求書（赤伝票）用の 21002（TYPE=INV, CREATION_SIGN=N）の2種類を定義します。両者とも NATURAL_APPLICATION_ONLY_FLAG=Y、ALLOW_OVERAPPLICATION_FLAG=N を設定します。',
      '自動会計規則（RA_ACCOUNT_DEFAULTS_ALL / RA_ACCOUNT_DEFAULT_SEGMENTS）、税勘定（ZX_ACCOUNTS：10% CCID=2001 / 8% CCID=2002）、0円消込用入金方法（AR_RECEIPT_METHOD_ACCOUNTS_ALL：UNAPPLIED_CCID=2009）も準備し、GL_BALANCES に期首残高0円を用意します。'
    ],
    flagChanges: [
      { table: 'RA_CUST_TRX_TYPES_ALL', key: '21001 / 21002', column: 'TYPE / CREATION_SIGN', before: '-', after: 'INV (P:黒伝 / N:赤伝)', note: '黒伝(プラス金額制約)と赤伝(マイナス金額制約)をどちらも請求書クラスで定義' },
      { table: 'HZ_CUSTOMER_PROFILES_F', key: '14103 (11003)', column: 'STANDARD_TERMS / STATUS', before: '-', after: '22001 / A', note: '日付有効管理プロファイルにより標準支払条件(30日ネット)を設定' },
      { table: 'ZX_ACCOUNTS', key: '24501 (10%) / 24502 (8%)', column: 'TAX_ACCOUNT_CCID', before: '-', after: '2001 / 2002', note: '税率別に仮受消費税10%(2001)・8%(2002)勘定を自動導出可能に設定' },
      { table: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', key: '26001 / 28001', column: 'CASH_CCID / UNAPPLIED_CCID', before: '-', after: '1001 / 2009', note: '0円相殺消込のブリッジ用仮受金勘定(2009)を定義' }
    ],
    journalPreview: [],
    activeTables: {
      inserted: [
        'XLE_ENTITY_PROFILES', 'GL_LEDGERS', 'FUN_ALL_BUSINESS_UNITS_V', 'GL_PERIOD_STATUSES', 'FND_KF_STR_INSTANCES_B', 'GL_CODE_COMBINATIONS',
        'HZ_PARTIES', 'HZ_LOCATIONS', 'HZ_PARTY_SITES', 'HZ_CUST_ACCOUNTS', 'HZ_CUST_ACCT_SITES_ALL', 'HZ_CUST_SITE_USES_ALL', 'HZ_CUST_PROFILE_CLASSES', 'HZ_CUSTOMER_PROFILES_F',
        'AR_SYSTEM_PARAMETERS_ALL', 'RA_BATCH_SOURCES_ALL', 'RA_CUST_TRX_TYPES_ALL', 'AR_MEMO_LINES_ALL_B', 'RA_ACCOUNT_DEFAULTS_ALL', 'RA_ACCOUNT_DEFAULT_SEGMENTS',
        'RA_TERMS_B', 'RA_TERMS_TL', 'RA_TERMS_LINES', 'ZX_REGIMES_B', 'ZX_TAXES_B', 'ZX_STATUS_B', 'ZX_RATES_B', 'ZX_ACCOUNTS',
        'AR_RECEIPT_CLASSES', 'AR_RECEIPT_METHODS', 'CE_BANK_ACCOUNTS', 'CE_BANK_ACCT_USES_ALL', 'AR_RECEIPT_METHOD_ACCOUNTS_ALL',
        'GL_BALANCES'
      ],
      updated: [],
      referenced: []
    },
    flowEdges: [
      { from: 'FND_KF_STR_INSTANCES_B', to: 'GL_CODE_COMBINATIONS', label: 'AFF 9セグメント', type: 'ref' },
      { from: 'RA_CUST_TRX_TYPES_ALL', to: 'RA_ACCOUNT_DEFAULTS_ALL', label: 'P/N・自動会計連携', type: 'ref' },
      { from: 'ZX_RATES_B', to: 'ZX_ACCOUNTS', label: '10%/8%税勘定', type: 'ref' },
      { from: 'AR_RECEIPT_METHODS', to: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', label: 'UNAPP 2009設定', type: 'ref' }
    ]
  },
  {
    id: 1,
    code: 'STEP 1',
    shortTitle: '黒伝票(下書)登録',
    title: 'ステップ1：ARプラス金額明細（黒伝票）登録（下書・10%/8%税計算・仮配賦）',
    subTitle: 'INV-2026-0061 (+328,000円) 下書保存 / COMPLETE_FLAG = N',
    dateLabel: '2026-11-10',
    description: [
      '顧客（株式会社西日本システムズ）に対して、プラス金額の標準AR請求書（黒伝票 `INV-2026-0061`）を取引タイプ `21001 (CREATION_SIGN=P)` で下書登録します。',
      '明細1はクラウド会計ライセンス利用料 +200,000円（消費税10%：+20,000円）、明細2は軽減税率対象 社員食堂向け食材納品 +100,000円（軽減税率8%：+8,000円）の2明細を作成し、Fusion Tax（ZX_LINES_DET_FACTORS → ZX_LINES）が税明細を自動算出します。',
      'RA_CUST_TRX_LINE_GL_DIST_ALL には REC(+328,000), REV(+200,000 / +100,000), TAX(+20,000 / +8,000) の計5行の仮配賦（ACCOUNT_SET_FLAG=Y, EVENT_ID=NULL）が生成されます。'
    ],
    flagChanges: [
      { table: 'RA_CUSTOMER_TRX_ALL', key: '40001 (INV-2026-0061)', column: 'COMPLETE_FLAG', before: '(新規)', after: 'N (下書)', note: 'プラス請求(黒伝)ヘッダ登録・未確定状態' },
      { table: 'RA_CUSTOMER_TRX_LINES_ALL', key: '41001〜41004', column: 'EXTENDED_AMOUNT', before: '(新規4行)', after: '+200k / +100k / +20k / +8k', note: '黒伝品目2行＋税明細2行 (合計 +328,000円)' },
      { table: 'ZX_LINES', key: '42001 / 42002', column: 'TAX_RATE / TAX_AMT', before: '(新規2行)', after: '10%(+20k) / 8%(+8k)', note: '標準10%・軽減8%のプラス税額を確定計算' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '43001〜43005', column: 'ACCOUNT_SET_FLAG / AMOUNT', before: '(新規5行)', after: 'Y / +328,000 net', note: 'AutoAccountingにより3001/4001/4002/2001/2002の仮配賦を作成' }
    ],
    journalPreview: [],
    activeTables: {
      inserted: ['RA_CUSTOMER_TRX_ALL', 'RA_CUSTOMER_TRX_LINES_ALL', 'ZX_LINES_DET_FACTORS', 'ZX_LINES', 'RA_CUST_TRX_LINE_GL_DIST_ALL'],
      updated: [],
      referenced: ['HZ_CUST_ACCOUNTS', 'HZ_CUSTOMER_PROFILES_F', 'RA_CUST_TRX_TYPES_ALL', 'AR_MEMO_LINES_ALL_B', 'RA_ACCOUNT_DEFAULTS_ALL', 'ZX_RATES_B', 'ZX_ACCOUNTS']
    },
    flowEdges: [
      { from: 'RA_CUST_TRX_TYPES_ALL', to: 'RA_CUSTOMER_TRX_ALL', label: 'CREATION_SIGN=P', type: 'ref' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUSTOMER_TRX_LINES_ALL', label: '黒伝2明細+2税', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES_DET_FACTORS', label: '税ファクタ連携', type: 'insert' },
      { from: 'ZX_LINES_DET_FACTORS', to: 'ZX_LINES', label: '10%/8%算出', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', label: '黒伝仮配賦5行', type: 'insert' }
    ]
  },
  {
    id: 2,
    code: 'STEP 2',
    shortTitle: '黒伝票確定',
    title: 'ステップ2：AR黒伝票の完了確定（債権オープン ＆ INV_CREATE 起票）',
    subTitle: 'COMPLETE_FLAG: N→Y / 支払予定 +328,000円 OP / EVENT_ID=80001',
    dateLabel: '2026-11-10',
    description: [
      '黒伝票 `INV-2026-0061` を完了（Complete）すると、RA_CUSTOMER_TRX_ALL.COMPLETE_FLAG が "Y" に更新され、配賦明細（43001〜43005）の ACCOUNT_SET_FLAG が Y→N、EVENT_ID=80001、REC行(43001)の LATEST_REC_FLAG="Y" が設定されます。',
      '同時に AR_PAYMENT_SCHEDULES_ALL に支払予定（PAYMENT_SCHEDULE_ID=55001, CLASS=INV, STATUS=OP, AMOUNT_DUE_REMAINING=+328,000円）がオープン債権として生成されます。',
      'SLA側には XLA_TRANSACTION_ENTITIES（60001: TRANSACTIONS）と XLA_EVENTS（80001: INV_CREATE, ステータス U）が起票されます。'
    ],
    flagChanges: [
      { table: 'RA_CUSTOMER_TRX_ALL', key: '40001 (INV-2026-0061)', column: 'COMPLETE_FLAG', before: 'N', after: 'Y', note: '黒伝票の確定完了' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '43001〜43005', column: 'ACCOUNT_SET_FLAG / EVENT_ID', before: 'Y / NULL', after: 'N / 80001', note: '本配賦へ確定（REC行 LATEST_REC_FLAG=Y）' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55001 (INV-2026-0061)', column: 'STATUS / AMOUNT_DUE_REMAINING', before: '(新規)', after: 'OP / +328,000', note: 'プラス債権(+328,000円)が消込待ちオープン状態へ' },
      { table: 'XLA_EVENTS', key: '80001 (INV_CREATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U (未処理)', note: '黒伝計上SLAイベントを起票' }
    ],
    journalPreview: [
      { note: '黒伝票確定時に発生するSLA仕訳イメージ（Step 7で生成）：', lines: [
        { side: 'DR', ccid: 3001, name: '売掛金 (黒伝 INV-2026-0061)', amount: 328000 },
        { side: 'CR', ccid: 4001, name: '売上高 (10%対象)', amount: 200000 },
        { side: 'CR', ccid: 4002, name: '売上高 (8%軽減対象)', amount: 100000 },
        { side: 'CR', ccid: 2001, name: '仮受消費税 (10%)', amount: 20000 },
        { side: 'CR', ccid: 2002, name: '仮受消費税 (8%軽減)', amount: 8000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_PAYMENT_SCHEDULES_ALL', 'XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS'],
      updated: ['RA_CUSTOMER_TRX_ALL', 'RA_CUST_TRX_LINE_GL_DIST_ALL'],
      referenced: ['RA_TERMS_B', 'RA_TERMS_LINES']
    },
    flowEdges: [
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', label: '本配賦確定(N/80001)', type: 'update' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: '黒伝予定OP(+328k)', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'ENTITY(60001)', type: 'insert' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'INV_CREATE(80001)', type: 'insert' }
    ]
  },
  {
    id: 3,
    code: 'STEP 3',
    shortTitle: '赤伝票(下書)登録',
    title: 'ステップ3：ARマイナス金額明細（赤伝票）登録（下書・マイナス税計算）',
    subTitle: 'INV-2026-0062 (-328,000円) / CREATION_SIGN=N によるマイナス請求登録',
    dateLabel: '2026-11-15',
    description: [
      '請求誤り・条件見直し等に伴い、マイナス金額のAR請求書（赤伝票 `INV-2026-0062`）を取引タイプ `21002 (TYPE=INV, CREATION_SIGN=N)` で下書登録します。',
      '明細1は -200,000円（消費税10%：-20,000円）、明細2は -100,000円（軽減税率8%：-8,000円）のマイナス数量（QUANTITY_INVOICED=-1）で登録し、ZX_LINES にもマイナス税額（-20,000 / -8,000）が算出されます。',
      'ここで重要な点は、赤伝票が貸方メモ(CM)ではなく「請求書クラス (TYPE=INV, CREATION_SIGN=N)」として登録されているため、黒伝票との直接消込ができず、後の0円入金による相殺が必要になる点です。'
    ],
    flagChanges: [
      { table: 'RA_CUSTOMER_TRX_ALL', key: '40002 (INV-2026-0062)', column: 'CUST_TRX_TYPE_SEQ_ID / COMPLETE_FLAG', before: '(新規)', after: '21002(SIGN=N) / N', note: 'マイナス金額制約(N)の請求書として赤伝ヘッダ登録' },
      { table: 'RA_CUSTOMER_TRX_LINES_ALL', key: '41005〜41008', column: 'EXTENDED_AMOUNT', before: '(新規4行)', after: '-200k / -100k / -20k / -8k', note: '赤伝品目2行＋マイナス税明細2行 (合計 -328,000円)' },
      { table: 'ZX_LINES', key: '42003 / 42004', column: 'TAX_RATE / TAX_AMT', before: '(新規2行)', after: '10%(-20k) / 8%(-8k)', note: '標準10%・軽減8%のマイナス消費税額を計算' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '43006〜43010', column: 'ACCOUNT_SET_FLAG / AMOUNT', before: '(新規5行)', after: 'Y / -328,000 net', note: '赤伝のマイナス仮配賦5行を作成' }
    ],
    journalPreview: [],
    activeTables: {
      inserted: ['RA_CUSTOMER_TRX_ALL', 'RA_CUSTOMER_TRX_LINES_ALL', 'ZX_LINES_DET_FACTORS', 'ZX_LINES', 'RA_CUST_TRX_LINE_GL_DIST_ALL'],
      updated: [],
      referenced: ['HZ_CUST_ACCOUNTS', 'RA_CUST_TRX_TYPES_ALL', 'AR_MEMO_LINES_ALL_B', 'RA_ACCOUNT_DEFAULTS_ALL', 'ZX_RATES_B', 'ZX_ACCOUNTS']
    },
    flowEdges: [
      { from: 'RA_CUST_TRX_TYPES_ALL', to: 'RA_CUSTOMER_TRX_ALL', label: 'CREATION_SIGN=N', type: 'ref' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUSTOMER_TRX_LINES_ALL', label: '赤伝マイナス4行', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES_DET_FACTORS', label: 'マイナス税ファクタ', type: 'insert' },
      { from: 'ZX_LINES_DET_FACTORS', to: 'ZX_LINES', label: '-20k / -8k算出', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', label: '赤伝仮配賦5行', type: 'insert' }
    ]
  },
  {
    id: 4,
    code: 'STEP 4',
    shortTitle: '赤伝票確定',
    title: 'ステップ4：AR赤伝票の完了確定（マイナス債権オープン ＆ INV_CREATE 起票）',
    subTitle: 'COMPLETE_FLAG: N→Y / 支払予定 -328,000円 OP / EVENT_ID=80002',
    dateLabel: '2026-11-15',
    description: [
      '赤伝票 `INV-2026-0062` を完了すると、RA_CUSTOMER_TRX_ALL.COMPLETE_FLAG が "Y" となり、配賦明細（43006〜43010）に EVENT_ID=80002 と ACCOUNT_SET_FLAG=N が設定されます。',
      'AR_PAYMENT_SCHEDULES_ALL にはマイナス支払予定（PAYMENT_SCHEDULE_ID=55002, CLASS=INV, STATUS=OP, AMOUNT_DUE_REMAINING=-328,000円）が追加されます。',
      'この時点で顧客の総残高は (+328,000) + (-328,000) = 0円 ですが、システム上は2枚のオープンなINV明細が残り続けている（ステータスOP）ため、次ステップで0円入金を作成して消込を行います。'
    ],
    flagChanges: [
      { table: 'RA_CUSTOMER_TRX_ALL', key: '40002 (INV-2026-0062)', column: 'COMPLETE_FLAG', before: 'N', after: 'Y', note: '赤伝票の確定完了' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '43006〜43010', column: 'ACCOUNT_SET_FLAG / EVENT_ID', before: 'Y / NULL', after: 'N / 80002', note: '赤伝配賦確定（REC行 LATEST_REC_FLAG=Y）' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55002 (INV-2026-0062)', column: 'STATUS / AMOUNT_DUE_REMAINING', before: '(新規)', after: 'OP / -328,000', note: 'マイナス債権(-328,000円)がオープン状態で追加' },
      { table: 'XLA_EVENTS', key: '80002 (INV_CREATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U (未処理)', note: '赤伝計上SLAイベントを起票' }
    ],
    journalPreview: [
      { note: '赤伝票確定時に発生するSLA反対仕訳イメージ（Step 7で生成）：', lines: [
        { side: 'DR', ccid: 4001, name: '売上高取消 (10%対象)', amount: 200000 },
        { side: 'DR', ccid: 4002, name: '売上高取消 (8%軽減対象)', amount: 100000 },
        { side: 'DR', ccid: 2001, name: '仮受消費税取消 (10%)', amount: 20000 },
        { side: 'DR', ccid: 2002, name: '仮受消費税取消 (8%軽減)', amount: 8000 },
        { side: 'CR', ccid: 3001, name: '売掛金減少 (赤伝 INV-2026-0062)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_PAYMENT_SCHEDULES_ALL', 'XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS'],
      updated: ['RA_CUSTOMER_TRX_ALL', 'RA_CUST_TRX_LINE_GL_DIST_ALL'],
      referenced: ['RA_TERMS_B', 'RA_TERMS_LINES']
    },
    flowEdges: [
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', label: '赤伝本配賦確定', type: 'update' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: '赤伝予定OP(-328k)', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'ENTITY(60002)', type: 'insert' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'INV_CREATE(80002)', type: 'insert' }
    ]
  },
  {
    id: 5,
    code: 'STEP 5',
    shortTitle: '0円入金登録',
    title: 'ステップ5：0円入金登録（相殺ブリッジ用の AMOUNT=0 入金ヘッダ作成）',
    subTitle: 'RCPT-2026-0061 (0円) / STATUS=UNAPP / 銀行勘定影響 0円',
    dateLabel: '2026-11-20',
    description: [
      '黒伝票(+328,000円)と赤伝票(-328,000円)を相殺するため、顧客 11003 宛てに入金額 0円 の標準入金 `RCPT-2026-0061`（AR_CASH_RECEIPTS_ALL.AMOUNT=0, STATUS=UNAPP）を作成します。',
      'AR_CASH_RECEIPT_HISTORY_ALL（51001, STATUS=CLEARED, AMOUNT=0）、AR_PAYMENT_SCHEDULES_ALL（55003, CLASS=PMT, STATUS=OP, AMOUNT=0）、初期UNAPP消込行 AR_RECEIVABLE_APPLICATIONS_ALL（52001, AMOUNT_APPLIED=0）、および0円配賦2行（CASH 0 / UNAPP 0）が生成されます。',
      '実現金の移動を伴わないため、普通預金 CCID(1001) への残高増減は0円となり、黒赤伝票を束ねるブリッジ伝票として機能します。'
    ],
    flagChanges: [
      { table: 'AR_BATCHES_ALL', key: '49001', column: 'CONTROL_COUNT / CONTROL_AMOUNT', before: '(新規)', after: '1 / 0', note: '0円入金バッチヘッダ登録' },
      { table: 'AR_CASH_RECEIPTS_ALL', key: '50001 (RCPT-2026-0061)', column: 'AMOUNT / STATUS', before: '(新規)', after: '0 / UNAPP', note: '顧客11003の0円入金ヘッダを作成' },
      { table: 'AR_CASH_RECEIPT_HISTORY_ALL', key: '51001', column: 'STATUS / AMOUNT', before: '(新規)', after: 'CLEARED / 0', note: '即時決済ステータス(CLEARED)・預金影響0円' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55003 (PMT)', column: 'STATUS / AMOUNT_DUE_ORIGINAL', before: '(新規)', after: 'OP / 0', note: '0円入金の支払予定行をオープン' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '52001', column: 'STATUS / AMOUNT_APPLIED', before: '(新規)', after: 'UNAPP / 0', note: '0円入金の初期未消込行(0円)' },
      { table: 'XLA_EVENTS', key: '80003 (RECP_CREATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U (未処理)', note: '0円入金登録SLAイベントを起票' }
    ],
    journalPreview: [
      { note: '0円入金登録時の配賦（影響額 0円）：', lines: [
        { side: 'DR', ccid: 1001, name: '普通預金 (0円入金)', amount: 0 },
        { side: 'CR', ccid: 2009, name: '仮受金 UNAPP (0円)', amount: 0 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_BATCHES_ALL', 'AR_CASH_RECEIPTS_ALL', 'AR_CASH_RECEIPT_HISTORY_ALL', 'AR_PAYMENT_SCHEDULES_ALL', 'AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS'],
      updated: [],
      referenced: ['AR_RECEIPT_CLASSES', 'AR_RECEIPT_METHODS', 'CE_BANK_ACCOUNTS', 'CE_BANK_ACCT_USES_ALL', 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', 'HZ_CUST_ACCOUNTS']
    },
    flowEdges: [
      { from: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', to: 'AR_CASH_RECEIPTS_ALL', label: '0円・UNAPP 2009参照', type: 'ref' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_CASH_RECEIPT_HISTORY_ALL', label: 'CLEARED(0円)', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'PMT予定OP(0円)', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '初期UNAPP(0円)', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'ENTITY(60003)', type: 'insert' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'RECP_CREATE(80003)', type: 'insert' }
    ]
  },
  {
    id: 6,
    code: 'STEP 6',
    shortTitle: '黒赤相殺消込',
    title: 'ステップ6：0円入金で黒伝票(+328k)と赤伝票(-328k)を同時相殺消込',
    subTitle: 'RCPT-2026-0061 消込確定 / 全支払予定(黒INV・赤INV・0円PMT) STATUS=CL・残高0',
    dateLabel: '2026-11-20',
    description: [
      '0円入金 `RCPT-2026-0061` の消込画面で、黒伝票 `INV-2026-0061 (+328,000円)` と赤伝票 `INV-2026-0062 (-328,000円)` を同時にチェックして保存します（消込合計 ＝ +328,000 + (-328,000) ＝ 0円）。',
      'AR_RECEIVABLE_APPLICATIONS_ALL には、黒伝消込セット（52002: UNAPP -328k, 52003: APP +328k）と赤伝消込セット（52004: UNAPP +328k, 52005: APP -328k）の4行が追記され、AR_DISTRIBUTIONS_ALL には中間勘定である仮受金(2009)と売掛金(3001)を両建て相殺する4行が登録されます。',
      'AR_CASH_RECEIPTS_ALL.STATUS が UNAPP→APP に更新され、AR_PAYMENT_SCHEDULES_ALL の全3行（黒55001、赤55002、入金55003）が STATUS: OP→CL、未決済残高 0円 となります。'
    ],
    flagChanges: [
      { table: 'AR_CASH_RECEIPTS_ALL', key: '50001 (RCPT-2026-0061)', column: 'STATUS', before: 'UNAPP', after: 'APP', note: '0円入金の全額相殺消込が完了' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55001 (黒伝 INV-2026-0061)', column: 'STATUS / AMOUNT_DUE_REMAINING', before: 'OP / 328,000', after: 'CL / 0', note: '黒伝債権が消込済(CL)・残高0円確定' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55002 (赤伝 INV-2026-0062)', column: 'STATUS / AMOUNT_DUE_REMAINING', before: 'OP / -328,000', after: 'CL / 0', note: '赤伝債権が消込済(CL)・残高0円確定' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55003 (0円入金 PMT)', column: 'STATUS / GL_DATE_CLOSED', before: 'OP / 4712-12-31', after: 'CL / 2026-11-20', note: '0円入金もクローズ(CL)確定' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '52002〜52005', column: 'STATUS / AMOUNT_APPLIED', before: '(新規4行)', after: 'APP(+328k / -328k) & UNAPP', note: '黒伝・赤伝それぞれにAPP行と対になるUNAPP行を生成し相殺合計0円' },
      { table: 'AR_DISTRIBUTIONS_ALL', key: '53003〜53006', column: 'SOURCE_TYPE / DR・CR', before: '(新規4行)', after: 'UNAPP(2009)・REC(3001) 各328k', note: '仮受金と売掛金がそれぞれ借貸328,000円で完全相殺' },
      { table: 'XLA_EVENTS', key: '80004 (RECP_UPDATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U (未処理)', note: '黒赤相殺消込SLAイベントを起票' }
    ],
    journalPreview: [
      { note: '0円入金による黒赤相殺消込仕訳（仮受金2009と売掛金3001の相殺）：', lines: [
        { side: 'DR', ccid: 2009, name: '仮受金 UNAPP (黒伝消込振替)', amount: 328000 },
        { side: 'CR', ccid: 3001, name: '売掛金 (黒伝 INV-2026-0061 消込)', amount: 328000 },
        { side: 'DR', ccid: 3001, name: '売掛金 (赤伝 INV-2026-0062 相殺)', amount: 328000 },
        { side: 'CR', ccid: 2009, name: '仮受金 UNAPP (赤伝消込振替)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'XLA_EVENTS'],
      updated: ['AR_CASH_RECEIPTS_ALL', 'AR_PAYMENT_SCHEDULES_ALL'],
      referenced: ['RA_CUSTOMER_TRX_ALL']
    },
    flowEdges: [
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '黒(+328k)赤(-328k)同時消込', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '40001・40002充当', type: 'ref' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: '全3予定 CL(残0)', type: 'update' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: '相殺配賦4行', type: 'insert' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'XLA_EVENTS', label: 'RECP_UPDATE(80004)', type: 'insert' }
    ]
  },
  {
    id: 7,
    code: 'STEP 7',
    shortTitle: 'SLA会計作成',
    title: 'ステップ7：SLA会計作成（Create Accounting — 全4イベントの仕訳＆監査リンク生成）',
    subTitle: '4仕訳ヘッダ / 16明細 / 16配賦リンク生成（借方=貸方=1,312,000円）/ AR側転記制御ID更新',
    dateLabel: '2026-11-30',
    description: [
      '月末処理として「会計の作成（Create Accounting）」を実行すると、未処理だった4イベント（80001 黒伝確定、80002 赤伝確定、80003 0円入金、80004 黒赤相殺消込）がすべて U→P に更新されます。',
      'XLA_AE_HEADERS（4件：81001〜81004）、XLA_AE_LINES（16明細：借方=貸方=1,312,000円、GL_SL_LINK_ID=86001〜86016）、XLA_DISTRIBUTION_LINKS（16監査リンク）が生成されます。赤伝票（81002）のマイナス配賦は借貸反転仕訳（売上・消費税が借方、売掛金が貸方）として生成されます。',
      'AR配賦テーブル（RA_CUST_TRX_LINE_GL_DIST_ALL 全10行、AR_CASH_RECEIPT_HISTORY_ALL 1行、AR_RECEIVABLE_APPLICATIONS_ALL 全5行）の POSTING_CONTROL_ID が -3→9001 に更新されます。'
    ],
    flagChanges: [
      { table: 'XLA_EVENTS', key: '80001〜80004 (全4イベント)', column: 'EVENT_STATUS / PROCESS_STATUS', before: 'U / U', after: 'P / P', note: '黒伝・赤伝・0円入金・相殺消込の全4イベントを会計済へ' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '43001〜43010 (10行)', column: 'POSTING_CONTROL_ID / GL_POSTED_DATE', before: '-3 / NULL', after: '9001 / 2026-11-30', note: '黒伝・赤伝の全配賦行をSLA会計済に更新' },
      { table: 'AR_CASH_RECEIPT_HISTORY_ALL / RA', key: '51001 / 52001〜52005', column: 'POSTING_CONTROL_ID', before: '-3', after: '9001', note: '0円入金履歴・消込明細5行もSLA会計済に更新' },
      { table: 'XLA_AE_HEADERS / LINES / LINKS', key: '4ヘッダ / 16明細 / 16リンク', column: 'ACCOUNTING_ENTRY_STATUS_CODE', before: '(新規)', after: 'F (最終) / DR=CR=1,312,000', note: '全配賦16行への完全監査証跡を構築' }
    ],
    journalPreview: [
      { note: '【SLA生成 全4仕訳ヘッダ合計】DR 1,312,000円 ＝ CR 1,312,000円：', lines: [
        { side: 'DR', ccid: 3001, name: '81001 黒伝: 売掛金(+328k) / 81004 赤消込: 売掛金(+328k)', amount: 656000 },
        { side: 'DR', ccid: 4001, name: '81002 赤伝: 売上10%取消(+200k) / 4002 売上8%取消(+100k)', amount: 300000 },
        { side: 'DR', ccid: 2001, name: '81002 赤伝: 消費税10%(+20k) / 2002 消費税8%(+8k)', amount: 28000 },
        { side: 'DR', ccid: 2009, name: '81004 黒消込: 仮受金 UNAPP(+328k)', amount: 328000 },
        { side: 'CR', ccid: 4001, name: '81001 黒伝: 売上10%(+200k) / 4002 売上8%(+100k)', amount: 300000 },
        { side: 'CR', ccid: 2001, name: '81001 黒伝: 消費税10%(+20k) / 2002 消費税8%(+8k)', amount: 28000 },
        { side: 'CR', ccid: 3001, name: '81002 赤伝: 売掛金減少(+328k) / 81004 黒消込: 売掛金(+328k)', amount: 656000 },
        { side: 'CR', ccid: 2009, name: '81004 赤消込: 仮受金 UNAPP(+328k)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['XLA_AE_HEADERS', 'XLA_AE_LINES', 'XLA_DISTRIBUTION_LINKS'],
      updated: ['XLA_EVENTS', 'RA_CUST_TRX_LINE_GL_DIST_ALL', 'AR_CASH_RECEIPT_HISTORY_ALL', 'AR_RECEIVABLE_APPLICATIONS_ALL'],
      referenced: ['AR_DISTRIBUTIONS_ALL', 'GL_CODE_COMBINATIONS', 'HZ_PARTIES', 'HZ_PARTY_SITES']
    },
    flowEdges: [
      { from: 'XLA_EVENTS', to: 'XLA_AE_HEADERS', label: '4仕訳ヘッダ(F)', type: 'insert' },
      { from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', label: '16仕訳明細(1,312k)', type: 'insert' },
      { from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_DISTRIBUTION_LINKS', label: '6配賦リンク', type: 'insert' },
      { from: 'RA_CUST_TRX_LINE_GL_DIST_ALL', to: 'XLA_DISTRIBUTION_LINKS', label: '10配賦リンク', type: 'insert' }
    ]
  },
  {
    id: 8,
    code: 'STEP 8',
    shortTitle: 'GL転送・転記確定',
    title: 'ステップ8：GL転送・Journal Import ＆ GL転記（全7勘定の期末純残高 0円確定）',
    subTitle: 'GL_TRANSFER_STATUS: N→Y / GL_BALANCES 全7勘定 DR=CR（純額0円完結）',
    dateLabel: '2026-11-30',
    description: [
      'SLAで生成された4仕訳ヘッダ（16明細）がGLへ転送され、XLA_AE_HEADERS.GL_TRANSFER_STATUS_CODE が N→Y、GL_TRANSFER_DATE=2026-11-30 に更新されます。',
      'Journal Import により GL_INTERFACE（GROUP_ID=94061, STATUS=PROCESSED）から GL_JE_BATCHES（95061）、GL_JE_HEADERS（2伝票：Sales Invoices 656,000円 & Receipts 656,000円）、GL_JE_LINES（16明細）、GL_IMPORT_REFERENCES（16参照リンク）が生成されます。',
      '最後に「仕訳の転記（Post Journals）」が実行され、GLバッチ/ヘッダ/明細の STATUS="P"（Posted）となって GL_BALANCES（2026-11期・全7勘定）が更新されます。黒伝票と赤伝票が0円入金で完全に相殺消込された結果、普通預金(1001: 0)、仮受金(2009: 328k/328k)、売掛金(3001: 656k/656k)、売上高(4001: 200k/200k, 4002: 100k/100k)、仮受消費税(2001: 20k/20k, 2002: 8k/8k) の全7勘定が期末純残高 0円 として綺麗に確定します。'
    ],
    flagChanges: [
      { table: 'XLA_AE_HEADERS', key: '81001〜81004', column: 'GL_TRANSFER_STATUS_CODE', before: 'N', after: 'Y', note: '全4SLA仕訳ヘッダのGL転送完了' },
      { table: 'GL_JE_BATCHES / HEADERS / LINES', key: '95061 / 2ヘッダ / 16明細', column: 'STATUS', before: '(インポート後 U)', after: 'P (Posted)', note: '総勘定元帳への転記完了 (計 1,312,000円)' },
      { table: 'GL_BALANCES', key: '1001 (普通預金)', column: 'PERIOD_NET_DR / CR', before: '0 / 0', after: '0 / 0 (純残高 0)', note: '0円入金のため預金残高に変動なし' },
      { table: 'GL_BALANCES', key: '2009(仮受) / 3001(売掛)', column: 'PERIOD_NET_DR / CR', before: '0 / 0', after: '328k・656k 同額相殺 (純残高 0)', note: '黒赤相殺消込により債権・仮受ともに純残高0円完結' },
      { table: 'GL_BALANCES', key: '4001/4002 (売上) & 2001/2002 (税)', column: 'PERIOD_NET_DR / CR', before: '0 / 0', after: '200k・100k・20k・8k 同額相殺 (純残高 0)', note: '黒伝(+328k)と赤伝(-328k)により売上・消費税も純残高0円確定' }
    ],
    journalPreview: [
      { note: '【GL転記後 勘定別残高サマリ (2026-11期)】DR計 1,312,000円 ＝ CR計 1,312,000円（全勘定純額 0）：', lines: [
        { side: 'NET0', ccid: 1001, name: '普通預金 (DR 0 / CR 0 → 純残高 0)', amount: 0 },
        { side: 'NET0', ccid: 2009, name: '仮受金 UNAPP (DR 328,000 / CR 328,000 → 純残高 0)', amount: 0 },
        { side: 'NET0', ccid: 3001, name: '売掛金 (DR 656,000 / CR 656,000 → 純残高 0)', amount: 0 },
        { side: 'NET0', ccid: 4001, name: '売上高10% (DR 200,000 / CR 200,000 → 純残高 0)', amount: 0 },
        { side: 'NET0', ccid: 4002, name: '売上高8%軽減 (DR 100,000 / CR 100,000 → 純残高 0)', amount: 0 },
        { side: 'NET0', ccid: 2001, name: '仮受消費税10% (DR 20,000 / CR 20,000 → 純残高 0)', amount: 0 },
        { side: 'NET0', ccid: 2002, name: '仮受消費税8%軽減 (DR 8,000 / CR 8,000 → 純残高 0)', amount: 0 }
      ]}
    ],
    activeTables: {
      inserted: ['GL_INTERFACE', 'GL_JE_BATCHES', 'GL_JE_HEADERS', 'GL_JE_LINES', 'GL_IMPORT_REFERENCES'],
      updated: ['XLA_AE_HEADERS', 'GL_BALANCES'],
      referenced: ['XLA_AE_LINES', 'GL_CODE_COMBINATIONS', 'GL_PERIOD_STATUSES', 'GL_LEDGERS']
    },
    flowEdges: [
      { from: 'XLA_AE_HEADERS', to: 'GL_INTERFACE', label: 'GL転送 (N→Y)', type: 'update' },
      { from: 'XLA_AE_LINES', to: 'GL_INTERFACE', label: '16明細転送', type: 'insert' },
      { from: 'GL_INTERFACE', to: 'GL_JE_BATCHES', label: 'Journal Import', type: 'insert' },
      { from: 'GL_JE_BATCHES', to: 'GL_JE_HEADERS', label: '2伝票(STATUS=P)', type: 'insert' },
      { from: 'GL_JE_HEADERS', to: 'GL_JE_LINES', label: '16明細転記済', type: 'insert' },
      { from: 'XLA_AE_LINES', to: 'GL_IMPORT_REFERENCES', label: 'GL_SL_LINK_ID監査', type: 'insert' },
      { from: 'GL_JE_LINES', to: 'GL_BALANCES', label: '全7勘定純額0確定', type: 'update' }
    ]
  }
];

function computeStateAtStep(stepIndex) {
  const stepMeta = STEPS[stepIndex] || STEPS[0];
  const insertedSet = new Set(stepMeta.activeTables.inserted);
  const updatedSet = new Set(stepMeta.activeTables.updated);
  const referencedSet = new Set(stepMeta.activeTables.referenced);

  const tablesState = {};

  for (const tbl of TABLES) {
    const rawRecords = TABLE_RECORDS[tbl.id] || [];
    const rows = [];

    for (const rec of rawRecords) {
      if (rec.createdAtStep > stepIndex) continue;

      const currentData = { ...rec.data };
      const updatedCols = {};

      if (rec.updates) {
        const updateSteps = Object.keys(rec.updates).map(Number).sort((a, b) => a - b);
        for (const uStep of updateSteps) {
          if (uStep > stepIndex) break;
          const changes = rec.updates[uStep];
          if (uStep === stepIndex) {
            for (const [col, newVal] of Object.entries(changes)) {
              updatedCols[col] = { before: currentData[col], after: newVal };
              currentData[col] = newVal;
            }
          } else {
            for (const [col, newVal] of Object.entries(changes)) {
              currentData[col] = newVal;
            }
          }
        }
      }

      let rowState = 'existing';
      if (rec.createdAtStep === stepIndex) {
        rowState = 'inserted';
      } else if (Object.keys(updatedCols).length > 0) {
        rowState = 'updated';
      }

      rows.push({
        data: currentData,
        rowState,
        updatedCols,
        createdAtStep: rec.createdAtStep
      });
    }

    let tableState = 'inactive';
    if (rows.length === 0) {
      tableState = 'not_created';
    } else if (insertedSet.has(tbl.id) && updatedSet.has(tbl.id)) {
      tableState = 'inserted_updated';
    } else if (insertedSet.has(tbl.id)) {
      tableState = 'inserted';
    } else if (updatedSet.has(tbl.id)) {
      tableState = 'updated';
    } else if (referencedSet.has(tbl.id)) {
      tableState = 'referenced';
    } else {
      tableState = 'existing';
    }

    tablesState[tbl.id] = {
      meta: tbl,
      tableState,
      rows
    };
  }

  return {
    step: stepMeta,
    tablesState
  };
}

const _AR_RECON_EXPORTS = {
  AFF_SEGMENTS,
  CCID_LIST,
  DOMAINS,
  TABLES,
  RELATIONS,
  TABLE_RECORDS,
  STEPS,
  computeStateAtStep
};

if (typeof window !== 'undefined') {
  window.FusionARReconData = _AR_RECON_EXPORTS;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = _AR_RECON_EXPORTS;
}
