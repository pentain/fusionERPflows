// Oracle Fusion ERP Financials 26D (OEDMF) 完全準拠データ定義
// 不明入金確認 → 売掛/未収入金活動「前受金」消込 → AR請求書登録(10%/8%) → 前受金消込取消 → 債権消込 → SLA会計作成 → GL転記
// AFF 9セグメント体系: 会社-部門-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3

const AFF_SEGMENTS = [
  { seg: 'SEGMENT1', name: '会社', sample: '01', desc: 'フュージョン株式会社 (プライマリ貸借一致セグメント)' },
  { seg: 'SEGMENT2', name: '部門', sample: '1100 / 9000 / 0000', desc: '1100:第一営業部 / 9000:財務経理部 / 0000:共通部門' },
  { seg: 'SEGMENT3', name: '勘定科目', sample: '1110 / 1210 / 2140 / 2150 / 2160 / 2180 / 4110', desc: '1110:普通預金 / 1210:売掛金 / 2140:不明入金仮勘定 / 2150:仮受金 / 2160:前受金 / 2180:仮受消費税 / 4110:売上高' },
  { seg: 'SEGMENT4', name: '補助科目', sample: '000 / 001 / 010 / 008 / 100 / 200', desc: '001:みずほ銀行 / 010:消費税10% / 008:消費税8% / 100:標準売上 / 200:軽減売上' },
  { seg: 'SEGMENT5', name: '税コード', sample: '00 / T10 / T08', desc: '00:対象外 / T10:課税売上10% / T08:課税売上8%(軽減)' },
  { seg: 'SEGMENT6', name: '管理コード', sample: 'PJ002 / 00000', desc: 'PJ002:東都リテール案件 / 00000:共通' },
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
    NAME: '売掛金（第一営業部・PJ002）',
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '1210', SEGMENT4: '000', SEGMENT5: '00', SEGMENT6: 'PJ002', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-1210-000-00-PJ002-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 2008,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'L',
    ACCOUNT_TYPE_JP: '負債 (Liability)',
    NAME: '不明入金仮勘定（Unidentified Cash UNID）',
    SEGMENT1: '01', SEGMENT2: '9000', SEGMENT3: '2140', SEGMENT4: '000', SEGMENT5: '00', SEGMENT6: '00000', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-9000-2140-000-00-00000-0000-0000-0000',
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
    CODE_COMBINATION_ID: 2010,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'L',
    ACCOUNT_TYPE_JP: '負債 (Liability)',
    NAME: '前受金（売掛/未収入金活動 ACTIVITY）',
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '2160', SEGMENT4: '000', SEGMENT5: '00', SEGMENT6: 'PJ002', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-2160-000-00-PJ002-0000-0000-0000',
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
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '4110', SEGMENT4: '100', SEGMENT5: 'T10', SEGMENT6: 'PJ002', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-4110-100-T10-PJ002-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  },
  {
    CODE_COMBINATION_ID: 4002,
    CHART_OF_ACCOUNTS_ID: 101,
    ACCOUNT_TYPE: 'R',
    ACCOUNT_TYPE_JP: '収益 (Revenue)',
    NAME: '売上高（明細2: 軽減税率8%対象）',
    SEGMENT1: '01', SEGMENT2: '1100', SEGMENT3: '4110', SEGMENT4: '200', SEGMENT5: 'T08', SEGMENT6: 'PJ002', SEGMENT7: '0000', SEGMENT8: '0000', SEGMENT9: '0000',
    CONCAT: '01-1100-4110-200-T08-PJ002-0000-0000-0000',
    ENABLED_FLAG: 'Y',
    DETAIL_POSTING_ALLOWED_FLAG: 'Y'
  }
];

const DOMAINS = [
  { id: 'ORG_GL_MASTER', name: 'A. 企業構造・元帳・期間・AFFマスタ (6)', shortName: '組織 / 元帳 / AFF', color: '#475569', bg: '#f1f5f9', x: 20, y: 20, w: 360, h: 225 },
  { id: 'TCA_MASTER', name: 'B. 顧客マスタ TCA (6)', shortName: '顧客マスタ (TCA)', color: '#0284c7', bg: '#e0f2fe', x: 20, y: 258, w: 360, h: 225 },
  { id: 'AR_TAX_CE_MASTER', name: 'C. AR・売掛活動・税率・銀行マスタ (17)', shortName: 'AR / 活動 / 税 / 銀行', color: '#0d9488', bg: '#ccfbf1', x: 20, y: 496, w: 360, h: 464 },
  { id: 'AR_TRX_RECEIPT', name: 'D. 銀行明細・不明入金・前受活動・請求・消込 (13)', shortName: '入金 / 活動 / 請求 / 消込', color: '#2563eb', bg: '#dbeafe', x: 400, y: 20, w: 460, h: 940 },
  { id: 'SLA_XLA', name: 'E. SLA 補助元帳会計 (5)', shortName: 'SLA (補助元帳会計)', color: '#7c3aed', bg: '#ede9fe', x: 880, y: 20, w: 320, h: 940 },
  { id: 'GL_LEDGER', name: 'F. GL 総勘定元帳 (6)', shortName: 'GL (総勘定元帳)', color: '#d97706', bg: '#fef3c7', x: 1220, y: 20, w: 320, h: 940 }
];

