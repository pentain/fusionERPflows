#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Oracle Fusion Cloud Financials 26D — GLセットアップ定義データ (F09〜F16)
対象: セグメント値セキュリティ・CVR・CCIDと短縮別名・COAマッピングと統計単位・プライマリ元帳・元帳オプション・LE/BSV割当・レポート通貨と副元帳
"""

from aff_and_common_data import DOCS_URLS, SAMPLE_CCIDS


def _build_f11_ccid_rows():
    rows = []
    for c in SAMPLE_CCIDS:
        segs = c["aff"].split("-")
        rows.append({
            "CODE_COMBINATION_ID": c["ccid"],
            "CHART_OF_ACCOUNTS_ID": 101,
            "ACCOUNT_TYPE": c["type"],
            "ENABLED_FLAG": "Y",
            "DETAIL_POSTING_ALLOWED_FLAG": "Y",
            "DETAIL_BUDGETING_ALLOWED_FLAG": "N" if c["ccid"] >= 9000 else "Y",
            "SUMMARY_FLAG": "N",
            "SEGMENT1": segs[0],
            "SEGMENT2": segs[1],
            "SEGMENT3": segs[2],
            "SEGMENT4": segs[3],
            "SEGMENT5": segs[4],
            "SEGMENT6": segs[5],
            "SEGMENT7": segs[6],
            "SEGMENT8": segs[7],
            "SEGMENT9": segs[8],
            "CONCATENATED_SEGMENTS": c["aff"],
        })
    return rows


FEATURES_F09_F16 = [
    {
        "id": "F09",
        "sheet_name": "F09_セグメント値セキュリティ",
        "file_name": "GL_F09_セグメント値セキュリティ.xlsx",
        "name": "セグメント値セキュリティ・ルールの定義",
        "phase": "Phase 4: AFF統制・組合せ・マッピング",
        "required": "任意（会社・コストセンター参照制限時に必須）",
        "prerequisites": "F05 値セットでセキュリティ有効(SECURITY_ENABLED_FLAG=Y)設定、F06 AFFデプロイ完了",
        "purpose": "特定の職務ロールに対し、利用可能な「会社(SEGMENT1)」や「コストセンター(SEGMENT2)」の値を制限する。例として「営業部一般ユーザー」ロールは営業本部配下(2000番台)のみ入力・照会可能とし、管理本部・開発部の値選択をシステムレベルで制御する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [("セグメント値セキュリティ・ルールの管理", "Manage Segment Value Security Rules")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > セグメント値セキュリティ・ルールの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→「セグメント値セキュリティ・ルールの管理」で値セットを指定し「条件」「ポリシー」を設定。完了後「勘定科目体系構造の管理」より必ず再デプロイが必要。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "対象値セットのセキュリティ有効化確認", "F05で JP_VS_COMPANY および JP_VS_COST_CENTER の「セキュリティ有効」がONになり、DATA_SECURITY_OBJECT_NAME が自動採番されていることを確認する。"),
            ("Step 2", "データセキュリティ管理画面を開く", "「セグメント値セキュリティ・ルールの管理」で値セットコード「JP_VS_COST_CENTER」を検索し「編集」をクリックする。"),
            ("Step 3", "条件（インスタンス・セット）の作成", "「条件」タブにて「作成(+)」を押下し、名前=「JP_CC_SALES_ONLY」、一致=「すべて」、条件=「ツリー演算子: 親値 2000（営業本部）の子孫、または共通 0000」を定義する。"),
            ("Step 4", "ポリシー（付与）の作成", "「ポリシー」タブにて「作成(+)」を押下し、ロール=「一般会計担当者(ORA_GL_GENERAL_ACCOUNTANT_JOB)」、条件=「JP_CC_SALES_ONLY」を紐づける。"),
            ("Step 5", "会社セグメント用のルール追加", "同様に JP_VS_COMPANY に対し、子会社担当者ロールには会社「02」のみ許可するポリシーを作成する（全社経理管理者には全値許可ポリシーを別途付与）。"),
            ("Step 6", "フレックスフィールド再デプロイと検証", "設定後「勘定科目体系構造の管理」画面から「フレックスフィールドのデプロイ」を実行し、権限を割り当てたユーザーで仕訳入力LOVが絞り込まれることを確認する。"),
        ],
        "params": [
            ("対象値セット", "JP_VS_COMPANY / JP_VS_COST_CENTER", "必須", "SECURITY_ENABLED_FLAG=Y", "セキュリティ有効時はポリシー未付与ユーザーは全値参照不可となる点に注意"),
            ("条件(インスタンスセット)", "JP_CC_SALES_ONLY", "必須", "COST_CENTER ∈ {0000, 2100, 2200}", "営業本部(2000)配下のみ許可する述語"),
            ("ポリシー(Grant)", "全社経理管理者 vs 営業担当", "必須", "全社経理=ALL値許可 / 営業担当=JP_CC_SALES_ONLY", "ロール単位でアクセス範囲を制御"),
        ],
        "tables": [
            {
                "table_name": "FND_VS_VALUE_SETS",
                "purpose": "データセキュリティ対象オブジェクト名が設定された値セット",
                "cols": ["ENTERPRISE_ID", "SANDBOX_ID", "VALUE_SET_ID", "VALUE_SET_CODE", "SECURITY_ENABLED_FLAG", "DATA_SECURITY_OBJECT_NAME"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "SANDBOX_ID": "DEFAULT", "VALUE_SET_ID": 91001, "VALUE_SET_CODE": "JP_VS_COMPANY", "SECURITY_ENABLED_FLAG": "Y", "DATA_SECURITY_OBJECT_NAME": "FND_VS_VALUES_B_JP_VS_COMPANY"},
                    {"ENTERPRISE_ID": 1, "SANDBOX_ID": "DEFAULT", "VALUE_SET_ID": 91002, "VALUE_SET_CODE": "JP_VS_COST_CENTER", "SECURITY_ENABLED_FLAG": "Y", "DATA_SECURITY_OBJECT_NAME": "FND_VS_VALUES_B_JP_VS_COST_CENTER"},
                ],
            },
            {
                "table_name": "FND_OBJECT_INSTANCE_SETS",
                "purpose": "セグメント値抽出条件（インスタンスセット）定義",
                "cols": ["ENTERPRISE_ID", "SANDBOX_ID", "INSTANCE_SET_ID", "INSTANCE_SET_NAME", "OBJECT_ID", "PREDICATE"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "SANDBOX_ID": "DEFAULT", "INSTANCE_SET_ID": 55001, "INSTANCE_SET_NAME": "JP_COMP_ALL_ACCESS", "OBJECT_ID": 8801, "PREDICATE": "VALUE IN ('01','02','99')"},
                    {"ENTERPRISE_ID": 1, "SANDBOX_ID": "DEFAULT", "INSTANCE_SET_ID": 55002, "INSTANCE_SET_NAME": "JP_CC_SALES_ONLY", "OBJECT_ID": 8802, "PREDICATE": "VALUE IN ('0000','2100','2200')"},
                ],
            },
            {
                "table_name": "FND_GRANTS",
                "purpose": "職務ロールに対するデータセキュリティ権限付与定義",
                "cols": ["ENTERPRISE_ID", "SANDBOX_ID", "GRANT_GUID", "GRANTEE_TYPE", "GRANTEE_KEY", "OBJECT_ID", "INSTANCE_SET_ID", "MENU_ID", "START_DATE"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "SANDBOX_ID": "DEFAULT", "GRANT_GUID": "GRT_JP_COMP_ADMIN_01", "GRANTEE_TYPE": "GROUP", "GRANTEE_KEY": "ORA_GL_FINANCIAL_MANAGER_JOB", "OBJECT_ID": 8801, "INSTANCE_SET_ID": 55001, "MENU_ID": 9901, "START_DATE": "2026-01-01"},
                    {"ENTERPRISE_ID": 1, "SANDBOX_ID": "DEFAULT", "GRANT_GUID": "GRT_JP_CC_SALES_01", "GRANTEE_TYPE": "GROUP", "GRANTEE_KEY": "XX_SALES_FINANCE_VIEW_JOB", "OBJECT_ID": 8802, "INSTANCE_SET_ID": 55002, "MENU_ID": 9901, "START_DATE": "2026-01-01"},
                ],
            },
        ],
    },
    {
        "id": "F10",
        "sheet_name": "F10_クロスバリデーション",
        "file_name": "GL_F10_クロスバリデーション.xlsx",
        "name": "クロスバリデーション・ルールの定義",
        "phase": "Phase 4: AFF統制・組合せ・マッピング",
        "required": "任意（不正な勘定組合せ作成防止のため強く推奨）",
        "prerequisites": "F06 AFF構造・インスタンスデプロイ完了、F07 セグメント値登録完了",
        "purpose": "取引および仕訳入力時に誤ったセグメント組合せ（CCID）が新規生成されるのを防ぐ。例：①貸借対照表科目(1000〜3999)ではコストセンターを必ず「0000（共通）」に強制する、②損益科目(4000〜5999)では共通コストセンター「0000」の直接計上を禁止する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [("クロスバリデーション・ルールの管理", "Manage Cross-Validation Rules")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > クロスバリデーション・ルールの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→「クロスバリデーション・ルールの管理」で勘定科目体系「JP_AFF_9SEG」を選択してルールを定義（大量登録はFBDIテンプレートで GL_CROSS_VALIDATION_RULES_INT 経由投入可能）。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "対象AFFの選択", "「クロスバリデーション・ルールの管理」画面で、勘定科目体系=「JP_AFF_9SEG」を選択し検索する。"),
            ("Step 2", "BS科目コストセンター固定ルール(CVR_BS_CC_0000)の作成", "「作成(+)」を押下し、名前=「CVR_BS_CC_0000」、条件フィルタ=「勘定科目 が 1000 〜 3999 の範囲」、検証フィルタ=「コストセンター が 0000 と等しい」を設定する。"),
            ("Step 3", "BSルールエラーメッセージ登録", "エラーメッセージ=「BS科目(1000〜3999)には共通コストセンター(0000)のみ指定可能です。」を設定し、有効=ON とする。"),
            ("Step 4", "PL科目共通コストセンター禁止ルール(CVR_PL_CC_NO_0000)作成", "条件=「勘定科目 IN (4110,4120,5110,5260)」、検証=「コストセンター != 0000」を設定し、管理外共通部門へのダイレクト売上/経費計上を防止する（※配賦プール科目5250等は除外設定）。"),
            ("Step 5", "連結消去会社(99)の制限ルール作成", "「CVR_IC_COMP99_ONLY」：会社=99 の場合、管理コードは「0000」以外禁止または専用科目に限定するルールを設定し保存する。"),
            ("Step 6", "ルール検証と保存", "「保存してクローズ」後、既存CCIDで違反がないか「クロスバリデーション・ルール違反のレビュー」にて確認する。"),
        ],
        "params": [
            ("CVR 1: BS科目共通化", "CVR_BS_CC_0000", "必須", "条件: ACCOUNT BETWEEN 1000..3999 → 検証: COST_CENTER = 0000", "BS科目のコストセンター乱立を防止（特定未払費用2140等例外運用時は条件調整）"),
            ("CVR 2: PL部門計上必須", "CVR_PL_CC_REQ", "任意", "条件: ACCOUNT IN (4110,4120,5110,5260) → 検証: COST_CENTER != 0000", "売上・直接費のコストセンター指定漏れ防止"),
            ("CVR 3: 課税科目税コード必須", "CVR_TAX_ACCT_CODE", "任意", "条件: ACCOUNT IN (1150,2150) → 検証: TAX_CODE IN (V10,V08)", "仮払/仮受消費税科目に税コード000が入る誤記を防止"),
        ],
        "tables": [
            {
                "table_name": "GL_CROSS_VALIDATION_RULES_INT",
                "purpose": "クロスバリデーションルールFBDI/一括取込インタフェース（全3ルール定義）",
                "cols": ["GROUP_NUMBER", "ROW_NUMBER", "CHART_OF_ACCOUNTS_CODE", "RULE_CODE", "DESCRIPTION", "IMPORT_ACTION_CODE", "ENABLED_FLAG", "CONDITION_SEGMENT_CODE", "CONDITION_OPERATOR_NAME", "CONDITION_VALUES", "VALIDATION_SEGMENT_CODE", "VALIDATION_OPERATOR_NAME", "VALIDATION_VALUES", "ERROR_MESSAGE_TEXT", "START_DATE_ACTIVE", "STATUS_CODE"],
                "rows": [
                    {"GROUP_NUMBER": 202601, "ROW_NUMBER": 1, "CHART_OF_ACCOUNTS_CODE": "JP_AFF_9SEG", "RULE_CODE": "CVR_BS_CC_0000", "DESCRIPTION": "BS科目(1000-3999)はコストセンター0000固定", "IMPORT_ACTION_CODE": "INSERT", "ENABLED_FLAG": "Y", "CONDITION_SEGMENT_CODE": "ACCOUNT", "CONDITION_OPERATOR_NAME": "BETWEEN", "CONDITION_VALUES": "1000,3999", "VALIDATION_SEGMENT_CODE": "COST_CENTER", "VALIDATION_OPERATOR_NAME": "EQUALS", "VALIDATION_VALUES": "0000", "ERROR_MESSAGE_TEXT": "BS科目(1000〜3999)には共通コストセンター(0000)を指定してください。", "START_DATE_ACTIVE": "2026-01-01", "STATUS_CODE": "SUCCESS"},
                    {"GROUP_NUMBER": 202601, "ROW_NUMBER": 2, "CHART_OF_ACCOUNTS_CODE": "JP_AFF_9SEG", "RULE_CODE": "CVR_PL_CC_REQ", "DESCRIPTION": "主要PL科目は部門コストセンター指定必須", "IMPORT_ACTION_CODE": "INSERT", "ENABLED_FLAG": "Y", "CONDITION_SEGMENT_CODE": "ACCOUNT", "CONDITION_OPERATOR_NAME": "IN", "CONDITION_VALUES": "4110,4120,5110,5260", "VALIDATION_SEGMENT_CODE": "COST_CENTER", "VALIDATION_OPERATOR_NAME": "NOT_EQUALS", "VALIDATION_VALUES": "0000", "ERROR_MESSAGE_TEXT": "売上および外注費・通信費には具体的なコストセンター(1100〜3100)を指定してください。", "START_DATE_ACTIVE": "2026-01-01", "STATUS_CODE": "SUCCESS"},
                    {"GROUP_NUMBER": 202601, "ROW_NUMBER": 3, "CHART_OF_ACCOUNTS_CODE": "JP_AFF_9SEG", "RULE_CODE": "CVR_TAX_ACCT_CODE", "DESCRIPTION": "消費税仮勘定の税コード必須化", "IMPORT_ACTION_CODE": "INSERT", "ENABLED_FLAG": "Y", "CONDITION_SEGMENT_CODE": "ACCOUNT", "CONDITION_OPERATOR_NAME": "IN", "CONDITION_VALUES": "1150,2150", "VALIDATION_SEGMENT_CODE": "TAX_CODE", "VALIDATION_OPERATOR_NAME": "IN", "VALIDATION_VALUES": "V10,V08", "ERROR_MESSAGE_TEXT": "仮払/仮受消費税科目には税コード(V10またはV08)を指定してください。", "START_DATE_ACTIVE": "2026-01-01", "STATUS_CODE": "SUCCESS"},
                ],
            }
        ],
    },
    {
        "id": "F11",
        "sheet_name": "F11_勘定科目組合せと別名",
        "file_name": "GL_F11_勘定科目組合せと別名.xlsx",
        "name": "勘定科目組合せ（CCID）と短縮別名の定義",
        "phase": "Phase 4: AFF統制・組合せ・マッピング",
        "required": "必須（元帳オプション用CCID事前作成のため必須）",
        "prerequisites": "F06 デプロイ完了、F07 値登録完了、F10 CVR登録完了",
        "purpose": "元帳オプション(F14)で指定する「繰越利益剰余金(3001)」「CTA(3002)」「仮勘定(2005)」や、会社間・再評価・配賦用の代表9セグメント組合せ(CCID)を事前登録する。また現場の仕訳入力効率を高める短縮別名（Shorthand Aliases）を定義する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures)",
            "tasks": [
                ("勘定科目組合せの管理", "Manage Account Combinations"),
                ("短縮別名の管理", "Manage Shorthand Aliases"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 勘定科目組合せの管理 / 短縮別名の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「財務レポート構造」→「勘定科目組合せの管理」でCOA「JP_AFF_9SEG」を検索して事前登録（大量登録は「スプレッドシートでの作成」利用）。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "勘定科目組合せ画面を開く", "「勘定科目組合せの管理」を開き、勘定科目体系=「JP_AFF_9SEG」を選択して「検索」を押下する。"),
            ("Step 2", "システム基準CCIDの登録", "「作成(+)」または「スプレッドシートでの作成」を使用し、留保利益(3001: 01-0000-3310-...)、CTA(3002: 01-0000-3410-...)、仮勘定(2005: 01-0000-2190-...) を作成する。"),
            ("Step 3", "主要業務CCID一式の登録", "現預金(1001)、外貨預金(1002)、売掛金(1003)、買掛金(2001)、為替差益(4003)、為替差損(5005)、統計科目(9001/9002)など全25件の代表CCIDを登録・有効化する。"),
            ("Step 4", "短縮別名の管理画面を開く", "「短縮別名の管理」タスクを開き、勘定科目体系=「JP_AFF_9SEG」を選択する。"),
            ("Step 5", "短縮別名テンプレートの登録", "「作成(+)」より別名コード=「CASH_MIZUHO」（名称: みずほ本店普通円）、組合せ=「01-0000-1110-101-000-0000-0000-0000-0000」等を登録し保存する。"),
            ("Step 6", "短縮別名の有効確認", "F06でインスタンスの「短縮別名有効(SHA_ENABLED_FLAG=Y)」がONになっているため、仕訳入力画面で別名ポップアップから即座に9セグメントが展開されることを確認する。"),
        ],
        "params": [
            ("勘定科目組合せの管理", "COA / 代表CCID登録数", "必須", "CHART_OF_ACCOUNTS_ID=101 / 全25 CCID (1001〜9002)", "F14/F19/F21/F22/F23 で直接参照するCCID群"),
            ("勘定科目組合せの管理", "明細転記 / 予算フラグ", "必須", "DETAIL_POSTING_ALLOWED_FLAG=Y / SUMMARY_FLAG=N", "統計科目(9001/9002)は予算フラグ=N"),
            ("短縮別名の管理", "CASH_MIZUHO / DX_OUTSOURCE / RETAINED_EARN", "任意", "短縮コード入力で9セグメント一発展開", "入力ミス削減とスピード向上"),
        ],
        "tables": [
            {
                "table_name": "GL_CODE_COMBINATIONS",
                "purpose": "事前登録された代表AFF 9セグメント勘定科目組合せ（25件）",
                "cols": ["CODE_COMBINATION_ID", "CHART_OF_ACCOUNTS_ID", "ACCOUNT_TYPE", "ENABLED_FLAG", "DETAIL_POSTING_ALLOWED_FLAG", "DETAIL_BUDGETING_ALLOWED_FLAG", "SUMMARY_FLAG", "SEGMENT1", "SEGMENT2", "SEGMENT3", "SEGMENT4", "SEGMENT5", "SEGMENT6", "SEGMENT7", "SEGMENT8", "SEGMENT9", "CONCATENATED_SEGMENTS"],
                "rows": _build_f11_ccid_rows(),
            },
            {
                "table_name": "GL_ACCOUNT_ALIASES_B",
                "purpose": "短縮別名ヘッダ定義",
                "cols": ["SHORTHAND_ALIAS_CODE", "CHART_OF_ACCOUNTS_ID", "CODE_COMBINATION_ID", "ENABLED_FLAG", "START_DATE_ACTIVE", "END_DATE_ACTIVE"],
                "rows": [
                    {"SHORTHAND_ALIAS_CODE": "CASH_MIZUHO", "CHART_OF_ACCOUNTS_ID": 101, "CODE_COMBINATION_ID": 1001, "ENABLED_FLAG": "Y", "START_DATE_ACTIVE": "2026-01-01", "END_DATE_ACTIVE": None},
                    {"SHORTHAND_ALIAS_CODE": "DX_OUTSOURCE", "CHART_OF_ACCOUNTS_ID": 101, "CODE_COMBINATION_ID": 5001, "ENABLED_FLAG": "Y", "START_DATE_ACTIVE": "2026-01-01", "END_DATE_ACTIVE": None},
                    {"SHORTHAND_ALIAS_CODE": "SUSPENSE_DEF", "CHART_OF_ACCOUNTS_ID": 101, "CODE_COMBINATION_ID": 2005, "ENABLED_FLAG": "Y", "START_DATE_ACTIVE": "2026-01-01", "END_DATE_ACTIVE": None},
                ],
            },
            {
                "table_name": "GL_ACCOUNT_ALIASES_TL",
                "purpose": "短縮別名の日本語表示名称・説明",
                "cols": ["CHART_OF_ACCOUNTS_ID", "SHORTHAND_ALIAS_CODE", "LANGUAGE", "SOURCE_LANG", "NAME", "DESCRIPTION", "OBJECT_VERSION_NUMBER"],
                "rows": [
                    {"CHART_OF_ACCOUNTS_ID": 101, "SHORTHAND_ALIAS_CODE": "CASH_MIZUHO", "LANGUAGE": "JA", "SOURCE_LANG": "JA", "NAME": "みずほ本店普通預金(円)", "DESCRIPTION": "日本フュージョン本社普通口座の9セグメント短縮入力", "OBJECT_VERSION_NUMBER": 1},
                    {"CHART_OF_ACCOUNTS_ID": 101, "SHORTHAND_ALIAS_CODE": "DX_OUTSOURCE", "LANGUAGE": "JA", "SOURCE_LANG": "JA", "NAME": "DX開発部外注費(課税10%)", "DESCRIPTION": "PJ01開発委託費用の標準勘定", "OBJECT_VERSION_NUMBER": 1},
                    {"CHART_OF_ACCOUNTS_ID": 101, "SHORTHAND_ALIAS_CODE": "SUSPENSE_DEF", "LANGUAGE": "JA", "SOURCE_LANG": "JA", "NAME": "標準仮勘定(2190)", "DESCRIPTION": "不一致仕訳の一時保管用", "OBJECT_VERSION_NUMBER": 1},
                ],
            },
        ],
    },
    {
        "id": "F12",
        "sheet_name": "F12_COAマッピングと統計単位",
        "file_name": "GL_F12_COAマッピングと統計単位.xlsx",
        "name": "勘定科目体系マッピングと統計単位の定義",
        "phase": "Phase 4: AFF統制・組合せ・マッピング",
        "required": "任意（別COA副元帳/連結や配賦用STAT科目利用時）",
        "prerequisites": "F07 値セット値登録完了、F11 代表CCID登録完了",
        "purpose": "日本基準の主COA(101)からIFRS連結用COA(102)へ残高・仕訳を変換するための勘定科目体系マッピング(GL_COA_MAPPINGS)と、F23の配賦計算（人員数割・占有面積割）で用いる統計勘定科目(9100/9200)の単位(STAT UOM)を定義する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "財務レポート構造 (Financial Reporting Structures) / 一般会計 (General Ledger)",
            "tasks": [
                ("勘定科目体系マッピングの管理", "Manage Chart of Accounts Mappings"),
                ("統計単位の管理", "Manage Statistical Units of Measure"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：財務レポート構造 > 勘定科目体系マッピングの管理 / 統計単位の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} →「勘定科目体系マッピングの管理」でCOA間変換ルールを設定。「統計単位の管理」で統計用科目に単位を紐づける。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "COAマッピングの作成", "「勘定科目体系マッピングの管理」を開き、「作成(+)」より名前=「JP_TO_IFRS_MAP」、ターゲットCOA=「102 (IFRS_CORP_COA)」、ソースCOA=「101 (JP_AFF_9SEG)」を選択する。"),
            ("Step 2", "セグメントルールの設定", "「セグメント・ルール」タブで、会社(SEGMENT1)・コストセンター(SEGMENT2)は「値コピー(C)」、備考3(SEGMENT9)は「単一値(S)=0000」を設定する。"),
            ("Step 3", "勘定範囲ルールの設定", "「勘定ルール」タブにて、ソース勘定範囲 1110〜1120 をターゲットIFRS売掛金・現金CCIDへマッピングするルールを追加し保存する。"),
            ("Step 4", "統計単位の管理画面を開く", "「統計単位の管理」タスクを開き、勘定科目体系=「JP_AFF_9SEG」を選択する。"),
            ("Step 5", "統計科目と単位の登録", "勘定科目=「9100」に単位=「HEADCOUNT（人員数）」、勘定科目=「9200」に単位=「SQM（占有面積㎡）」を登録し「保存してクローズ」を押下する。"),
        ],
        "params": [
            ("勘定科目体系マッピング", "マッピング名 (NAME)", "任意", "JP_TO_IFRS_MAP (101 → 102)", "別COAのセカンダリ元帳や残高転送で使用"),
            ("セグメントルール", "方式 (SEGMENT_MAP_TYPE)", "任意", "C:値コピー / S:固定値 / R:階層ロールアップ", "SEGMENT1,2はC(コピー)、拡張項目はS等"),
            ("統計単位の管理", "9100 / 9200", "任意", "9100=HEADCOUNT / 9200=SQM", "F23の配賦計算分母として統計仕訳で使用"),
        ],
        "tables": [
            {
                "table_name": "GL_COA_MAPPINGS",
                "purpose": "COA間変換マッピングヘッダ",
                "cols": ["COA_MAPPING_ID", "NAME", "FROM_COA_ID", "TO_COA_ID", "DESCRIPTION", "SECURITY_FLAG", "OBJECT_VERSION_NUMBER"],
                "rows": [
                    {"COA_MAPPING_ID": 41001, "NAME": "JP_TO_IFRS_MAP", "FROM_COA_ID": 101, "TO_COA_ID": 102, "DESCRIPTION": "日本標準AFF(9セグメント)からIFRS連結COAへの変換マップ", "SECURITY_FLAG": "N", "OBJECT_VERSION_NUMBER": 1},
                ],
            },
            {
                "table_name": "GL_COA_MAP_SEGMENT_RULES",
                "purpose": "COAマッピング セグメント変換ルール明細",
                "cols": ["SEGMENT_RULE_ID", "COA_MAPPING_ID", "TO_SEG_COLUMN_NAME", "TO_VALUE_SET_ID", "SEGMENT_MAP_TYPE", "FROM_SEG_COLUMN_NAME", "FROM_VALUE_SET_ID", "SINGLE_VALUE", "OBJECT_VERSION_NUMBER"],
                "rows": [
                    {"SEGMENT_RULE_ID": 41101, "COA_MAPPING_ID": 41001, "TO_SEG_COLUMN_NAME": "SEGMENT1", "TO_VALUE_SET_ID": 92001, "SEGMENT_MAP_TYPE": "C", "FROM_SEG_COLUMN_NAME": "SEGMENT1", "FROM_VALUE_SET_ID": 91001, "SINGLE_VALUE": None, "OBJECT_VERSION_NUMBER": 1},
                    {"SEGMENT_RULE_ID": 41102, "COA_MAPPING_ID": 41001, "TO_SEG_COLUMN_NAME": "SEGMENT2", "TO_VALUE_SET_ID": 92002, "SEGMENT_MAP_TYPE": "C", "FROM_SEG_COLUMN_NAME": "SEGMENT2", "FROM_VALUE_SET_ID": 91002, "SINGLE_VALUE": None, "OBJECT_VERSION_NUMBER": 1},
                    {"SEGMENT_RULE_ID": 41103, "COA_MAPPING_ID": 41001, "TO_SEG_COLUMN_NAME": "SEGMENT9", "TO_VALUE_SET_ID": 92009, "SEGMENT_MAP_TYPE": "S", "FROM_SEG_COLUMN_NAME": None, "FROM_VALUE_SET_ID": None, "SINGLE_VALUE": "0000", "OBJECT_VERSION_NUMBER": 1},
                ],
            },
            {
                "table_name": "GL_COA_MAP_ACCOUNT_RULES",
                "purpose": "COAマッピング 勘定範囲ルール明細",
                "cols": ["ACCOUNT_RULE_ID", "COA_MAPPING_ID", "TO_CODE_COMBINATION_ID", "RULE_DESCRIPTION", "SEGMENT1_LOW", "SEGMENT1_HIGH", "SEGMENT3_LOW", "SEGMENT3_HIGH"],
                "rows": [
                    {"ACCOUNT_RULE_ID": 41201, "COA_MAPPING_ID": 41001, "TO_CODE_COMBINATION_ID": 81001, "RULE_DESCRIPTION": "現預金口座(1110-1115)をIFRS現金及び現金同等物へ集約", "SEGMENT1_LOW": "01", "SEGMENT1_HIGH": "02", "SEGMENT3_LOW": "1110", "SEGMENT3_HIGH": "1115"},
                ],
            },
            {
                "table_name": "GL_STAT_ACCOUNT_UOM",
                "purpose": "統計用勘定科目に対する単位（STAT UOM）定義",
                "cols": ["CHART_OF_ACCOUNTS_ID", "ACCOUNT_SEGMENT_VALUE", "UNIT_OF_MEASURE", "DESCRIPTION", "OBJECT_VERSION_NUMBER"],
                "rows": [
                    {"CHART_OF_ACCOUNTS_ID": 101, "ACCOUNT_SEGMENT_VALUE": "9100", "UNIT_OF_MEASURE": "HEADCOUNT", "DESCRIPTION": "コストセンター別所属人員数（人）", "OBJECT_VERSION_NUMBER": 1},
                    {"CHART_OF_ACCOUNTS_ID": 101, "ACCOUNT_SEGMENT_VALUE": "9200", "UNIT_OF_MEASURE": "SQM", "DESCRIPTION": "オフィス占有床面積（平米）", "OBJECT_VERSION_NUMBER": 1},
                ],
            },
        ],
    },
    {
        "id": "F13",
        "sheet_name": "F13_プライマリ元帳の定義",
        "file_name": "GL_F13_プライマリ元帳の定義.xlsx",
        "name": "プライマリ元帳の定義",
        "phase": "Phase 5: 元帳構築と会計構成完了",
        "required": "必須",
        "prerequisites": "F02 通貨(JPY)、F04 会計カレンダ(JP_FY_CAL)、F06 AFF構造インスタンスデプロイ(COA=101)",
        "purpose": "一般会計の中核となるプライマリ元帳「JP_CORP_LEDGER」を4つの柱（4C：Chart of Accounts / Calendar / Currency / Accounting Method）を組み合わせて定義し、会計構成レコード(GL_LEDGER_CONFIGURATIONS)を作成する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [("プライマリ元帳の管理", "Manage Primary Ledgers")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > プライマリ元帳の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「一般会計」→「プライマリ元帳の管理」を開き「作成(+)」を押下。作成後「元帳オプションの指定」等へ進むためスコープ設定対象となる。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "プライマリ元帳管理画面を開く", "「設定および保守 > 一般会計 > プライマリ元帳の管理」を開き、「作成(+)」ボタンをクリックする。"),
            ("Step 2", "元帳名・説明の入力", "名前=「JP_CORP_LEDGER」、説明=「日本フュージョングループ主元帳（日本基準・円貨）」を入力する。"),
            ("Step 3", "4C（COA・カレンダ・通貨・会計方式）の指定", "勘定科目体系=「JP_AFF_9SEG」、会計カレンダ=「JP_FY_CAL」、通貨=「JPY」、会計方式=「標準発生主義 (STANDARD_ACCRUAL)」を選択する。"),
            ("Step 4", "保存して会計構成自動生成を確認", "「保存してクローズ」を押下すると、GL_LEDGERS および GL_LEDGER_CONFIGURATIONS (ステータス: IN_PROGRESS) と設定工程明細が自動生成される。"),
            ("Step 5", "次タスク（元帳オプション）へのスコープ指定準備", "プライマリ元帳一覧に「JP_CORP_LEDGER」が表示されたことを確認し、後続タスク(F14/F15)のスコープに本元帳を指定する。"),
        ],
        "params": [
            ("プライマリ元帳作成", "名前 / 短縮名 (NAME / SHORT_NAME)", "必須", "JP_CORP_LEDGER / JP_CORP", "元帳一意名（30文字以内）"),
            ("プライマリ元帳作成", "勘定科目体系 (CHART_OF_ACCOUNTS_ID)", "必須", "JP_AFF_9SEG (ID=101)", "作成後は変更不可の重要パラメータ"),
            ("プライマリ元帳作成", "会計カレンダ (PERIOD_SET_NAME)", "必須", "JP_FY_CAL (期間タイプ: JP_MONTH_13)", "作成後は変更不可"),
            ("プライマリ元帳作成", "通貨 (CURRENCY_CODE)", "必須", "JPY (日本円)", "作成後は変更不可"),
            ("プライマリ元帳作成", "会計方式 (SLA_ACCOUNTING_METHOD_CODE)", "必須", "STANDARD_ACCRUAL (標準発生主義)", "F14でカスタム会計方式へ変更も可能"),
        ],
        "tables": [
            {
                "table_name": "GL_LEDGER_CONFIGURATIONS",
                "purpose": "プライマリ元帳作成時に生成される会計構成ヘッダ（F13時点は IN_PROGRESS）",
                "cols": ["CONFIGURATION_ID", "NAME", "DESCRIPTION", "COMPLETION_STATUS_CODE", "ACCTG_ENVIRONMENT_CODE"],
                "rows": [
                    {"CONFIGURATION_ID": 70001, "NAME": "JP_CORP_LEDGER", "DESCRIPTION": "日本フュージョングループ会計構成", "COMPLETION_STATUS_CODE": "IN_PROGRESS", "ACCTG_ENVIRONMENT_CODE": "EXCLUSIVE"},
                ],
            },
            {
                "table_name": "GL_LEDGERS",
                "purpose": "プライマリ元帳基本定義",
                "cols": ["LEDGER_ID", "NAME", "SHORT_NAME", "DESCRIPTION", "LEDGER_CATEGORY_CODE", "OBJECT_TYPE_CODE", "CHART_OF_ACCOUNTS_ID", "CURRENCY_CODE", "PERIOD_SET_NAME", "ACCOUNTED_PERIOD_TYPE", "CONFIGURATION_ID"],
                "rows": [
                    {"LEDGER_ID": 300001, "NAME": "JP_CORP_LEDGER", "SHORT_NAME": "JP_CORP", "DESCRIPTION": "日本フュージョングループ主元帳（日本基準・円貨）", "LEDGER_CATEGORY_CODE": "PRIMARY", "OBJECT_TYPE_CODE": "L", "CHART_OF_ACCOUNTS_ID": 101, "CURRENCY_CODE": "JPY", "PERIOD_SET_NAME": "JP_FY_CAL", "ACCOUNTED_PERIOD_TYPE": "JP_MONTH_13", "CONFIGURATION_ID": 70001},
                ],
            },
            {
                "table_name": "GL_LEDGER_CONFIG_DETAILS",
                "purpose": "会計構成内の各セットアップ工程ステータス追跡明細",
                "cols": ["CONFIGURATION_ID", "OBJECT_ID", "OBJECT_TYPE_CODE", "OBJECT_NAME", "SETUP_STEP_CODE", "STATUS_CODE", "NEXT_ACTION_CODE"],
                "rows": [
                    {"CONFIGURATION_ID": 70001, "OBJECT_ID": 300001, "OBJECT_TYPE_CODE": "PRIMARY", "OBJECT_NAME": "JP_CORP_LEDGER", "SETUP_STEP_CODE": "LEDGER_OPTIONS", "STATUS_CODE": "NOT_STARTED", "NEXT_ACTION_CODE": "SPECIFY_OPTIONS"},
                    {"CONFIGURATION_ID": 70001, "OBJECT_ID": 300001, "OBJECT_TYPE_CODE": "PRIMARY", "OBJECT_NAME": "JP_CORP_LEDGER", "SETUP_STEP_CODE": "BSV_ASSIGNMENT", "STATUS_CODE": "NOT_STARTED", "NEXT_ACTION_CODE": "ASSIGN_BSV"},
                ],
            },
        ],
    },
    {
        "id": "F14",
        "sheet_name": "F14_元帳オプションの指定",
        "file_name": "GL_F14_元帳オプションの指定.xlsx",
        "name": "元帳オプションの指定",
        "phase": "Phase 5: 元帳構築と会計構成完了",
        "required": "必須（留保利益・初回オープン期間指定は必須）",
        "prerequisites": "F11 留保利益/CTA/仮勘定CCID作成、F13 プライマリ元帳作成、F20 逆仕訳基準セット（設定後紐づけ）",
        "purpose": "プライマリ元帳「JP_CORP_LEDGER」に対し、初回オープン会計期間(2026-04)、将来入力可能期間数(2)、留保利益勘定(3001)、累積換算調整勘定(3002)、仮勘定転記可否、仕訳承認有効化、逆仕訳基準セット、補助元帳会計方式等の詳細動作オプションを設定する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [("元帳オプションの指定", "Specify Ledger Options")],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 元帳オプションの指定（スコープ：JP_CORP_LEDGER）",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「一般会計」→ タスク行の「スコープ」でプライマリ元帳「JP_CORP_LEDGER」を選択して「元帳オプションの指定」を開く。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "スコープ設定と画面起動", "タスク一覧で「元帳オプションの指定」の「選択」リンクをクリックし、プライマリ元帳=「JP_CORP_LEDGER」を選択して「適用してタスクに進む」を押下する。"),
            ("Step 2", "基本情報および会計期間オプション指定", "初回オープン期間=「2026-04」、将来の入力可能期間数=「2」、元帳言語=「Japanese」を設定する。"),
            ("Step 3", "留保利益および換算調整勘定の入力", "留保利益勘定=「01-0000-3310-000-000-0000-0000-0000-0000」(CCID=3001)、累積換算調整勘定=「01-0000-3410-000-000-0000-0000-0000-0000」(CCID=3002)を指定する。"),
            ("Step 4", "期間クローズ・仮勘定・端数処理設定", "端数処理勘定=CCID 5006、仮勘定有効化=ON（デフォルト仮勘定=CCID 2005、SUSPENSE_ALLOWED_FLAG=Y）または統制重視時はOFFにする（※検証用に本手順はY設定）。"),
            ("Step 5", "仕訳処理および逆仕訳・承認設定", "「仕訳承認の有効化」=ON、「補助元帳会計からの承認済仕訳インポート」等の設定を確認し、逆仕訳基準セット=「JP_AUTOREV_SET」(CRITERIA_SET_ID=6001)を紐づける（※F20作成後に紐づけ）。"),
            ("Step 6", "会社間会計有効化・保存", "複数法人間の自動仕訳が必要なため「会社間会計の有効化」チェックをONにし、「保存してクローズ」を押下する。"),
        ],
        "params": [
            ("一般情報・期間", "初回オープン期間 / 将来入力可能期間数", "必須", "FIRST_LEDGER_PERIOD_NAME=2026-04 / LIMIT=2", "年度初回期間オープン後に変更不可"),
            ("期間クローズ", "留保利益勘定 (RET_EARN_CODE_COMBINATION_ID)", "必須", "3001 (01-0000-3310-000-000-0000-0000-0000-0000)", "年度繰越時のPL損益振替先"),
            ("期間クローズ", "累積換算調整勘定 (CUM_TRANS_CODE_COMBINATION_ID)", "任意", "3002 (01-0000-3410-000-000-0000-0000-0000-0000)", "外貨換算(Translation)利用時は必須"),
            ("仕訳処理", "仮勘定 / 仕訳承認 / 会社間有効化", "必須", "SUSPENSE_ALLOWED_FLAG=Y / ENABLE_JE_APPROVAL_FLAG=Y", "内部統制および例外仕訳検証設定"),
            ("補助元帳会計", "会計方式 (SLA_ACCOUNTING_METHOD_CODE)", "必須", "STANDARD_ACCRUAL (標準発生主義 / S)", "カスタムSLA導入時はCに変更"),
        ],
        "tables": [
            {
                "table_name": "GL_LEDGERS",
                "purpose": "元帳オプション設定結果の反映（GL_LEDGERS 更新項目）",
                "cols": ["LEDGER_ID", "NAME", "FIRST_LEDGER_PERIOD_NAME", "FUTURE_ENTERABLE_PERIODS_LIMIT", "RET_EARN_CODE_COMBINATION_ID", "CUM_TRANS_CODE_COMBINATION_ID", "SUSPENSE_ALLOWED_FLAG", "ENABLE_JE_APPROVAL_FLAG", "CRITERIA_SET_ID", "SLA_ACCOUNTING_METHOD_CODE", "SLA_ACCOUNTING_METHOD_TYPE"],
                "rows": [
                    {"LEDGER_ID": 300001, "NAME": "JP_CORP_LEDGER", "FIRST_LEDGER_PERIOD_NAME": "2026-04", "FUTURE_ENTERABLE_PERIODS_LIMIT": 2, "RET_EARN_CODE_COMBINATION_ID": 3001, "CUM_TRANS_CODE_COMBINATION_ID": 3002, "SUSPENSE_ALLOWED_FLAG": "Y", "ENABLE_JE_APPROVAL_FLAG": "Y", "CRITERIA_SET_ID": 6001, "SLA_ACCOUNTING_METHOD_CODE": "STANDARD_ACCRUAL", "SLA_ACCOUNTING_METHOD_TYPE": "S"},
                ],
            }
        ],
    },
    {
        "id": "F15",
        "sheet_name": "F15_法人BSV割当と会計構成完了",
        "file_name": "GL_F15_法人BSV割当と会計構成完了.xlsx",
        "name": "法的エンティティ・BSV割当と会計構成の完了",
        "phase": "Phase 5: 元帳構築と会計構成完了",
        "required": "必須（完了・発行しないと期間オープンやEssbase利用不可）",
        "prerequisites": "F01 法的エンティティ作成、F07 会社値(01/02/99)登録、F14 元帳オプション指定",
        "purpose": "プライマリ元帳に法的エンティティ(日本フュージョン/東日本ソリューションズ)を紐づけ、会社セグメント値(BSV: 01, 02)を各法人へ、調整用BSV(99)を元帳へ直接割り当てる。最後に「会計構成のレビューおよび発行」を実行してEssbase残高キューブを生成する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [
                ("法的エンティティの割当", "Assign Legal Entities"),
                ("バランス・セグメント値の法的エンティティへの割当", "Assign Balancing Segment Values to Legal Entities"),
                ("バランス・セグメント値の元帳への割当", "Assign Balancing Segment Values to Ledger"),
                ("会計構成のレビューおよび発行", "Review and Submit Accounting Configuration"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 法的エンティティの割当 〜 会計構成のレビューおよび発行（スコープ：JP_CORP_LEDGER）",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「一般会計」→ スコープ=「JP_CORP_LEDGER」にて上記4タスクを順番に実行。最後の「レビューおよび発行」でESSジョブ（Create General Ledger Balances Cube）が完了することを確認。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "法的エンティティの割当", "「法的エンティティの割当」を開き、「追加(+)」より 50001(日本フュージョン株式会社) と 50002(フュージョン東日本ソリューションズ株式会社) を選択し「保存してクローズ」を押下する。"),
            ("Step 2", "BSVの法的エンティティへの割当", "「バランス・セグメント値の法的エンティティへの割当」を開き、日本フュージョン→会社「01」、東日本ソリューションズ→会社「02」を割り当てる（開始日=2026-01-01）。"),
            ("Step 3", "連結調整用BSVの元帳直接割当", "「バランス・セグメント値の元帳への割当」を開き、法人に属さない連結消去・全社調整コード「99」を元帳へ直接割り当てる。"),
            ("Step 4", "会計構成のレビューおよび発行", "「会計構成のレビューおよび発行」タスクを開き、元帳オプション・LE割当・BSV割当がすべて完了状態であることを確認する。"),
            ("Step 5", "発行ボタン押下とESSジョブ監視", "画面右上「発行」ボタンをクリックする（警告ポップアップ「はい」）。スケジュール済プロセス「一般会計残高キューブの作成」「会計構成の完了」がすべて「成功」になることを確認する。"),
            ("Step 6", "ステータス CONFIRMED 確認", "完了後、GL_LEDGER_CONFIGURATIONS.COMPLETION_STATUS_CODE が「CONFIRMED」に遷移し、全データアクセスセットが自動生成されたことを確認する。"),
        ],
        "params": [
            ("法的エンティティ割当", "50001 / 50002", "必須", "日本フュージョン(01) / 東日本ソリューションズ(02)", "1つの元帳に2法人を相乗り配置"),
            ("BSV直接元帳割当", "99 (連結消去・全社調整)", "任意", "LEGAL_ENTITY_ID=NULL として元帳直接許可", "LE紐づけ済みの01/02はここで重複登録不可"),
            ("会計構成の発行", "発行後ステータス", "必須", "COMPLETION_STATUS_CODE = CONFIRMED", "Essbase残高キューブが自動ビルドされる"),
        ],
        "tables": [
            {
                "table_name": "GL_LEGAL_ENTITIES_BSVS",
                "purpose": "法的エンティティと会社セグメント値(BSV)のマッピング",
                "cols": ["LEGAL_ENTITY_ID", "FLEX_VALUE_SET_ID", "FLEX_SEGMENT_VALUE", "START_DATE", "END_DATE"],
                "rows": [
                    {"LEGAL_ENTITY_ID": 50001, "FLEX_VALUE_SET_ID": 91001, "FLEX_SEGMENT_VALUE": "01", "START_DATE": "2026-01-01", "END_DATE": None},
                    {"LEGAL_ENTITY_ID": 50002, "FLEX_VALUE_SET_ID": 91001, "FLEX_SEGMENT_VALUE": "02", "START_DATE": "2026-01-01", "END_DATE": None},
                ],
            },
            {
                "table_name": "GL_LEDGER_NORM_SEG_VALS",
                "purpose": "元帳へ許可された全BSVの正規化テーブル（LE経由＋直接割当）",
                "cols": ["LEDGER_ID", "SEGMENT_VALUE", "LEGAL_ENTITY_ID", "START_DATE", "END_DATE"],
                "rows": [
                    {"LEDGER_ID": 300001, "SEGMENT_VALUE": "01", "LEGAL_ENTITY_ID": 50001, "START_DATE": "2026-01-01", "END_DATE": None},
                    {"LEDGER_ID": 300001, "SEGMENT_VALUE": "02", "LEGAL_ENTITY_ID": 50002, "START_DATE": "2026-01-01", "END_DATE": None},
                    {"LEDGER_ID": 300001, "SEGMENT_VALUE": "99", "LEGAL_ENTITY_ID": None, "START_DATE": "2026-01-01", "END_DATE": None},
                ],
            },
            {
                "table_name": "GL_LEDGER_CONFIGURATIONS",
                "purpose": "発行完了後の会計構成ヘッダ（CONFIRMEDへ確定更新）",
                "cols": ["CONFIGURATION_ID", "NAME", "COMPLETION_STATUS_CODE", "ACCTG_ENVIRONMENT_CODE"],
                "rows": [
                    {"CONFIGURATION_ID": 70001, "NAME": "JP_CORP_LEDGER", "COMPLETION_STATUS_CODE": "CONFIRMED", "ACCTG_ENVIRONMENT_CODE": "EXCLUSIVE"},
                ],
            },
            {
                "table_name": "GL_LEDGER_CONFIG_DETAILS",
                "purpose": "構成発行後の全工程完了ステータス",
                "cols": ["CONFIGURATION_ID", "OBJECT_ID", "OBJECT_TYPE_CODE", "OBJECT_NAME", "SETUP_STEP_CODE", "STATUS_CODE"],
                "rows": [
                    {"CONFIGURATION_ID": 70001, "OBJECT_ID": 300001, "OBJECT_TYPE_CODE": "PRIMARY", "OBJECT_NAME": "JP_CORP_LEDGER", "SETUP_STEP_CODE": "LEDGER_OPTIONS", "STATUS_CODE": "COMPLETED"},
                    {"CONFIGURATION_ID": 70001, "OBJECT_ID": 300001, "OBJECT_TYPE_CODE": "PRIMARY", "OBJECT_NAME": "JP_CORP_LEDGER", "SETUP_STEP_CODE": "BSV_ASSIGNMENT", "STATUS_CODE": "COMPLETED"},
                    {"CONFIGURATION_ID": 70001, "OBJECT_ID": 50001, "OBJECT_TYPE_CODE": "LEGAL_ENTITY", "OBJECT_NAME": "日本フュージョン株式会社", "SETUP_STEP_CODE": "LE_BSV_ASSIGNMENT", "STATUS_CODE": "COMPLETED"},
                    {"CONFIGURATION_ID": 70001, "OBJECT_ID": 50002, "OBJECT_TYPE_CODE": "LEGAL_ENTITY", "OBJECT_NAME": "フュージョン東日本ソリューションズ株式会社", "SETUP_STEP_CODE": "LE_BSV_ASSIGNMENT", "STATUS_CODE": "COMPLETED"},
                ],
            },
        ],
    },
    {
        "id": "F16",
        "sheet_name": "F16_レポート通貨と副元帳",
        "file_name": "GL_F16_レポート通貨と副元帳.xlsx",
        "name": "レポート通貨とセカンダリ元帳の定義",
        "phase": "Phase 5: 元帳構築と会計構成完了",
        "required": "任意（複数通貨報告・IFRS等の並列帳簿要件時に必須）",
        "prerequisites": "F03 換算レート設定、F12 COAマッピング（別COA副元帳時）、F15 主元帳会計構成完了",
        "purpose": "米国親会社向けレポーティング用のUSDレポート通貨(ALC: JP_CORP_USD_REP)およびIFRS基準調整用のセカンダリ元帳(JP_IFRS_SEC_LEDGER)をプライマリ元帳に紐づけ、仕訳転記時に自動でデータ変換・連携される仕訳包含ルールを設定する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [
                ("レポート通貨の管理", "Manage Reporting Currencies"),
                ("セカンダリ元帳の管理", "Manage Secondary Ledgers"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > レポート通貨の管理 / セカンダリ元帳の管理（スコープ：JP_CORP_LEDGER）",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「一般会計」→ スコープ=「JP_CORP_LEDGER」にてそれぞれ追加定義。追加後は再度「会計構成のレビューおよび発行」を実行してキューブを有効化する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "レポート通貨(ALC)の作成", "「レポート通貨の管理」を開き「作成(+)」をクリック。通貨=「USD」、名前=「JP_CORP_USD_REP」、通貨換算レベル=「仕訳 (Journal)」を選択する。"),
            ("Step 2", "レポート通貨の換算レート設定", "デフォルトレートタイプ=「Corporate」、端数処理勘定=CCID 5006、初回換算期間=「2026-04」を指定し、「仕訳包含ルール」で Manual/Payables 等を包含=Yとして保存する。"),
            ("Step 3", "セカンダリ元帳の作成", "「セカンダリ元帳の管理」を開き「作成(+)」をクリック。名前=「JP_IFRS_SEC_LEDGER」、COA=「JP_AFF_9SEG (101)」、カレンダ=「JP_FY_CAL」、通貨=「JPY」、データ変換レベル=「仕訳 (Journal)」を選択する。"),
            ("Step 4", "プライマリ→セカンダリ マッピング確認", "同一COAのためCOAマッピング不要（別COA時はF12の JP_TO_IFRS_MAP を指定）。「主元帳の仕訳転記時に自動コピー」および包含ルールを設定し保存する。"),
            ("Step 5", "会計構成の再レビューおよび発行", "「会計構成のレビューおよび発行」を再度実行し、新規追加したALCおよびセカンダリ元帳の残高キューブを生成・確定させる。"),
        ],
        "params": [
            ("レポート通貨 (ALC)", "JP_CORP_USD_REP (USD)", "任意", "CATEGORY=ALC / CONVERSION_LEVEL=JOURNAL / RATE=Corporate", "仕訳転記毎にUSD換算仕訳を自動生成"),
            ("セカンダリ元帳", "JP_IFRS_SEC_LEDGER (JPY)", "任意", "CATEGORY=SECONDARY / CONVERSION_LEVEL=JOURNAL", "日本基準とIFRS調整仕訳を並行管理"),
            ("仕訳包含ルール", "GL_JE_INCLUSION_RULES", "任意", "Manual / Payables / Receivables = Y", "特定の調整専用ソースを除外したい場合はNを設定"),
        ],
        "tables": [
            {
                "table_name": "GL_LEDGERS",
                "purpose": "生成されたレポート通貨(ALC)およびセカンダリ元帳レコード",
                "cols": ["LEDGER_ID", "NAME", "SHORT_NAME", "LEDGER_CATEGORY_CODE", "OBJECT_TYPE_CODE", "CHART_OF_ACCOUNTS_ID", "CURRENCY_CODE", "PERIOD_SET_NAME", "ACCOUNTED_PERIOD_TYPE", "CONFIGURATION_ID"],
                "rows": [
                    {"LEDGER_ID": 300002, "NAME": "JP_CORP_USD_REP", "SHORT_NAME": "JP_USD_ALC", "LEDGER_CATEGORY_CODE": "ALC", "OBJECT_TYPE_CODE": "L", "CHART_OF_ACCOUNTS_ID": 101, "CURRENCY_CODE": "USD", "PERIOD_SET_NAME": "JP_FY_CAL", "ACCOUNTED_PERIOD_TYPE": "JP_MONTH_13", "CONFIGURATION_ID": 70001},
                    {"LEDGER_ID": 300003, "NAME": "JP_IFRS_SEC_LEDGER", "SHORT_NAME": "JP_IFRS", "LEDGER_CATEGORY_CODE": "SECONDARY", "OBJECT_TYPE_CODE": "L", "CHART_OF_ACCOUNTS_ID": 101, "CURRENCY_CODE": "JPY", "PERIOD_SET_NAME": "JP_FY_CAL", "ACCOUNTED_PERIOD_TYPE": "JP_MONTH_13", "CONFIGURATION_ID": 70001},
                ],
            },
            {
                "table_name": "GL_LEDGER_RELATIONSHIPS",
                "purpose": "プライマリ元帳(300001)とALC・セカンダリ元帳の連携関係定義",
                "cols": ["RELATIONSHIP_ID", "PRIMARY_LEDGER_ID", "SOURCE_LEDGER_ID", "TARGET_LEDGER_ID", "SLA_LEDGER_ID", "TARGET_CURRENCY_CODE", "TARGET_LEDGER_CATEGORY_CODE", "RELATIONSHIP_TYPE_CODE"],
                "rows": [
                    {"RELATIONSHIP_ID": 71001, "PRIMARY_LEDGER_ID": 300001, "SOURCE_LEDGER_ID": 300001, "TARGET_LEDGER_ID": 300002, "SLA_LEDGER_ID": None, "TARGET_CURRENCY_CODE": "USD", "TARGET_LEDGER_CATEGORY_CODE": "ALC", "RELATIONSHIP_TYPE_CODE": "JOURNAL"},
                    {"RELATIONSHIP_ID": 71002, "PRIMARY_LEDGER_ID": 300001, "SOURCE_LEDGER_ID": 300001, "TARGET_LEDGER_ID": 300003, "SLA_LEDGER_ID": None, "TARGET_CURRENCY_CODE": "JPY", "TARGET_LEDGER_CATEGORY_CODE": "SECONDARY", "RELATIONSHIP_TYPE_CODE": "JOURNAL"},
                ],
            },
            {
                "table_name": "GL_JE_INCLUSION_RULES",
                "purpose": "副元帳/レポート通貨へ連携する仕訳ソース・カテゴリの包含ルール",
                "cols": ["JE_RULE_SET_ID", "JE_SOURCE_NAME", "JE_CATEGORY_NAME", "INCLUDE_FLAG", "USER_UPDATABLE_FLAG"],
                "rows": [
                    {"JE_RULE_SET_ID": 72001, "JE_SOURCE_NAME": "Other", "JE_CATEGORY_NAME": "Other", "INCLUDE_FLAG": "Y", "USER_UPDATABLE_FLAG": "Y"},
                    {"JE_RULE_SET_ID": 72001, "JE_SOURCE_NAME": "Manual", "JE_CATEGORY_NAME": "IFRS_ADJ", "INCLUDE_FLAG": "N", "USER_UPDATABLE_FLAG": "Y"},
                ],
            },
        ],
    },
]
