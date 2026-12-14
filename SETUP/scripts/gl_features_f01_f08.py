#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Oracle Fusion Cloud Financials 26D — GLセットアップ定義データ (F01〜F08)
対象: 企業基盤・法的構造・通貨・換算レート・会計カレンダ・AFF値セット・AFF構造/デプロイ・値セット値・勘定科目階層
"""

from aff_and_common_data import DOCS_URLS, AFF_SEGMENTS


def _build_f05_rows():
    rows = []
    for seg in AFF_SEGMENTS:
        rows.append({
            "ENTERPRISE_ID": 1,
            "SANDBOX_ID": "DEFAULT",
            "VALUE_SET_ID": seg["value_set_id"],
            "MODULE_ID": "GL",
            "VALUE_SET_CODE": seg["value_set_code"],
            "DESCRIPTION": f"AFF第{seg['num']}セグメント（{seg['name']}）用独立値セット",
            "VALIDATION_TYPE": "INDEP",
            "VALUE_DATA_TYPE": "VARCHAR2",
            "VALUE_SUBTYPE": "TEXT",
            "MAXIMUM_LENGTH": seg["length"],
            "UPPERCASE_ONLY_FLAG": "Y",
            "ZERO_FILL_FLAG": seg["zero_fill"],
            "SECURITY_ENABLED_FLAG": seg["security_enabled"],
            "PROTECTED_FLAG": "N",
        })
    return rows


def _build_f06_segments():
    rows = []
    for seg in AFF_SEGMENTS:
        rows.append({
            "ENTERPRISE_ID": 1,
            "STRUCTURE_ID": 10101,
            "SEGMENT_CODE": seg["segment_code"],
            "SEGMENT_IDENTIFIER": seg["segment_code"],
            "COLUMN_NAME": seg["col"],
            "SEQUENCE_NUMBER": seg["num"],
            "DEFAULT_VALUE_SET_ID": seg["value_set_id"],
            "DISPLAY_WIDTH": max(4, seg["length"] + 2),
            "ENABLED_FLAG": "Y",
        })
    return rows


def _build_f06_segment_instances():
    rows = []
    for seg in AFF_SEGMENTS:
        rows.append({
            "ENTERPRISE_ID": 1,
            "STRUCTURE_INSTANCE_ID": 101,
            "SEGMENT_CODE": seg["segment_code"],
            "VALUE_SET_ID": seg["value_set_id"],
            "TREE_STRUCTURE_CODE": seg["tree_structure"] or None,
            "TREE_CODE": seg["tree_code"] or None,
            "DEFAULT_TYPE": seg["default_type"] or None,
            "DEFAULT_VALUE": seg["default_value"] or None,
            "REQUIRED_FLAG": seg["required"],
            "DISPLAY_FLAG": seg["display"],
            "BI_ENABLED_FLAG": seg["bi_enabled"],
            "QUERY_REQUIRED_TYPE": "N",
        })
    return rows


def _build_f07_values():
    """全9セグメントの親値・子値を網羅した FND_VS_VALUES_B / FND_VS_VALUES_TL レコード生成"""
    master = [
        # 1. 会社 (JP_VS_COMPANY: 91001)
        (91001, 70101, "00", 10, "Y", "N", "N", None, "全社グループ連結（親）"),
        (91001, 70102, "01", 20, "N", "Y", "Y", None, "日本フュージョン株式会社"),
        (91001, 70103, "02", 30, "N", "Y", "Y", None, "フュージョン東日本ソリューションズ株式会社"),
        (91001, 70104, "99", 90, "N", "Y", "Y", None, "連結消去・全社調整"),
        # 2. コストセンター (JP_VS_COST_CENTER: 91002)
        (91002, 70201, "0000", 10, "N", "Y", "Y", None, "共通コストセンター（BS科目用デフォルト）"),
        (91002, 70202, "1000", 20, "Y", "N", "N", None, "本社管理本部（親）"),
        (91002, 70203, "1100", 30, "N", "Y", "Y", None, "経理財務部"),
        (91002, 70204, "1200", 40, "N", "Y", "Y", None, "人事総務部"),
        (91002, 70205, "2000", 50, "Y", "N", "N", None, "営業本部（親）"),
        (91002, 70206, "2100", 60, "N", "Y", "Y", None, "第一営業部"),
        (91002, 70207, "2200", 70, "N", "Y", "Y", None, "第二営業部"),
        (91002, 70208, "3100", 80, "N", "Y", "Y", None, "DX開発部"),
        # 3. 勘定科目 (JP_VS_ACCOUNT: 91003)
        (91003, 70301, "1000", 10, "Y", "N", "N", "A", "資産合計（親）"),
        (91003, 70302, "1110", 20, "N", "Y", "Y", "A", "現金及び預金"),
        (91003, 70303, "1115", 25, "N", "Y", "Y", "A", "外貨預金"),
        (91003, 70304, "1120", 30, "N", "Y", "Y", "A", "売掛金"),
        (91003, 70305, "1150", 35, "N", "Y", "Y", "A", "仮払消費税"),
        (91003, 70306, "1160", 40, "N", "Y", "Y", "A", "仮払金・未達消込"),
        (91003, 70307, "1180", 45, "N", "Y", "Y", "A", "会社間未収入金"),
        (91003, 70308, "2000", 100, "Y", "N", "N", "L", "負債合計（親）"),
        (91003, 70309, "2110", 110, "N", "Y", "Y", "L", "買掛金"),
        (91003, 70310, "2140", 115, "N", "Y", "Y", "L", "未払費用"),
        (91003, 70311, "2150", 120, "N", "Y", "Y", "L", "仮受消費税"),
        (91003, 70312, "2180", 125, "N", "Y", "Y", "L", "会社間未払金"),
        (91003, 70313, "2190", 130, "N", "Y", "Y", "L", "仮勘定"),
        (91003, 70314, "3000", 200, "Y", "N", "N", "O", "純資産合計（親）"),
        (91003, 70315, "3110", 210, "N", "Y", "Y", "O", "資本金"),
        (91003, 70316, "3310", 220, "N", "Y", "Y", "O", "繰越利益剰余金"),
        (91003, 70317, "3410", 230, "N", "Y", "Y", "O", "為替換算調整勘定（CTA）"),
        (91003, 70318, "4000", 300, "Y", "N", "N", "R", "収益合計（親）"),
        (91003, 70319, "4110", 310, "N", "Y", "Y", "R", "製品売上高"),
        (91003, 70320, "4120", 320, "N", "Y", "Y", "R", "クラウド売上高"),
        (91003, 70321, "4210", 330, "N", "Y", "Y", "R", "為替差益"),
        (91003, 70322, "5000", 400, "Y", "N", "N", "E", "費用合計（親）"),
        (91003, 70323, "5110", 410, "N", "Y", "Y", "E", "外注費"),
        (91003, 70324, "5250", 420, "N", "Y", "Y", "E", "地代家賃"),
        (91003, 70325, "5260", 430, "N", "Y", "Y", "E", "システム通信費"),
        (91003, 70326, "5310", 440, "N", "Y", "Y", "E", "為替差損"),
        (91003, 70327, "5390", 450, "N", "Y", "Y", "E", "端数処理差額"),
        (91003, 70328, "9100", 910, "N", "Y", "N", "A", "統計：人員数（STAT）"),
        (91003, 70329, "9200", 920, "N", "Y", "N", "A", "統計：占有面積（STAT）"),
        # 4. 補助科目 (JP_VS_SUB_ACCOUNT: 91004)
        (91004, 70401, "000", 10, "N", "Y", "Y", None, "補助なし（デフォルト）"),
        (91004, 70402, "101", 20, "N", "Y", "Y", None, "みずほ銀行 本店 普通（円）"),
        (91004, 70403, "102", 30, "N", "Y", "Y", None, "みずほ銀行 本店 外貨（USD）"),
        (91004, 70404, "201", 40, "N", "Y", "Y", None, "国内一般取引先"),
        (91004, 70405, "202", 50, "N", "Y", "Y", None, "グループ会社間取引"),
        (91004, 70406, "301", 60, "N", "Y", "Y", None, "システム開発委託"),
        (91004, 70407, "302", 70, "N", "Y", "Y", None, "クラウド保守運用"),
        # 5. 税コード (JP_VS_TAX_CODE: 91005)
        (91005, 70501, "000", 10, "N", "Y", "Y", None, "対象外・不課税（デフォルト）"),
        (91005, 70502, "V10", 20, "N", "Y", "Y", None, "課税取引 10%"),
        (91005, 70503, "V08", 30, "N", "Y", "Y", None, "軽減税率 8%"),
        (91005, 70504, "V00", 40, "N", "Y", "Y", None, "輸出免税 0%"),
        (91005, 70505, "NON", 50, "N", "Y", "Y", None, "非課税取引"),
        # 6. 管理コード (JP_VS_MGMT_CODE: 91006)
        (91006, 70601, "0000", 10, "N", "Y", "Y", None, "指定なし（デフォルト）"),
        (91006, 70602, "PJ01", 20, "N", "Y", "Y", None, "基幹ERP刷新プロジェクト"),
        (91006, 70603, "PJ02", 30, "N", "Y", "Y", None, "AI分析基盤構築プロジェクト"),
        (91006, 70604, "IC01", 40, "N", "Y", "Y", None, "会社間相手先：日本フュージョン"),
        (91006, 70605, "IC02", 50, "N", "Y", "Y", None, "会社間相手先：東日本ソリューションズ"),
        # 7. 備考1 (JP_VS_REMARK1: 91007)
        (91007, 70701, "0000", 10, "N", "Y", "Y", None, "標準（デフォルト）"),
        (91007, 70702, "CH01", 20, "N", "Y", "Y", None, "直販チャネル"),
        (91007, 70703, "CH02", 30, "N", "Y", "Y", None, "パートナー経由チャネル"),
        # 8. 備考2 (JP_VS_REMARK2: 91008)
        (91008, 70801, "0000", 10, "N", "Y", "Y", None, "標準（デフォルト）"),
        (91008, 70802, "CT01", 20, "N", "Y", "Y", None, "年間継続契約"),
        (91008, 70803, "CT02", 30, "N", "Y", "Y", None, "スポット契約"),
        # 9. 備考3 (JP_VS_REMARK3: 91009)
        (91009, 70901, "0000", 10, "N", "Y", "Y", None, "将来拡張予備（デフォルト）"),
    ]
    b_rows = []
    tl_rows = []
    for vs_id, val_id, code, order, summ, post_f, bud_f, acct_t, desc in master:
        b_rows.append({
            "ENTERPRISE_ID": 1,
            "SANDBOX_ID": "DEFAULT",
            "VALUE_ID": val_id,
            "VALUE_SET_ID": vs_id,
            "VALUE": code,
            "ENABLED_FLAG": "Y",
            "START_DATE_ACTIVE": "2026-01-01",
            "END_DATE_ACTIVE": None,
            "SORT_ORDER": order,
            "SUMMARY_FLAG": summ,
            "FLEX_VALUE_ATTRIBUTE1": post_f,
            "FLEX_VALUE_ATTRIBUTE2": bud_f,
            "FLEX_VALUE_ATTRIBUTE3": acct_t,
        })
        tl_rows.append({
            "ENTERPRISE_ID": 1,
            "SANDBOX_ID": "DEFAULT",
            "VALUE_ID": val_id,
            "LANGUAGE": "JA",
            "SOURCE_LANG": "JA",
            "TRANSLATED_VALUE": code,
            "DESCRIPTION": desc,
        })
    return b_rows, tl_rows


_F07_B_ROWS, _F07_TL_ROWS = _build_f07_values()


FEATURES_F01_F08 = [
    {
        "id": "F01",
        "sheet_name": "F01_参照データと法的法人",
        "file_name": "GL_F01_参照データと法的法人.xlsx",
        "name": "参照データセットと法的エンティティ定義",
        "phase": "Phase 1: 企業基盤・法的構造",
        "required": "必須",
        "prerequisites": "エンタープライズ作成・日本地理情報(Geographies)ロード済み",
        "purpose": "グループ内の参照データ共有単位(SetID)と、日本の法制度・法人番号・登記住所に基づく法的エンティティ(日本フュージョン株式会社・フュージョン東日本ソリューションズ株式会社)を定義する。後続のF15で元帳およびAFFの会社セグメント値(BSV)と紐づける起点となる。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "企業のプロファイル (Enterprise Profile) / 法的構造 (Legal Structures)",
            "tasks": [
                ("参照データ・セットの管理", "Manage Reference Data Sets"),
                ("法的管轄区域の管理", "Manage Legal Jurisdictions"),
                ("法的エンティティの管理", "Manage Legal Entity"),
                ("法的エンティティ登録の管理", "Manage Legal Entity Registrations"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：企業のプロファイル / 法的構造 > 各タスクを実行",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 右側タスクドロワ「検索」で「法的エンティティの管理」等を検索。法的エンティティ登録作業時はタスク行の「スコープ」で対象法人を選択すること。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "参照データセットの確認・追加", "「参照データ・セットの管理」を開き、標準セット COMMON に加えてグループ共通セット JP_CORP_SET を登録し「保存してクローズ」を押下する。"),
            ("Step 2", "法的管轄区域の確認", "「法的管轄区域の管理」で地域=日本(JP)を検索し、法人税/商業法管轄区域(JP_CORP_LAW)が識別管轄区域(Identifying=Yes)として存在することを確認・登録する。"),
            ("Step 3", "法的エンティティ作成画面を開く", "「法的エンティティの管理」を開き、スコープ設定ポップアップで「新規作成」→「適用してタスクに進む」を選択し、作成アイコン(+)をクリックする。"),
            ("Step 4", "親会社 LE_01 の登録", "国=Japan、名前=「日本フュージョン株式会社」、法的エンティティ識別子=「JP-LE-01」、識別管轄区域=「JP_CORP_LAW」、法人番号等を登録し保存する。"),
            ("Step 5", "子会社 LE_02 の登録", "同様の手順で 2社目「フュージョン東日本ソリューションズ株式会社」(JP-LE-02) を作成する（後続のF21会社間取引テストで使用）。"),
            ("Step 6", "登記・住所の最終確認", "「法的エンティティ登録の管理」にてスコープ=対象法人を選択し、登録番号(13桁法人番号)・登記所在地が有効開始日 2026-01-01 以降で有効になっていることを確認する。"),
        ],
        "params": [
            ("参照データ・セットの管理", "セット・コード / セット名 (SET_CODE / SET_NAME)", "必須", "JP_CORP_SET / 日本フュージョン共通セット", "BU間で支払条件等を共有するための独自SetID"),
            ("法的管轄区域の管理", "管轄区域コード (JURISDICTION_CODE)", "必須", "JP_CORP_LAW", "日本国内の商法・法人登記管轄区域"),
            ("法的管轄区域の管理", "法制カテゴリ (LEGISLATIVE_CAT_CODE)", "必須", "COMMERCIAL_LAW", "法的エンティティ識別管轄として利用"),
            ("法的エンティティの管理", "名前 (NAME) [1社目]", "必須", "日本フュージョン株式会社", "親会社。BSV「01」を割当予定"),
            ("法的エンティティの管理", "法的エンティティ識別子 (LEGAL_ENTITY_IDENTIFIER)", "必須", "JP-LE-01", "一意の識別コード"),
            ("法的エンティティの管理", "名前 (NAME) [2社目]", "必須", "フュージョン東日本ソリューションズ株式会社", "子会社。BSV「02」を割当予定"),
            ("法的エンティティ登録の管理", "登録番号 (REGISTRATION_NUMBER)", "必須", "1010001099991 / 1010001099992", "国税庁法人番号13桁のサンプル値"),
        ],
        "tables": [
            {
                "table_name": "FND_SETID_SETS",
                "purpose": "参照データセット定義（COMMONおよびグループ独自セット）",
                "cols": ["ENTERPRISE_ID", "SET_ID", "LANGUAGE", "SET_CODE", "SET_NAME", "DESCRIPTION"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "SET_ID": 0, "LANGUAGE": "JA", "SET_CODE": "COMMON", "SET_NAME": "共通セット", "DESCRIPTION": "Oracle事前定義の共有参照データセット"},
                    {"ENTERPRISE_ID": 1, "SET_ID": 1001, "LANGUAGE": "JA", "SET_CODE": "JP_CORP_SET", "SET_NAME": "日本フュージョン共通セット", "DESCRIPTION": "日本法人グループ標準マスタ共有セット"},
                ],
            },
            {
                "table_name": "XLE_JURISDICTIONS_B",
                "purpose": "法的管轄区域定義（日本国内商法・税法）",
                "cols": ["JURISDICTION_ID", "JURISDICTION_CODE", "LEGISLATIVE_CAT_CODE", "GEOGRAPHY_ID", "REGISTRATION_CODE_LE", "IDENTIFYING_FLAG", "EFFECTIVE_FROM"],
                "rows": [
                    {"JURISDICTION_ID": 3001, "JURISDICTION_CODE": "JP_CORP_LAW", "LEGISLATIVE_CAT_CODE": "COMMERCIAL_LAW", "GEOGRAPHY_ID": 108, "REGISTRATION_CODE_LE": "JP_CORP_NUM", "IDENTIFYING_FLAG": "Y", "EFFECTIVE_FROM": "2026-01-01"},
                    {"JURISDICTION_ID": 3002, "JURISDICTION_CODE": "JP_INCOME_TAX", "LEGISLATIVE_CAT_CODE": "INCOME_TAX", "GEOGRAPHY_ID": 108, "REGISTRATION_CODE_LE": "JP_TAX_ID", "IDENTIFYING_FLAG": "N", "EFFECTIVE_FROM": "2026-01-01"},
                ],
            },
            {
                "table_name": "XLE_ENTITY_PROFILES",
                "purpose": "法的エンティティ基本プロファイル（2法人）",
                "cols": ["LEGAL_ENTITY_ID", "PARTY_ID", "LEGAL_ENTITY_IDENTIFIER", "NAME", "GEOGRAPHY_ID", "TYPE_OF_COMPANY", "LE_EFFECTIVE_FROM"],
                "rows": [
                    {"LEGAL_ENTITY_ID": 50001, "PARTY_ID": 800001, "LEGAL_ENTITY_IDENTIFIER": "JP-LE-01", "NAME": "日本フュージョン株式会社", "GEOGRAPHY_ID": 108, "TYPE_OF_COMPANY": "CORPORATION", "LE_EFFECTIVE_FROM": "2026-01-01"},
                    {"LEGAL_ENTITY_ID": 50002, "PARTY_ID": 800002, "LEGAL_ENTITY_IDENTIFIER": "JP-LE-02", "NAME": "フュージョン東日本ソリューションズ株式会社", "GEOGRAPHY_ID": 108, "TYPE_OF_COMPANY": "CORPORATION", "LE_EFFECTIVE_FROM": "2026-01-01"},
                ],
            },
            {
                "table_name": "XLE_REGISTRATIONS",
                "purpose": "法的エンティティ登記情報・法人番号登録",
                "cols": ["REGISTRATION_ID", "SOURCE_TABLE", "SOURCE_ID", "JURISDICTION_ID", "REGISTERED_NAME", "REGISTRATION_NUMBER", "LOCATION_ID", "EFFECTIVE_FROM"],
                "rows": [
                    {"REGISTRATION_ID": 60001, "SOURCE_TABLE": "XLE_ENTITY_PROFILES", "SOURCE_ID": 50001, "JURISDICTION_ID": 3001, "REGISTERED_NAME": "日本フュージョン株式会社", "REGISTRATION_NUMBER": "1010001099991", "LOCATION_ID": 9001, "EFFECTIVE_FROM": "2026-01-01"},
                    {"REGISTRATION_ID": 60002, "SOURCE_TABLE": "XLE_ENTITY_PROFILES", "SOURCE_ID": 50002, "JURISDICTION_ID": 3001, "REGISTERED_NAME": "フュージョン東日本ソリューションズ株式会社", "REGISTRATION_NUMBER": "1010001099992", "LOCATION_ID": 9002, "EFFECTIVE_FROM": "2026-01-01"},
                ],
            },
        ],
    },
    {
        "id": "F02",
        "sheet_name": "F02_通貨の定義と有効化",
        "file_name": "GL_F02_通貨の定義と有効化.xlsx",
        "name": "通貨の定義・有効化",
        "phase": "Phase 2: 通貨・レート・カレンダ",
        "required": "必須",
        "prerequisites": "なし（初期実装環境でISO通貨はシード済み、有効化・小数点精度の確認が必須）",
        "purpose": "プライマリ元帳の機能通貨(JPY)、レポート通貨および外貨取引通貨(USD, EUR)、統計仕訳単位(STAT)がシステム上で有効であり、日本円の小数点桁数(Precision=0)・最小会計単位(1)が日本会計基準どおりに設定されていることを確認・有効化する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [("通貨の管理", "Manage Currencies")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 通貨の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→ タスク「通貨の管理」をクリック（スコープ不要）。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "タスク画面を開く", "「設定および保守」から「通貨の管理 (Manage Currencies)」画面を起動する。"),
            ("Step 2", "日本円(JPY)の検索と精度確認", "通貨コード「JPY」で検索し、有効(Enabled)=チェック有、精度(Precision)=0、拡張精度=2、最小会計単位=1、通貨記号=¥ であることを確認する。"),
            ("Step 3", "主要外貨の有効化", "「USD」（米ドル: 精度=2）および「EUR」（ユーロ: 精度=2）を検索し、「有効」チェックボックスがONであることを確認（未有効ならON）。"),
            ("Step 4", "統計通貨(STAT)の確認", "通貨コード「STAT」を検索し、CURRENCY_FLAG=N（統計単位）として有効であることを確認する（F12・F23の人員/面積配賦用）。"),
            ("Step 5", "設定保存", "画面右上「保存してクローズ」をクリックする。"),
        ],
        "params": [
            ("通貨の管理", "日本円 (JPY)", "必須", "PRECISION=0 / EXTENDED_PRECISION=2 / MAU=1 / SYMBOL=¥", "端数が出ない円貨仕様の確認"),
            ("通貨の管理", "米ドル (USD)", "必須", "PRECISION=2 / EXTENDED_PRECISION=5 / MAU=0.01 / SYMBOL=$", "ALCレポート通貨・外貨再評価用"),
            ("通貨の管理", "ユーロ (EUR)", "任意", "PRECISION=2 / EXTENDED_PRECISION=5 / MAU=0.01 / SYMBOL=€", "欧州外貨取引向け"),
            ("通貨の管理", "統計単位 (STAT)", "任意", "CURRENCY_FLAG=N / ENABLED_FLAG=Y", "統計仕訳・配賦基準入力用"),
        ],
        "tables": [
            {
                "table_name": "FND_CURRENCIES_B",
                "purpose": "利用する機能通貨・取引通貨・統計通貨マスタ",
                "cols": ["ENTERPRISE_ID", "CURRENCY_CODE", "ENABLED_FLAG", "CURRENCY_FLAG", "ISSUING_TERRITORY_CODE", "PRECISION", "EXTENDED_PRECISION", "MINIMUM_ACCOUNTABLE_UNIT", "SYMBOL", "ISO_FLAG", "START_DATE_ACTIVE"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "CURRENCY_CODE": "JPY", "ENABLED_FLAG": "Y", "CURRENCY_FLAG": "Y", "ISSUING_TERRITORY_CODE": "JP", "PRECISION": 0, "EXTENDED_PRECISION": 2, "MINIMUM_ACCOUNTABLE_UNIT": 1, "SYMBOL": "¥", "ISO_FLAG": "Y", "START_DATE_ACTIVE": "1950-01-01"},
                    {"ENTERPRISE_ID": 1, "CURRENCY_CODE": "USD", "ENABLED_FLAG": "Y", "CURRENCY_FLAG": "Y", "ISSUING_TERRITORY_CODE": "US", "PRECISION": 2, "EXTENDED_PRECISION": 5, "MINIMUM_ACCOUNTABLE_UNIT": 0.01, "SYMBOL": "$", "ISO_FLAG": "Y", "START_DATE_ACTIVE": "1950-01-01"},
                    {"ENTERPRISE_ID": 1, "CURRENCY_CODE": "EUR", "ENABLED_FLAG": "Y", "CURRENCY_FLAG": "Y", "ISSUING_TERRITORY_CODE": "EU", "PRECISION": 2, "EXTENDED_PRECISION": 5, "MINIMUM_ACCOUNTABLE_UNIT": 0.01, "SYMBOL": "€", "ISO_FLAG": "Y", "START_DATE_ACTIVE": "1999-01-01"},
                    {"ENTERPRISE_ID": 1, "CURRENCY_CODE": "STAT", "ENABLED_FLAG": "Y", "CURRENCY_FLAG": "N", "ISSUING_TERRITORY_CODE": None, "PRECISION": 2, "EXTENDED_PRECISION": 2, "MINIMUM_ACCOUNTABLE_UNIT": None, "SYMBOL": None, "ISO_FLAG": "N", "START_DATE_ACTIVE": "1950-01-01"},
                ],
            }
        ],
    },
    {
        "id": "F03",
        "sheet_name": "F03_換算レートと日次レート",
        "file_name": "GL_F03_換算レートと日次レート.xlsx",
        "name": "換算レートタイプと日次レートの定義",
        "phase": "Phase 2: 通貨・レート・カレンダ",
        "required": "必須（外貨・ALC利用時）",
        "prerequisites": "F02 通貨の有効化",
        "purpose": "日常仕訳用(Corporate)、取引時スポット(Spot)、期末外貨再評価・決算換算用(Period End / Period Average)の換算レートタイプとクロスレート設定、および日次為替レート（USD↔JPY, EUR↔JPY）を登録する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [
                ("換算レート・タイプの管理", "Manage Conversion Rate Types"),
                ("日次レートの管理", "Manage Daily Rates"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 換算レート・タイプの管理 / 日次レートの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→ 各タスクを実行（日次レート一括登録は画面内「スプレッドシートでの作成」ADFdi機能を使用可能）。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "標準レートタイプの確認", "「換算レート・タイプの管理」を開き、シード済みの Corporate / Spot / User レートタイプが存在することを確認する。"),
            ("Step 2", "期末レート・平均レートタイプ作成", "追加行(+)より「JP_PERIOD_END（期末決算レート）」「JP_PERIOD_AVG（期中平均レート）」を作成する。"),
            ("Step 3", "クロスレート設定", "Corporate レートに対し「クロス・レート使用可能」をON、対照通貨（Pivot Currency）=「JPY」に設定し、JPY軸でUSD/EUR間クロスレートを自動算出可能にする。"),
            ("Step 4", "日次レート画面へ移動", "「日次レートの管理」タスクを開き、「日次レート」タブを選択して「スプレッドシートでの作成」または画面上の「行の追加」を押下する。"),
            ("Step 5", "日次為替レートの登録", "換算元=USD、換算先=JPY、レートタイプ=Corporate、開始日=2026-04-01、レート=150.00 を入力する（逆レート 0.006667 が自動計算される）。"),
            ("Step 6", "月末再評価用レートの登録", "2026-04-30付で JP_PERIOD_END レート（USD→JPY = 152.50）を登録し、F22 外貨再評価で利用できるよう保存する。"),
        ],
        "params": [
            ("換算レート・タイプの管理", "社内レート (Corporate)", "必須", "ENABLE_CROSS_RATE_FLAG=Y / PIVOT=JPY", "日常取引・レポート通貨換算の基本レート"),
            ("換算レート・タイプの管理", "期末決算レート (JP_PERIOD_END)", "任意", "ENABLE_CROSS_RATE_FLAG=N", "F22 期末外貨再評価(TTM)に使用"),
            ("換算レート・タイプの管理", "期中平均レート (JP_PERIOD_AVG)", "任意", "ENABLE_CROSS_RATE_FLAG=N", "損益科目の外貨換算(Translation)に使用"),
            ("日次レートの管理", "USD → JPY (2026-04-01 Corporate)", "必須", "150.00 (逆レート: 0.00666667)", "期首社内標準レート"),
            ("日次レートの管理", "USD → JPY (2026-04-30 JP_PERIOD_END)", "必須", "152.50 (逆レート: 0.00655738)", "2026年4月末再評価テスト用TTM"),
        ],
        "tables": [
            {
                "table_name": "GL_DAILY_CONVERSION_TYPES",
                "purpose": "換算レートタイプおよびクロスレート軸通貨設定",
                "cols": ["CONVERSION_TYPE", "USER_CONVERSION_TYPE", "DESCRIPTION", "ENABLE_CROSS_RATE_FLAG", "PIVOT_CURRENCY_CODE"],
                "rows": [
                    {"CONVERSION_TYPE": "Corporate", "USER_CONVERSION_TYPE": "社内標準レート", "DESCRIPTION": "社内標準の月次・日次換算レート（クロスレート有効）", "ENABLE_CROSS_RATE_FLAG": "Y", "PIVOT_CURRENCY_CODE": "JPY"},
                    {"CONVERSION_TYPE": "Spot", "USER_CONVERSION_TYPE": "スポットレート", "DESCRIPTION": "銀行決済・直物スポットレート", "ENABLE_CROSS_RATE_FLAG": "N", "PIVOT_CURRENCY_CODE": None},
                    {"CONVERSION_TYPE": "JP_PERIOD_END", "USER_CONVERSION_TYPE": "期末決算レート", "DESCRIPTION": "月末・期末BS再評価および換算用レート", "ENABLE_CROSS_RATE_FLAG": "N", "PIVOT_CURRENCY_CODE": None},
                    {"CONVERSION_TYPE": "JP_PERIOD_AVG", "USER_CONVERSION_TYPE": "期中平均レート", "DESCRIPTION": "PL科目外貨換算用の期中平均レート", "ENABLE_CROSS_RATE_FLAG": "N", "PIVOT_CURRENCY_CODE": None},
                ],
            },
            {
                "table_name": "GL_DAILY_RATES",
                "purpose": "日次為替レート（GL_DAILY_RATES_INTERFACE 経由取込後の実格納表）",
                "cols": ["FROM_CURRENCY", "TO_CURRENCY", "CONVERSION_DATE", "CONVERSION_TYPE", "CONVERSION_RATE", "INVERSE_CONVERSION_RATE"],
                "rows": [
                    {"FROM_CURRENCY": "USD", "TO_CURRENCY": "JPY", "CONVERSION_DATE": "2026-04-01", "CONVERSION_TYPE": "Corporate", "CONVERSION_RATE": 150.00, "INVERSE_CONVERSION_RATE": 0.00666667},
                    {"FROM_CURRENCY": "EUR", "TO_CURRENCY": "JPY", "CONVERSION_DATE": "2026-04-01", "CONVERSION_TYPE": "Corporate", "CONVERSION_RATE": 162.00, "INVERSE_CONVERSION_RATE": 0.00617284},
                    {"FROM_CURRENCY": "USD", "TO_CURRENCY": "JPY", "CONVERSION_DATE": "2026-04-30", "CONVERSION_TYPE": "JP_PERIOD_END", "CONVERSION_RATE": 152.50, "INVERSE_CONVERSION_RATE": 0.00655738},
                    {"FROM_CURRENCY": "USD", "TO_CURRENCY": "JPY", "CONVERSION_DATE": "2026-04-30", "CONVERSION_TYPE": "JP_PERIOD_AVG", "CONVERSION_RATE": 151.20, "INVERSE_CONVERSION_RATE": 0.00661376},
                ],
            },
        ],
    },
    {
        "id": "F04",
        "sheet_name": "F04_会計期間と会計カレンダ",
        "file_name": "GL_F04_会計期間と会計カレンダ.xlsx",
        "name": "会計期間タイプと会計カレンダの定義",
        "phase": "Phase 2: 通貨・レート・カレンダ",
        "required": "必須",
        "prerequisites": "なし",
        "purpose": "日本企業の会計年度（4月1日〜翌年3月31日）に合わせ、月次12期間＋期末決算調整期間1期間＝年13期間の会計カレンダ「JP_FY_CAL」を構築し、各期間の開始/終了日・四半期・会計年度を生成する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [("会計カレンダの管理", "Manage Accounting Calendars")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 会計カレンダの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→ タスク「会計カレンダの管理」を開き「作成(+)」を押下。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "会計カレンダの作成開始", "「会計カレンダの管理」画面にて「作成(+)」ボタンをクリックする。"),
            ("Step 2", "カレンダ基本属性の入力", "名前=「JP_FY_CAL」、説明=「日本標準会計カレンダ(4月始-年13期間)」、開始日=「2026-04-01」、期間頻度=「月次」を入力する。"),
            ("Step 3", "調整期間および期間名書式の指定", "年度終了時の調整期間=「1 (決算調整期間)」を指定し、期間名の形式を「YYYY-MM」、決算調整期間接頭辞を「ADJ-」に設定する。"),
            ("Step 4", "期間詳細の自動生成", "「次へ」をクリックすると 2026-04〜2027-03 および ADJ-26 の13期間（GL_PERIODS）が自動生成される。"),
            ("Step 5", "期間名と会計年度・日付の検証", "2026-04〜2026-12 が FISCAL_YEAR=2026 かつ 2027-01〜2027-03 も日本会計年度基準で FISCAL_YEAR=2026（第4四半期）になっていることを確認する。"),
            ("Step 6", "翌年度の追加（必要時）と保存", "テスト用に翌年度「年の追加」で2027年度（2027-04〜2028-03）も事前生成し、「保存してクローズ」を押下する。"),
        ],
        "params": [
            ("会計カレンダの作成", "カレンダ名 (PERIOD_SET_NAME)", "必須", "JP_FY_CAL", "元帳作成(F13)時に指定する識別名"),
            ("会計カレンダの作成", "期間タイプ (PERIOD_TYPE)", "必須", "JP_MONTH_13 (年13期間・会計年度基準 F)", "月次12＋決算調整1"),
            ("会計カレンダの作成", "開始日 / 年度範囲", "必須", "2026-04-01 〜 2027-03-31 (2026年度)", "日本の一般的な4月期首・3月決算"),
            ("期間生成オプション", "調整期間数 (ADJ_PERIODS_NUM)", "必須", "1 (期間名: ADJ-26 / 2027-03-31同日)", "ADJUSTMENT_PERIOD_FLAG = Y"),
        ],
        "tables": [
            {
                "table_name": "GL_PERIOD_TYPES",
                "purpose": "会計期間タイプ定義（年13期間・会計年度基準）",
                "cols": ["PERIOD_TYPE", "USER_PERIOD_TYPE", "NUMBER_PER_FISCAL_YEAR", "YEAR_TYPE_IN_NAME", "DESCRIPTION"],
                "rows": [
                    {"PERIOD_TYPE": "JP_MONTH_13", "USER_PERIOD_TYPE": "日本月次13期間", "NUMBER_PER_FISCAL_YEAR": 13, "YEAR_TYPE_IN_NAME": "F", "DESCRIPTION": "4月始・月次12期間＋年度末調整1期間"},
                ],
            },
            {
                "table_name": "GL_PERIOD_SETS",
                "purpose": "会計カレンダヘッダ定義",
                "cols": ["PERIOD_SET_NAME", "DESCRIPTION"],
                "rows": [
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "DESCRIPTION": "日本フュージョングループ標準会計カレンダ（4月〜3月・調整期間あり）"},
                ],
            },
            {
                "table_name": "GL_CALENDARS",
                "purpose": "Fusion拡張会計カレンダ定義",
                "cols": ["CALENDAR_ID", "PERIOD_SET_NAME", "USER_PERIOD_SET_NAME", "PERIOD_TYPE", "DESCRIPTION", "ADJ_PERIODS_NUM", "SECURITY_FLAG"],
                "rows": [
                    {"CALENDAR_ID": 4001, "PERIOD_SET_NAME": "JP_FY_CAL", "USER_PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_TYPE": "JP_MONTH_13", "DESCRIPTION": "日本標準4月期首カレンダ", "ADJ_PERIODS_NUM": 1, "SECURITY_FLAG": "N"},
                ],
            },
            {
                "table_name": "GL_PERIODS",
                "purpose": "2026年度 全13会計期間および翌年度期首期間",
                "cols": ["PERIOD_SET_NAME", "PERIOD_NAME", "PERIOD_TYPE", "START_DATE", "END_DATE", "FISCAL_YEAR", "PERIOD_NUM", "QUARTER_NUM", "ADJUSTMENT_PERIOD_FLAG"],
                "rows": [
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-04", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-04-01", "END_DATE": "2026-04-30", "FISCAL_YEAR": 2026, "PERIOD_NUM": 1, "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-05", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-05-01", "END_DATE": "2026-05-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 2, "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-06", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-06-01", "END_DATE": "2026-06-30", "FISCAL_YEAR": 2026, "PERIOD_NUM": 3, "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-07", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-07-01", "END_DATE": "2026-07-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 4, "QUARTER_NUM": 2, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-08", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-08-01", "END_DATE": "2026-08-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 5, "QUARTER_NUM": 2, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-09", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-09-01", "END_DATE": "2026-09-30", "FISCAL_YEAR": 2026, "PERIOD_NUM": 6, "QUARTER_NUM": 2, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-10", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-10-01", "END_DATE": "2026-10-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 7, "QUARTER_NUM": 3, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-11", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-11-01", "END_DATE": "2026-11-30", "FISCAL_YEAR": 2026, "PERIOD_NUM": 8, "QUARTER_NUM": 3, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2026-12", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2026-12-01", "END_DATE": "2026-12-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 9, "QUARTER_NUM": 3, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2027-01", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2027-01-01", "END_DATE": "2027-01-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 10, "QUARTER_NUM": 4, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2027-02", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2027-02-01", "END_DATE": "2027-02-28", "FISCAL_YEAR": 2026, "PERIOD_NUM": 11, "QUARTER_NUM": 4, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2027-03", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2027-03-01", "END_DATE": "2027-03-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 12, "QUARTER_NUM": 4, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "ADJ-26", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2027-03-31", "END_DATE": "2027-03-31", "FISCAL_YEAR": 2026, "PERIOD_NUM": 13, "QUARTER_NUM": 4, "ADJUSTMENT_PERIOD_FLAG": "Y"},
                    {"PERIOD_SET_NAME": "JP_FY_CAL", "PERIOD_NAME": "2027-04", "PERIOD_TYPE": "JP_MONTH_13", "START_DATE": "2027-04-01", "END_DATE": "2027-04-30", "FISCAL_YEAR": 2027, "PERIOD_NUM": 1, "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                ],
            },
        ],
    },
    {
        "id": "F05",
        "sheet_name": "F05_AFF値セットの定義",
        "file_name": "GL_F05_AFF値セットの定義.xlsx",
        "name": "勘定科目体系（AFF）値セットの定義（全9セグメント）",
        "phase": "Phase 3: AFF 9セグメント構築",
        "required": "必須",
        "prerequisites": "なし（第2セグメント名は必ず「コストセンター」として設計）",
        "purpose": "指定勘定体系「会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3」を構成する全9個の独立値セット(Validation Type = Independent)を定義する。会社およびコストセンターはデータセキュリティ有効フラグをYとする。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [("勘定科目体系値セットの管理", "Manage Chart of Accounts Value Sets")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 勘定科目体系値セットの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→「勘定科目体系値セットの管理」を開き「作成(+)」を押下。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "値セット管理画面を開く", "「勘定科目体系値セットの管理」画面を開き、「作成(+)」アイコンをクリックする。"),
            ("Step 2", "第1セグメント（会社）値セット作成", "値セットコード=「JP_VS_COMPANY」、モジュール=「General Ledger」、検証タイプ=「独立」、値データ型=「文字」、最大長=「2」、ゼロ埋め=ON、セキュリティ有効=ON で作成する。"),
            ("Step 3", "第2セグメント（コストセンター）値セット作成", "値セットコード=「JP_VS_COST_CENTER」、最大長=「4」、ゼロ埋め=ON、セキュリティ有効=ON で作成する（※名称・説明ともに必ず「コストセンター」と表記）。"),
            ("Step 4", "第3セグメント（勘定科目）値セット作成", "値セットコード=「JP_VS_ACCOUNT」、最大長=「4」、ゼロ埋め=ON で作成する（セキュリティは原則OFF）。"),
            ("Step 5", "第4〜第9セグメント値セット作成", "JP_VS_SUB_ACCOUNT(長3), JP_VS_TAX_CODE(長3), JP_VS_MGMT_CODE(長4), JP_VS_REMARK1(長4), JP_VS_REMARK2(長4), JP_VS_REMARK3(長4) を順次作成する。"),
            ("Step 6", "全9値セットの保存確認", "「保存してクローズ」後、接頭辞「JP_VS_」で検索し9件すべてが独立値セットとして登録されていることを確認する。"),
        ],
        "params": [
            ("値セットの作成", "1. 会社 (JP_VS_COMPANY)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=2 / ZERO=Y / SEC=Y", "貸借一致セグメント用値セット"),
            ("値セットの作成", "2. コストセンター (JP_VS_COST_CENTER)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=4 / ZERO=Y / SEC=Y", "コストセンター（管理セグメント兼用）"),
            ("値セットの作成", "3. 勘定科目 (JP_VS_ACCOUNT)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=4 / ZERO=Y / SEC=N", "固有勘定科目用値セット"),
            ("値セットの作成", "4. 補助科目 (JP_VS_SUB_ACCOUNT)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=3 / ZERO=Y / SEC=N", "補助内訳用値セット"),
            ("値セットの作成", "5. 税コード (JP_VS_TAX_CODE)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=3 / ZERO=N / SEC=N", "税コード(V10/V08等)用値セット"),
            ("値セットの作成", "6. 管理コード (JP_VS_MGMT_CODE)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=4 / ZERO=N / SEC=N", "プロジェクト/相手先管理用値セット"),
            ("値セットの作成", "7〜9. 備考1〜備考3 (JP_VS_REMARK1..3)", "必須", "TYPE=INDEP / VARCHAR2 / LEN=4 / ZERO=N / SEC=N", "拡張分析・予備用値セット3本"),
        ],
        "tables": [
            {
                "table_name": "FND_VS_VALUE_SETS",
                "purpose": "AFF 全9セグメント分の独立値セット定義（F05作成結果）",
                "cols": ["ENTERPRISE_ID", "SANDBOX_ID", "VALUE_SET_ID", "MODULE_ID", "VALUE_SET_CODE", "DESCRIPTION", "VALIDATION_TYPE", "VALUE_DATA_TYPE", "VALUE_SUBTYPE", "MAXIMUM_LENGTH", "UPPERCASE_ONLY_FLAG", "ZERO_FILL_FLAG", "SECURITY_ENABLED_FLAG", "PROTECTED_FLAG"],
                "rows": _build_f05_rows(),
            }
        ],
    },
    {
        "id": "F06",
        "sheet_name": "F06_AFF構造とデプロイ",
        "file_name": "GL_F06_AFF構造とデプロイ.xlsx",
        "name": "勘定科目体系（AFF）構造・インスタンス・デプロイ",
        "phase": "Phase 3: AFF 9セグメント構築",
        "required": "必須",
        "prerequisites": "F05 AFF 9セグメント値セットの作成完了",
        "purpose": "「会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3」の9セグメント構造 (JP_AFF_9SEG)、セグメントラベル割当、構造インスタンス(COA ID=101)、動的組合せ挿入設定を構築し、フレックスフィールドをデプロイ（コンパイル）する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [
                ("勘定科目体系構造の管理", "Manage Chart of Accounts Structures"),
                ("勘定科目体系構造インスタンスの管理", "Manage Chart of Accounts Structure Instances"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 勘定科目体系構造の管理 / インスタンスの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → キーフレックスフィールドコード「GL#」(General Ledger Accounting Flexfield) を検索し「構造の管理」「構造インスタンスの管理」「フレックスフィールドのデプロイ」を実行。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "構造の管理画面を開く", "「勘定科目体系構造の管理」を開き、キーフレックスフィールドコード「GL#」で検索して「構造の管理」ボタンを押下する。"),
            ("Step 2", "AFF構造ヘッダ作成", "「作成(+)」より構造コード=「JP_AFF_9SEG」、名前=「日本標準AFF9セグメント体系」、区切り文字=「-」、有効=ON として保存する。"),
            ("Step 3", "全9セグメント追加と物理列割当", "順次「作成(+)」で順序1〜9（会社=SEGMENT1, コストセンター=SEGMENT2, 勘定科目=SEGMENT3, 補助科目=SEGMENT4, 税コード=SEGMENT5, 管理コード=SEGMENT6, 備考1=SEGMENT7, 備考2=SEGMENT8, 備考3=SEGMENT9）をデフォルト値セット付きで登録する。"),
            ("Step 4", "セグメントラベル割当", "会社に「主貸借一致セグメント(GL_BALANCING)」、コストセンターに「コストセンター(GL_COST_CTR)」および「管理セグメント(GL_MANAGEMENT)」、勘定科目に「固有勘定科目セグメント(GL_ACCOUNT)」を割り当てる。"),
            ("Step 5", "構造インスタンス作成", "「勘定科目体系構造インスタンスの管理」へ進み、構造インスタンスコード=「JP_AFF_9SEG」（STRUCTURE_INSTANCE_NUMBER=101）を作成し、「動的組合せ作成許可」=ON、「短縮別名有効」=ON に設定する。"),
            ("Step 6", "セグメントインスタンス設定", "各セグメントの必須=Y・BI有効=Y・初期値(会社=01, コストセンター/管理コード/備考1..3=0000, 補助科目/税コード=000)とツリーコードを設定して保存する。"),
            ("Step 7", "フレックスフィールドのデプロイ", "親画面へ戻り「フレックスフィールドのデプロイ」ボタンを押下し、デプロイステータスが緑チェック（デプロイ済み）になるまで待機する。"),
        ],
        "params": [
            ("構造ヘッダ", "構造コード / 区切り文字", "必須", "JP_AFF_9SEG / - (ハイフン)", "全モジュール共通9軸構造"),
            ("セグメント定義(1〜9)", "順序・セグメント名・物理列", "必須", "1:会社(SEG1) - 2:コストセンター(SEG2) - 3:勘定科目(SEG3) - 4:補助科目(SEG4) - 5:税コード(SEG5) - 6:管理コード(SEG6) - 7:備考1(SEG7) - 8:備考2(SEG8) - 9:備考3(SEG9)", "ユーザー指示の9セグメント順を厳守"),
            ("セグメントラベル", "必須ラベル割当", "必須", "会社=GL_BALANCING / コストセンター=GL_COST_CTR & GL_MANAGEMENT / 勘定科目=GL_ACCOUNT", "GL仕訳・Essbase・DASの制御軸"),
            ("構造インスタンス", "動的組合せ作成 / 短縮別名", "必須", "DYNAMIC_COMBO_CREATION_FLAG=Y / SHA_ENABLED_FLAG=Y", "取引計上時のCCID自動生成を許可"),
            ("デプロイ実行", "デプロイ結果ステータス", "必須", "デプロイ済み (エラー0件 / 警告確認済み)", "F07値登録やF13元帳作成前にデプロイ必須"),
        ],
        "tables": [
            {
                "table_name": "FND_KF_STRUCTURES_B",
                "purpose": "AFF構造ヘッダ定義 (JP_AFF_9SEG)",
                "cols": ["ENTERPRISE_ID", "APPLICATION_ID", "KEY_FLEXFIELD_CODE", "STRUCTURE_ID", "STRUCTURE_CODE", "DELIMITER", "ENABLED_FLAG"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "APPLICATION_ID": 101, "KEY_FLEXFIELD_CODE": "GL#", "STRUCTURE_ID": 10101, "STRUCTURE_CODE": "JP_AFF_9SEG", "DELIMITER": "-", "ENABLED_FLAG": "Y"},
                ],
            },
            {
                "table_name": "FND_KF_SEGMENTS_B",
                "purpose": "AFF 9セグメント定義（SEGMENT1〜SEGMENT9）",
                "cols": ["ENTERPRISE_ID", "STRUCTURE_ID", "SEGMENT_CODE", "SEGMENT_IDENTIFIER", "COLUMN_NAME", "SEQUENCE_NUMBER", "DEFAULT_VALUE_SET_ID", "DISPLAY_WIDTH", "ENABLED_FLAG"],
                "rows": _build_f06_segments(),
            },
            {
                "table_name": "FND_KF_LABELED_SEGMENTS",
                "purpose": "セグメントラベル割当（貸借一致・コストセンター・管理・勘定科目）",
                "cols": ["ENTERPRISE_ID", "STRUCTURE_ID", "SEGMENT_CODE", "SEGMENT_LABEL_CODE"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "STRUCTURE_ID": 10101, "SEGMENT_CODE": "COMPANY", "SEGMENT_LABEL_CODE": "GL_BALANCING"},
                    {"ENTERPRISE_ID": 1, "STRUCTURE_ID": 10101, "SEGMENT_CODE": "COST_CENTER", "SEGMENT_LABEL_CODE": "GL_COST_CTR"},
                    {"ENTERPRISE_ID": 1, "STRUCTURE_ID": 10101, "SEGMENT_CODE": "COST_CENTER", "SEGMENT_LABEL_CODE": "GL_MANAGEMENT"},
                    {"ENTERPRISE_ID": 1, "STRUCTURE_ID": 10101, "SEGMENT_CODE": "ACCOUNT", "SEGMENT_LABEL_CODE": "GL_ACCOUNT"},
                ],
            },
            {
                "table_name": "FND_KF_STR_INSTANCES_B",
                "purpose": "AFF構造インスタンス定義（COA ID = 101）",
                "cols": ["ENTERPRISE_ID", "APPLICATION_ID", "KEY_FLEXFIELD_CODE", "STRUCTURE_INSTANCE_ID", "STRUCTURE_INSTANCE_NUMBER", "STRUCTURE_INSTANCE_CODE", "STRUCTURE_ID", "DYNAMIC_COMBO_CREATION_FLAG", "SHA_ENABLED_FLAG", "ENABLED_FLAG"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "APPLICATION_ID": 101, "KEY_FLEXFIELD_CODE": "GL#", "STRUCTURE_INSTANCE_ID": 101, "STRUCTURE_INSTANCE_NUMBER": 101, "STRUCTURE_INSTANCE_CODE": "JP_AFF_9SEG", "STRUCTURE_ID": 10101, "DYNAMIC_COMBO_CREATION_FLAG": "Y", "SHA_ENABLED_FLAG": "Y", "ENABLED_FLAG": "Y"},
                ],
            },
            {
                "table_name": "FND_KF_SEGMENT_INSTANCES",
                "purpose": "AFF構造インスタンス配下9セグメントのインスタンス属性",
                "cols": ["ENTERPRISE_ID", "STRUCTURE_INSTANCE_ID", "SEGMENT_CODE", "VALUE_SET_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "DEFAULT_TYPE", "DEFAULT_VALUE", "REQUIRED_FLAG", "DISPLAY_FLAG", "BI_ENABLED_FLAG", "QUERY_REQUIRED_TYPE"],
                "rows": _build_f06_segment_instances(),
            },
        ],
    },
    {
        "id": "F07",
        "sheet_name": "F07_AFF値セット値の定義",
        "file_name": "GL_F07_AFF値セット値の定義.xlsx",
        "name": "勘定科目体系（AFF）値セット値の定義（全9セグメント）",
        "phase": "Phase 3: AFF 9セグメント構築",
        "required": "必須",
        "prerequisites": "F05 値セット作成、F06 AFF構造・デプロイ完了（値属性反映のためデプロイ後に値を投入）",
        "purpose": "全9セグメント（会社・コストセンター・勘定科目・補助科目・税コード・管理コード・備考1〜3）に対して親値（要約用: SUMMARY_FLAG=Y, 転記不可）および明細子値（転記・予算許可）を登録する。勘定科目には勘定タイプ(A/L/O/R/E)を付与する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [("勘定科目体系値セット値の管理", "Manage Chart of Accounts Value Set Values")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 勘定科目体系値セット値の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→「勘定科目体系値セット値の管理」を開き、対象値セットコードで検索して「値の管理」を押下。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "値セットを検索して値の管理を開く", "「勘定科目体系値セット値の管理」にて「JP_VS_」で検索し、対象値セット行を選択して「値の管理」をクリックする。"),
            ("Step 2", "会社値(JP_VS_COMPANY)の登録", "親値 00（要約=Y, 転記=N）および子値 01（日本フュージョン）、02（東日本ソリューションズ）、99（連結調整）を登録する。"),
            ("Step 3", "コストセンター値(JP_VS_COST_CENTER)の登録", "共通 0000、親値 1000（本社管理本部）・2000（営業本部）、および子コストセンター 1100, 1200, 2100, 2200, 3100 を登録する。"),
            ("Step 4", "勘定科目値(JP_VS_ACCOUNT)の登録", "親科目(1000..5000: 要約=Y, 転記=N)と子科目(1110〜9200: 要約=N, 転記=Y)を登録し、勘定科目タイプ(A/L/O/R/E)を正しく選択する。"),
            ("Step 5", "補助科目・税コード・管理コード・備考1〜3の登録", "残り6つの値セット(JP_VS_SUB_ACCOUNT〜JP_VS_REMARK3)それぞれにデフォルト値(000 / 0000)および業務サンプル値を登録する。"),
            ("Step 6", "保存と一括登録時のヒント", "実機での大量登録時は「設定および保守 > ファイルベース・データ・インポート」または迅速実装スプレッドシートからの一括投入を推奨。"),
        ],
        "params": [
            ("親ノード値の共通設定", "要約(SUMMARY_FLAG) / 転記・予算許可", "必須", "SUMMARY_FLAG=Y / 転記許可=N / 予算許可=N", "親値に直接仕訳が切られるのを防止"),
            ("子(明細)値の共通設定", "要約(SUMMARY_FLAG) / 転記・予算許可", "必須", "SUMMARY_FLAG=N / 転記許可=Y / 予算許可=Y", "統計科目(9100/9200)のみ予算許可=N"),
            ("勘定科目タイプ(ATTR3)", "A / L / O / R / E の選択", "必須", "A:資産 / L:負債 / O:純資産 / R:収益 / E:費用", "年度末損益振替(R/E→繰越利益剰余金)判定に使用"),
            ("全9セグメント登録件数", "サンプル収録レコード数", "必須", "全55値（会社4・CC8・科目29・補助7・税5・管理5・備考1/2各3・備考3 1）", "後続F08〜F24で全値を利用"),
        ],
        "tables": [
            {
                "table_name": "FND_VS_VALUES_B",
                "purpose": "AFF 全9セグメントの値コードおよびGL予約属性（転記/予算/勘定タイプ）",
                "cols": ["ENTERPRISE_ID", "SANDBOX_ID", "VALUE_ID", "VALUE_SET_ID", "VALUE", "ENABLED_FLAG", "START_DATE_ACTIVE", "END_DATE_ACTIVE", "SORT_ORDER", "SUMMARY_FLAG", "FLEX_VALUE_ATTRIBUTE1", "FLEX_VALUE_ATTRIBUTE2", "FLEX_VALUE_ATTRIBUTE3"],
                "rows": _F07_B_ROWS,
            },
            {
                "table_name": "FND_VS_VALUES_TL",
                "purpose": "AFF 全9セグメント値の日本語名称・説明（VALUE_ID 結合）",
                "cols": ["ENTERPRISE_ID", "SANDBOX_ID", "VALUE_ID", "LANGUAGE", "SOURCE_LANG", "TRANSLATED_VALUE", "DESCRIPTION"],
                "rows": _F07_TL_ROWS,
            },
        ],
    },
    {
        "id": "F08",
        "sheet_name": "F08_勘定科目階層と公開",
        "file_name": "GL_F08_勘定科目階層と公開.xlsx",
        "name": "勘定科目階層（ツリー）の作成・監査・公開",
        "phase": "Phase 3: AFF 9セグメント構築",
        "required": "必須（財務報告・配賦・管理会計利用時）",
        "prerequisites": "F07 親値・子値の登録完了",
        "purpose": "会社(JP_COMP_HIER)・コストセンター(JP_CC_HIER)・勘定科目(JP_ACCT_HIER)の親子ツリー構造を作成し、ツリー監査（重複・孤立ノード検査）および「勘定科目階層の公開」を実行して、Essbaseキューブおよび行フラット化表(GL_SEG_VAL_HIERARCHIES)へ展開する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [
                ("勘定科目階層の管理", "Manage Account Hierarchies"),
                ("勘定科目階層の公開", "Publish Account Hierarchies"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 勘定科目階層の管理 / 勘定科目階層の公開",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→「勘定科目階層の管理」でツリーとバージョンを作成後、「勘定科目階層の公開」でEssbase連携を実行。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "ツリーの新規作成", "「勘定科目階層の管理」を開き、「処理 > 作成 > ツリーの作成」からツリー構造=「GL_ACCT_FLEX」、ツリーコード=「JP_ACCT_HIER」を作成する。"),
            ("Step 2", "データソースの割当", "データソースパラメータで対象値セット「JP_VS_ACCOUNT」を指定して保存する。同様に「JP_COMP_HIER」「JP_CC_HIER」も作成する。"),
            ("Step 3", "ツリーバージョンの作成", "作成したツリーを選択し「処理 > 作成 > ツリーバージョンの作成」でバージョン名=「JP_ACCT_HIER_V1」、有効開始日=「2026-01-01」を入力する。"),
            ("Step 4", "親・子ノードの構築", "ルートに親値(1000, 2000, 3000, 4000, 5000)を追加し、各親配下に子科目(1110..5390)をドラッグ＆ドロップまたは検索追加して階層を保存する。"),
            ("Step 5", "オンライン監査と有効化", "「処理 > ステータス設定 > アクティブ」を実行すると自動監査が走る。監査に合格（重複なし・有効状態）すると STATUS=ACTIVE となる。"),
            ("Step 6", "行フラット化・列フラット化＆階層公開", "「勘定科目階層の公開」タスク画面から対象ツリーバージョンの「階層公開」にチェックを入れて「公開」を押下し、Essbase/BIキューブへ反映する。"),
        ],
        "params": [
            ("勘定科目階層の管理", "ツリー構造コード (TREE_STRUCTURE_CODE)", "必須", "GL_ACCT_FLEX (Accounting Flexfield Hierarchy)", "Oracle GL固定ツリー構造"),
            ("勘定科目階層の管理", "作成ツリー一覧", "必須", "JP_COMP_HIER (会社) / JP_CC_HIER (コストセンター) / JP_ACCT_HIER (勘定科目)", "3軸で階層集計を実行"),
            ("ツリーバージョン", "ステータス / 有効日", "必須", "STATUS=ACTIVE / 開始=2026-01-01", "公開前にアクティブ化が必須"),
            ("勘定科目階層の公開", "公開フラグ (Publish)", "必須", "チェックON → 「公開」ボタン（ESSジョブ正常終了確認）", "GL_SEG_VAL_HIERARCHIES へフラット化生成"),
        ],
        "tables": [
            {
                "table_name": "FND_TREE",
                "purpose": "階層ツリーヘッダ（会社・コストセンター・勘定科目）",
                "cols": ["ENTERPRISE_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "SET_ID"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_COMP_HIER", "SET_ID": 0},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_CC_HIER", "SET_ID": 0},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_ACCT_HIER", "SET_ID": 0},
                ],
            },
            {
                "table_name": "FND_TREE_VERSION",
                "purpose": "有効化済みツリーバージョン管理",
                "cols": ["ENTERPRISE_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "TREE_VERSION_ID", "STATUS", "EFFECTIVE_START_DATE", "EFFECTIVE_END_DATE", "LEVEL_COUNT", "NODE_COUNT"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_COMP_HIER", "TREE_VERSION_ID": "TV_COMP_V1", "STATUS": "ACTIVE", "EFFECTIVE_START_DATE": "2026-01-01", "EFFECTIVE_END_DATE": None, "LEVEL_COUNT": 2, "NODE_COUNT": 4},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_CC_HIER", "TREE_VERSION_ID": "TV_CC_V1", "STATUS": "ACTIVE", "EFFECTIVE_START_DATE": "2026-01-01", "EFFECTIVE_END_DATE": None, "LEVEL_COUNT": 2, "NODE_COUNT": 8},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "STATUS": "ACTIVE", "EFFECTIVE_START_DATE": "2026-01-01", "EFFECTIVE_END_DATE": None, "LEVEL_COUNT": 2, "NODE_COUNT": 29},
                ],
            },
            {
                "table_name": "FND_TREE_NODE",
                "purpose": "ツリーノード親子構造（抜粋：コストセンターおよび勘定科目主要階層）",
                "cols": ["ENTERPRISE_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "TREE_VERSION_ID", "TREE_NODE_ID", "PARENT_TREE_NODE_ID", "PK1_START_VALUE", "PARENT_PK1_VALUE", "DEPTH", "CHILD_COUNT", "SORT_ORDER"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_CC_HIER", "TREE_VERSION_ID": "TV_CC_V1", "TREE_NODE_ID": "N_CC_1000", "PARENT_TREE_NODE_ID": None, "PK1_START_VALUE": "1000", "PARENT_PK1_VALUE": None, "DEPTH": 1, "CHILD_COUNT": 2, "SORT_ORDER": 10},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_CC_HIER", "TREE_VERSION_ID": "TV_CC_V1", "TREE_NODE_ID": "N_CC_1100", "PARENT_TREE_NODE_ID": "N_CC_1000", "PK1_START_VALUE": "1100", "PARENT_PK1_VALUE": "1000", "DEPTH": 2, "CHILD_COUNT": 0, "SORT_ORDER": 11},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_CC_HIER", "TREE_VERSION_ID": "TV_CC_V1", "TREE_NODE_ID": "N_CC_1200", "PARENT_TREE_NODE_ID": "N_CC_1000", "PK1_START_VALUE": "1200", "PARENT_PK1_VALUE": "1000", "DEPTH": 2, "CHILD_COUNT": 0, "SORT_ORDER": 12},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "TREE_NODE_ID": "N_AC_4000", "PARENT_TREE_NODE_ID": None, "PK1_START_VALUE": "4000", "PARENT_PK1_VALUE": None, "DEPTH": 1, "CHILD_COUNT": 3, "SORT_ORDER": 40},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "TREE_NODE_ID": "N_AC_4110", "PARENT_TREE_NODE_ID": "N_AC_4000", "PK1_START_VALUE": "4110", "PARENT_PK1_VALUE": "4000", "DEPTH": 2, "CHILD_COUNT": 0, "SORT_ORDER": 41},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "TREE_NODE_ID": "N_AC_5000", "PARENT_TREE_NODE_ID": None, "PK1_START_VALUE": "5000", "PARENT_PK1_VALUE": None, "DEPTH": 1, "CHILD_COUNT": 5, "SORT_ORDER": 50},
                    {"ENTERPRISE_ID": 1, "TREE_STRUCTURE_CODE": "GL_ACCT_FLEX", "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "TREE_NODE_ID": "N_AC_5110", "PARENT_TREE_NODE_ID": "N_AC_5000", "PK1_START_VALUE": "5110", "PARENT_PK1_VALUE": "5000", "DEPTH": 2, "CHILD_COUNT": 0, "SORT_ORDER": 51},
                ],
            },
            {
                "table_name": "GL_SEG_VAL_HIERARCHIES",
                "purpose": "階層公開後のフラット化親子マッピング（Essbase/OTBI高速展開用）",
                "cols": ["FLEX_VALUE_SET_ID", "TREE_CODE", "TREE_VERSION_ID", "PARENT_FLEX_VALUE", "CHILD_FLEX_VALUE", "SUMMARY_FLAG", "STATUS_CODE", "OBJECT_VERSION_NUMBER"],
                "rows": [
                    {"FLEX_VALUE_SET_ID": 91002, "TREE_CODE": "JP_CC_HIER", "TREE_VERSION_ID": "TV_CC_V1", "PARENT_FLEX_VALUE": "1000", "CHILD_FLEX_VALUE": "1100", "SUMMARY_FLAG": "N", "STATUS_CODE": "A", "OBJECT_VERSION_NUMBER": 1},
                    {"FLEX_VALUE_SET_ID": 91002, "TREE_CODE": "JP_CC_HIER", "TREE_VERSION_ID": "TV_CC_V1", "PARENT_FLEX_VALUE": "1000", "CHILD_FLEX_VALUE": "1200", "SUMMARY_FLAG": "N", "STATUS_CODE": "A", "OBJECT_VERSION_NUMBER": 1},
                    {"FLEX_VALUE_SET_ID": 91003, "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "PARENT_FLEX_VALUE": "4000", "CHILD_FLEX_VALUE": "4110", "SUMMARY_FLAG": "N", "STATUS_CODE": "A", "OBJECT_VERSION_NUMBER": 1},
                    {"FLEX_VALUE_SET_ID": 91003, "TREE_CODE": "JP_ACCT_HIER", "TREE_VERSION_ID": "TV_ACCT_V1", "PARENT_FLEX_VALUE": "5000", "CHILD_FLEX_VALUE": "5110", "SUMMARY_FLAG": "N", "STATUS_CODE": "A", "OBJECT_VERSION_NUMBER": 1},
                ],
            },
        ],
    },
]