// 全53テーブルの完全メタデータ（Oracle Fusion ERP Financials 26D OEDMF準拠）
const TABLES = [
  // === A. 企業構造・元帳・期間・AFFマスタ (6) ===
  {
    id: 'XLE_ENTITY_PROFILES', name: 'XLE_ENTITY_PROFILES', jpName: '法的エンティティ・プロファイル',
    domain: 'ORG_GL_MASTER', pk: ['LEGAL_ENTITY_ID'], fks: [],
    pos: { x: 34, y: 56, w: 160, h: 46 },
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
    pos: { x: 206, y: 56, w: 160, h: 46 },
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
    id: 'FUN_ALL_BUSINESS_UNITS_V', name: 'FUN_ALL_BUSINESS_UNITS_V', jpName: 'ビジネス・ユニット (BU)',
    domain: 'ORG_GL_MASTER', pk: ['BU_ID'], fks: ['LEGAL_ENTITY_ID', 'PRIMARY_LEDGER_ID'],
    pos: { x: 34, y: 112, w: 160, h: 46 },
    description: 'ARトランザクション・入金・売掛/未収入金活動の処理組織単位 (ORG_ID = BU_ID)。',
    columns: [
      { name: 'BU_ID', type: 'NUMBER(18)', role: 'pk', desc: 'ビジネス・ユニットID (ORG_ID)' },
      { name: 'BU_NAME', type: 'VARCHAR2(240)', role: 'normal', desc: 'ビジネス・ユニット名' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' },
      { name: 'PRIMARY_LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: 'プライマリ元帳ID' },
      { name: 'DEFAULT_SET_ID', type: 'NUMBER(18)', role: 'fk', desc: 'デフォルト参照データセットID' },
      { name: 'DEFAULT_CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: 'デフォルト通貨' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' }
    ]
  },
  {
    id: 'GL_PERIOD_STATUSES', name: 'GL_PERIOD_STATUSES', jpName: '会計期間ステータス',
    domain: 'ORG_GL_MASTER', pk: ['APPLICATION_ID', 'LEDGER_ID', 'PERIOD_NAME'], fks: ['LEDGER_ID'],
    pos: { x: 206, y: 112, w: 160, h: 46 },
    description: 'AR (222) と GL (101) それぞれの会計期間オープン状態 (CLOSING_STATUS = O) を管理する。',
    columns: [
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: 'アプリケーションID (222:AR, 101:GL)' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'pk', desc: '元帳ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID (互換維持列)' },
      { name: 'PERIOD_NAME', type: 'VARCHAR2(15)', role: 'pk', desc: '会計期間名 (2026-11)' },
      { name: 'CLOSING_STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'クローズ状況 (O=Open)' },
      { name: 'START_DATE', type: 'DATE', role: 'normal', desc: '期間開始日' },
      { name: 'END_DATE', type: 'DATE', role: 'normal', desc: '期間終了日' },
      { name: 'PERIOD_YEAR', type: 'NUMBER(15)', role: 'normal', desc: '会計年度' },
      { name: 'PERIOD_NUM', type: 'NUMBER(15)', role: 'normal', desc: '期間番号' }
    ]
  },
  {
    id: 'FND_KF_STR_INSTANCES_B', name: 'FND_KF_STR_INSTANCES_B', jpName: 'KFF構造インスタンス',
    domain: 'ORG_GL_MASTER', pk: ['STRUCTURE_INSTANCE_ID'], fks: [],
    pos: { x: 34, y: 168, w: 160, h: 46 },
    description: 'AFF (KEY_FLEXFIELD_CODE = GL#) の9セグメント構造インスタンス定義 (COA=101 に対応)。',
    columns: [
      { name: 'STRUCTURE_INSTANCE_ID', type: 'NUMBER(18)', role: 'pk', desc: '構造インスタンスID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリケーションID (101)' },
      { name: 'KEY_FLEXFIELD_CODE', type: 'VARCHAR2(4)', role: 'normal', desc: 'KFFコード (GL#)' },
      { name: 'STRUCTURE_INSTANCE_NUMBER', type: 'NUMBER(18)', role: 'normal', desc: 'COA構造インスタンス番号' },
      { name: 'STRUCTURE_INSTANCE_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '構造インスタンスコード' },
      { name: 'STRUCTURE_ID', type: 'NUMBER(18)', role: 'fk', desc: '親構造ID' },
      { name: 'ENABLED_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '有効フラグ' }
    ]
  },
  {
    id: 'GL_CODE_COMBINATIONS', name: 'GL_CODE_COMBINATIONS', jpName: '勘定組合せ (AFF 9軸)',
    domain: 'ORG_GL_MASTER', pk: ['CODE_COMBINATION_ID'], fks: ['CHART_OF_ACCOUNTS_ID'],
    pos: { x: 206, y: 168, w: 160, h: 46 },
    description: '会社-部門-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3 の9セグメント組合せ (9CCID) マスタ。',
    columns: [
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'pk', desc: 'CCID (勘定コード組合せID)' },
      { name: 'CHART_OF_ACCOUNTS_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定体系ID (101)' },
      { name: 'ACCOUNT_TYPE', type: 'VARCHAR2(1)', role: 'flag', desc: '勘定タイプ (A:資産, L:負債, R:収益)' },
      { name: 'ENABLED_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '有効フラグ' },
      { name: 'DETAIL_POSTING_ALLOWED_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '明細転記許可フラグ' },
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

  // === B. 顧客マスタ TCA (6) ===
  {
    id: 'HZ_PARTIES', name: 'HZ_PARTIES', jpName: 'パーティマスタ (顧客実体)',
    domain: 'TCA_MASTER', pk: ['PARTY_ID'], fks: [],
    pos: { x: 34, y: 294, w: 160, h: 46 },
    description: 'TCAの最上位エンティティ。顧客法人 (株式会社東都リテールソリューションズ) の実体を保持。',
    columns: [
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'pk', desc: 'パーティID' },
      { name: 'PARTY_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: 'パーティ番号' },
      { name: 'PARTY_NAME', type: 'VARCHAR2(360)', role: 'normal', desc: 'パーティ名' },
      { name: 'PARTY_TYPE', type: 'VARCHAR2(30)', role: 'normal', desc: 'パーティタイプ' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' }
    ]
  },
  {
    id: 'HZ_LOCATIONS', name: 'HZ_LOCATIONS', jpName: '所在地マスタ (TCA)',
    domain: 'TCA_MASTER', pk: ['LOCATION_ID'], fks: [],
    pos: { x: 206, y: 294, w: 160, h: 46 },
    description: '顧客請求先・所在地の物理住所情報を管理するTCA住所マスタ。',
    columns: [
      { name: 'LOCATION_ID', type: 'NUMBER(18)', role: 'pk', desc: '所在地ID' },
      { name: 'ADDRESS1', type: 'VARCHAR2(240)', role: 'normal', desc: '住所1' },
      { name: 'CITY', type: 'VARCHAR2(60)', role: 'normal', desc: '市区町村' },
      { name: 'STATE', type: 'VARCHAR2(60)', role: 'normal', desc: '都道府県' },
      { name: 'POSTAL_CODE', type: 'VARCHAR2(60)', role: 'normal', desc: '郵便番号' },
      { name: 'COUNTRY', type: 'VARCHAR2(60)', role: 'normal', desc: '国コード (JP)' }
    ]
  },
  {
    id: 'HZ_PARTY_SITES', name: 'HZ_PARTY_SITES', jpName: 'パーティサイト',
    domain: 'TCA_MASTER', pk: ['PARTY_SITE_ID'], fks: ['PARTY_ID', 'LOCATION_ID'],
    pos: { x: 34, y: 350, w: 160, h: 46 },
    description: 'パーティと所在地を紐付ける拠点マスタ。XLA_AE_LINES.PARTY_SITE_ID にも参照される。',
    columns: [
      { name: 'PARTY_SITE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'パーティサイトID' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'パーティID' },
      { name: 'LOCATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '所在地ID' },
      { name: 'PARTY_SITE_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: 'パーティサイト番号' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' },
      { name: 'IDENTIFYING_ADDRESS_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '主住所フラグ (Y)' }
    ]
  },
  {
    id: 'HZ_CUST_ACCOUNTS', name: 'HZ_CUST_ACCOUNTS', jpName: '顧客アカウントマスタ',
    domain: 'TCA_MASTER', pk: ['CUST_ACCOUNT_ID'], fks: ['PARTY_ID'],
    pos: { x: 206, y: 350, w: 160, h: 46 },
    description: '売掛債権管理上の顧客アカウント。Step 2の顧客特定時に AR_CASH_RECEIPTS_ALL.PAY_FROM_CUSTOMER に設定。',
    columns: [
      { name: 'CUST_ACCOUNT_ID', type: 'NUMBER(18)', role: 'pk', desc: '顧客アカウントID' },
      { name: 'PARTY_ID', type: 'NUMBER(18)', role: 'fk', desc: 'パーティID' },
      { name: 'ACCOUNT_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: '顧客番号' },
      { name: 'ACCOUNT_NAME', type: 'VARCHAR2(240)', role: 'normal', desc: 'アカウント名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' },
      { name: 'CUSTOMER_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '顧客タイプ (R=外部収益顧客)' }
    ]
  },
  {
    id: 'HZ_CUST_ACCT_SITES_ALL', name: 'HZ_CUST_ACCT_SITES_ALL', jpName: '顧客アカウントサイト',
    domain: 'TCA_MASTER', pk: ['CUST_ACCT_SITE_ID'], fks: ['CUST_ACCOUNT_ID', 'PARTY_SITE_ID'],
    pos: { x: 34, y: 406, w: 160, h: 46 },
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
    pos: { x: 206, y: 406, w: 160, h: 46 },
    description: '顧客サイトの請求用途 (BILL_TO)。請求書 (BILL_TO_SITE_USE_ID) および入金 (CUSTOMER_SITE_USE_ID) の参照先。',
    columns: [
      { name: 'SITE_USE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'サイト用途ID' },
      { name: 'CUST_ACCT_SITE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客アカウントサイトID' },
      { name: 'SITE_USE_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '用途コード (BILL_TO)' },
      { name: 'PRIMARY_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: 'プライマリフラグ' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス' },
      { name: 'LOCATION', type: 'VARCHAR2(40)', role: 'normal', desc: 'ロケーションコード' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' }
    ]
  },

  // === C. AR・売掛活動・税率・銀行マスタ (17) ===
  {
    id: 'AR_SYSTEM_PARAMETERS_ALL', name: 'AR_SYSTEM_PARAMETERS_ALL', jpName: 'ARシステムオプション',
    domain: 'AR_TAX_CE_MASTER', pk: ['ORG_ID'], fks: ['SET_OF_BOOKS_ID'],
    pos: { x: 34, y: 530, w: 160, h: 42 },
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
    pos: { x: 206, y: 530, w: 160, h: 42 },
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
    id: 'RA_CUST_TRX_TYPES_ALL', name: 'RA_CUST_TRX_TYPES_ALL', jpName: 'トランザクションタイプ',
    domain: 'AR_TAX_CE_MASTER', pk: ['CUST_TRX_TYPE_SEQ_ID'], fks: ['GL_ID_REC', 'GL_ID_REV', 'GL_ID_TAX'],
    pos: { x: 34, y: 578, w: 160, h: 42 },
    description: '請求書種別(INV)、税計算要否、GL転記可否、AutoAccountingデフォルト勘定を定義。',
    columns: [
      { name: 'CUST_TRX_TYPE_SEQ_ID', type: 'NUMBER(18)', role: 'pk', desc: '取引タイプ連番ID' },
      { name: 'CUST_TRX_TYPE_ID', type: 'NUMBER(18)', role: 'normal', desc: '取引タイプID' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID' },
      { name: 'NAME', type: 'VARCHAR2(20)', role: 'normal', desc: '取引タイプ名称' },
      { name: 'TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: 'クラス (INV=請求書)' },
      { name: 'ACCOUNTING_AFFECT_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '未決済・会計影響フラグ' },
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
    pos: { x: 206, y: 578, w: 160, h: 42 },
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
    id: 'RA_TERMS_B', name: 'RA_TERMS_B', jpName: '支払条件ヘッダ',
    domain: 'AR_TAX_CE_MASTER', pk: ['TERM_ID'], fks: [],
    pos: { x: 34, y: 626, w: 160, h: 42 },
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
    pos: { x: 206, y: 626, w: 160, h: 42 },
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
    pos: { x: 34, y: 674, w: 160, h: 42 },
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
    pos: { x: 206, y: 674, w: 160, h: 42 },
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
    pos: { x: 34, y: 722, w: 160, h: 42 },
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
    pos: { x: 206, y: 722, w: 160, h: 42 },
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
    pos: { x: 34, y: 770, w: 160, h: 42 },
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
    id: 'AR_RECEIPT_CLASSES', name: 'AR_RECEIPT_CLASSES', jpName: '入金クラス',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIPT_CLASS_ID'], fks: [],
    pos: { x: 206, y: 770, w: 160, h: 42 },
    description: '入金作成方法 (MANUAL) や決済フラグ (CLEAR_FLAG=N で登録時即CLEARED) を定義。',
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
    id: 'AR_RECEIPT_METHODS', name: 'AR_RECEIPT_METHODS', jpName: '入金方法マスタ',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIPT_METHOD_ID'], fks: ['RECEIPT_CLASS_ID'],
    pos: { x: 34, y: 818, w: 160, h: 42 },
    description: '銀行振込などの入金方法と支払チャネルを定義。入金クラスと銀行口座別勘定に紐付く。',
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
    pos: { x: 206, y: 818, w: 160, h: 42 },
    description: 'Cash Management上の自社銀行口座マスタ（みずほ銀行東京営業部・普通口座）と資産勘定(1001)を保持。',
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
    pos: { x: 34, y: 866, w: 160, h: 42 },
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
    id: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', name: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', jpName: '入金方法別勘定 (UNID/UNAPP)',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIPT_METHOD_ID', 'REMIT_BANK_ACCT_USE_ID'], fks: ['CASH_CCID', 'UNIDENTIFIED_CCID', 'UNAPPLIED_CCID'],
    pos: { x: 206, y: 866, w: 160, h: 42 },
    description: '入金方法×銀行口座ごとに CASH_CCID(1001), UNIDENTIFIED_CCID(2008:不明入金), UNAPPLIED_CCID(2009:仮受金) を定義。',
    columns: [
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金方法ID' },
      { name: 'REMIT_BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'pk', desc: '銀行口座利用ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ビジネス・ユニットID' },
      { name: 'CASH_CCID', type: 'NUMBER(18)', role: 'fk', desc: '現金・預金CCID (1001)' },
      { name: 'UNIDENTIFIED_CCID', type: 'NUMBER(18)', role: 'fk', desc: '不明入金CCID (2008)' },
      { name: 'UNAPPLIED_CCID', type: 'NUMBER(18)', role: 'fk', desc: '未消込仮受金CCID (2009)' },
      { name: 'ON_ACCOUNT_CCID', type: 'NUMBER(18)', role: 'fk', desc: 'オンアカウントCCID (2009)' },
      { name: 'REMITTANCE_CCID', type: 'NUMBER(18)', role: 'fk', desc: '送金中CCID (1001)' }
    ]
  },
  {
    id: 'AR_RECEIVABLES_TRX_ALL', name: 'AR_RECEIVABLES_TRX_ALL', jpName: '売掛/未収入金活動マスタ（「前受金」活動定義）',
    domain: 'AR_TAX_CE_MASTER', pk: ['RECEIVABLES_TRX_ID', 'ORG_ID'], fks: ['CODE_COMBINATION_ID'],
    pos: { x: 34, y: 914, w: 332, h: 40 },
    description: '「前受金」として活動消込(STATUS=ACTIVITY)を行うための売掛/未収入金活動定義。GL_ACCOUNT_SOURCE=ACTIVITY_GL_ACCOUNT で前受金CCID(2010)を指定。',
    columns: [
      { name: 'RECEIVABLES_TRX_ID', type: 'NUMBER(18)', role: 'pk', desc: '売掛/未収入金活動ID (29001)' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'pk', desc: 'ビジネス・ユニットID (401)' },
      { name: 'SET_ID', type: 'NUMBER(18)', role: 'fk', desc: '参照データセットID (501)' },
      { name: 'NAME', type: 'VARCHAR2(50)', role: 'normal', desc: '活動名 (前受金)' },
      { name: 'DESCRIPTION', type: 'VARCHAR2(240)', role: 'normal', desc: '説明' },
      { name: 'TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '活動タイプ (WRITEOFF: 入金活動消込用)' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: 'ステータス (A=有効)' },
      { name: 'GL_ACCOUNT_SOURCE', type: 'VARCHAR2(30)', role: 'flag', desc: 'GL勘定ソース (ACTIVITY_GL_ACCOUNT)' },
      { name: 'TAX_CODE_SOURCE', type: 'VARCHAR2(30)', role: 'flag', desc: '税コードソース (NONE)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '前受金活動GL勘定CCID (2010)' }
    ]
  },

  // === D. 銀行明細・不明入金・前受活動・請求・消込 (13) ===
  {
    id: 'CE_STATEMENT_HEADERS', name: 'CE_STATEMENT_HEADERS', jpName: '銀行取引明細書ヘッダ (着金確認)',
    domain: 'AR_TRX_RECEIPT', pk: ['STATEMENT_HEADER_ID'], fks: ['BANK_ACCOUNT_ID'],
    pos: { x: 416, y: 58, w: 208, h: 52 },
    description: '銀行から取り込んだ日次/月次銀行取引明細書のヘッダ。Step 1で着金明細を確認する起点テーブル。',
    columns: [
      { name: 'STATEMENT_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '明細ヘッダID' },
      { name: 'BANK_ACCOUNT_ID', type: 'NUMBER(18)', role: 'fk', desc: '銀行口座ID (27001)' },
      { name: 'STATEMENT_NUMBER', type: 'VARCHAR2(50)', role: 'normal', desc: '明細書番号' },
      { name: 'STATEMENT_DATE', type: 'DATE', role: 'normal', desc: '明細書日付' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'RECON_STATUS_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '照合ステータス' },
      { name: 'STATEMENT_ENTRY_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '入力区分' }
    ]
  },
  {
    id: 'CE_STATEMENT_LINES', name: 'CE_STATEMENT_LINES', jpName: '銀行取引明細書明細 (不明着金 328,000円)',
    domain: 'AR_TRX_RECEIPT', pk: ['STATEMENT_LINE_ID'], fks: ['STATEMENT_HEADER_ID'],
    pos: { x: 636, y: 58, w: 208, h: 52 },
    description: '銀行口座への入金行 (FLOW_INDICATOR=CRDT, AMOUNT=328,000)。振込人名義から顧客特定困難なため不明入金を作成。',
    columns: [
      { name: 'STATEMENT_LINE_ID', type: 'NUMBER(18)', role: 'pk', desc: '明細行ID' },
      { name: 'STATEMENT_HEADER_ID', type: 'NUMBER(18)', role: 'fk', desc: '明細ヘッダID' },
      { name: 'LINE_NUMBER', type: 'NUMBER(18)', role: 'normal', desc: '行番号' },
      { name: 'TRX_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '取引タイプ (CREDIT)' },
      { name: 'FLOW_INDICATOR', type: 'VARCHAR2(10)', role: 'flag', desc: '入出金区分 (CRDT=入金)' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '着金額 (328,000)' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨' },
      { name: 'BOOKING_DATE', type: 'DATE', role: 'normal', desc: '銀行記帳日' },
      { name: 'COUNTERPARTY_NAME', type: 'VARCHAR2(240)', role: 'normal', desc: '振込名義 (ｶ)ﾄｳﾄﾘﾃｰﾙｿﾘｭｰ)' },
      { name: 'ADDENDA_TXT', type: 'VARCHAR2(2000)', role: 'normal', desc: '摘要・振込メモ' },
      { name: 'RECON_STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: '照合状態 (RECONCILED)' }
    ]
  },
  {
    id: 'AR_BATCHES_ALL', name: 'AR_BATCHES_ALL', jpName: 'AR入金バッチ',
    domain: 'AR_TRX_RECEIPT', pk: ['BATCH_ID'], fks: ['RECEIPT_CLASS_ID', 'RECEIPT_METHOD_ID', 'REMIT_BANK_ACCT_USE_ID'],
    pos: { x: 416, y: 126, w: 208, h: 52 },
    description: '不明入金 RCPT-2026-0051 を登録した入金バッチ管理ヘッダ。件数・合計金額の統制値を保持。',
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
      { name: 'CONTROL_AMOUNT', type: 'NUMBER', role: 'amount', desc: '統制金額 (328,000)' },
      { name: 'RECEIPT_CLASS_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金クラスID' },
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金方法ID' },
      { name: 'REMIT_BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '送金銀行利用ID' }
    ]
  },
  {
    id: 'AR_CASH_RECEIPTS_ALL', name: 'AR_CASH_RECEIPTS_ALL', jpName: '現金入金ヘッダ (状態遷移中核)',
    domain: 'AR_TRX_RECEIPT', pk: ['CASH_RECEIPT_ID'], fks: ['PAY_FROM_CUSTOMER', 'CUSTOMER_SITE_USE_ID', 'RECEIPT_METHOD_ID', 'REMIT_BANK_ACCT_USE_ID'],
    pos: { x: 636, y: 126, w: 208, h: 52 },
    description: 'Step 1で顧客NULL・STATUS=UNID(不明入金) → Step 2で顧客設定＆前受金活動消込によりSTATUS=APP → Step 5取消でUNAPP → Step 6請求消込でAPP。',
    columns: [
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'pk', desc: '現金入金ID' },
      { name: 'RECEIPT_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: '入金番号' },
      { name: 'RECEIPT_DATE', type: 'DATE', role: 'normal', desc: '入金日' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '入金額 (328,000)' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨' },
      { name: 'TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: '入金タイプ (CASH)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (UNID→APP→UNAPP→APP)' },
      { name: 'PAY_FROM_CUSTOMER', type: 'NUMBER(18)', role: 'fk', desc: '入金元顧客ID (NULL→11002)' },
      { name: 'CUSTOMER_SITE_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客サイト用途ID (NULL→13002)' },
      { name: 'RECEIPT_METHOD_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金方法ID' },
      { name: 'REMIT_BANK_ACCT_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '銀行口座利用ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' }
    ]
  },
  {
    id: 'AR_CASH_RECEIPT_HISTORY_ALL', name: 'AR_CASH_RECEIPT_HISTORY_ALL', jpName: '入金ライフサイクル履歴',
    domain: 'AR_TRX_RECEIPT', pk: ['CASH_RECEIPT_HISTORY_ID'], fks: ['CASH_RECEIPT_ID', 'ACCOUNT_CODE_COMBINATION_ID', 'BATCH_ID', 'EVENT_ID'],
    pos: { x: 416, y: 194, w: 428, h: 54 },
    description: '銀行口座着金(CLEARED)および資産勘定(1001)計上の履歴を保持。AR_DISTRIBUTIONS_ALL (CRH) の親。',
    columns: [
      { name: 'CASH_RECEIPT_HISTORY_ID', type: 'NUMBER(18)', role: 'pk', desc: '入金履歴ID' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'fk', desc: '現金入金ID' },
      { name: 'BATCH_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金バッチID' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: '履歴ステータス (CLEARED)' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '取引日' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '入金額' },
      { name: 'ACCTD_AMOUNT', type: 'NUMBER', role: 'amount', desc: '機能通貨換算額' },
      { name: 'ACCOUNT_CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '普通預金CCID (1001)' },
      { name: 'CURRENT_RECORD_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '現行レコードフラグ' },
      { name: 'POSTABLE_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '転記対象フラグ' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAイベントID (80001)' },
      { name: 'POSTING_CONTROL_ID', type: 'NUMBER(18)', role: 'flag', desc: '転記制御ID (-3→9001)' },
      { name: 'GL_POSTED_DATE', type: 'DATE', role: 'normal', desc: 'GL会計済日' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' }
    ]
  },
  {
    id: 'AR_RECEIVABLE_APPLICATIONS_ALL', name: 'AR_RECEIVABLE_APPLICATIONS_ALL', jpName: '債権消込・活動消込・取消履歴 (全9行)',
    domain: 'AR_TRX_RECEIPT', pk: ['RECEIVABLE_APPLICATION_ID'], fks: ['CASH_RECEIPT_ID', 'CASH_RECEIPT_HISTORY_ID', 'PAYMENT_SCHEDULE_ID', 'RECEIVABLES_TRX_ID', 'APPLIED_CUSTOMER_TRX_ID', 'APPLIED_PAYMENT_SCHEDULE_ID', 'CODE_COMBINATION_ID', 'EVENT_ID'],
    pos: { x: 416, y: 264, w: 428, h: 60 },
    description: 'UNID(不明入金) → UNAPP → ACTIVITY(前受金活動 RECEIVABLES_TRX_ID=29001) → REVERSAL(前受取消 REVERSAL_GL_DATE設定) → APP(請求書消込)の全履歴を追記記録。',
    columns: [
      { name: 'RECEIVABLE_APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: '債権消込ID' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'fk', desc: '現金入金ID' },
      { name: 'CASH_RECEIPT_HISTORY_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金履歴ID' },
      { name: 'PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金側の支払予定ID' },
      { name: 'RECEIVABLES_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '売掛/未収入金活動ID (前受金=29001)' },
      { name: 'APPLIED_CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '消込先請求書ID' },
      { name: 'APPLIED_PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'fk', desc: '消込先支払予定ID (-3=活動 / 55002=請求)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (UNID / UNAPP / ACTIVITY / APP)' },
      { name: 'APPLICATION_TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: '消込タイプ (CASH)' },
      { name: 'APPLICATION_RULE', type: 'VARCHAR2(30)', role: 'normal', desc: '内部ルールコード' },
      { name: 'AMOUNT_APPLIED', type: 'NUMBER', role: 'amount', desc: '消込・未消込金額' },
      { name: 'ACCTD_AMOUNT_APPLIED_FROM', type: 'NUMBER', role: 'amount', desc: '入金側機能通貨金額' },
      { name: 'ACCTD_AMOUNT_APPLIED_TO', type: 'NUMBER', role: 'amount', desc: '消込先機能通貨金額' },
      { name: 'LINE_APPLIED', type: 'NUMBER', role: 'amount', desc: '品目充当額' },
      { name: 'TAX_APPLIED', type: 'NUMBER', role: 'amount', desc: '税充当額' },
      { name: 'APPLY_DATE', type: 'DATE', role: 'normal', desc: '消込日' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'REVERSAL_GL_DATE', type: 'DATE', role: 'flag', desc: '取消GL日付 (Step 5前受取消時に設定)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID (2008/2009/2010/3001)' },
      { name: 'DISPLAY', type: 'VARCHAR2(1)', role: 'flag', desc: 'UI表示対象フラグ (Y/N)' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAイベントID' },
      { name: 'POSTING_CONTROL_ID', type: 'NUMBER(18)', role: 'flag', desc: '転記制御ID (-3→9001)' },
      { name: 'GL_POSTED_DATE', type: 'DATE', role: 'normal', desc: 'GL会計済日' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'AR_DISTRIBUTIONS_ALL', name: 'AR_DISTRIBUTIONS_ALL', jpName: '入金・活動・消込サブレジャー配賦 (10行)',
    domain: 'AR_TRX_RECEIPT', pk: ['LINE_ID'], fks: ['SOURCE_ID', 'CODE_COMBINATION_ID'],
    pos: { x: 416, y: 340, w: 428, h: 56 },
    description: '現金入金(CASH)・不明入金(UNID)・仮受金(UNAPP)・前受活動(ACTIVITY)・売掛金消込(REC)の全10配賦明細を保持。',
    columns: [
      { name: 'LINE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'AR配賦明細ID' },
      { name: 'SOURCE_ID', type: 'NUMBER(18)', role: 'fk', desc: '親ID (CRH_ID or RA_ID)' },
      { name: 'SOURCE_TABLE', type: 'VARCHAR2(10)', role: 'flag', desc: '親テーブル識別 (CRH / RA)' },
      { name: 'SOURCE_TYPE', type: 'VARCHAR2(30)', role: 'flag', desc: 'ソースタイプ (CASH/UNID/UNAPP/ACTIVITY/REC)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'AMOUNT_DR', type: 'NUMBER', role: 'amount', desc: '借方金額' },
      { name: 'AMOUNT_CR', type: 'NUMBER', role: 'amount', desc: '貸方金額' },
      { name: 'ACCTD_AMOUNT_DR', type: 'NUMBER', role: 'amount', desc: '機能通貨借方' },
      { name: 'ACCTD_AMOUNT_CR', type: 'NUMBER', role: 'amount', desc: '機能通貨貸方' },
      { name: 'CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' }
    ]
  },
  {
    id: 'AR_PAYMENT_SCHEDULES_ALL', name: 'AR_PAYMENT_SCHEDULES_ALL', jpName: '支払予定・債権残高 (入金PMT / 請求INV)',
    domain: 'AR_TRX_RECEIPT', pk: ['PAYMENT_SCHEDULE_ID'], fks: ['CUSTOMER_ID', 'CUSTOMER_SITE_USE_ID', 'CUSTOMER_TRX_ID', 'CASH_RECEIPT_ID', 'TERM_ID'],
    pos: { x: 416, y: 414, w: 428, h: 60 },
    description: '入金(PMT:55001)は OP→前受消込でCL→前受取消で再びOP(-328,000)→請求消込でCL。請求(INV:55002)は Step 4 OP(328,000)→Step 6 CL(0)。',
    columns: [
      { name: 'PAYMENT_SCHEDULE_ID', type: 'NUMBER(18)', role: 'pk', desc: '支払予定ID' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(30)', role: 'normal', desc: '取引番号 (入金/請求番号)' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '取引日' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL日付' },
      { name: 'GL_DATE_CLOSED', type: 'DATE', role: 'flag', desc: 'GLクローズ日' },
      { name: 'ACTUAL_DATE_CLOSED', type: 'DATE', role: 'flag', desc: '実クローズ日' },
      { name: 'CLASS', type: 'VARCHAR2(20)', role: 'flag', desc: 'クラス (PMT=入金, INV=請求)' },
      { name: 'STATUS', type: 'VARCHAR2(30)', role: 'flag', desc: 'ステータス (OP / CL)' },
      { name: 'CUSTOMER_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客ID (NULL→11002)' },
      { name: 'CUSTOMER_SITE_USE_ID', type: 'NUMBER(18)', role: 'fk', desc: '顧客サイト用途ID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'CASH_RECEIPT_ID', type: 'NUMBER(18)', role: 'fk', desc: '入金ID' },
      { name: 'TERM_ID', type: 'NUMBER(18)', role: 'fk', desc: '支払条件ID' },
      { name: 'TERMS_SEQUENCE_NUMBER', type: 'NUMBER(15)', role: 'normal', desc: '分割番号' },
      { name: 'DUE_DATE', type: 'DATE', role: 'normal', desc: '支払期日' },
      { name: 'INVOICE_CURRENCY_CODE', type: 'VARCHAR2(15)', role: 'normal', desc: '通貨コード' },
      { name: 'AMOUNT_DUE_ORIGINAL', type: 'NUMBER', role: 'amount', desc: '当初額' },
      { name: 'AMOUNT_DUE_REMAINING', type: 'NUMBER', role: 'amount', desc: '未決済残高' },
      { name: 'AMOUNT_LINE_ITEMS_ORIGINAL', type: 'NUMBER', role: 'amount', desc: '当初品目金額' },
      { name: 'AMOUNT_LINE_ITEMS_REMAINING', type: 'NUMBER', role: 'amount', desc: '残品目金額' },
      { name: 'TAX_ORIGINAL', type: 'NUMBER', role: 'amount', desc: '当初消費税額' },
      { name: 'TAX_REMAINING', type: 'NUMBER', role: 'amount', desc: '残消費税額' },
      { name: 'AMOUNT_APPLIED', type: 'NUMBER', role: 'amount', desc: '消込済金額' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' }
    ]
  },
  {
    id: 'RA_CUSTOMER_TRX_ALL', name: 'RA_CUSTOMER_TRX_ALL', jpName: 'ARトランザクションヘッダ (後日請求書登録)',
    domain: 'AR_TRX_RECEIPT', pk: ['CUSTOMER_TRX_ID'], fks: ['CUST_TRX_TYPE_SEQ_ID', 'BATCH_SOURCE_SEQ_ID', 'BILL_TO_CUSTOMER_ID', 'BILL_TO_SITE_USE_ID', 'TERM_ID', 'ORG_ID', 'SET_OF_BOOKS_ID', 'LEGAL_ENTITY_ID'],
    pos: { x: 416, y: 492, w: 428, h: 56 },
    description: '後日届いた請求書に基づくAR請求書 INV-2026-0051 のヘッダ。Step 3登録時 COMPLETE_FLAG=N → Step 4完了確定で Y へ遷移。',
    columns: [
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'pk', desc: '顧客トランザクションID' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(20)', role: 'normal', desc: '請求書番号' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '請求日' },
      { name: 'CUST_TRX_TYPE_SEQ_ID', type: 'NUMBER(18)', role: 'fk', desc: '取引タイプ連番ID' },
      { name: 'BATCH_SOURCE_SEQ_ID', type: 'NUMBER(18)', role: 'fk', desc: 'バッチソース連番ID' },
      { name: 'BILL_TO_CUSTOMER_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求先顧客ID (11002)' },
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
    id: 'RA_CUSTOMER_TRX_LINES_ALL', name: 'RA_CUSTOMER_TRX_LINES_ALL', jpName: 'ARトランザクション明細 (10%/8% 計4行)',
    domain: 'AR_TRX_RECEIPT', pk: ['CUSTOMER_TRX_LINE_ID'], fks: ['CUSTOMER_TRX_ID', 'MEMO_LINE_SEQ_ID', 'LINK_TO_CUST_TRX_LINE_ID', 'TAX_LINE_ID'],
    pos: { x: 416, y: 566, w: 428, h: 56 },
    description: '明細1(200,000円・税10%)、明細2(100,000円・軽減税8%)の品目2行と税明細2行(20,000円/8,000円)＝計328,000円を格納。',
    columns: [
      { name: 'CUSTOMER_TRX_LINE_ID', type: 'NUMBER(18)', role: 'pk', desc: 'トランザクション明細ID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ヘッダID' },
      { name: 'LINE_NUMBER', type: 'NUMBER', role: 'normal', desc: '明細番号' },
      { name: 'LINE_TYPE', type: 'VARCHAR2(20)', role: 'flag', desc: '明細タイプ (LINE / TAX)' },
      { name: 'DESCRIPTION', type: 'VARCHAR2(240)', role: 'normal', desc: '摘要・明細内容' },
      { name: 'MEMO_LINE_SEQ_ID', type: 'NUMBER(18)', role: 'fk', desc: '標準メモ明細連番ID' },
      { name: 'QUANTITY_INVOICED', type: 'NUMBER', role: 'normal', desc: '請求数量' },
      { name: 'UNIT_SELLING_PRICE', type: 'NUMBER', role: 'amount', desc: '販売単価' },
      { name: 'EXTENDED_AMOUNT', type: 'NUMBER', role: 'amount', desc: '明細金額' },
      { name: 'REVENUE_AMOUNT', type: 'NUMBER', role: 'amount', desc: '収益金額' },
      { name: 'TAX_CLASSIFICATION_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: '税分類コード' },
      { name: 'VAT_TAX_ID', type: 'NUMBER(18)', role: 'fk', desc: '税率ID参照' },
      { name: 'LINK_TO_CUST_TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '親明細ID (TAX行のみ)' },
      { name: 'TAX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: 'ZX_LINES税明細ID' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'ZX_LINES_DET_FACTORS', name: 'ZX_LINES_DET_FACTORS', jpName: '税判定ファクタ (Fusion Tax)',
    domain: 'AR_TRX_RECEIPT', pk: ['LINES_DET_FACTOR_ID'], fks: ['TRX_ID', 'TRX_LINE_ID', 'INTERNAL_ORGANIZATION_ID'],
    pos: { x: 416, y: 640, w: 208, h: 56 },
    description: 'Fusion Taxが請求明細1(10%)・明細2(8%)の税率判定に用いる取引税務ファクタ明細。',
    columns: [
      { name: 'LINES_DET_FACTOR_ID', type: 'NUMBER(18)', role: 'pk', desc: '税判定ファクタID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222=AR)' },
      { name: 'ENTITY_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'エンティティ (TRANSACTIONS)' },
      { name: 'EVENT_CLASS_CODE', type: 'VARCHAR2(30)', role: 'normal', desc: 'イベントクラス (INVOICE)' },
      { name: 'TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書明細ID' },
      { name: 'TAX_CLASSIFICATION_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: '税分類コード (JP_OUT_10/8)' },
      { name: 'LINE_AMT', type: 'NUMBER', role: 'amount', desc: '対象明細金額' },
      { name: 'INTERNAL_ORGANIZATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '内部組織ID (BU)' }
    ]
  },
  {
    id: 'ZX_LINES', name: 'ZX_LINES', jpName: '税計算明細 (10%/8%)',
    domain: 'AR_TRX_RECEIPT', pk: ['TAX_LINE_ID'], fks: ['TRX_ID', 'TRX_LINE_ID', 'TAX_RATE_ID'],
    pos: { x: 636, y: 640, w: 208, h: 56 },
    description: 'Fusion Taxエンジンが算出した詳細税額 (明細1: 10% 20,000円 / 明細2: 8% 8,000円)。',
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
      { name: 'TAXABLE_AMT', type: 'NUMBER', role: 'amount', desc: '課税対象額' },
      { name: 'TAX_AMT', type: 'NUMBER', role: 'amount', desc: '算出税額' },
      { name: 'LINE_AMT', type: 'NUMBER', role: 'amount', desc: '明細金額' },
      { name: 'TRX_NUMBER', type: 'VARCHAR2(150)', role: 'normal', desc: '請求書番号' },
      { name: 'TRX_DATE', type: 'DATE', role: 'normal', desc: '請求日' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' },
      { name: 'INTERNAL_ORGANIZATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '内部組織ID (BU)' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' }
    ]
  },
  {
    id: 'RA_CUST_TRX_LINE_GL_DIST_ALL', name: 'RA_CUST_TRX_LINE_GL_DIST_ALL', jpName: 'AR請求書会計配賦 (5行)',
    domain: 'AR_TRX_RECEIPT', pk: ['CUST_TRX_LINE_GL_DIST_ID'], fks: ['CUSTOMER_TRX_ID', 'CUSTOMER_TRX_LINE_ID', 'CODE_COMBINATION_ID', 'EVENT_ID'],
    pos: { x: 416, y: 714, w: 428, h: 58 },
    description: 'REC(売掛金328,000)、REV(売上200,000/100,000)、TAX(仮受消費税20,000/8,000)の5配賦行。Step 4で確定(EVENT_ID=80003)。',
    columns: [
      { name: 'CUST_TRX_LINE_GL_DIST_ID', type: 'NUMBER(18)', role: 'pk', desc: 'AR配賦ID' },
      { name: 'CUSTOMER_TRX_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書ヘッダID' },
      { name: 'CUSTOMER_TRX_LINE_ID', type: 'NUMBER(18)', role: 'fk', desc: '請求書明細ID (RECはNULL)' },
      { name: 'ACCOUNT_CLASS', type: 'VARCHAR2(20)', role: 'flag', desc: '勘定クラス (REC/REV/TAX)' },
      { name: 'ACCOUNT_SET_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '勘定セットフラグ (Y→N)' },
      { name: 'AMOUNT', type: 'NUMBER', role: 'amount', desc: '取引通貨金額' },
      { name: 'ACCTD_AMOUNT', type: 'NUMBER', role: 'amount', desc: '機能通貨金額' },
      { name: 'PERCENT', type: 'NUMBER', role: 'normal', desc: '配賦率 (%)' },
      { name: 'CODE_COMBINATION_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定CCID' },
      { name: 'GL_DATE', type: 'DATE', role: 'normal', desc: 'GL計上日' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: 'SLAイベントID (NULL→80003)' },
      { name: 'POSTING_CONTROL_ID', type: 'NUMBER(18)', role: 'flag', desc: '転記制御ID (-3→9001)' },
      { name: 'GL_POSTED_DATE', type: 'DATE', role: 'normal', desc: 'GL会計済日' },
      { name: 'LATEST_REC_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '最新RECフラグ (NULL→Y)' },
      { name: 'ORG_ID', type: 'NUMBER(18)', role: 'fk', desc: 'BU ID' },
      { name: 'SET_OF_BOOKS_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },

  // === E. SLA (Subledger Accounting) (5) ===
  {
    id: 'XLA_TRANSACTION_ENTITIES', name: 'XLA_TRANSACTION_ENTITIES', jpName: 'SLAエンティティ (RECEIPTS / TRANSACTIONS)',
    domain: 'SLA_XLA', pk: ['ENTITY_ID'], fks: ['LEGAL_ENTITY_ID', 'SOURCE_ID_INT_1', 'LEDGER_ID'],
    pos: { x: 898, y: 90, w: 284, h: 74 },
    description: 'SLA上の取引エンティティ。RECEIPTS(入金60001)とTRANSACTIONS(請求50001)をSOURCE_ID_INT_1で識別。',
    columns: [
      { name: 'ENTITY_ID', type: 'NUMBER(18)', role: 'pk', desc: 'SLAエンティティID' },
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'normal', desc: 'アプリID (222=AR)' },
      { name: 'LEGAL_ENTITY_ID', type: 'NUMBER(18)', role: 'fk', desc: '法的エンティティID' },
      { name: 'ENTITY_CODE', type: 'VARCHAR2(30)', role: 'flag', desc: 'エンティティ種別' },
      { name: 'SOURCE_ID_INT_1', type: 'NUMBER(38)', role: 'fk', desc: '元取引主キー (RCPT_ID/TRX_ID)' },
      { name: 'TRANSACTION_NUMBER', type: 'VARCHAR2(240)', role: 'normal', desc: '取引番号' },
      { name: 'LEDGER_ID', type: 'NUMBER(18)', role: 'fk', desc: '元帳ID' }
    ]
  },
  {
    id: 'XLA_EVENTS', name: 'XLA_EVENTS', jpName: 'SLA会計イベント (5イベント U→P)',
    domain: 'SLA_XLA', pk: ['EVENT_ID'], fks: ['ENTITY_ID'],
    pos: { x: 898, y: 240, w: 284, h: 74 },
    description: '80001(不明入金) / 80002(前受活動) / 80003(請求確定) / 80004(前受取消) / 80005(債権消込) の5イベントを保持。Step 7で U→P。',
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
    id: 'XLA_AE_HEADERS', name: 'XLA_AE_HEADERS', jpName: 'SLA補助元帳仕訳ヘッダ (5件)',
    domain: 'SLA_XLA', pk: ['AE_HEADER_ID'], fks: ['LEDGER_ID', 'ENTITY_ID', 'EVENT_ID'],
    pos: { x: 898, y: 395, w: 284, h: 74 },
    description: 'Step 7 Create Accountingで生成される5件の仕訳ヘッダ。Step 8 GL転送時に GL_TRANSFER_STATUS_CODE が N→Y に更新。',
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
    id: 'XLA_AE_LINES', name: 'XLA_AE_LINES', jpName: 'SLA補助元帳仕訳明細 (15行)',
    domain: 'SLA_XLA', pk: ['AE_HEADER_ID', 'AE_LINE_NUM', 'APPLICATION_ID'], fks: ['AE_HEADER_ID', 'CODE_COMBINATION_ID', 'GL_SL_LINK_ID', 'PARTY_ID', 'PARTY_SITE_ID'],
    pos: { x: 898, y: 555, w: 284, h: 74 },
    description: '不明入金・前受活動・請求・前受取消・債権消込の全15仕訳明細 (総計 1,968,000円)。GL_SL_LINK_ID でGLと連携。',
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
    id: 'XLA_DISTRIBUTION_LINKS', name: 'XLA_DISTRIBUTION_LINKS', jpName: 'SLA配賦リンク (監査証跡 15行)',
    domain: 'SLA_XLA', pk: ['APPLICATION_ID', 'AE_HEADER_ID', 'AE_LINE_NUM', 'SOURCE_DISTRIBUTION_TYPE', 'SOURCE_DISTRIBUTION_ID_NUM_1'], fks: ['EVENT_ID', 'AE_HEADER_ID', 'SOURCE_DISTRIBUTION_ID_NUM_1'],
    pos: { x: 898, y: 720, w: 284, h: 74 },
    description: 'SLA仕訳15明細と AR_DISTRIBUTIONS_ALL (10行) / RA_CUST_TRX_LINE_GL_DIST_ALL (5行) を完全に結びつける監査証跡。',
    columns: [
      { name: 'APPLICATION_ID', type: 'NUMBER(18)', role: 'pk', desc: 'アプリID (222)' },
      { name: 'EVENT_ID', type: 'NUMBER(18)', role: 'fk', desc: '会計イベントID' },
      { name: 'AE_HEADER_ID', type: 'NUMBER(18)', role: 'pk', desc: '補助元帳仕訳ヘッダID' },
      { name: 'AE_LINE_NUM', type: 'NUMBER(18)', role: 'pk', desc: '仕訳明細番号' },
      { name: 'SOURCE_DISTRIBUTION_TYPE', type: 'VARCHAR2(30)', role: 'pk', desc: '配賦ソースタイプ' },
      { name: 'SOURCE_DISTRIBUTION_ID_NUM_1', type: 'NUMBER(38)', role: 'pk', desc: '元配賦PK ID' },
      { name: 'APPLIED_TO_SOURCE_ID_NUM_1', type: 'NUMBER(18)', role: 'fk', desc: '消込先請求ID (Step6)' },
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
    id: 'GL_INTERFACE', name: 'GL_INTERFACE', jpName: 'GL仕訳インタフェース (15行)',
    domain: 'GL_LEDGER', pk: ['GROUP_ID', 'GL_SL_LINK_ID'], fks: ['LEDGER_ID', 'CODE_COMBINATION_ID', 'GL_SL_LINK_ID'],
    pos: { x: 1238, y: 75, w: 284, h: 68 },
    description: 'SLAから転送された15明細を受け取り、Journal ImportでGL仕訳へ変換（STATUS=PROCESSED）。',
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
    pos: { x: 1238, y: 210, w: 284, h: 68 },
    description: 'GL仕訳バッチ (95051)。Post Journals完了後の STATUS=P、借貸合計 1,968,000円。',
    columns: [
      { name: 'JE_BATCH_ID', type: 'NUMBER(18)', role: 'pk', desc: '仕訳バッチID' },
      { name: 'NAME', type: 'VARCHAR2(100)', role: 'normal', desc: 'バッチ名' },
      { name: 'STATUS', type: 'VARCHAR2(1)', role: 'flag', desc: '転記ステータス (P)' },
      { name: 'DEFAULT_PERIOD_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: 'デフォルト会計期間' },
      { name: 'POSTED_DATE', type: 'DATE', role: 'normal', desc: '転記日' },
      { name: 'RUNNING_TOTAL_DR', type: 'NUMBER', role: 'amount', desc: 'バッチ借方合計 (1,968,000)' },
      { name: 'RUNNING_TOTAL_CR', type: 'NUMBER', role: 'amount', desc: 'バッチ貸方合計 (1,968,000)' },
      { name: 'CHART_OF_ACCOUNTS_ID', type: 'NUMBER(18)', role: 'fk', desc: '勘定体系ID (101)' },
      { name: 'PERIOD_SET_NAME', type: 'VARCHAR2(15)', role: 'normal', desc: '会計カレンダ' },
      { name: 'ACCOUNTED_PERIOD_TYPE', type: 'VARCHAR2(15)', role: 'normal', desc: '期間タイプ' },
      { name: 'ACTUAL_FLAG', type: 'VARCHAR2(1)', role: 'flag', desc: '実績フラグ (A)' }
    ]
  },
  {
    id: 'GL_JE_HEADERS', name: 'GL_JE_HEADERS', jpName: 'GL仕訳ヘッダ (2伝票)',
    domain: 'GL_LEDGER', pk: ['JE_HEADER_ID'], fks: ['JE_BATCH_ID', 'LEDGER_ID'],
    pos: { x: 1238, y: 345, w: 284, h: 68 },
    description: 'Sales Invoices (328,000円) と Receipts (1,640,000円: 不明/前受/取消/消込) の2伝票ヘッダ (STATUS=P)。',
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
    id: 'GL_JE_LINES', name: 'GL_JE_LINES', jpName: 'GL仕訳明細 (15行)',
    domain: 'GL_LEDGER', pk: ['JE_HEADER_ID', 'JE_LINE_NUM'], fks: ['JE_HEADER_ID', 'LEDGER_ID', 'CODE_COMBINATION_ID'],
    pos: { x: 1238, y: 485, w: 284, h: 68 },
    description: '総勘定元帳の全15本の仕訳明細行 (STATUS=P)。各CCIDの GL_BALANCES へ集計される。',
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
    id: 'GL_IMPORT_REFERENCES', name: 'GL_IMPORT_REFERENCES', jpName: 'GL仕訳インポート参照 (15行)',
    domain: 'GL_LEDGER', pk: ['JE_HEADER_ID', 'JE_LINE_NUM', 'GL_SL_LINK_ID'], fks: ['JE_BATCH_ID', 'JE_HEADER_ID', 'GL_SL_LINK_ID'],
    pos: { x: 1238, y: 625, w: 284, h: 68 },
    description: 'GL明細とSLA明細を GL_SL_LINK_ID (85001〜85015) で1対1に結び、GLからの完全ドリルスルーを実現。',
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
    id: 'GL_BALANCES', name: 'GL_BALANCES', jpName: 'GL総勘定元帳残高 (9勘定)',
    domain: 'GL_LEDGER', pk: ['LEDGER_ID', 'CODE_COMBINATION_ID', 'CURRENCY_CODE', 'PERIOD_NAME', 'ACTUAL_FLAG'], fks: ['LEDGER_ID', 'CODE_COMBINATION_ID'],
    pos: { x: 1238, y: 770, w: 284, h: 72 },
    description: '全9勘定の試算表残高。不明入金(2008)・仮受金(2009)・前受金(2010)・売掛金(3001)は全額消込で残高0、預金+32.8万/売上+30万/仮受税+2.8万が確定。',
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
  { from: 'RA_TERMS_B', to: 'RA_TERMS_TL', join: 'RTB.TERM_ID = RTT.TERM_ID', label: '条件ヘッダ→翻訳' },
  { from: 'RA_TERMS_B', to: 'RA_TERMS_LINES', join: 'RTB.TERM_ID = RTL.TERM_ID', label: '条件ヘッダ→明細' },
  { from: 'ZX_REGIMES_B', to: 'ZX_TAXES_B', join: 'ZXRG.TAX_REGIME_CODE = ZXT.TAX_REGIME_CODE', label: '税制度→税金' },
  { from: 'ZX_TAXES_B', to: 'ZX_STATUS_B', join: 'ZXT.TAX = ZXS.TAX', label: '税金→ステータス' },
  { from: 'ZX_STATUS_B', to: 'ZX_RATES_B', join: 'ZXS.TAX_STATUS_CODE = ZXR.TAX_STATUS_CODE', label: 'ステータス→税率' },
  { from: 'CE_BANK_ACCOUNTS', to: 'CE_BANK_ACCT_USES_ALL', join: 'CBA.BANK_ACCOUNT_ID = CBAU.BANK_ACCOUNT_ID', label: '銀行口座→BU利用' },
  { from: 'AR_RECEIPT_CLASSES', to: 'AR_RECEIPT_METHODS', join: 'ARC.RECEIPT_CLASS_ID = ARM.RECEIPT_CLASS_ID', label: '入金クラス→方法' },
  { from: 'AR_RECEIPT_METHODS', to: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', join: 'ARM.RECEIPT_METHOD_ID = ARMA.RECEIPT_METHOD_ID', label: '入金方法→勘定' },
  { from: 'CE_BANK_ACCT_USES_ALL', to: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', join: 'CBAU.BANK_ACCT_USE_ID = ARMA.REMIT_BANK_ACCT_USE_ID', label: '銀行利用→入金勘定' },
  { from: 'CE_BANK_ACCOUNTS', to: 'CE_STATEMENT_HEADERS', join: 'CBA.BANK_ACCOUNT_ID = CSH.BANK_ACCOUNT_ID', label: '銀行口座→取引明細' },
  { from: 'CE_STATEMENT_HEADERS', to: 'CE_STATEMENT_LINES', join: 'CSH.STATEMENT_HEADER_ID = CSL.STATEMENT_HEADER_ID', label: '明細ヘッダ→着金行' },
  { from: 'CE_STATEMENT_LINES', to: 'AR_CASH_RECEIPTS_ALL', join: '銀行明細消込 (AMOUNT=328,000) → 不明入金登録', label: '銀行着金→不明入金' },
  { from: 'AR_BATCHES_ALL', to: 'AR_CASH_RECEIPT_HISTORY_ALL', join: 'AB.BATCH_ID = ACRH.BATCH_ID', label: '入金バッチ→履歴' },
  { from: 'AR_RECEIPT_METHODS', to: 'AR_CASH_RECEIPTS_ALL', join: 'ARM.RECEIPT_METHOD_ID = ACR.RECEIPT_METHOD_ID', label: '入金方法→入金' },
  { from: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', to: 'AR_CASH_RECEIPTS_ALL', join: 'ARMA.UNIDENTIFIED_CCID / UNAPPLIED_CCID 参照', label: 'UNID/UNAPP勘定参照' },
  { from: 'HZ_CUST_ACCOUNTS', to: 'AR_CASH_RECEIPTS_ALL', join: 'HCA.CUST_ACCOUNT_ID = ACR.PAY_FROM_CUSTOMER', label: '顧客特定→入金更新' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_CASH_RECEIPT_HISTORY_ALL', join: 'ACR.CASH_RECEIPT_ID = ACRH.CASH_RECEIPT_ID', label: '入金→履歴(CRH)' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', join: 'ACR.CASH_RECEIPT_ID = APS.CASH_RECEIPT_ID', label: '入金→支払予定(PMT)' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'ACR.CASH_RECEIPT_ID = ARA.CASH_RECEIPT_ID', label: '入金→消込履歴(RA)' },
  { from: 'AR_RECEIVABLES_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'ARTX.RECEIVABLES_TRX_ID = ARA.RECEIVABLES_TRX_ID', label: '前受金活動→活動消込' },
  { from: 'AR_CASH_RECEIPT_HISTORY_ALL', to: 'AR_DISTRIBUTIONS_ALL', join: "ACRH.CASH_RECEIPT_HISTORY_ID = ARD.SOURCE_ID AND ARD.SOURCE_TABLE='CRH'", label: 'CRH→AR配賦' },
  { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', join: "ARA.RECEIVABLE_APPLICATION_ID = ARD.SOURCE_ID AND ARD.SOURCE_TABLE='RA'", label: 'RA→AR配賦' },
  { from: 'HZ_CUST_ACCOUNTS', to: 'RA_CUSTOMER_TRX_ALL', join: 'HCA.CUST_ACCOUNT_ID = RCT.BILL_TO_CUSTOMER_ID', label: '顧客→請求ヘッダ' },
  { from: 'RA_CUST_TRX_TYPES_ALL', to: 'RA_CUSTOMER_TRX_ALL', join: 'RCTT.CUST_TRX_TYPE_SEQ_ID = RCT.CUST_TRX_TYPE_SEQ_ID', label: '取引タイプ→請求' },
  { from: 'RA_BATCH_SOURCES_ALL', to: 'RA_CUSTOMER_TRX_ALL', join: 'RBS.BATCH_SOURCE_SEQ_ID = RCT.BATCH_SOURCE_SEQ_ID', label: 'ソース→請求' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUSTOMER_TRX_LINES_ALL', join: 'RCT.CUSTOMER_TRX_ID = RCTL.CUSTOMER_TRX_ID', label: '請求ヘッダ→明細' },
  { from: 'AR_MEMO_LINES_ALL_B', to: 'RA_CUSTOMER_TRX_LINES_ALL', join: 'AML.MEMO_LINE_SEQ_ID = RCTL.MEMO_LINE_SEQ_ID', label: '標準メモ→明細' },
  { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES_DET_FACTORS', join: 'RCTL.CUSTOMER_TRX_LINE_ID = ZLDF.TRX_LINE_ID', label: '請求明細→税ファクタ' },
  { from: 'ZX_LINES_DET_FACTORS', to: 'ZX_LINES', join: 'ZLDF.TRX_LINE_ID = ZXL.TRX_LINE_ID', label: '税ファクタ→税計算' },
  { from: 'ZX_RATES_B', to: 'ZX_LINES', join: 'ZXR.TAX_RATE_ID = ZXL.TAX_RATE_ID', label: '税率(10%/8%)→税明細' },
  { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES', join: 'RCTL.TAX_LINE_ID = ZXL.TAX_LINE_ID', label: '請求明細↔税明細' },
  { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', join: 'RCTL.CUSTOMER_TRX_LINE_ID = DIST.CUSTOMER_TRX_LINE_ID', label: '請求明細→会計配賦' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', join: 'RCT.CUSTOMER_TRX_ID = APS.CUSTOMER_TRX_ID', label: '請求確定→支払予定(INV)' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'RCT.CUSTOMER_TRX_ID = ARA.APPLIED_CUSTOMER_TRX_ID', label: '債権←消込充当' },
  { from: 'AR_PAYMENT_SCHEDULES_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', join: 'APS.PAYMENT_SCHEDULE_ID = ARA.APPLIED_PAYMENT_SCHEDULE_ID', label: '請求予定←充当消込' },
  { from: 'AR_CASH_RECEIPTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', join: "ACR.CASH_RECEIPT_ID = XTE.SOURCE_ID_INT_1 AND XTE.ENTITY_CODE='RECEIPTS'", label: '入金→SLAエンティティ' },
  { from: 'RA_CUSTOMER_TRX_ALL', to: 'XLA_TRANSACTION_ENTITIES', join: "RCT.CUSTOMER_TRX_ID = XTE.SOURCE_ID_INT_1 AND XTE.ENTITY_CODE='TRANSACTIONS'", label: '請求→SLAエンティティ' },
  { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', join: 'XTE.ENTITY_ID = XE.ENTITY_ID', label: 'エンティティ→イベント' },
  { from: 'XLA_EVENTS', to: 'XLA_AE_HEADERS', join: 'XE.EVENT_ID = XAH.EVENT_ID', label: 'イベント→SLA仕訳ヘッダ' },
  { from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', join: 'XAH.AE_HEADER_ID = XAL.AE_HEADER_ID', label: 'SLAヘッダ→明細' },
  { from: 'XLA_AE_LINES', to: 'XLA_DISTRIBUTION_LINKS', join: 'XAL.AE_HEADER_ID = XDL.AE_HEADER_ID AND XAL.AE_LINE_NUM = XDL.AE_LINE_NUM', label: 'SLA明細→配賦リンク' },
  { from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_DISTRIBUTION_LINKS', join: "ARD.LINE_ID = XDL.SOURCE_DISTRIBUTION_ID_NUM_1 AND XDL.SOURCE_DISTRIBUTION_TYPE='AR_DISTRIBUTIONS_ALL'", label: 'AR配賦→XDL' },
  { from: 'RA_CUST_TRX_LINE_GL_DIST_ALL', to: 'XLA_DISTRIBUTION_LINKS', join: "DIST.CUST_TRX_LINE_GL_DIST_ID = XDL.SOURCE_DISTRIBUTION_ID_NUM_1 AND XDL.SOURCE_DISTRIBUTION_TYPE='RA_CUST_TRX_LINE_GL_DIST_ALL'", label: '請求配賦→XDL' },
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
    { createdAtStep: 0, data: { PARTY_ID: 10002, PARTY_NUMBER: 'P-10002', PARTY_NAME: '株式会社東都リテールソリューションズ', PARTY_TYPE: 'ORGANIZATION', STATUS: 'A' } }
  ],
  HZ_LOCATIONS: [
    { createdAtStep: 0, data: { LOCATION_ID: 10402, ADDRESS1: '港区芝公園2-6-15', CITY: '港区', STATE: '東京都', POSTAL_CODE: '105-0011', COUNTRY: 'JP' } }
  ],
  HZ_PARTY_SITES: [
    { createdAtStep: 0, data: { PARTY_SITE_ID: 10502, PARTY_ID: 10002, LOCATION_ID: 10402, PARTY_SITE_NUMBER: 'PS-10502', STATUS: 'A', IDENTIFYING_ADDRESS_FLAG: 'Y' } }
  ],
  HZ_CUST_ACCOUNTS: [
    { createdAtStep: 0, data: { CUST_ACCOUNT_ID: 11002, PARTY_ID: 10002, ACCOUNT_NUMBER: 'CUST-11002', ACCOUNT_NAME: '東都リテール売掛口座', STATUS: 'A', CUSTOMER_TYPE: 'R' } }
  ],
  HZ_CUST_ACCT_SITES_ALL: [
    { createdAtStep: 0, data: { CUST_ACCT_SITE_ID: 12002, CUST_ACCOUNT_ID: 11002, PARTY_SITE_ID: 10502, SET_ID: 501, STATUS: 'A', BILL_TO_FLAG: 'P', SHIP_TO_FLAG: 'P' } }
  ],
  HZ_CUST_SITE_USES_ALL: [
    { createdAtStep: 0, data: { SITE_USE_ID: 13002, CUST_ACCT_SITE_ID: 12002, SITE_USE_CODE: 'BILL_TO', PRIMARY_FLAG: 'Y', STATUS: 'A', LOCATION: 'TOKYO-MINATO-BILL', SET_ID: 501 } }
  ],
  AR_SYSTEM_PARAMETERS_ALL: [
    { createdAtStep: 0, data: { ORG_ID: 401, SET_OF_BOOKS_ID: 3001, ACCOUNTING_METHOD: 'ACCRUAL', DEFAULT_COUNTRY: 'JP', PAYMENT_APPLICATION_RULE: 'H' } }
  ],
  RA_BATCH_SOURCES_ALL: [
    { createdAtStep: 0, data: { BATCH_SOURCE_SEQ_ID: 20001, BATCH_SOURCE_ID: 1001, SET_ID: 501, NAME: 'MANUAL_SOURCE', BATCH_SOURCE_TYPE: 'INV', STATUS: 'A', AUTO_TRX_NUMBERING_FLAG: 'Y' } }
  ],
  RA_CUST_TRX_TYPES_ALL: [
    { createdAtStep: 0, data: { CUST_TRX_TYPE_SEQ_ID: 21001, CUST_TRX_TYPE_ID: 2001, SET_ID: 501, NAME: '国内標準請求書', TYPE: 'INV', ACCOUNTING_AFFECT_FLAG: 'Y', POST_TO_GL: 'Y', TAX_CALCULATION_FLAG: 'Y', GL_ID_REC: 3001, GL_ID_REV: 4001, GL_ID_TAX: 2001 } }
  ],
  AR_MEMO_LINES_ALL_B: [
    { createdAtStep: 0, data: { MEMO_LINE_SEQ_ID: 23001, MEMO_LINE_ID: 301, SET_ID: 501, LINE_TYPE: 'LINE', UOM_CODE: 'EA', UNIT_STD_PRICE: 200000, GL_ID_REV: 4001, TAX_PRODUCT_CATEGORY: 'STD_10' } },
    { createdAtStep: 0, data: { MEMO_LINE_SEQ_ID: 23002, MEMO_LINE_ID: 302, SET_ID: 501, LINE_TYPE: 'LINE', UOM_CODE: 'SET', UNIT_STD_PRICE: 100000, GL_ID_REV: 4002, TAX_PRODUCT_CATEGORY: 'RED_8' } }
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
  AR_RECEIPT_CLASSES: [
    { createdAtStep: 0, data: { RECEIPT_CLASS_ID: 25001, NAME: '銀行振込入金クラス', CREATION_METHOD_CODE: 'MANUAL', CONFIRM_FLAG: 'N', REMIT_FLAG: 'N', CLEAR_FLAG: 'N', REMIT_METHOD_CODE: 'NO_REMITTANCE' } }
  ],
  AR_RECEIPT_METHODS: [
    { createdAtStep: 0, data: { RECEIPT_METHOD_ID: 26001, RECEIPT_CLASS_ID: 25001, NAME: '銀行振込(即時決済)', PAYMENT_CHANNEL_CODE: 'BANK_ACCT_XFER', START_DATE: '2020-04-01' } }
  ],
  CE_BANK_ACCOUNTS: [
    { createdAtStep: 0, data: { BANK_ACCOUNT_ID: 27001, BANK_ACCOUNT_NAME: 'みずほ銀行東京営業部_普通', BANK_ACCOUNT_NUM: '1234567', CURRENCY_CODE: 'JPY', ACCOUNT_OWNER_ORG_ID: 201, CASH_CLEARING_CCID: 1001, ASSET_CODE_COMBINATION_ID: 1001 } }
  ],
  CE_BANK_ACCT_USES_ALL: [
    { createdAtStep: 0, data: { BANK_ACCT_USE_ID: 28001, BANK_ACCOUNT_ID: 27001, ORG_ID: 401, LEGAL_ENTITY_ID: 201, AR_USE_ENABLE_FLAG: 'Y', AP_USE_ENABLE_FLAG: 'Y', PRIMARY_FLAG: 'Y' } }
  ],
  AR_RECEIPT_METHOD_ACCOUNTS_ALL: [
    { createdAtStep: 0, data: { RECEIPT_METHOD_ID: 26001, REMIT_BANK_ACCT_USE_ID: 28001, ORG_ID: 401, CASH_CCID: 1001, UNIDENTIFIED_CCID: 2008, UNAPPLIED_CCID: 2009, ON_ACCOUNT_CCID: 2009, REMITTANCE_CCID: 1001 } }
  ],
  AR_RECEIVABLES_TRX_ALL: [
    { createdAtStep: 0, data: { RECEIVABLES_TRX_ID: 29001, ORG_ID: 401, SET_ID: 501, NAME: '前受金（売掛/未収入金活動）', DESCRIPTION: '不明入金特定後の前受金一時振替および請求書到着後の消込取消対象活動', TYPE: 'WRITEOFF', STATUS: 'A', GL_ACCOUNT_SOURCE: 'ACTIVITY_GL_ACCOUNT', TAX_CODE_SOURCE: 'NONE', CODE_COMBINATION_ID: 2010 } }
  ],

  // === D. 銀行明細・不明入金・前受活動・請求・消込 ===
  CE_STATEMENT_HEADERS: [
    {
      createdAtStep: 1,
      data: { STATEMENT_HEADER_ID: 71001, BANK_ACCOUNT_ID: 27001, STATEMENT_NUMBER: 'STMT-20261105', STATEMENT_DATE: '2026-11-05', CURRENCY_CODE: 'JPY', RECON_STATUS_CODE: 'COMPLETE', STATEMENT_ENTRY_TYPE: 'ELECTRONIC' }
    }
  ],
  CE_STATEMENT_LINES: [
    {
      createdAtStep: 1,
      data: { STATEMENT_LINE_ID: 71101, STATEMENT_HEADER_ID: 71001, LINE_NUMBER: 1, TRX_TYPE: 'CREDIT', FLOW_INDICATOR: 'CRDT', AMOUNT: 328000, CURRENCY_CODE: 'JPY', BOOKING_DATE: '2026-11-05', COUNTERPARTY_NAME: 'ｶ)ﾄｳﾄﾘﾃｰﾙｿﾘｭｰ', ADDENDA_TXT: 'ﾁｮｳｶﾞｸﾏｴｳｹ ﾌﾒｲﾆｭｳｷﾝ', RECON_STATUS: 'RECONCILED' }
    }
  ],
  AR_BATCHES_ALL: [
    {
      createdAtStep: 1,
      data: { BATCH_ID: 60501, ORG_ID: 401, SET_OF_BOOKS_ID: 3001, NAME: 'UNID_20261105', TYPE: 'MANUAL', STATUS: 'CL', BATCH_DATE: '2026-11-05', GL_DATE: '2026-11-05', CURRENCY_CODE: 'JPY', CONTROL_COUNT: 1, CONTROL_AMOUNT: 328000, RECEIPT_CLASS_ID: 25001, RECEIPT_METHOD_ID: 26001, REMIT_BANK_ACCT_USE_ID: 28001 }
    }
  ],
  AR_CASH_RECEIPTS_ALL: [
    {
      createdAtStep: 1,
      data: {
        CASH_RECEIPT_ID: 60001, RECEIPT_NUMBER: 'RCPT-2026-0051', RECEIPT_DATE: '2026-11-05',
        AMOUNT: 328000, CURRENCY_CODE: 'JPY', TYPE: 'CASH', STATUS: 'UNID',
        PAY_FROM_CUSTOMER: null, CUSTOMER_SITE_USE_ID: null,
        RECEIPT_METHOD_ID: 26001, REMIT_BANK_ACCT_USE_ID: 28001,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001, LEGAL_ENTITY_ID: 201
      },
      updates: {
        2: { PAY_FROM_CUSTOMER: 11002, CUSTOMER_SITE_USE_ID: 13002, STATUS: 'APP' },
        5: { STATUS: 'UNAPP' },
        6: { STATUS: 'APP' }
      }
    }
  ],
  AR_CASH_RECEIPT_HISTORY_ALL: [
    {
      createdAtStep: 1,
      data: {
        CASH_RECEIPT_HISTORY_ID: 61001, CASH_RECEIPT_ID: 60001, BATCH_ID: 60501, STATUS: 'CLEARED',
        TRX_DATE: '2026-11-05', GL_DATE: '2026-11-05', AMOUNT: 328000, ACCTD_AMOUNT: 328000,
        ACCOUNT_CODE_COMBINATION_ID: 1001, CURRENT_RECORD_FLAG: 'Y', POSTABLE_FLAG: 'Y',
        EVENT_ID: 80001, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, ORG_ID: 401
      },
      updates: {
        7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' }
      }
    }
  ],
  AR_RECEIVABLE_APPLICATIONS_ALL: [
    // Step 1: 不明入金 (UNID +328,000)
    {
      createdAtStep: 1,
      data: {
        RECEIVABLE_APPLICATION_ID: 62001, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNID', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.0',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-05', GL_DATE: '2026-11-05', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2008, DISPLAY: 'N', EVENT_ID: 80001, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    // Step 2: 顧客特定による UNID取消(-328,000) -> UNAPP(+328,000) -> UNAPP取消(-328,000) -> ACTIVITY前受金消込(+328,000)
    {
      createdAtStep: 2,
      data: {
        RECEIVABLE_APPLICATION_ID: 62002, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNID', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.2',
        AMOUNT_APPLIED: -328000, ACCTD_AMOUNT_APPLIED_FROM: -328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-10', GL_DATE: '2026-11-10', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2008, DISPLAY: 'N', EVENT_ID: 80002, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 2,
      data: {
        RECEIVABLE_APPLICATION_ID: 62003, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.0',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-10', GL_DATE: '2026-11-10', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80002, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 2,
      data: {
        RECEIVABLE_APPLICATION_ID: 62004, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.2',
        AMOUNT_APPLIED: -328000, ACCTD_AMOUNT_APPLIED_FROM: -328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-10', GL_DATE: '2026-11-10', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80002, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 2,
      data: {
        RECEIVABLE_APPLICATION_ID: 62005, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: 29001, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: -3,
        STATUS: 'ACTIVITY', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.1',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: 328000,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-10', GL_DATE: '2026-11-10', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2010, DISPLAY: 'Y', EVENT_ID: 80002, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: {
        5: { DISPLAY: 'N', REVERSAL_GL_DATE: '2026-11-22' },
        7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' }
      }
    },
    // Step 5: 前受金の消込を取消 (ACTIVITY -328,000 + UNAPP +328,000)
    {
      createdAtStep: 5,
      data: {
        RECEIVABLE_APPLICATION_ID: 62006, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: 29001, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: -3,
        STATUS: 'ACTIVITY', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.2',
        AMOUNT_APPLIED: -328000, ACCTD_AMOUNT_APPLIED_FROM: -328000, ACCTD_AMOUNT_APPLIED_TO: -328000,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-22', GL_DATE: '2026-11-22', REVERSAL_GL_DATE: '2026-11-22',
        CODE_COMBINATION_ID: 2010, DISPLAY: 'N', EVENT_ID: 80004, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 5,
      data: {
        RECEIVABLE_APPLICATION_ID: 62007, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.0',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-22', GL_DATE: '2026-11-22', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80004, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    // Step 6: 登録された債権 INV-2026-0051 へ消込 (UNAPP -328,000 + APP +328,000)
    {
      createdAtStep: 6,
      data: {
        RECEIVABLE_APPLICATION_ID: 62008, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: null, APPLIED_PAYMENT_SCHEDULE_ID: null,
        STATUS: 'UNAPP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.2',
        AMOUNT_APPLIED: -328000, ACCTD_AMOUNT_APPLIED_FROM: -328000, ACCTD_AMOUNT_APPLIED_TO: null,
        LINE_APPLIED: null, TAX_APPLIED: null, APPLY_DATE: '2026-11-22', GL_DATE: '2026-11-22', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 2009, DISPLAY: 'N', EVENT_ID: 80005, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 6,
      data: {
        RECEIVABLE_APPLICATION_ID: 62009, CASH_RECEIPT_ID: 60001, CASH_RECEIPT_HISTORY_ID: 61001,
        PAYMENT_SCHEDULE_ID: 55001, RECEIVABLES_TRX_ID: null, APPLIED_CUSTOMER_TRX_ID: 50001, APPLIED_PAYMENT_SCHEDULE_ID: 55002,
        STATUS: 'APP', APPLICATION_TYPE: 'CASH', APPLICATION_RULE: '60.1',
        AMOUNT_APPLIED: 328000, ACCTD_AMOUNT_APPLIED_FROM: 328000, ACCTD_AMOUNT_APPLIED_TO: 328000,
        LINE_APPLIED: 300000, TAX_APPLIED: 28000, APPLY_DATE: '2026-11-22', GL_DATE: '2026-11-22', REVERSAL_GL_DATE: null,
        CODE_COMBINATION_ID: 3001, DISPLAY: 'Y', EVENT_ID: 80005, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      },
      updates: { 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    }
  ],
  AR_DISTRIBUTIONS_ALL: [
    // Step 1: DR 普通預金 328,000 / CR 不明入金 328,000
    { createdAtStep: 1, data: { LINE_ID: 63001, SOURCE_ID: 61001, SOURCE_TABLE: 'CRH', SOURCE_TYPE: 'CASH', CODE_COMBINATION_ID: 1001, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 1, data: { LINE_ID: 63002, SOURCE_ID: 62001, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNID', CODE_COMBINATION_ID: 2008, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    // Step 2: DR 不明入金 328,000 / CR 仮受金 328,000 & DR 仮受金 328,000 / CR 前受金 328,000
    { createdAtStep: 2, data: { LINE_ID: 63003, SOURCE_ID: 62002, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNID', CODE_COMBINATION_ID: 2008, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 2, data: { LINE_ID: 63004, SOURCE_ID: 62003, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 2, data: { LINE_ID: 63005, SOURCE_ID: 62004, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 2, data: { LINE_ID: 63006, SOURCE_ID: 62005, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'ACTIVITY', CODE_COMBINATION_ID: 2010, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    // Step 5: 前受金取消 DR 前受金 328,000 / CR 仮受金 328,000
    { createdAtStep: 5, data: { LINE_ID: 63007, SOURCE_ID: 62006, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'ACTIVITY', CODE_COMBINATION_ID: 2010, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 5, data: { LINE_ID: 63008, SOURCE_ID: 62007, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    // Step 6: 債権消込 DR 仮受金 328,000 / CR 売掛金 328,000
    { createdAtStep: 6, data: { LINE_ID: 63009, SOURCE_ID: 62008, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'UNAPP', CODE_COMBINATION_ID: 2009, AMOUNT_DR: 328000, AMOUNT_CR: null, ACCTD_AMOUNT_DR: 328000, ACCTD_AMOUNT_CR: null, CURRENCY_CODE: 'JPY', ORG_ID: 401 } },
    { createdAtStep: 6, data: { LINE_ID: 63010, SOURCE_ID: 62009, SOURCE_TABLE: 'RA', SOURCE_TYPE: 'REC', CODE_COMBINATION_ID: 3001, AMOUNT_DR: null, AMOUNT_CR: 328000, ACCTD_AMOUNT_DR: null, ACCTD_AMOUNT_CR: 328000, CURRENCY_CODE: 'JPY', ORG_ID: 401 } }
  ],
  AR_PAYMENT_SCHEDULES_ALL: [
    // 入金支払予定 (PMT: 55001) -> OP(-328k) -> 前受活動消込CL(0) -> 前受取消OP(-328k) -> 請求消込CL(0)
    {
      createdAtStep: 1,
      data: {
        PAYMENT_SCHEDULE_ID: 55001, TRX_NUMBER: 'RCPT-2026-0051', TRX_DATE: '2026-11-05', GL_DATE: '2026-11-05',
        GL_DATE_CLOSED: '4712-12-31', ACTUAL_DATE_CLOSED: '4712-12-31',
        CLASS: 'PMT', STATUS: 'OP', CUSTOMER_ID: null, CUSTOMER_SITE_USE_ID: null,
        CUSTOMER_TRX_ID: null, CASH_RECEIPT_ID: 60001, TERM_ID: null, TERMS_SEQUENCE_NUMBER: 1, DUE_DATE: '2026-11-05',
        INVOICE_CURRENCY_CODE: 'JPY', AMOUNT_DUE_ORIGINAL: -328000, AMOUNT_DUE_REMAINING: -328000,
        AMOUNT_LINE_ITEMS_ORIGINAL: null, AMOUNT_LINE_ITEMS_REMAINING: null,
        TAX_ORIGINAL: null, TAX_REMAINING: null, AMOUNT_APPLIED: 0, ORG_ID: 401
      },
      updates: {
        2: { CUSTOMER_ID: 11002, CUSTOMER_SITE_USE_ID: 13002, GL_DATE_CLOSED: '2026-11-10', ACTUAL_DATE_CLOSED: '2026-11-10', STATUS: 'CL', AMOUNT_DUE_REMAINING: 0, AMOUNT_APPLIED: 328000 },
        5: { GL_DATE_CLOSED: '4712-12-31', ACTUAL_DATE_CLOSED: '4712-12-31', STATUS: 'OP', AMOUNT_DUE_REMAINING: -328000, AMOUNT_APPLIED: 0 },
        6: { GL_DATE_CLOSED: '2026-11-22', ACTUAL_DATE_CLOSED: '2026-11-22', STATUS: 'CL', AMOUNT_DUE_REMAINING: 0, AMOUNT_APPLIED: 328000 }
      }
    },
    // 請求書支払予定 (INV: 55002) -> Step 4 OP(+328k) -> Step 6 CL(0)
    {
      createdAtStep: 4,
      data: {
        PAYMENT_SCHEDULE_ID: 55002, TRX_NUMBER: 'INV-2026-0051', TRX_DATE: '2026-11-20', GL_DATE: '2026-11-20',
        GL_DATE_CLOSED: '4712-12-31', ACTUAL_DATE_CLOSED: '4712-12-31',
        CLASS: 'INV', STATUS: 'OP', CUSTOMER_ID: 11002, CUSTOMER_SITE_USE_ID: 13002,
        CUSTOMER_TRX_ID: 50001, CASH_RECEIPT_ID: null, TERM_ID: 22001, TERMS_SEQUENCE_NUMBER: 1, DUE_DATE: '2026-12-20',
        INVOICE_CURRENCY_CODE: 'JPY', AMOUNT_DUE_ORIGINAL: 328000, AMOUNT_DUE_REMAINING: 328000,
        AMOUNT_LINE_ITEMS_ORIGINAL: 300000, AMOUNT_LINE_ITEMS_REMAINING: 300000,
        TAX_ORIGINAL: 28000, TAX_REMAINING: 28000, AMOUNT_APPLIED: 0, ORG_ID: 401
      },
      updates: {
        6: {
          GL_DATE_CLOSED: '2026-11-22', ACTUAL_DATE_CLOSED: '2026-11-22',
          STATUS: 'CL', AMOUNT_DUE_REMAINING: 0, AMOUNT_LINE_ITEMS_REMAINING: 0,
          TAX_REMAINING: 0, AMOUNT_APPLIED: 328000
        }
      }
    }
  ],
  RA_CUSTOMER_TRX_ALL: [
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_ID: 50001, TRX_NUMBER: 'INV-2026-0051', TRX_DATE: '2026-11-20',
        CUST_TRX_TYPE_SEQ_ID: 21001, BATCH_SOURCE_SEQ_ID: 20001,
        BILL_TO_CUSTOMER_ID: 11002, BILL_TO_SITE_USE_ID: 13002, TERM_ID: 22001,
        INVOICE_CURRENCY_CODE: 'JPY', COMPLETE_FLAG: 'N',
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001, LEGAL_ENTITY_ID: 201
      },
      updates: { 4: { COMPLETE_FLAG: 'Y' } }
    }
  ],
  RA_CUSTOMER_TRX_LINES_ALL: [
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 51001, CUSTOMER_TRX_ID: 50001, LINE_NUMBER: 1, LINE_TYPE: 'LINE',
        DESCRIPTION: 'クラウドPOS端末保守利用料 (標準税率10%)', MEMO_LINE_SEQ_ID: 23001,
        QUANTITY_INVOICED: 1, UNIT_SELLING_PRICE: 200000, EXTENDED_AMOUNT: 200000, REVENUE_AMOUNT: 200000,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_10', VAT_TAX_ID: null, LINK_TO_CUST_TRX_LINE_ID: null, TAX_LINE_ID: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 51002, CUSTOMER_TRX_ID: 50001, LINE_NUMBER: 2, LINE_TYPE: 'LINE',
        DESCRIPTION: '軽減税率対象 飲食料品パッケージ (軽減税率8%)', MEMO_LINE_SEQ_ID: 23002,
        QUANTITY_INVOICED: 1, UNIT_SELLING_PRICE: 100000, EXTENDED_AMOUNT: 100000, REVENUE_AMOUNT: 100000,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_8', VAT_TAX_ID: null, LINK_TO_CUST_TRX_LINE_ID: null, TAX_LINE_ID: null,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 51003, CUSTOMER_TRX_ID: 50001, LINE_NUMBER: 1, LINE_TYPE: 'TAX',
        DESCRIPTION: '消費税 10% (標準税率)', MEMO_LINE_SEQ_ID: null,
        QUANTITY_INVOICED: null, UNIT_SELLING_PRICE: null, EXTENDED_AMOUNT: 20000, REVENUE_AMOUNT: null,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_10', VAT_TAX_ID: 24010, LINK_TO_CUST_TRX_LINE_ID: 51001, TAX_LINE_ID: 70001,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    },
    {
      createdAtStep: 3,
      data: {
        CUSTOMER_TRX_LINE_ID: 51004, CUSTOMER_TRX_ID: 50001, LINE_NUMBER: 1, LINE_TYPE: 'TAX',
        DESCRIPTION: '消費税 8% (軽減税率)', MEMO_LINE_SEQ_ID: null,
        QUANTITY_INVOICED: null, UNIT_SELLING_PRICE: null, EXTENDED_AMOUNT: 8000, REVENUE_AMOUNT: null,
        TAX_CLASSIFICATION_CODE: 'JP_OUT_8', VAT_TAX_ID: 24008, LINK_TO_CUST_TRX_LINE_ID: 51002, TAX_LINE_ID: 70002,
        ORG_ID: 401, SET_OF_BOOKS_ID: 3001
      }
    }
  ],
  ZX_LINES_DET_FACTORS: [
    { createdAtStep: 3, data: { LINES_DET_FACTOR_ID: 69001, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 50001, TRX_LINE_ID: 51001, TAX_CLASSIFICATION_CODE: 'JP_OUT_10', LINE_AMT: 200000, INTERNAL_ORGANIZATION_ID: 401 } },
    { createdAtStep: 3, data: { LINES_DET_FACTOR_ID: 69002, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE', TRX_ID: 50001, TRX_LINE_ID: 51002, TAX_CLASSIFICATION_CODE: 'JP_OUT_8', LINE_AMT: 100000, INTERNAL_ORGANIZATION_ID: 401 } }
  ],
  ZX_LINES: [
    {
      createdAtStep: 3,
      data: {
        TAX_LINE_ID: 70001, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE',
        TRX_ID: 50001, TRX_LINE_ID: 51001, TRX_LEVEL_TYPE: 'LINE', TAX_LINE_NUMBER: 1,
        TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'STANDARD',
        TAX_RATE_ID: 24010, TAX_RATE_CODE: 'JP_OUT_10', TAX_RATE: 10,
        TAXABLE_AMT: 200000, TAX_AMT: 20000, LINE_AMT: 200000,
        TRX_NUMBER: 'INV-2026-0051', TRX_DATE: '2026-11-20',
        LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, LEGAL_ENTITY_ID: 201
      }
    },
    {
      createdAtStep: 3,
      data: {
        TAX_LINE_ID: 70002, APPLICATION_ID: 222, ENTITY_CODE: 'TRANSACTIONS', EVENT_CLASS_CODE: 'INVOICE',
        TRX_ID: 50001, TRX_LINE_ID: 51002, TRX_LEVEL_TYPE: 'LINE', TAX_LINE_NUMBER: 1,
        TAX_REGIME_CODE: 'JP_CONSUMPTION_TAX', TAX: 'JP_CONSUMPTION_TAX', TAX_STATUS_CODE: 'REDUCED',
        TAX_RATE_ID: 24008, TAX_RATE_CODE: 'JP_OUT_8', TAX_RATE: 8,
        TAXABLE_AMT: 100000, TAX_AMT: 8000, LINE_AMT: 100000,
        TRX_NUMBER: 'INV-2026-0051', TRX_DATE: '2026-11-20',
        LEDGER_ID: 3001, INTERNAL_ORGANIZATION_ID: 401, LEGAL_ENTITY_ID: 201
      }
    }
  ],
  RA_CUST_TRX_LINE_GL_DIST_ALL: [
    {
      createdAtStep: 3,
      data: { CUST_TRX_LINE_GL_DIST_ID: 52001, CUSTOMER_TRX_ID: 50001, CUSTOMER_TRX_LINE_ID: null, ACCOUNT_CLASS: 'REC', ACCOUNT_SET_FLAG: 'Y', AMOUNT: 328000, ACCTD_AMOUNT: 328000, PERCENT: 100, CODE_COMBINATION_ID: 3001, GL_DATE: '2026-11-20', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 },
      updates: { 4: { ACCOUNT_SET_FLAG: 'N', EVENT_ID: 80003, LATEST_REC_FLAG: 'Y' }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 3,
      data: { CUST_TRX_LINE_GL_DIST_ID: 52002, CUSTOMER_TRX_ID: 50001, CUSTOMER_TRX_LINE_ID: 51001, ACCOUNT_CLASS: 'REV', ACCOUNT_SET_FLAG: 'N', AMOUNT: 200000, ACCTD_AMOUNT: 200000, PERCENT: 100, CODE_COMBINATION_ID: 4001, GL_DATE: '2026-11-20', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 },
      updates: { 4: { EVENT_ID: 80003 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 3,
      data: { CUST_TRX_LINE_GL_DIST_ID: 52003, CUSTOMER_TRX_ID: 50001, CUSTOMER_TRX_LINE_ID: 51002, ACCOUNT_CLASS: 'REV', ACCOUNT_SET_FLAG: 'N', AMOUNT: 100000, ACCTD_AMOUNT: 100000, PERCENT: 100, CODE_COMBINATION_ID: 4002, GL_DATE: '2026-11-20', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 },
      updates: { 4: { EVENT_ID: 80003 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 3,
      data: { CUST_TRX_LINE_GL_DIST_ID: 52004, CUSTOMER_TRX_ID: 50001, CUSTOMER_TRX_LINE_ID: 51003, ACCOUNT_CLASS: 'TAX', ACCOUNT_SET_FLAG: 'N', AMOUNT: 20000, ACCTD_AMOUNT: 20000, PERCENT: 100, CODE_COMBINATION_ID: 2001, GL_DATE: '2026-11-20', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 },
      updates: { 4: { EVENT_ID: 80003 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    },
    {
      createdAtStep: 3,
      data: { CUST_TRX_LINE_GL_DIST_ID: 52005, CUSTOMER_TRX_ID: 50001, CUSTOMER_TRX_LINE_ID: 51004, ACCOUNT_CLASS: 'TAX', ACCOUNT_SET_FLAG: 'N', AMOUNT: 8000, ACCTD_AMOUNT: 8000, PERCENT: 100, CODE_COMBINATION_ID: 2002, GL_DATE: '2026-11-20', EVENT_ID: null, POSTING_CONTROL_ID: -3, GL_POSTED_DATE: null, LATEST_REC_FLAG: null, ORG_ID: 401, SET_OF_BOOKS_ID: 3001 },
      updates: { 4: { EVENT_ID: 80003 }, 7: { POSTING_CONTROL_ID: 9001, GL_POSTED_DATE: '2026-11-25' } }
    }
  ],

  // === E. SLA (Subledger Accounting) ===
  XLA_TRANSACTION_ENTITIES: [
    { createdAtStep: 1, data: { ENTITY_ID: 90001, APPLICATION_ID: 222, LEGAL_ENTITY_ID: 201, ENTITY_CODE: 'RECEIPTS', SOURCE_ID_INT_1: 60001, TRANSACTION_NUMBER: 'RCPT-2026-0051', LEDGER_ID: 3001 } },
    { createdAtStep: 4, data: { ENTITY_ID: 90002, APPLICATION_ID: 222, LEGAL_ENTITY_ID: 201, ENTITY_CODE: 'TRANSACTIONS', SOURCE_ID_INT_1: 50001, TRANSACTION_NUMBER: 'INV-2026-0051', LEDGER_ID: 3001 } }
  ],
  XLA_EVENTS: [
    { createdAtStep: 1, data: { EVENT_ID: 80001, APPLICATION_ID: 222, ENTITY_ID: 90001, EVENT_TYPE_CODE: 'RECP_CREATE', EVENT_NUMBER: 1, EVENT_DATE: '2026-11-05', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-05' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 2, data: { EVENT_ID: 80002, APPLICATION_ID: 222, ENTITY_ID: 90001, EVENT_TYPE_CODE: 'RECP_UPDATE', EVENT_NUMBER: 2, EVENT_DATE: '2026-11-10', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-10' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 4, data: { EVENT_ID: 80003, APPLICATION_ID: 222, ENTITY_ID: 90002, EVENT_TYPE_CODE: 'INV_CREATE', EVENT_NUMBER: 1, EVENT_DATE: '2026-11-20', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-20' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 5, data: { EVENT_ID: 80004, APPLICATION_ID: 222, ENTITY_ID: 90001, EVENT_TYPE_CODE: 'RECP_UPDATE', EVENT_NUMBER: 3, EVENT_DATE: '2026-11-22', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-22' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } },
    { createdAtStep: 6, data: { EVENT_ID: 80005, APPLICATION_ID: 222, ENTITY_ID: 90001, EVENT_TYPE_CODE: 'RECP_UPDATE', EVENT_NUMBER: 4, EVENT_DATE: '2026-11-22', EVENT_STATUS_CODE: 'U', PROCESS_STATUS_CODE: 'U', ON_HOLD_FLAG: 'N', TRANSACTION_DATE: '2026-11-22' }, updates: { 7: { EVENT_STATUS_CODE: 'P', PROCESS_STATUS_CODE: 'P' } } }
  ],
  XLA_AE_HEADERS: [
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 90001, EVENT_ID: 80001, EVENT_TYPE_CODE: 'RECP_CREATE', ACCOUNTING_DATE: '2026-11-05', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Receipts', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-25' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 90001, EVENT_ID: 80002, EVENT_TYPE_CODE: 'RECP_UPDATE', ACCOUNTING_DATE: '2026-11-10', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Receipts', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-25' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 90002, EVENT_ID: 80003, EVENT_TYPE_CODE: 'INV_CREATE', ACCOUNTING_DATE: '2026-11-20', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Sales Invoices', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-25' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 90001, EVENT_ID: 80004, EVENT_TYPE_CODE: 'RECP_UPDATE', ACCOUNTING_DATE: '2026-11-22', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Receipts', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-25' } } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81005, APPLICATION_ID: 222, LEDGER_ID: 3001, ENTITY_ID: 90001, EVENT_ID: 80005, EVENT_TYPE_CODE: 'RECP_UPDATE', ACCOUNTING_DATE: '2026-11-22', GL_TRANSFER_STATUS_CODE: 'N', GL_TRANSFER_DATE: null, JE_CATEGORY_NAME: 'Receipts', ACCOUNTING_ENTRY_STATUS_CODE: 'F', BALANCE_TYPE_CODE: 'A', PERIOD_NAME: '2026-11' }, updates: { 8: { GL_TRANSFER_STATUS_CODE: 'Y', GL_TRANSFER_DATE: '2026-11-25' } } }
  ],
  XLA_AE_LINES: [
    // Header 81001: Step 1 不明入金
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 1001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85001, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'CASH', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: null, PARTY_SITE_ID: null, DESCRIPTION: '銀行着金 普通預金 RCPT-2026-0051 (不明入金)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81001, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2008, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85002, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNIDENTIFIED_CASH', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: null, PARTY_SITE_ID: null, DESCRIPTION: '不明入金仮勘定 計上 (UNID)' } },
    // Header 81002: Step 2 顧客特定＆前受金活動消込
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2008, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85003, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNIDENTIFIED_CASH', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '不明入金仮勘定 取消 (顧客11002特定)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85004, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '仮受金へ振替 (UNAPP)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 3, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85005, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '仮受金取消 (活動消込振替)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81002, AE_LINE_NUM: 4, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2010, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85006, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIPT_WRITE_OFF', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '売掛/未収入金活動「前受金」消込計上' } },
    // Header 81003: Step 4 AR請求書確定
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 3001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85007, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIVABLE', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '請求確定 売掛金 INV-2026-0051' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 4001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85008, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'REVENUE', ENTERED_DR: null, ENTERED_CR: 200000, ACCOUNTED_DR: null, ACCOUNTED_CR: 200000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '売上計上 明細1(標準税率10%対象)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 3, APPLICATION_ID: 222, CODE_COMBINATION_ID: 4002, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85009, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'REVENUE', ENTERED_DR: null, ENTERED_CR: 100000, ACCOUNTED_DR: null, ACCOUNTED_CR: 100000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '売上計上 明細2(軽減税率8%対象)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 4, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85010, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'TAX', ENTERED_DR: null, ENTERED_CR: 20000, ACCOUNTED_DR: null, ACCOUNTED_CR: 20000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '仮受消費税(標準10%) 明細1' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81003, AE_LINE_NUM: 5, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2002, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85011, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'TAX', ENTERED_DR: null, ENTERED_CR: 8000, ACCOUNTED_DR: null, ACCOUNTED_CR: 8000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '仮受消費税(軽減8%) 明細2' } },
    // Header 81004: Step 5 前受金消込取消
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2010, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85012, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIPT_WRITE_OFF', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '前受金消込取消 (活動取消 REVERSAL)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81004, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85013, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '未消込入金(仮受金)へ戻入' } },
    // Header 81005: Step 6 債権消込
    { createdAtStep: 7, data: { AE_HEADER_ID: 81005, AE_LINE_NUM: 1, APPLICATION_ID: 222, CODE_COMBINATION_ID: 2009, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85014, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'UNAPPLIED_CASH', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '仮受金消込振替 (債権充当)' } },
    { createdAtStep: 7, data: { AE_HEADER_ID: 81005, AE_LINE_NUM: 2, APPLICATION_ID: 222, CODE_COMBINATION_ID: 3001, GL_TRANSFER_MODE_CODE: 'D', GL_SL_LINK_ID: 85015, GL_SL_LINK_TABLE: 'XLAJEL', ACCOUNTING_CLASS_CODE: 'RECEIVABLE', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, CURRENCY_CODE: 'JPY', PARTY_ID: 10002, PARTY_SITE_ID: 10502, DESCRIPTION: '売掛金消込 INV-2026-0051 完済' } }
  ],
  XLA_DISTRIBUTION_LINKS: [
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63001, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_CREATE', ROUNDING_CLASS_CODE: 'CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80001, AE_HEADER_ID: 81001, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63002, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_CREATE', ROUNDING_CLASS_CODE: 'UNIDENTIFIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63003, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNIDENTIFIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63004, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 3, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63005, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80002, AE_HEADER_ID: 81002, AE_LINE_NUM: 4, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63006, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'RECEIPT_WRITE_OFF', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 52001, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'RECEIVABLE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 52002, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'REVENUE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 200000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 3, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 52003, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'REVENUE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 100000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 4, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 52004, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'TAX', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 20000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80003, AE_HEADER_ID: 81003, AE_LINE_NUM: 5, SOURCE_DISTRIBUTION_TYPE: 'RA_CUST_TRX_LINE_GL_DIST_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 52005, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'INVOICE', EVENT_TYPE_CODE: 'INV_CREATE', ROUNDING_CLASS_CODE: 'TAX', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 8000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80004, AE_HEADER_ID: 81004, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63007, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'RECEIPT_WRITE_OFF', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80004, AE_HEADER_ID: 81004, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63008, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80005, AE_HEADER_ID: 81005, AE_LINE_NUM: 1, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63009, APPLIED_TO_SOURCE_ID_NUM_1: null, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'UNAPPLIED_CASH', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: 328000, UNROUNDED_ACCOUNTED_CR: null } },
    { createdAtStep: 7, data: { APPLICATION_ID: 222, EVENT_ID: 80005, AE_HEADER_ID: 81005, AE_LINE_NUM: 2, SOURCE_DISTRIBUTION_TYPE: 'AR_DISTRIBUTIONS_ALL', SOURCE_DISTRIBUTION_ID_NUM_1: 63010, APPLIED_TO_SOURCE_ID_NUM_1: 50001, EVENT_CLASS_CODE: 'RECEIPT', EVENT_TYPE_CODE: 'RECP_UPDATE', ROUNDING_CLASS_CODE: 'RECEIVABLE', MERGE_DUPLICATE_CODE: 'N', UNROUNDED_ACCOUNTED_DR: null, UNROUNDED_ACCOUNTED_CR: 328000 } }
  ],

  // === F. GL (General Ledger) ===
  GL_INTERFACE: [
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-05', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 1001, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94051, GL_SL_LINK_ID: 85001, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-05', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2008, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94051, GL_SL_LINK_ID: 85002, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2008, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94051, GL_SL_LINK_ID: 85003, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94051, GL_SL_LINK_ID: 85004, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94051, GL_SL_LINK_ID: 85005, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-10', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2010, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94051, GL_SL_LINK_ID: 85006, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 3001, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94051, GL_SL_LINK_ID: 85007, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 4001, ENTERED_DR: null, ENTERED_CR: 200000, ACCOUNTED_DR: null, ACCOUNTED_CR: 200000, GROUP_ID: 94051, GL_SL_LINK_ID: 85008, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 4002, ENTERED_DR: null, ENTERED_CR: 100000, ACCOUNTED_DR: null, ACCOUNTED_CR: 100000, GROUP_ID: 94051, GL_SL_LINK_ID: 85009, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2001, ENTERED_DR: null, ENTERED_CR: 20000, ACCOUNTED_DR: null, ACCOUNTED_CR: 20000, GROUP_ID: 94051, GL_SL_LINK_ID: 85010, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-20', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Sales Invoices', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2002, ENTERED_DR: null, ENTERED_CR: 8000, ACCOUNTED_DR: null, ACCOUNTED_CR: 8000, GROUP_ID: 94051, GL_SL_LINK_ID: 85011, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-22', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2010, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94051, GL_SL_LINK_ID: 85012, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-22', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94051, GL_SL_LINK_ID: 85013, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-22', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 2009, ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, GROUP_ID: 94051, GL_SL_LINK_ID: 85014, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { STATUS: 'PROCESSED', LEDGER_ID: 3001, ACCOUNTING_DATE: '2026-11-22', CURRENCY_CODE: 'JPY', DATE_CREATED: '2026-11-25', ACTUAL_FLAG: 'A', USER_JE_CATEGORY_NAME: 'Receipts', USER_JE_SOURCE_NAME: 'Receivables', CODE_COMBINATION_ID: 3001, ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, GROUP_ID: 94051, GL_SL_LINK_ID: 85015, GL_SL_LINK_TABLE: 'XLAJEL' } }
  ],
  GL_JE_BATCHES: [
    {
      createdAtStep: 8,
      data: {
        JE_BATCH_ID: 95051, NAME: 'Receivables A 94051 2026-11-25', STATUS: 'P',
        DEFAULT_PERIOD_NAME: '2026-11', POSTED_DATE: '2026-11-25',
        RUNNING_TOTAL_DR: 1968000, RUNNING_TOTAL_CR: 1968000,
        CHART_OF_ACCOUNTS_ID: 101, PERIOD_SET_NAME: 'JP_CALENDAR', ACCOUNTED_PERIOD_TYPE: 'MONTH', ACTUAL_FLAG: 'A'
      }
    }
  ],
  GL_JE_HEADERS: [
    {
      createdAtStep: 8,
      data: { JE_HEADER_ID: 96051, JE_BATCH_ID: 95051, LEDGER_ID: 3001, JE_CATEGORY: 'Sales Invoices', JE_SOURCE: 'Receivables', PERIOD_NAME: '2026-11', NAME: 'Sales Invoices JPY', CURRENCY_CODE: 'JPY', STATUS: 'P', DATE_CREATED: '2026-11-25', POSTED_DATE: '2026-11-25', ACTUAL_FLAG: 'A', RUNNING_TOTAL_DR: 328000, RUNNING_TOTAL_CR: 328000 }
    },
    {
      createdAtStep: 8,
      data: { JE_HEADER_ID: 96052, JE_BATCH_ID: 95051, LEDGER_ID: 3001, JE_CATEGORY: 'Receipts', JE_SOURCE: 'Receivables', PERIOD_NAME: '2026-11', NAME: 'Receipts JPY (不明入金・前受活動・取消・消込)', CURRENCY_CODE: 'JPY', STATUS: 'P', DATE_CREATED: '2026-11-25', POSTED_DATE: '2026-11-25', ACTUAL_FLAG: 'A', RUNNING_TOTAL_DR: 1640000, RUNNING_TOTAL_CR: 1640000 }
    }
  ],
  GL_JE_LINES: [
    { createdAtStep: 8, data: { JE_HEADER_ID: 96051, JE_LINE_NUM: 1, LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '請求確定 売掛金 INV-2026-0051' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96051, JE_LINE_NUM: 2, LEDGER_ID: 3001, CODE_COMBINATION_ID: 4001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 200000, ACCOUNTED_DR: null, ACCOUNTED_CR: 200000, DESCRIPTION: '売上計上 明細1(標準税率10%対象)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96051, JE_LINE_NUM: 3, LEDGER_ID: 3001, CODE_COMBINATION_ID: 4002, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 100000, ACCOUNTED_DR: null, ACCOUNTED_CR: 100000, DESCRIPTION: '売上計上 明細2(軽減税率8%対象)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96051, JE_LINE_NUM: 4, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 20000, ACCOUNTED_DR: null, ACCOUNTED_CR: 20000, DESCRIPTION: '仮受消費税(標準10%) 明細1' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96051, JE_LINE_NUM: 5, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2002, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-20', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 8000, ACCOUNTED_DR: null, ACCOUNTED_CR: 8000, DESCRIPTION: '仮受消費税(軽減8%) 明細2' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 1, LEDGER_ID: 3001, CODE_COMBINATION_ID: 1001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-05', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '銀行着金 普通預金 RCPT-2026-0051' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 2, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2008, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-05', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '不明入金仮勘定 計上 (UNID)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 3, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2008, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '不明入金仮勘定 取消 (顧客11002特定)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 4, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '仮受金へ振替 (UNAPP)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 5, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '仮受金取消 (前受金活動消込)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 6, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2010, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-10', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '売掛/未収入金活動「前受金」消込計上' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 7, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2010, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-22', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '前受金消込取消 (活動取消 REVERSAL)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 8, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-22', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '未消込入金(仮受金)へ戻入' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 9, LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-22', STATUS: 'P', ENTERED_DR: 328000, ENTERED_CR: null, ACCOUNTED_DR: 328000, ACCOUNTED_CR: null, DESCRIPTION: '仮受金消込振替 (債権充当)' } },
    { createdAtStep: 8, data: { JE_HEADER_ID: 96052, JE_LINE_NUM: 10, LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, PERIOD_NAME: '2026-11', EFFECTIVE_DATE: '2026-11-22', STATUS: 'P', ENTERED_DR: null, ENTERED_CR: 328000, ACCOUNTED_DR: null, ACCOUNTED_CR: 328000, DESCRIPTION: '売掛金消込 INV-2026-0051 完済' } }
  ],
  GL_IMPORT_REFERENCES: [
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96051, JE_LINE_NUM: 1, REFERENCE_5: '90002', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 85007, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96051, JE_LINE_NUM: 2, REFERENCE_5: '90002', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 85008, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96051, JE_LINE_NUM: 3, REFERENCE_5: '90002', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 85009, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96051, JE_LINE_NUM: 4, REFERENCE_5: '90002', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 85010, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96051, JE_LINE_NUM: 5, REFERENCE_5: '90002', REFERENCE_6: '80003', REFERENCE_7: '81003', GL_SL_LINK_ID: 85011, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 1, REFERENCE_5: '90001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 85001, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 2, REFERENCE_5: '90001', REFERENCE_6: '80001', REFERENCE_7: '81001', GL_SL_LINK_ID: 85002, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 3, REFERENCE_5: '90001', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 85003, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 4, REFERENCE_5: '90001', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 85004, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 5, REFERENCE_5: '90001', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 85005, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 6, REFERENCE_5: '90001', REFERENCE_6: '80002', REFERENCE_7: '81002', GL_SL_LINK_ID: 85006, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 7, REFERENCE_5: '90001', REFERENCE_6: '80004', REFERENCE_7: '81004', GL_SL_LINK_ID: 85012, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 8, REFERENCE_5: '90001', REFERENCE_6: '80004', REFERENCE_7: '81004', GL_SL_LINK_ID: 85013, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 9, REFERENCE_5: '90001', REFERENCE_6: '80005', REFERENCE_7: '81005', GL_SL_LINK_ID: 85014, GL_SL_LINK_TABLE: 'XLAJEL' } },
    { createdAtStep: 8, data: { JE_BATCH_ID: 95051, JE_HEADER_ID: 96052, JE_LINE_NUM: 10, REFERENCE_5: '90001', REFERENCE_6: '80005', REFERENCE_7: '81005', GL_SL_LINK_ID: 85015, GL_SL_LINK_TABLE: 'XLAJEL' } }
  ],
  GL_BALANCES: [
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 1001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 328000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2008, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 328000, PERIOD_NET_CR: 328000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2009, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 656000, PERIOD_NET_CR: 656000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2010, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 328000, PERIOD_NET_CR: 328000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 3001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_DR: 328000, PERIOD_NET_CR: 328000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 4001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_CR: 200000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 4002, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_CR: 100000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2001, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_CR: 20000 } } },
    { createdAtStep: 0, data: { LEDGER_ID: 3001, CODE_COMBINATION_ID: 2002, CURRENCY_CODE: 'JPY', PERIOD_NAME: '2026-11', ACTUAL_FLAG: 'A', BEGIN_BALANCE_DR: 0, BEGIN_BALANCE_CR: 0, PERIOD_NET_DR: 0, PERIOD_NET_CR: 0 }, updates: { 8: { PERIOD_NET_CR: 8000 } } }
  ]
};

const STEPS = [
  {
    id: 0,
    code: 'STEP 0',
    shortTitle: 'マスタ事前準備',
    title: 'ステップ0：マスタ・AFF・顧客・税率・銀行・売掛/未収入金活動セットアップ',
    subTitle: '事前準備（企業構造 / TCA 6表 / 税率10%&8% / 銀行 / 前受金活動マスタ）',
    dateLabel: '2026-11-01',
    description: [
      '取引開始前に、企業構造・元帳（GL_LEDGERS）・会計期間（2026-11 Open）・AFF 9セグメント体系（9つの勘定コード組合せ）および顧客マスタ TCA 6テーブル（株式会社東都リテールソリューションズ: CUST-11002）を設定します。',
      '入金方法別勘定（AR_RECEIPT_METHOD_ACCOUNTS_ALL）には、現金預金(1001)、不明入金仮勘定 UNIDENTIFIED_CCID(2008)、仮受金 UNAPPLIED_CCID(2009) が定義されます。',
      'さらに本シナリオの要となる「売掛/未収入金活動（AR_RECEIVABLES_TRX_ALL）」に RECEIVABLES_TRX_ID=29001（名称：前受金、TYPE=WRITEOFF、GL_ACCOUNT_SOURCE=ACTIVITY_GL_ACCOUNT、CODE_COMBINATION_ID=2010 前受金）を事前登録します。'
    ],
    flagChanges: [
      { table: 'GL_PERIOD_STATUSES', key: 'APP=222, 101 / 2026-11', column: 'CLOSING_STATUS', before: '-', after: 'O (Open)', note: 'ARとGL両方の会計期間がオープン状態' },
      { table: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', key: '26001 / 28001', column: 'UNIDENTIFIED_CCID / UNAPPLIED_CCID', before: '-', after: '2008 / 2009', note: '不明入金用と未消込入金用の仮勘定を定義' },
      { table: 'AR_RECEIVABLES_TRX_ALL', key: '29001 (前受金)', column: 'TYPE / CODE_COMBINATION_ID', before: '-', after: 'WRITEOFF / 2010', note: '売掛/未収入金活動で「前受金(2010)」へ消込する設定' },
      { table: 'ZX_RATES_B', key: '24010 / 24008', column: 'PERCENTAGE_RATE', before: '-', after: '10% / 8%', note: '明細1(標準10%)・明細2(軽減8%)の消費税率を有効化' }
    ],
    journalPreview: [],
    activeTables: {
      inserted: [
        'XLE_ENTITY_PROFILES', 'GL_LEDGERS', 'FUN_ALL_BUSINESS_UNITS_V', 'GL_PERIOD_STATUSES', 'FND_KF_STR_INSTANCES_B', 'GL_CODE_COMBINATIONS',
        'HZ_PARTIES', 'HZ_LOCATIONS', 'HZ_PARTY_SITES', 'HZ_CUST_ACCOUNTS', 'HZ_CUST_ACCT_SITES_ALL', 'HZ_CUST_SITE_USES_ALL',
        'AR_SYSTEM_PARAMETERS_ALL', 'RA_BATCH_SOURCES_ALL', 'RA_CUST_TRX_TYPES_ALL', 'AR_MEMO_LINES_ALL_B', 'RA_TERMS_B', 'RA_TERMS_TL', 'RA_TERMS_LINES',
        'ZX_REGIMES_B', 'ZX_TAXES_B', 'ZX_STATUS_B', 'ZX_RATES_B', 'AR_RECEIPT_CLASSES', 'AR_RECEIPT_METHODS', 'CE_BANK_ACCOUNTS', 'CE_BANK_ACCT_USES_ALL', 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', 'AR_RECEIVABLES_TRX_ALL',
        'GL_BALANCES'
      ],
      updated: [],
      referenced: []
    },
    flowEdges: [
      { from: 'XLE_ENTITY_PROFILES', to: 'FUN_ALL_BUSINESS_UNITS_V', label: 'LE→BU紐付', type: 'insert' },
      { from: 'HZ_PARTIES', to: 'HZ_CUST_ACCOUNTS', label: '顧客口座 11002', type: 'insert' },
      { from: 'CE_BANK_ACCOUNTS', to: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', label: 'UNID(2008)/UNAPP(2009)', type: 'insert' },
      { from: 'ZX_STATUS_B', to: 'ZX_RATES_B', label: '10% / 8% 税率定義', type: 'insert' },
      { from: 'GL_CODE_COMBINATIONS', to: 'AR_RECEIVABLES_TRX_ALL', label: '前受金活動 CCID=2010', type: 'insert' }
    ]
  },
  {
    id: 1,
    code: 'STEP 1',
    shortTitle: '不明入金の確認',
    title: 'ステップ1：銀行明細での着金確認 ＆ 不明入金 (UNID) 登録',
    subTitle: 'CE銀行取引明細の確認 → 顧客未特定のため不明入金 (STATUS = UNID) 計上',
    dateLabel: '2026-11-05',
    description: [
      'みずほ銀行口座の銀行取引明細書（CE_STATEMENT_HEADERS / CE_STATEMENT_LINES）で 328,000円 の入金を確認します。振込人名義が略称（ｶ)ﾄｳﾄﾘﾃｰﾙｿﾘｭｰ）で請求書も未着のため、この時点では顧客および請求対象を特定できません。',
      'そこで AR_BATCHES_ALL(60501) 配下に現金入金 RCPT-2026-0051 (AR_CASH_RECEIPTS_ALL: 60001) を「不明入金」として登録します。PAY_FROM_CUSTOMER = NULL、STATUS = "UNID" となり、銀行履歴 AR_CASH_RECEIPT_HISTORY_ALL(61001) には普通預金(1001)で STATUS="CLEARED" が記録されます。',
      'AR_PAYMENT_SCHEDULES_ALL(55001) に CLASS="PMT", STATUS="OP", CUSTOMER_ID=NULL (-328,000円) が作成され、AR_RECEIVABLE_APPLICATIONS_ALL(62001) に STATUS="UNID", CCID=2008(不明入金仮勘定) が挿入されます。同時にSLAエンティティ RECEIPTS(90001) と RECP_CREATE イベント(80001) が起票されます。'
    ],
    flagChanges: [
      { table: 'CE_STATEMENT_LINES', key: '71101', column: 'AMOUNT / RECON_STATUS', before: '(新規)', after: '328,000 / RECONCILED', note: '銀行明細着金を確認しAR入金と突合済へ' },
      { table: 'AR_CASH_RECEIPTS_ALL', key: '60001 (RCPT-2026-0051)', column: 'STATUS / PAY_FROM_CUSTOMER', before: '(新規)', after: 'UNID / NULL', note: '顧客未特定のため「不明入金 (UNID)」状態で登録' },
      { table: 'AR_CASH_RECEIPT_HISTORY_ALL', key: '61001', column: 'STATUS / ACCOUNT_CCID', before: '(新規)', after: 'CLEARED / 1001', note: '銀行口座への着金 328,000円を記録' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '62001', column: 'STATUS / CODE_COMBINATION_ID', before: '(新規)', after: 'UNID / 2008', note: '不明入金仮勘定(2008)に328,000円を仮計上' },
      { table: 'XLA_EVENTS', key: '80001 (RECP_CREATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U', note: '不明入金イベントをSLAへ起票' }
    ],
    journalPreview: [
      { note: 'Step 1 配賦明細 (AR_DISTRIBUTIONS_ALL: 63001〜63002 / EVENT_ID=80001)：', lines: [
        { side: 'DR', ccid: 1001, name: '普通預金 (CRH / CASH)', amount: 328000 },
        { side: 'CR', ccid: 2008, name: '不明入金仮勘定 (RA / UNID)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['CE_STATEMENT_HEADERS', 'CE_STATEMENT_LINES', 'AR_BATCHES_ALL', 'AR_CASH_RECEIPTS_ALL', 'AR_CASH_RECEIPT_HISTORY_ALL', 'AR_PAYMENT_SCHEDULES_ALL', 'AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS'],
      updated: [],
      referenced: ['CE_BANK_ACCOUNTS', 'CE_BANK_ACCT_USES_ALL', 'AR_RECEIPT_CLASSES', 'AR_RECEIPT_METHODS', 'AR_RECEIPT_METHOD_ACCOUNTS_ALL']
    },
    flowEdges: [
      { from: 'CE_STATEMENT_HEADERS', to: 'CE_STATEMENT_LINES', label: '着金328,000円確認', type: 'insert' },
      { from: 'CE_STATEMENT_LINES', to: 'AR_CASH_RECEIPTS_ALL', label: '顧客NULLでUNID登録', type: 'insert' },
      { from: 'AR_RECEIPT_METHOD_ACCOUNTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: 'UNID勘定(2008)', type: 'ref' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_CASH_RECEIPT_HISTORY_ALL', label: 'CLEARED計上(1001)', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'PMT予定 OP(-328k)', type: 'insert' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: 'UNID配賦 INSERT', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'RECEIPTSエンティティ', type: 'insert' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'RECP_CREATE (U)', type: 'insert' }
    ]
  },
  {
    id: 2,
    code: 'STEP 2',
    shortTitle: '前受金活動で消込',
    title: 'ステップ2：顧客特定後、売掛/未収入金活動で「前受金」として消込',
    subTitle: '顧客 11002 を設定 (UNID→UNAPP) ＋ 前受金活動 (29001) への ACTIVITY 消込',
    dateLabel: '2026-11-10',
    description: [
      '営業部門への照会により、不明入金は顧客「株式会社東都リテールソリューションズ (CUST_ACCOUNT_ID=11002)」からの前受着金と判明しましたが、まだ請求書は発行されていません。',
      'まず入金ヘッダ(AR_CASH_RECEIPTS_ALL: 60001)に PAY_FROM_CUSTOMER=11002, CUSTOMER_SITE_USE_ID=13002 を設定し、続いて売掛/未収入金活動「前受金」(AR_RECEIVABLES_TRX_ALL: 29001, CCID=2010) に対して全額 328,000円 を消込します。',
      'AR_RECEIVABLE_APPLICATIONS_ALL には UNID取消(-328k: 62002) → UNAPP発生(+328k: 62003) → UNAPP取消(-328k: 62004) → ACTIVITY消込(+328k: 62005, RECEIVABLES_TRX_ID=29001, APPLIED_PAYMENT_SCHEDULE_ID=-3, CCID=2010, DISPLAY="Y") の4行が追記されます。これにより入金 STATUS は "APP"、入金支払予定(55001)は STATUS="CL"（残高0）となり、XLA_EVENTS に RECP_UPDATE(80002) が起票されます。'
    ],
    flagChanges: [
      { table: 'AR_CASH_RECEIPTS_ALL', key: '60001', column: 'PAY_FROM_CUSTOMER / STATUS', before: 'NULL / UNID', after: '11002 / APP', note: '顧客を特定し、前受金活動への消込完了により APP へ遷移' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55001 (PMT)', column: 'CUSTOMER_ID / STATUS / AMOUNT_DUE_REMAINING', before: 'NULL / OP / -328,000', after: '11002 / CL / 0', note: '前受金活動へ全額充当されたため入金予定は一旦クローズ' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '62002〜62005', column: 'STATUS / RECEIVABLES_TRX_ID / APPLIED_PS_ID', before: '(新規4行)', after: 'ACTIVITY / 29001 / -3', note: 'UNID→UNAPP→ACTIVITY(前受金 CCID=2010)へ振替消込' },
      { table: 'XLA_EVENTS', key: '80002 (RECP_UPDATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U', note: '不明入金振替＋前受金活動消込イベント起票' }
    ],
    journalPreview: [
      { note: 'Step 2 配賦明細 (AR_DISTRIBUTIONS_ALL: 63003〜63006 / EVENT_ID=80002)：', lines: [
        { side: 'DR', ccid: 2008, name: '不明入金仮勘定 (UNID取消)', amount: 328000 },
        { side: 'CR', ccid: 2009, name: '仮受金 (UNAPP一旦振替)', amount: 328000 },
        { side: 'DR', ccid: 2009, name: '仮受金 (UNAPP取消)', amount: 328000 },
        { side: 'CR', ccid: 2010, name: '前受金 (ACTIVITY 活動29001)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'XLA_EVENTS'],
      updated: ['AR_CASH_RECEIPTS_ALL', 'AR_PAYMENT_SCHEDULES_ALL'],
      referenced: ['HZ_CUST_ACCOUNTS', 'HZ_CUST_SITE_USES_ALL', 'AR_RECEIVABLES_TRX_ALL', 'XLA_TRANSACTION_ENTITIES']
    },
    flowEdges: [
      { from: 'HZ_CUST_ACCOUNTS', to: 'AR_CASH_RECEIPTS_ALL', label: '顧客11002特定', type: 'ref' },
      { from: 'AR_RECEIVABLES_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '前受金活動(29001)', type: 'ref' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: 'ACTIVITY消込 INSERT', type: 'insert' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: 'UNID→UNAPP→前受金', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'PMTクローズ(CL)', type: 'update' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'RECP_UPDATE (U)', type: 'insert' }
    ]
  },
  {
    id: 3,
    code: 'STEP 3',
    shortTitle: 'AR請求書登録',
    title: 'ステップ3：後日AR請求書が到着し、ARトランザクション登録（下書・10%/8%税計算）',
    subTitle: '請求書 INV-2026-0051 登録 (明細1: 10% / 明細2: 8% ＝ 合計 328,000円)',
    dateLabel: '2026-11-20',
    description: [
      '後日、売上請求の確定書類が到着したため、顧客(11002)に対する ARトランザクション INV-2026-0051 (RA_CUSTOMER_TRX_ALL: 50001) を下書状態 (COMPLETE_FLAG = "N") で登録・保存します。',
      '請求書明細(RA_CUSTOMER_TRX_LINES_ALL)には、明細1（クラウドPOS端末保守利用料: 200,000円, 標準税率10%）と明細2（軽減税率対象 飲食料品パッケージ: 100,000円, 軽減税率8%）を登録します。',
      'Fusion Taxエンジンが ZX_LINES_DET_FACTORS と ZX_LINES に消費税 10% (20,000円) と 8% (8,000円) を算出し、請求明細に TAX 行2本（計4行・税込合計 328,000円）を追加します。RA_CUST_TRX_LINE_GL_DIST_ALL には REC行(仮: ACCOUNT_SET_FLAG="Y") を含む5行の配賦が生成されます。'
    ],
    flagChanges: [
      { table: 'RA_CUSTOMER_TRX_ALL', key: '50001 (INV-2026-0051)', column: 'COMPLETE_FLAG', before: '(新規)', after: 'N (下書登録)', note: '品目200k+100k＋税20k+8k＝328,000円の下書登録' },
      { table: 'RA_CUSTOMER_TRX_LINES_ALL', key: '51001〜51004', column: 'EXTENDED_AMOUNT', before: '(新規)', after: '200,000 / 100,000 / 20,000 / 8,000', note: '明細1(10%)・明細2(8%)の品目2行＋税2行を生成' },
      { table: 'ZX_LINES_DET_FACTORS', key: '69001 / 69002', column: 'TAX_CLASSIFICATION_CODE', before: '(新規)', after: 'JP_OUT_10 / JP_OUT_8', note: '税判定ファクタを作成しFusion Tax計算へ連携' },
      { table: 'ZX_LINES', key: '70001 / 70002', column: 'TAX_AMT / TAX_RATE', before: '(新規)', after: '20,000 (10%) / 8,000 (8%)', note: '標準10%と軽減8%の消費税詳細を計算' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '52001 (REC)', column: 'ACCOUNT_SET_FLAG', before: '(新規)', after: 'Y (仮配賦)', note: '下書状態のため本配賦確定前 (EVENT_ID=NULL)' }
    ],
    journalPreview: [
      { note: 'Step 3 AutoAccounting 仮配賦 (RA_CUST_TRX_LINE_GL_DIST_ALL / 下書のためイベント未起票)：', lines: [
        { side: 'DR', ccid: 3001, name: '売掛金 (仮: ACCOUNT_SET_FLAG=Y)', amount: 328000 },
        { side: 'CR', ccid: 4001, name: '売上高 (明細1: 10%対象)', amount: 200000 },
        { side: 'CR', ccid: 4002, name: '売上高 (明細2: 8%軽減対象)', amount: 100000 },
        { side: 'CR', ccid: 2001, name: '仮受消費税 (標準10%)', amount: 20000 },
        { side: 'CR', ccid: 2002, name: '仮受消費税 (軽減8%)', amount: 8000 }
      ]}
    ],
    activeTables: {
      inserted: ['RA_CUSTOMER_TRX_ALL', 'RA_CUSTOMER_TRX_LINES_ALL', 'ZX_LINES_DET_FACTORS', 'ZX_LINES', 'RA_CUST_TRX_LINE_GL_DIST_ALL'],
      updated: [],
      referenced: ['HZ_CUST_ACCOUNTS', 'HZ_CUST_SITE_USES_ALL', 'RA_CUST_TRX_TYPES_ALL', 'RA_BATCH_SOURCES_ALL', 'RA_TERMS_B', 'AR_MEMO_LINES_ALL_B', 'ZX_RATES_B', 'AR_SYSTEM_PARAMETERS_ALL']
    },
    flowEdges: [
      { from: 'HZ_CUST_ACCOUNTS', to: 'RA_CUSTOMER_TRX_ALL', label: '顧客11002', type: 'ref' },
      { from: 'AR_MEMO_LINES_ALL_B', to: 'RA_CUSTOMER_TRX_LINES_ALL', label: '明細1(20万)/明細2(10万)', type: 'ref' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'RA_CUSTOMER_TRX_LINES_ALL', label: '請求明細4行 INSERT', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'ZX_LINES_DET_FACTORS', label: '税ファクタ生成', type: 'insert' },
      { from: 'ZX_RATES_B', to: 'ZX_LINES', label: '10%/8%税率適用', type: 'ref' },
      { from: 'ZX_LINES_DET_FACTORS', to: 'ZX_LINES', label: '税計算(2万/8千)', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_LINES_ALL', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', label: '仮配賦5行 INSERT', type: 'insert' }
    ]
  },
  {
    id: 4,
    code: 'STEP 4',
    shortTitle: 'AR債権確定',
    title: 'ステップ4：ARトランザクション完了確定（債権残高オープン ＆ INV_CREATE 起票）',
    subTitle: '請求書「完了 (Complete)」→ 売掛債権 328,000円 確定',
    dateLabel: '2026-11-20',
    description: [
      '登録した請求書 INV-2026-0051 で「完了 (Complete)」を実行し、RA_CUSTOMER_TRX_ALL.COMPLETE_FLAG を "N" → "Y" に更新します。',
      'RA_CUST_TRX_LINE_GL_DIST_ALL の REC行(52001) が本配賦（ACCOUNT_SET_FLAG="N", LATEST_REC_FLAG="Y"）となり、全5配賦行に SLAイベントID (EVENT_ID=80003) が付与されます。',
      '支払条件(30日ネット)により AR_PAYMENT_SCHEDULES_ALL に請求書債権(55002, CLASS="INV", STATUS="OP", 未決済残高=328,000円)が誕生し、SLA側には XLA_TRANSACTION_ENTITIES(90002: TRANSACTIONS) と XLA_EVENTS(80003: INV_CREATE) が生成されます。'
    ],
    flagChanges: [
      { table: 'RA_CUSTOMER_TRX_ALL', key: '50001', column: 'COMPLETE_FLAG', before: 'N', after: 'Y', note: '請求書確定完了（消込可能な正式債権に）' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL', key: '52001 (REC)', column: 'ACCOUNT_SET_FLAG / LATEST_REC_FLAG / EVENT_ID', before: 'Y / NULL / NULL', after: 'N / Y / 80003', note: 'REC行を本配賦へ昇格しイベント80003を付与' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55002 (INV)', column: 'STATUS / AMOUNT_DUE_REMAINING', before: '(新規)', after: 'OP / 328,000', note: '消込対象のオープン売掛債権 328,000円が生成' },
      { table: 'XLA_EVENTS', key: '80003 (INV_CREATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U', note: '請求確定イベントをSLAへ登録' }
    ],
    journalPreview: [
      { note: 'Step 4 請求確定イベント (INV_CREATE / EVENT_ID=80003)：', lines: [
        { side: 'DR', ccid: 3001, name: '売掛金 (本配賦確定)', amount: 328000 },
        { side: 'CR', ccid: 4001, name: '売上高 (明細1: 10%対象)', amount: 200000 },
        { side: 'CR', ccid: 4002, name: '売上高 (明細2: 8%軽減対象)', amount: 100000 },
        { side: 'CR', ccid: 2001, name: '仮受消費税 (標準10%)', amount: 20000 },
        { side: 'CR', ccid: 2002, name: '仮受消費税 (軽減8%)', amount: 8000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_PAYMENT_SCHEDULES_ALL', 'XLA_TRANSACTION_ENTITIES', 'XLA_EVENTS'],
      updated: ['RA_CUSTOMER_TRX_ALL', 'RA_CUST_TRX_LINE_GL_DIST_ALL'],
      referenced: ['RA_TERMS_B', 'RA_TERMS_TL', 'RA_TERMS_LINES', 'GL_PERIOD_STATUSES']
    },
    flowEdges: [
      { from: 'RA_TERMS_LINES', to: 'AR_PAYMENT_SCHEDULES_ALL', label: '30日後期日計算', type: 'ref' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: '債権INV(+328,000)生成', type: 'insert' },
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'XLA_TRANSACTION_ENTITIES', label: 'TRANSACTIONSエンティティ', type: 'insert' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'INV_CREATE (U)', type: 'insert' },
      { from: 'XLA_EVENTS', to: 'RA_CUST_TRX_LINE_GL_DIST_ALL', label: 'EVENT_ID=80003付与', type: 'update' }
    ]
  },
  {
    id: 5,
    code: 'STEP 5',
    shortTitle: '前受金の消込取消',
    title: 'ステップ5：前受金の消込を取消（活動消込 Unapply → 未消込 UNAPP へ戻入）',
    subTitle: '請求書への消込準備として、Step 2 の前受金消込 (ACTIVITY) を取消',
    dateLabel: '2026-11-22',
    description: [
      '請求書 INV-2026-0051 が登録・確定できたため、入金 RCPT-2026-0051 画面から Step 2 で行った「前受金」活動消込行(62005)のチェックを外し（消込取消 / Unapply）、未消込状態に戻します。',
      'AR_RECEIVABLE_APPLICATIONS_ALL の元活動行(62005)は DISPLAY="Y"→"N"、REVERSAL_GL_DATE=NULL→"2026-11-22" に更新され、新たに取消行(62006: STATUS="ACTIVITY", -328,000, REVERSAL_GL_DATE="2026-11-22", CCID=2010) と未消込戻入行(62007: STATUS="UNAPP", +328,000, CCID=2009) が追記されます。',
      'これにより前受金負債(2010)が借方取消されて仮受金(2009)に戻り、AR_CASH_RECEIPTS_ALL.STATUS は "APP"→"UNAPP" に、入金支払予定(55001)は STATUS="CL"→"OP"（未充当残高 -328,000）へ再オープンし、XLA_EVENTS(80004: RECP_UPDATE) が起票されます。'
    ],
    flagChanges: [
      { table: 'AR_CASH_RECEIPTS_ALL', key: '60001', column: 'STATUS', before: 'APP', after: 'UNAPP', note: '前受金消込を解除したため未消込入金状態へ戻る' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55001 (PMT)', column: 'STATUS / AMOUNT_DUE_REMAINING / GL_DATE_CLOSED', before: 'CL / 0 / 2026-11-10', after: 'OP / -328,000 / 4712-12-31', note: '入金予定が再びオープンし請求書へ充当可能に' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '62005 (元ACTIVITY行)', column: 'DISPLAY / REVERSAL_GL_DATE', before: 'Y / NULL', after: 'N / 2026-11-22', note: '取消された前受金活動行を非表示化し取消日を刻印' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '62006 / 62007', column: 'STATUS / AMOUNT_APPLIED', before: '(新規2行)', after: 'ACTIVITY(-328k) & UNAPP(+328k)', note: '前受金(2010)取消と仮受金(2009)戻入の反対仕訳明細を追記' },
      { table: 'XLA_EVENTS', key: '80004 (RECP_UPDATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U', note: '前受金消込取消イベントを起票' }
    ],
    journalPreview: [
      { note: 'Step 5 配賦明細 (AR_DISTRIBUTIONS_ALL: 63007〜63008 / EVENT_ID=80004)：', lines: [
        { side: 'DR', ccid: 2010, name: '前受金 (ACTIVITY 取消 REVERSAL)', amount: 328000 },
        { side: 'CR', ccid: 2009, name: '仮受金 (UNAPP 未消込へ戻入)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'XLA_EVENTS'],
      updated: ['AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_CASH_RECEIPTS_ALL', 'AR_PAYMENT_SCHEDULES_ALL'],
      referenced: ['AR_RECEIVABLES_TRX_ALL', 'XLA_TRANSACTION_ENTITIES']
    },
    flowEdges: [
      { from: 'AR_RECEIVABLES_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '活動29001 Unapply', type: 'update' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: '前受取消→UNAPP戻入', type: 'insert' },
      { from: 'AR_CASH_RECEIPTS_ALL', to: 'AR_PAYMENT_SCHEDULES_ALL', label: 'PMT再オープン(OP)', type: 'update' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'RECP_UPDATE (取消:U)', type: 'insert' }
    ]
  },
  {
    id: 6,
    code: 'STEP 6',
    shortTitle: '登録債権への消込',
    title: 'ステップ6：登録されたAR請求債権への消込（仮受金 → 売掛金消込 ＆ 残高ゼロ確定）',
    subTitle: '未消込に戻った入金 (328,000円) を確定済請求書 INV-2026-0051 へ消込',
    dateLabel: '2026-11-22',
    description: [
      '未消込 (UNAPP) となった入金 RCPT-2026-0051 (328,000円) を、Step 4 で確定した売掛請求書 INV-2026-0051 (50001 / 支払予定 55002) に対して消込 (Apply) 実行します。',
      'AR_CASH_RECEIPTS_ALL.STATUS は "UNAPP"→"APP" へ更新され、AR_PAYMENT_SCHEDULES_ALL では入金予定(55001)と請求書予定(55002)の双方が STATUS="OP"→"CL"、未決済残高 0円、LINE_ITEMS_REMAINING=0、TAX_REMAINING=0 となります。',
      'AR_RECEIVABLE_APPLICATIONS_ALL には UNAPP取消(62008: -328,000) と APP充当(62009: +328,000, APPLIED_CUSTOMER_TRX_ID=50001, APPLIED_PAYMENT_SCHEDULE_ID=55002, LINE_APPLIED=300,000, TAX_APPLIED=28,000, CCID=3001) が追記され、AR_DISTRIBUTIONS_ALL に借方仮受金(2009)/貸方売掛金(3001)、XLA_EVENTS に RECP_UPDATE(80005) が起票されます。'
    ],
    flagChanges: [
      { table: 'AR_CASH_RECEIPTS_ALL', key: '60001', column: 'STATUS', before: 'UNAPP', after: 'APP', note: '請求書への充当により全額消込済(APP)に確定' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55002 (請求INV)', column: 'STATUS / AMOUNT_DUE_REMAINING / TAX_REMAINING', before: 'OP / 328,000 / 28,000', after: 'CL / 0 / 0', note: '請求書INV-2026-0051の未回収残高が完全ゼロ化' },
      { table: 'AR_PAYMENT_SCHEDULES_ALL', key: '55001 (入金PMT)', column: 'STATUS / AMOUNT_DUE_REMAINING / AMOUNT_APPLIED', before: 'OP / -328,000 / 0', after: 'CL / 0 / 328,000', note: '入金側もクローズ完了 (2026-11-22)' },
      { table: 'AR_RECEIVABLE_APPLICATIONS_ALL', key: '62008 / 62009', column: 'STATUS / APPLIED_TRX_ID / LINE+TAX_APPLIED', before: '(新規2行)', after: 'UNAPP(-328k) & APP(+328k / 300k+28k)', note: '請求書50001へ品目30万＋消費税2.8万＝32.8万を充当' },
      { table: 'XLA_EVENTS', key: '80005 (RECP_UPDATE)', column: 'EVENT_STATUS_CODE', before: '(新規)', after: 'U', note: '請求消込イベントを起票' }
    ],
    journalPreview: [
      { note: 'Step 6 配賦明細 (AR_DISTRIBUTIONS_ALL: 63009〜63010 / EVENT_ID=80005)：', lines: [
        { side: 'DR', ccid: 2009, name: '仮受金 (UNAPP取消)', amount: 328000 },
        { side: 'CR', ccid: 3001, name: '売掛金 (REC 債権消込完済)', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['AR_RECEIVABLE_APPLICATIONS_ALL', 'AR_DISTRIBUTIONS_ALL', 'XLA_EVENTS'],
      updated: ['AR_CASH_RECEIPTS_ALL', 'AR_PAYMENT_SCHEDULES_ALL'],
      referenced: ['RA_CUSTOMER_TRX_ALL', 'AR_SYSTEM_PARAMETERS_ALL', 'XLA_TRANSACTION_ENTITIES']
    },
    flowEdges: [
      { from: 'RA_CUSTOMER_TRX_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: '請求50001へ充当', type: 'ref' },
      { from: 'AR_PAYMENT_SCHEDULES_ALL', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: 'INV残高→0消込', type: 'update' },
      { from: 'AR_RECEIVABLE_APPLICATIONS_ALL', to: 'AR_DISTRIBUTIONS_ALL', label: '仮受取消→売掛消込', type: 'insert' },
      { from: 'XLA_TRANSACTION_ENTITIES', to: 'XLA_EVENTS', label: 'RECP_UPDATE (消込:U)', type: 'insert' }
    ]
  },
  {
    id: 7,
    code: 'STEP 7',
    shortTitle: 'SLA会計作成',
    title: 'ステップ7：SLA会計作成（Create Accounting — 全5イベントの仕訳生成＆監査リンク構築）',
    subTitle: 'Create Accounting 実行（XLA_AE_HEADERS 5件・XLA_AE_LINES 15行・XLA_DISTRIBUTION_LINKS 15行）',
    dateLabel: '2026-11-25',
    description: [
      '「会計の作成 (Create Accounting)」を実行し、これまで未会計（U）だった全5イベント（80001:不明入金, 80002:前受活動消込, 80003:請求確定, 80004:前受消込取消, 80005:債権消込）を一括仕訳化します。',
      'XLA_EVENTS 全5行の EVENT_STATUS_CODE と PROCESS_STATUS_CODE が "U"→"P"（処理済）へ更新され、AR業務テーブル（RA_CUST_TRX_LINE_GL_DIST_ALL, AR_CASH_RECEIPT_HISTORY_ALL, AR_RECEIVABLE_APPLICATIONS_ALL）の POSTING_CONTROL_ID が -3→9001、GL_POSTED_DATE が "2026-11-25" に更新されます。',
      'SLAテーブルに XLA_AE_HEADERS(5件: GL_TRANSFER_STATUS_CODE="N")、XLA_AE_LINES(15行: GL_SL_LINK_ID 85001〜85015、借方=貸方=1,968,000円)、XLA_DISTRIBUTION_LINKS(15行: AR全配賦行との監査リンク)が生成されます。'
    ],
    flagChanges: [
      { table: 'XLA_EVENTS', key: '80001〜80005 (全5件)', column: 'EVENT_STATUS_CODE / PROCESS_STATUS_CODE', before: 'U / U', after: 'P / P', note: '不明入金〜債権消込の全5イベントが会計済へ' },
      { table: 'RA_CUST_TRX_LINE_GL_DIST_ALL / AR_*', key: '全配賦ソース', column: 'POSTING_CONTROL_ID / GL_POSTED_DATE', before: '-3 / NULL', after: '9001 / 2026-11-25', note: 'サブ元帳側の会計確定スタンプを更新' },
      { table: 'XLA_AE_HEADERS', key: '81001〜81005 (5件)', column: 'ACCOUNTING_ENTRY_STATUS / GL_TRANSFER', before: '(新規)', after: 'F (最終) / N (未転送)', note: '5本の仕訳ヘッダを作成（次ステップでGL転送）' },
      { table: 'XLA_AE_LINES', key: '85001〜85015 (15行)', column: 'DR合計 / CR合計', before: '(新規)', after: '1,968,000 / 1,968,000', note: '全9 CCIDへの貸借一致15明細を作成' },
      { table: 'XLA_DISTRIBUTION_LINKS', key: '15リンク', column: 'SOURCE_DISTRIBUTION_ID_NUM_1', before: '(新規)', after: 'AR配賦10行＋請求配賦5行', note: 'SLA明細とAR業務明細を1対1で監査連結' }
    ],
    journalPreview: [
      { note: 'Step 7 生成された SLA 仕訳5ヘッダ (XLA_AE_HEADERS / XLA_AE_LINES 計15行・総計 1,968,000円)：', lines: [
        { side: 'DR', ccid: 1001, name: '[81001 不明入金] 普通預金 / CR 不明入金2008', amount: 328000 },
        { side: 'DR', ccid: 2008, name: '[81002 前受活動] 不明2008→仮受2009→前受金2010', amount: 656000 },
        { side: 'DR', ccid: 3001, name: '[81003 請求確定] 売掛金 / CR 売上10%&8%+税10%&8%', amount: 328000 },
        { side: 'DR', ccid: 2010, name: '[81004 前受取消] 前受金2010 / CR 仮受金2009', amount: 328000 },
        { side: 'DR', ccid: 2009, name: '[81005 債権消込] 仮受金2009 / CR 売掛金3001', amount: 328000 }
      ]}
    ],
    activeTables: {
      inserted: ['XLA_AE_HEADERS', 'XLA_AE_LINES', 'XLA_DISTRIBUTION_LINKS'],
      updated: ['XLA_EVENTS', 'RA_CUST_TRX_LINE_GL_DIST_ALL', 'AR_CASH_RECEIPT_HISTORY_ALL', 'AR_RECEIVABLE_APPLICATIONS_ALL'],
      referenced: ['XLA_TRANSACTION_ENTITIES', 'AR_DISTRIBUTIONS_ALL', 'GL_CODE_COMBINATIONS']
    },
    flowEdges: [
      { from: 'XLA_EVENTS', to: 'XLA_AE_HEADERS', label: 'U→P・5仕訳ヘッダ生成', type: 'insert' },
      { from: 'XLA_AE_HEADERS', to: 'XLA_AE_LINES', label: '15仕訳明細生成', type: 'insert' },
      { from: 'AR_DISTRIBUTIONS_ALL', to: 'XLA_DISTRIBUTION_LINKS', label: 'AR配賦10本リンク', type: 'insert' },
      { from: 'RA_CUST_TRX_LINE_GL_DIST_ALL', to: 'XLA_DISTRIBUTION_LINKS', label: '請求配賦5本リンク', type: 'insert' },
      { from: 'XLA_EVENTS', to: 'AR_RECEIVABLE_APPLICATIONS_ALL', label: 'POSTING_CONTROL=9001', type: 'update' }
    ]
  },
  {
    id: 8,
    code: 'STEP 8',
    shortTitle: 'GL転送・転記確定',
    title: 'ステップ8：GL転送・Journal Import ＆ GL転記（全仮勘定・前受金・売掛金残高ゼロ確定）',
    subTitle: 'GL転送 (Transfer) → 仕訳インポート (Import) → 仕訳転記 (Post Journals) 完了',
    dateLabel: '2026-11-25',
    description: [
      'GL転送プロセスにより XLA_AE_HEADERS 5件の GL_TRANSFER_STATUS_CODE が "N"→"Y" へ更新され、XLA_AE_LINES 全15明細が GL_SL_LINK_ID (85001〜85015) を保持したまま GL_INTERFACE に投入されます。',
      '続く Journal Import により GL_INTERFACE(STATUS="PROCESSED") から GL_JE_BATCHES(95051)、GL_JE_HEADERS(2伝票: Sales Invoices 328,000円 & Receipts 1,640,000円)、GL_JE_LINES(15明細)、GL_IMPORT_REFERENCES(15参照リンク) が生成されます。',
      '最後に「仕訳の転記 (Post Journals)」が実行され、GLバッチ/ヘッダ/明細の STATUS が "P"（Posted）となって GL_BALANCES（2026-11期・9勘定）が更新されます。途中経過で発生した 不明入金仮勘定(2008)・仮受金(2009)・前受金(2010)・売掛金(3001) はすべて借方=貸方で期末残高0円となり、普通預金(1001) 借方328,000円 ＝ 売上高(4001:20万, 4002:10万)＋仮受消費税(2001:2万, 2002:8千) 貸方328,000円 が綺麗に一致確定します。'
    ],
    flagChanges: [
      { table: 'XLA_AE_HEADERS', key: '81001〜81005', column: 'GL_TRANSFER_STATUS_CODE', before: 'N', after: 'Y', note: '全5SLA仕訳ヘッダのGL転送完了' },
      { table: 'GL_JE_BATCHES / HEADERS / LINES', key: '95051 / 2ヘッダ / 15明細', column: 'STATUS', before: '(インポート後 U)', after: 'P (Posted)', note: '総勘定元帳への転記完了 (計 1,968,000円)' },
      { table: 'GL_BALANCES', key: '1001 (普通預金)', column: 'PERIOD_NET_DR', before: '0', after: '328,000', note: '最終着金資産 +328,000円確定' },
      { table: 'GL_BALANCES', key: '2008(不明) / 2009(仮受) / 2010(前受) / 3001(売掛)', column: 'PERIOD_NET_DR / CR', before: '0 / 0', after: '同額相殺 (純残高 0)', note: '不明入金→前受金→取消→売掛消込の全中間勘定が0円で完結' },
      { table: 'GL_BALANCES', key: '4001 / 4002 / 2001 / 2002', column: 'PERIOD_NET_CR', before: '0', after: '200,000 / 100,000 / 20,000 / 8,000', note: '10%売上20万+税2万・8%売上10万+税8千が確定' }
    ],
    journalPreview: [
      { note: '【GL転記後 勘定別残高サマリ (2026-11期)】DR計 1,968,000円 ＝ CR計 1,968,000円：', lines: [
        { side: 'DR', ccid: 1001, name: '普通預金 (残高: 借方 328,000)', amount: 328000 },
        { side: 'NET0', ccid: 2008, name: '不明入金仮勘定 (DR 328k / CR 328k → 残高 0)', amount: 0 },
        { side: 'NET0', ccid: 2009, name: '仮受金 UNAPP (DR 656k / CR 656k → 残高 0)', amount: 0 },
        { side: 'NET0', ccid: 2010, name: '前受金 ACTIVITY (DR 328k / CR 328k → 残高 0)', amount: 0 },
        { side: 'NET0', ccid: 3001, name: '売掛金 (DR 328k / CR 328k → 残高 0)', amount: 0 },
        { side: 'CR', ccid: 4001, name: '売上高10% (残高: 貸方 200,000)', amount: 200000 },
        { side: 'CR', ccid: 4002, name: '売上高8%軽減 (残高: 貸方 100,000)', amount: 100000 },
        { side: 'CR', ccid: 2001, name: '仮受消費税10% (残高: 貸方 20,000)', amount: 20000 },
        { side: 'CR', ccid: 2002, name: '仮受消費税8%軽減 (残高: 貸方 8,000)', amount: 8000 }
      ]}
    ],
    activeTables: {
      inserted: ['GL_INTERFACE', 'GL_JE_BATCHES', 'GL_JE_HEADERS', 'GL_JE_LINES', 'GL_IMPORT_REFERENCES'],
      updated: ['XLA_AE_HEADERS', 'GL_BALANCES'],
      referenced: ['XLA_AE_LINES', 'GL_CODE_COMBINATIONS', 'GL_PERIOD_STATUSES', 'GL_LEDGERS']
    },
    flowEdges: [
      { from: 'XLA_AE_HEADERS', to: 'GL_INTERFACE', label: 'GL転送 (N→Y)', type: 'update' },
      { from: 'XLA_AE_LINES', to: 'GL_INTERFACE', label: '15明細転送', type: 'insert' },
      { from: 'GL_INTERFACE', to: 'GL_JE_BATCHES', label: 'Journal Import', type: 'insert' },
      { from: 'GL_JE_BATCHES', to: 'GL_JE_HEADERS', label: '2伝票(STATUS=P)', type: 'insert' },
      { from: 'GL_JE_HEADERS', to: 'GL_JE_LINES', label: '15明細転記済', type: 'insert' },
      { from: 'XLA_AE_LINES', to: 'GL_IMPORT_REFERENCES', label: 'GL_SL_LINK_ID監査', type: 'insert' },
      { from: 'GL_JE_LINES', to: 'GL_BALANCES', label: '9CCID残高確定', type: 'update' }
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

const _AR_PREREC_EXPORTS = {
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
  window.FusionARPreRecData = _AR_PREREC_EXPORTS;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = _AR_PREREC_EXPORTS;
}
