#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Oracle Fusion Cloud Financials 26D — GLセットアップ定義データ (F17〜F24)
対象: 元帳セット/DAS/アクセス割当・会計/文書連番・仕訳ソース/カテゴリ/仮勘定・逆仕訳/自動転記/承認・会社間・再評価/換算・配賦/消込照合・予算/会計期間開閉
"""

from aff_and_common_data import DOCS_URLS

FEATURES_F17_F24 = [
    {
        "id": "F17",
        "sheet_name": "F17_元帳セットとデータアクセス",
        "file_name": "GL_F17_元帳セットとデータアクセス.xlsx",
        "name": "元帳セット・データアクセスセット・権限割当",
        "phase": "Phase 6: アクセス制御・連番・仕訳ルール",
        "required": "必須（ユーザーのデータアクセス付与はGL画面操作に絶対必須）",
        "prerequisites": "F15 会計構成完了、F16 セカンダリ元帳作成、職務ロール（一般会計担当者等）付与済み",
        "purpose": "プライマリ元帳とセカンダリ元帳を束ねて一括期間開閉・照会を行う「元帳セット」、BSV(会社コード)別に読取/書込権限を制御する「データアクセスセット(DAS)」、および実際のユーザー・ロールへDASを割り当てる設定を行う。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger) / ユーザーのセキュリティ (Users and Security)",
            "tasks": [
                ("元帳セットの管理", "Manage Ledger Sets"),
                ("データ・アクセス・セットの管理", "Manage Data Access Sets"),
                ("ユーザーのデータ・アクセスの管理", "Manage Data Access for Users"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 / ユーザーのセキュリティ > 各タスクを実行",
            "fsm_path": f"{DOCS_URLS['fsm_path']} →「元帳セットの管理」「データ・アクセス・セットの管理」設定後、必ず「ユーザーのデータ・アクセスの管理」で各ユーザー・ロールへDASを紐づけ、「LDAPの変更とセキュリティのインポート」ESSを実行すること。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "元帳セットの作成", "「元帳セットの管理」を開き「作成(+)」を押下。名前=「JP_ALL_LEDGER_SET」、COA=「JP_AFF_9SEG」、カレンダ=「JP_FY_CAL」を選択し、明細に「JP_CORP_LEDGER」「JP_IFRS_SEC_LEDGER」を追加して保存する。"),
            ("Step 2", "データアクセスセット(DAS)の設計と作成", "「データ・アクセス・セットの管理」にて「作成(+)」を押下。名前=「JP_SUB02_DAS」、アクセス・セット・タイプ=「プライマリ貸借一致セグメント」、COA=101、カレンダ=JP_FY_CAL を指定する。"),
            ("Step 3", "DAS権限割当（会社別制御）", "JP_SUB02_DAS の明細に、元帳=「JP_CORP_LEDGER」、すべて=N、値=「02」(東日本ソリューションズ)、権限=「読取および書込(B)」を追加（全社用はシステム自動生成DAS「JP_CORP_LEDGER」または「JP_ALL_DAS」を使用）。"),
            ("Step 4", "ユーザーへのデータアクセス付与", "「ユーザーのデータ・アクセスの管理」を開き、「ユーザー・ロール・データ・アクセスの作成(+)」をクリック。"),
            ("Step 5", "ユーザー×ロール×DASの紐づけ", "ユーザー名=「tanaka.keiri」、ロール=「一般会計マネージャ」、セキュリティ・コンテキスト=「データ・アクセス・セット」、値=「JP_ALL_DAS」を設定し保存する。"),
            ("Step 6", "セキュリティ同期ESS実行", "ナビゲータ > ツール > スケジュール済プロセス より「ユーザー・ロールおよびセキュリティのインポート」を実行し権限を即時反映する。"),
        ],
        "params": [
            ("元帳セット", "JP_ALL_LEDGER_SET", "任意", "OBJECT_TYPE_CODE=S / 配下: 300001(主), 300003(副)", "同一COA・同一カレンダの元帳のみ混在可"),
            ("データアクセスセット", "JP_ALL_DAS / JP_SUB02_DAS", "必須", "SECURITY_SEGMENT_CODE: F(フル) / B(BSV=02)", "ACCESS_PRIVILEGE_CODE: B(読取・書込) / R(読取専用)"),
            ("ユーザーデータアクセス", "DATASEC_CONTEXT_TYPE_CODE", "必須", "DATA_ACCESS_SET (tanaka.keiri → JP_ALL_DAS)", "これがないと仕訳入力・残高照会画面で元帳が一切表示されない"),
        ],
        "tables": [
            {
                "table_name": "GL_LEDGERS",
                "purpose": "元帳セットヘッダレコード（OBJECT_TYPE_CODE = 'S'）",
                "cols": ["LEDGER_ID", "NAME", "SHORT_NAME", "OBJECT_TYPE_CODE", "CHART_OF_ACCOUNTS_ID", "PERIOD_SET_NAME", "ACCOUNTED_PERIOD_TYPE"],
                "rows": [
                    {"LEDGER_ID": 300010, "NAME": "JP_ALL_LEDGER_SET", "SHORT_NAME": "JP_LSET", "OBJECT_TYPE_CODE": "S", "CHART_OF_ACCOUNTS_ID": 101, "PERIOD_SET_NAME": "JP_FY_CAL", "ACCOUNTED_PERIOD_TYPE": "JP_MONTH_13"},
                ],
            },
            {
                "table_name": "GL_LEDGER_SET_NORM_ASSIGN",
                "purpose": "元帳セットと配下元帳の関連付け",
                "cols": ["LEDGER_SET_ID", "LEDGER_ID", "START_DATE", "END_DATE", "STATUS_CODE"],
                "rows": [
                    {"LEDGER_SET_ID": 300010, "LEDGER_ID": 300001, "START_DATE": "2026-01-01", "END_DATE": None, "STATUS_CODE": "C"},
                    {"LEDGER_SET_ID": 300010, "LEDGER_ID": 300003, "START_DATE": "2026-01-01", "END_DATE": None, "STATUS_CODE": "C"},
                ],
            },
            {
                "table_name": "GL_ACCESS_SETS",
                "purpose": "データアクセスセット定義（全社フルアクセス／子会社限定アクセス）",
                "cols": ["ACCESS_SET_ID", "NAME", "SECURITY_SEGMENT_CODE", "CHART_OF_ACCOUNTS_ID", "PERIOD_SET_NAME", "ACCOUNTED_PERIOD_TYPE", "DEFAULT_LEDGER_ID", "ENABLED_FLAG"],
                "rows": [
                    {"ACCESS_SET_ID": 80001, "NAME": "JP_ALL_DAS", "SECURITY_SEGMENT_CODE": "F", "CHART_OF_ACCOUNTS_ID": 101, "PERIOD_SET_NAME": "JP_FY_CAL", "ACCOUNTED_PERIOD_TYPE": "JP_MONTH_13", "DEFAULT_LEDGER_ID": 300001, "ENABLED_FLAG": "Y"},
                    {"ACCESS_SET_ID": 80002, "NAME": "JP_SUB02_DAS", "SECURITY_SEGMENT_CODE": "B", "CHART_OF_ACCOUNTS_ID": 101, "PERIOD_SET_NAME": "JP_FY_CAL", "ACCOUNTED_PERIOD_TYPE": "JP_MONTH_13", "DEFAULT_LEDGER_ID": 300001, "ENABLED_FLAG": "Y"},
                ],
            },
            {
                "table_name": "GL_ACCESS_SET_NORM_ASSIGN",
                "purpose": "データアクセスセット権限明細（全値/BSV単位・Read/Write）",
                "cols": ["ACCESS_SET_ID", "LEDGER_ID", "ALL_SEGMENT_VALUE_FLAG", "SEGMENT_VALUE_TYPE_CODE", "SEGMENT_VALUE", "ACCESS_PRIVILEGE_CODE"],
                "rows": [
                    {"ACCESS_SET_ID": 80001, "LEDGER_ID": 300010, "ALL_SEGMENT_VALUE_FLAG": "Y", "SEGMENT_VALUE_TYPE_CODE": "S", "SEGMENT_VALUE": None, "ACCESS_PRIVILEGE_CODE": "B"},
                    {"ACCESS_SET_ID": 80002, "LEDGER_ID": 300001, "ALL_SEGMENT_VALUE_FLAG": "N", "SEGMENT_VALUE_TYPE_CODE": "C", "SEGMENT_VALUE": "02", "ACCESS_PRIVILEGE_CODE": "B"},
                ],
            },
            {
                "table_name": "FUN_USER_ROLE_DATA_ASGNMNTS",
                "purpose": "ユーザー職務ロールへのデータアクセスセット割当記録",
                "cols": ["USER_ROLE_DATA_ASSIGNMENT_ID", "DATASEC_CONTEXT_TYPE_CODE", "DATASEC_CONTEXT_VALUE1", "DATASEC_CONTEXT_VALUE2"],
                "rows": [
                    {"USER_ROLE_DATA_ASSIGNMENT_ID": 900001, "DATASEC_CONTEXT_TYPE_CODE": "DATA_ACCESS_SET", "DATASEC_CONTEXT_VALUE1": "80001", "DATASEC_CONTEXT_VALUE2": "JP_ALL_DAS"},
                    {"USER_ROLE_DATA_ASSIGNMENT_ID": 900002, "DATASEC_CONTEXT_TYPE_CODE": "DATA_ACCESS_SET", "DATASEC_CONTEXT_VALUE1": "80002", "DATASEC_CONTEXT_VALUE2": "JP_SUB02_DAS"},
                ],
            },
        ],
    },
    {
        "id": "F18",
        "sheet_name": "F18_会計連番と文書連番",
        "file_name": "GL_F18_会計連番と文書連番.xlsx",
        "name": "会計連番・レポート連番と文書連番の定義",
        "phase": "Phase 6: アクセス制御・連番・仕訳ルール",
        "required": "任意（法定監査用の欠番なし仕訳番号・伝票番号管理時に設定）",
        "prerequisites": "F15 元帳構成完了、F19 仕訳カテゴリ確認",
        "purpose": "内部統制・監査証跡向けに、GL転記時または期間クローズ時に仕訳ヘッダへ自動採番する「会計連番・レポート連番（Accounting & Reporting Sequences）」および「総勘定元帳文書連番（Document Sequences）」を定義・割当する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [
                ("会計連番およびレポート連番の管理", "Manage Accounting and Reporting Sequences"),
                ("総勘定元帳文書連番の管理", "Manage General Ledger Document Sequences"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 会計連番およびレポート連番の管理 / 総勘定元帳文書連番の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「一般会計」→「会計連番およびレポート連番の管理」で連番・バージョン・割当(コンテキスト=転記/クローズ)を設定する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "連番定義の作成", "「会計連番およびレポート連番の管理」を開き、「連番」タブの「作成(+)」より名前=「JP_GL_ACCT_SEQ」、タイプ=「欠番なし(Gapless)」(GAPLESS_FLAG=Y)または「ギャップ許可」を作成する。"),
            ("Step 2", "年度バージョンの定義", "「バージョン」領域にてバージョン名=「FY2026_V1」、開始値=「2026000001」、有効開始日=「2026-04-01」、終了日=「2027-03-31」を追加し保存する。"),
            ("Step 3", "連番割当コンテキストの検索・割当", "「連番割当」タブへ切替え、元帳=「JP_CORP_LEDGER」、会計イベント=「転記(Posting)」を検索し、連番=「JP_GL_ACCT_SEQ」、優先度=10 を割り当てる。"),
            ("Step 4", "文書連番の作成", "「総勘定元帳文書連番の管理」タスクを開き、名前=「JP_GL_MANUAL_DOCSEQ」、アプリケーション=「General Ledger (101)」、タイプ=「自動」、初期値=「1000001」、取引日検証=ON を設定する。"),
            ("Step 5", "文書連番カテゴリの割当", "同画面下部「割当」タブで、元帳=「JP_CORP_LEDGER」、仕訳カテゴリ=「Manual」等へ文書連番を割り当て「保存してクローズ」を押下する。"),
        ],
        "params": [
            ("会計・レポート連番", "ヘッダ名 / 欠番制御", "任意", "JP_GL_ACCT_SEQ / GAPLESS_FLAG=Y", "J-SOX監査向けに転記済み仕訳へ欠番なし番号を付与"),
            ("連番バージョン", "開始番号 / 年度範囲", "任意", "INITIAL_VALUE=2026000001 / 2026-04-01〜2027-03-31", "毎年4月に新バージョンを追加切替"),
            ("GL文書連番", "JP_GL_MANUAL_DOCSEQ", "任意", "VALIDATE_TRANSACTION_DATE=Y / CACHE_SIZE=100", "手動仕訳・インポート仕訳の作成時連番"),
        ],
        "tables": [
            {
                "table_name": "FUN_SEQ_HEADERS",
                "purpose": "会計連番・レポート連番ヘッダ定義",
                "cols": ["SEQ_HEADER_ID", "HEADER_NAME", "GAPLESS_FLAG", "DESCRIPTION", "OBSOLETE_FLAG"],
                "rows": [
                    {"SEQ_HEADER_ID": 51001, "HEADER_NAME": "JP_GL_ACCT_SEQ", "GAPLESS_FLAG": "Y", "DESCRIPTION": "日本フュージョン GL転記用ギャップレス会計連番", "OBSOLETE_FLAG": "N"},
                    {"SEQ_HEADER_ID": 51002, "HEADER_NAME": "JP_GL_REP_SEQ", "GAPLESS_FLAG": "Y", "DESCRIPTION": "日本フュージョン 決算クローズ用レポート連番", "OBSOLETE_FLAG": "N"},
                ],
            },
            {
                "table_name": "FUN_SEQ_VERSIONS",
                "purpose": "2026年度会計連番バージョン",
                "cols": ["SEQ_VERSION_ID", "SEQ_HEADER_ID", "INITIAL_VALUE", "CURRENT_VALUE", "START_DATE", "END_DATE", "USE_STATUS_CODE", "DB_SEQUENCE_NAME"],
                "rows": [
                    {"SEQ_VERSION_ID": 51101, "SEQ_HEADER_ID": 51001, "INITIAL_VALUE": 2026000001, "CURRENT_VALUE": 2026000001, "START_DATE": "2026-04-01", "END_DATE": "2027-03-31", "USE_STATUS_CODE": "NEW", "DB_SEQUENCE_NAME": "FUN_SEQ_51101_S"},
                    {"SEQ_VERSION_ID": 51102, "SEQ_HEADER_ID": 51002, "INITIAL_VALUE": 2026900001, "CURRENT_VALUE": 2026900001, "START_DATE": "2026-04-01", "END_DATE": "2027-03-31", "USE_STATUS_CODE": "NEW", "DB_SEQUENCE_NAME": "FUN_SEQ_51102_S"},
                ],
            },
            {
                "table_name": "FUN_SEQ_ASSIGNMENTS",
                "purpose": "会計連番と元帳イベントコンテキストの割当",
                "cols": ["ASSIGNMENT_ID", "SEQ_CONTEXT_ID", "SEQ_HEADER_ID", "PRIORITY"],
                "rows": [
                    {"ASSIGNMENT_ID": 51201, "SEQ_CONTEXT_ID": 1001, "SEQ_HEADER_ID": 51001, "PRIORITY": 10},
                    {"ASSIGNMENT_ID": 51202, "SEQ_CONTEXT_ID": 1002, "SEQ_HEADER_ID": 51002, "PRIORITY": 10},
                ],
            },
            {
                "table_name": "FND_DOCUMENT_SEQUENCES",
                "purpose": "GL文書連番定義",
                "cols": ["ENTERPRISE_ID", "DOC_SEQUENCE_ID", "NAME", "MODULE_ID", "VALIDATE_TRANSACTION_DATE", "CACHE_SIZE"],
                "rows": [
                    {"ENTERPRISE_ID": 1, "DOC_SEQUENCE_ID": 52001, "NAME": "JP_GL_MANUAL_DOCSEQ", "MODULE_ID": "GL", "VALIDATE_TRANSACTION_DATE": "Y", "CACHE_SIZE": 100},
                ],
            },
        ],
    },
    {
        "id": "F19",
        "sheet_name": "F19_仕訳ソースとカテゴリ仮勘定",
        "file_name": "GL_F19_仕訳ソースとカテゴリ仮勘定.xlsx",
        "name": "仕訳ソース・仕訳カテゴリ・仮勘定の定義",
        "phase": "Phase 6: アクセス制御・連番・仕訳ルール",
        "required": "任意（外部IF連携・カスタム分類・仮勘定運用時に設定）",
        "prerequisites": "F11 仮勘定CCID(2005)作成、F14 元帳オプション仮勘定許可設定",
        "purpose": "外部システム取込や給与連携用カスタム仕訳ソース(XX_PAYROLL_IF)、見越/決算整理用カスタム仕訳カテゴリ(XX_MONTHLY_ACCRUAL)を登録する。また、インポート時の一時貸借不一致を仮勘定(2190)へ逃がすための仮勘定定義を行う。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [
                ("仕訳ソースの管理", "Manage Journal Sources"),
                ("仕訳カテゴリの管理", "Manage Journal Categories"),
                ("仮勘定の管理", "Manage Suspense Accounts"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 仕訳ソースの管理 / 仕訳カテゴリの管理 / 仮勘定の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「一般会計」→ 各タスクを実行。サブ元帳連携ソース(Payables等)は標準で上書不可・承認不要が推奨されるため新規カスタムソースのみ追加・調整する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "仕訳ソースの設定・追加", "「仕訳ソースの管理」を開き、標準「Manual」「Spreadsheet」の仕訳承認チェックがONであることを確認。追加(+)で外部人事給与IF用ソース「XX_PAYROLL_IF」を作成する。"),
            ("Step 2", "仕訳ソースの有効日・上書ルール設定", "XX_PAYROLL_IF に対し「仕訳参照のインポート」「インポート仕訳の凍結(OVERRIDE_EDITS_FLAG=N)」「仕訳承認必須(JOURNAL_APPROVAL_FLAG=Y)」「有効日ルール=そのまま(L)」を設定する。"),
            ("Step 3", "仕訳カテゴリの追加", "「仕訳カテゴリの管理」を開き、標準カテゴリに加え「XX_MONTHLY_ACCRUAL（月次見越計上）」「XX_IFRS_ADJ（IFRS組替）」を作成する。"),
            ("Step 4", "仮勘定の管理画面を開く", "「仮勘定の管理」を開き、元帳=「JP_CORP_LEDGER」に対してソース×カテゴリ別の仮勘定を設定する。"),
            ("Step 5", "ソース/カテゴリ別仮勘定の登録", "ソース=「Spreadsheet」、カテゴリ=「Other」およびソース=「Other」、カテゴリ=「Other」に対して仮勘定CCID=2005 (01-0000-2190-000-000-0000-0000-0000-0000) を設定し保存する。"),
        ],
        "params": [
            ("仕訳ソースの管理", "Manual / Spreadsheet / XX_PAYROLL_IF", "必須", "JOURNAL_APPROVAL_FLAG=Y / OVERRIDE_EDITS_FLAG=N(IF用)", "手動・Excel・外部IF仕訳に承認統制を適用"),
            ("仕訳カテゴリの管理", "XX_MONTHLY_ACCRUAL / XX_IFRS_ADJ", "任意", "標準(Accrual, Adjustment)＋自社独自カテゴリ", "F20自動逆仕訳やF16包含ルールで参照"),
            ("仮勘定の管理", "GL_SUSPENSE_ACCOUNTS", "任意", "Spreadsheet/Other → CCID 2005 (2190仮勘定)", "本番では不正仕訳防止のため特定ソース限定を推奨"),
        ],
        "tables": [
            {
                "table_name": "GL_JE_SOURCES_B",
                "purpose": "仕訳ソース定義（標準＋外部IFカスタム）",
                "cols": ["JE_SOURCE_NAME", "OVERRIDE_EDITS_FLAG", "JOURNAL_APPROVAL_FLAG", "EFFECTIVE_DATE_RULE_CODE"],
                "rows": [
                    {"JE_SOURCE_NAME": "Manual", "OVERRIDE_EDITS_FLAG": "Y", "JOURNAL_APPROVAL_FLAG": "Y", "EFFECTIVE_DATE_RULE_CODE": "L"},
                    {"JE_SOURCE_NAME": "Spreadsheet", "OVERRIDE_EDITS_FLAG": "Y", "JOURNAL_APPROVAL_FLAG": "Y", "EFFECTIVE_DATE_RULE_CODE": "R"},
                    {"JE_SOURCE_NAME": "Payables", "OVERRIDE_EDITS_FLAG": "N", "JOURNAL_APPROVAL_FLAG": "N", "EFFECTIVE_DATE_RULE_CODE": "L"},
                    {"JE_SOURCE_NAME": "XX_PAYROLL_IF", "OVERRIDE_EDITS_FLAG": "N", "JOURNAL_APPROVAL_FLAG": "Y", "EFFECTIVE_DATE_RULE_CODE": "R"},
                ],
            },
            {
                "table_name": "GL_JE_CATEGORIES_B",
                "purpose": "仕訳カテゴリ定義",
                "cols": ["JE_CATEGORY_NAME"],
                "rows": [
                    {"JE_CATEGORY_NAME": "Accrual"},
                    {"JE_CATEGORY_NAME": "Adjustment"},
                    {"JE_CATEGORY_NAME": "XX_MONTHLY_ACCRUAL"},
                    {"JE_CATEGORY_NAME": "XX_IFRS_ADJ"},
                ],
            },
            {
                "table_name": "GL_SUSPENSE_ACCOUNTS",
                "purpose": "仕訳ソース・カテゴリ別追加仮勘定マッピング",
                "cols": ["SUSPENSE_ACCOUNT_ID", "LEDGER_ID", "JE_SOURCE_NAME", "JE_CATEGORY_NAME", "CODE_COMBINATION_ID"],
                "rows": [
                    {"SUSPENSE_ACCOUNT_ID": 53001, "LEDGER_ID": 300001, "JE_SOURCE_NAME": "Other", "JE_CATEGORY_NAME": "Other", "CODE_COMBINATION_ID": 2005},
                    {"SUSPENSE_ACCOUNT_ID": 53002, "LEDGER_ID": 300001, "JE_SOURCE_NAME": "Spreadsheet", "JE_CATEGORY_NAME": "Other", "CODE_COMBINATION_ID": 2005},
                ],
            },
        ],
    },
    {
        "id": "F20",
        "sheet_name": "F20_自動逆仕訳と自動転記承認",
        "file_name": "GL_F20_自動逆仕訳と自動転記承認.xlsx",
        "name": "仕訳逆仕訳基準・自動転記基準・仕訳承認の設定",
        "phase": "Phase 6: アクセス制御・連番・仕訳ルール",
        "required": "任意（決算見越洗替・夜間自動転記・BPM承認ワークフロー利用時）",
        "prerequisites": "F13 プライマリ元帳作成、F19 仕訳ソース・カテゴリ登録",
        "purpose": "月末見越計上(Accrual / XX_MONTHLY_ACCRUAL)を翌月1日に自動洗替する「仕訳逆仕訳基準セット」、サブ元帳(AP/AR/FA/LA)および手動承認済仕訳を夜間バッチで自動転記する「自動転記基準セット」、および仕訳承認ルール(BPM)の設定を行う。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger) / アプリケーション拡張 (Application Extensions)",
            "tasks": [
                ("仕訳逆仕訳基準セットの管理", "Manage Journal Reversal Criteria Sets"),
                ("自動転記基準セットの管理", "Manage AutoPost Criteria Sets"),
                ("仕訳承認ルールの管理", "Manage Journal Approval Rules"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 仕訳逆仕訳基準セットの管理 / 自動転記基準セットの管理 / 仕訳承認ルールの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 逆仕訳基準セット作成後は「元帳オプションの指定(F14)」へ戻り基準セットを割当。仕訳承認ルールはBPMワークリスト(FinGlJournalApproval)で金額閾値・承認階層を定義する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "仕訳逆仕訳基準セットの作成", "「仕訳逆仕訳基準セットの管理」を開き、「作成(+)」より名前=「JP_AUTOREV_SET」を入力する。"),
            ("Step 2", "カテゴリ別逆仕訳ルールの登録", "カテゴリ=「Accrual」および「XX_MONTHLY_ACCRUAL」に対し、逆仕訳期間=「次の非調整期間(NEXT_NON_ADJUSTING)」、逆仕訳日付=「翌期間初日」、逆仕訳方法=「貸借の切替(S)」、自動逆仕訳=ON、自動転記=ON に設定し保存する。"),
            ("Step 3", "元帳オプションへの逆仕訳セット割当", "F14「元帳オプションの指定」画面を開き、「仕訳逆仕訳基準セット」項目に「JP_AUTOREV_SET」を紐づける（CRITERIA_SET_ID=6001）。"),
            ("Step 4", "自動転記基準セットの作成", "「自動転記基準セットの管理」を開き、「作成(+)」より名前=「JP_DAILY_AUTOPOST」、有効=ON、基準日前日数=31 / 後日数=7 を入力する。"),
            ("Step 5", "自動転記優先順位・ソース条件登録", "優先度1: 元帳=JP_CORP_LEDGER / 残高タイプ=実績(A) / ソース=Payables、優先度2: ソース=Receivables、優先度3: ソース=Manual（承認済のみ転記）を登録し保存する。"),
            ("Step 6", "仕訳承認ルールの確認・有効化", "「仕訳承認ルールの管理」より承認ルール(FinGlJournalApproval)を開き、例として「マニュアル仕訳 100万円以上は経理部長承認必須」ルールをデプロイする。"),
        ],
        "params": [
            ("逆仕訳基準セット", "JP_AUTOREV_SET", "任意", "カテゴリ Accrual/XX_MONTHLY_ACCRUAL → 翌月1日貸借反転＋自動転記", "METHOD_CODE='S'(貸借切替)が日本の会計慣行標準"),
            ("自動転記基準セット", "JP_DAILY_AUTOPOST", "任意", "優先1:Payables / 優先2:Receivables / 優先3:Manual", "「自動転記」スケジュール済プロセスで夜間定期実行"),
            ("仕訳承認ルール", "BPM FinGlJournalApproval", "任意", "100万円未満=上長自動承認 / 100万円以上=経理部長承認", "F14のENABLE_JE_APPROVAL_FLAG=Y かつ F19のソース承認=Y が前提"),
        ],
        "tables": [
            {
                "table_name": "GL_AUTOREV_CRITERIA_SETS",
                "purpose": "仕訳逆仕訳基準セットヘッダ",
                "cols": ["CRITERIA_SET_ID", "CRITERIA_SET_NAME", "CRITERIA_SET_DESC"],
                "rows": [
                    {"CRITERIA_SET_ID": 6001, "CRITERIA_SET_NAME": "JP_AUTOREV_SET", "CRITERIA_SET_DESC": "日本法人グループ標準 翌月自動逆仕訳基準セット"},
                ],
            },
            {
                "table_name": "GL_AUTOREVERSE_OPTIONS",
                "purpose": "仕訳カテゴリ別 自動逆仕訳・自動転記ルール明細",
                "cols": ["CRITERIA_SET_ID", "JE_CATEGORY_NAME", "METHOD_CODE", "REVERSAL_PERIOD_CODE", "REVERSAL_DATE_CODE", "AUTOREVERSE_FLAG", "AUTOPOST_REVERSAL_FLAG"],
                "rows": [
                    {"CRITERIA_SET_ID": 6001, "JE_CATEGORY_NAME": "Accrual", "METHOD_CODE": "S", "REVERSAL_PERIOD_CODE": "NEXT_NON_ADJUSTING", "REVERSAL_DATE_CODE": "FIRST_DAY_OF_NEXT_PERIOD", "AUTOREVERSE_FLAG": "Y", "AUTOPOST_REVERSAL_FLAG": "Y"},
                    {"CRITERIA_SET_ID": 6001, "JE_CATEGORY_NAME": "XX_MONTHLY_ACCRUAL", "METHOD_CODE": "S", "REVERSAL_PERIOD_CODE": "NEXT_NON_ADJUSTING", "REVERSAL_DATE_CODE": "FIRST_DAY_OF_NEXT_PERIOD", "AUTOREVERSE_FLAG": "Y", "AUTOPOST_REVERSAL_FLAG": "Y"},
                ],
            },
            {
                "table_name": "GL_AUTOMATIC_POSTING_SETS",
                "purpose": "自動転記基準セットヘッダ",
                "cols": ["AUTOPOST_SET_ID", "AUTOPOST_SET_NAME", "DESCRIPTION", "ENABLED_FLAG", "SUBMIT_ALL_PRIORITIES_FLAG", "NUM_OF_PRIORITY_OPTIONS", "EFFECTIVE_DAYS_BEFORE", "EFFECTIVE_DAYS_AFTER"],
                "rows": [
                    {"AUTOPOST_SET_ID": 6101, "AUTOPOST_SET_NAME": "JP_DAILY_AUTOPOST", "DESCRIPTION": "サブ元帳・承認済手動仕訳の日次自動転記セット", "ENABLED_FLAG": "Y", "SUBMIT_ALL_PRIORITIES_FLAG": "Y", "NUM_OF_PRIORITY_OPTIONS": 3, "EFFECTIVE_DAYS_BEFORE": 31, "EFFECTIVE_DAYS_AFTER": 7},
                ],
            },
            {
                "table_name": "GL_AUTOMATIC_POSTING_OPTIONS",
                "purpose": "自動転記優先順位・ソース抽出条件明細",
                "cols": ["AUTOPOST_OPTION_ID", "POSTING_PRIORITY", "SET_OF_BOOKS_ID", "ACTUAL_FLAG", "PERIOD_NAME", "JE_SOURCE_NAME"],
                "rows": [
                    {"AUTOPOST_OPTION_ID": 61101, "POSTING_PRIORITY": 1, "SET_OF_BOOKS_ID": 300001, "ACTUAL_FLAG": "A", "PERIOD_NAME": "ALL", "JE_SOURCE_NAME": "Payables"},
                    {"AUTOPOST_OPTION_ID": 61102, "POSTING_PRIORITY": 2, "SET_OF_BOOKS_ID": 300001, "ACTUAL_FLAG": "A", "PERIOD_NAME": "ALL", "JE_SOURCE_NAME": "Receivables"},
                    {"AUTOPOST_OPTION_ID": 61103, "POSTING_PRIORITY": 3, "SET_OF_BOOKS_ID": 300001, "ACTUAL_FLAG": "A", "PERIOD_NAME": "ALL", "JE_SOURCE_NAME": "Manual"},
                ],
            },
        ],
    },
    {
        "id": "F21",
        "sheet_name": "F21_会社間取引と貸借一致ルール",
        "file_name": "GL_F21_会社間取引と貸借一致ルール.xlsx",
        "name": "会社間組織・取引タイプ・会社間貸借一致ルールの定義",
        "phase": "Phase 7: 会社間・外貨評価・決算自動化",
        "required": "必須（1仕訳で複数会社BSV 01/02を跨ぐ場合）",
        "prerequisites": "F01 法的エンティティ2社、F11 会社間未収入金(1006)/未払金(2004) CCID、F14 会社間会計有効化",
        "purpose": "グループ2法人（日本フュージョン[01] と 東日本ソリューションズ[02]）を跨ぐ仕訳や会社間請求取引において、転記時に自動で会社間未収入金(1180)と会社間未払金(2180)の貸借一致明細を生成するルールを構築する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "会社間 (Intercompany) / 一般会計 (General Ledger)",
            "tasks": [
                ("会社間取引タイプの管理", "Manage Intercompany Transaction Types"),
                ("会社間組織の管理", "Manage Intercompany Organizations"),
                ("会社間貸借一致ルールの管理", "Manage Intercompany Balancing Rules"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：会社間 > 会社間取引タイプの管理 / 会社間組織の管理 / 会社間貸借一致ルールの管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「会社間」にて取引タイプ・組織を登録後、「会社間貸借一致ルールの管理」でプライマリ元帳ルール・元帳レベルルール・デフォルトルールの優先階層を定義する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "会社間取引タイプの作成", "「会社間取引タイプの管理」を開き、「作成(+)」よりコード=「JP_IC_MGMT_FEE」（経営指導料・立替精算）、請求書発行要否・手動承認要否を指定して保存する。"),
            ("Step 2", "会社間組織の作成", "「会社間組織の管理」を開き、日本フュージョン会社間組織(LE=50001) と 東日本ソリューションズ会社間組織(LE=50002) を作成し、関連AP/ARビジネスユニット(3001/3002)を紐づける。"),
            ("Step 3", "会社間貸借一致ルール画面を開く", "「会社間貸借一致ルールの管理」を開き、「法的エンティティ・ルール」または「元帳ルール」タブを選択する。"),
            ("Step 4", "LE間貸借一致ルールの登録", "「作成(+)」より、元帳=「JP_CORP_LEDGER」、提供側LE=「日本フュージョン(50001)」、受領側LE=「東日本ソリューションズ(50002)」、ソース=「Other」、カテゴリ=「Other」を指定する。"),
            ("Step 5", "貸借一致勘定(DR/CR CCID)の指定", "借方勘定(会社間未収)=CCID 1006 (01-0000-1180-202-000-IC02-...)、貸方勘定(会社間未払)=CCID 2004 (02-0000-2180-202-000-IC01-...) を登録する。"),
            ("Step 6", "フォールバック(標準)ルールの設定と保存", "逆方向(50002→50001)およびデフォルト元帳ルールも同様に定義し「保存してクローズ」を押下する。"),
        ],
        "params": [
            ("会社間取引タイプ", "JP_IC_MGMT_FEE", "任意", "STATUS=ACTIVE", "AGIS会社間バッチ連携時にも使用"),
            ("会社間組織", "日本フュージョン / 東日本ソリューションズ", "任意", "LEGAL_ENTITY_ID: 50001 / 50002", "AP/AR BUとの関連付け"),
            ("会社間貸借一致ルール", "50001 ↔ 50002 (LEルール)", "必須", "DR_CCID=1006(1180未収) / CR_CCID=2004(2180未払)", "01と02の複合仕訳転記時に自動相殺行を生成"),
        ],
        "tables": [
            {
                "table_name": "FUN_TRX_TYPES_B",
                "purpose": "会社間取引タイプ定義",
                "cols": ["TRX_TYPE_ID", "TRX_TYPE_CODE", "STATUS"],
                "rows": [
                    {"TRX_TYPE_ID": 35001, "TRX_TYPE_CODE": "JP_IC_MGMT_FEE", "STATUS": "ACTIVE"},
                    {"TRX_TYPE_ID": 35002, "TRX_TYPE_CODE": "JP_IC_EXP_ALLOC", "STATUS": "ACTIVE"},
                ],
            },
            {
                "table_name": "FUN_INTERCO_ORGANIZATIONS",
                "purpose": "会社間組織と法的エンティティ・BUの紐づけ",
                "cols": ["INTERCO_ORG_ID", "INTERCO_ORG_NAME", "LEGAL_ENTITY_ID", "PAY_BU_ID", "REC_BU_ID"],
                "rows": [
                    {"INTERCO_ORG_ID": 36001, "INTERCO_ORG_NAME": "日本フュージョン会社間組織", "LEGAL_ENTITY_ID": 50001, "PAY_BU_ID": 3001, "REC_BU_ID": 3001},
                    {"INTERCO_ORG_ID": 36002, "INTERCO_ORG_NAME": "東日本ソリューションズ会社間組織", "LEGAL_ENTITY_ID": 50002, "PAY_BU_ID": 3002, "REC_BU_ID": 3002},
                ],
            },
            {
                "table_name": "FUN_BAL_INTER_RULES",
                "purpose": "会社間貸借一致ルール（自動未収/未払生成マッピング）",
                "cols": ["INTER_RULE_ID", "FROM_LEDGER_ID", "TO_LEDGER_ID", "FROM_LE_ID", "TO_LE_ID", "JE_SOURCE_NAME", "JE_CATEGORY_NAME", "DR_CCID", "CR_CCID", "START_DATE", "END_DATE", "PRECEDENCE_NUMBER", "API_RULE_TYPE"],
                "rows": [
                    {"INTER_RULE_ID": 37001, "FROM_LEDGER_ID": 300001, "TO_LEDGER_ID": 300001, "FROM_LE_ID": 50001, "TO_LE_ID": 50002, "JE_SOURCE_NAME": "Other", "JE_CATEGORY_NAME": "Other", "DR_CCID": 1006, "CR_CCID": 2004, "START_DATE": "2026-01-01", "END_DATE": None, "PRECEDENCE_NUMBER": 1, "API_RULE_TYPE": "LE"},
                    {"INTER_RULE_ID": 37002, "FROM_LEDGER_ID": 300001, "TO_LEDGER_ID": 300001, "FROM_LE_ID": 50002, "TO_LE_ID": 50001, "JE_SOURCE_NAME": "Other", "JE_CATEGORY_NAME": "Other", "DR_CCID": 1006, "CR_CCID": 2004, "START_DATE": "2026-01-01", "END_DATE": None, "PRECEDENCE_NUMBER": 2, "API_RULE_TYPE": "LE"},
                ],
            },
        ],
    },
    {
        "id": "F22",
        "sheet_name": "F22_外貨再評価と換算定義",
        "file_name": "GL_F22_外貨再評価と換算定義.xlsx",
        "name": "外貨再評価・ヒストリカルレート・外貨換算の定義",
        "phase": "Phase 7: 会社間・外貨評価・決算自動化",
        "required": "任意（外貨建BS残高の期末洗替評価／外貨換算Translation利用時）",
        "prerequisites": "F03 期末レート(JP_PERIOD_END)登録、F11 為替差益(4003)/差損(5005)/資本金(3003) CCID、F14 CTA勘定(3002)",
        "purpose": "月末時点で保有する外貨建債権・債務・外貨預金（1115, 1120, 2110）を期末レート(JP_PERIOD_END)で評価替えして翌月洗替用仕訳を生成する「外貨再評価定義」と、USDレポート等へ残高換算する際に資本金(3110)を発生時レート固定する「ヒストリカルレート」を定義する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger) / 財務レポート構造 (Financial Reporting Structures)",
            "tasks": [
                ("再評価の管理", "Manage Revaluations"),
                ("ヒストリカル・レートの管理", "Manage Historical Rates"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 再評価の管理 / ヒストリカル・レートの管理（実際の実行は一般会計 > 期間クローズ作業領域から実行）",
            "fsm_path": f"{DOCS_URLS['fsm_path']} →「再評価の管理」で評価定義を作成。ヒストリカルレートは「ヒストリカル・レートの管理」（ADFdiスプレッドシートまたはFBDI）から元帳単位で登録する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "再評価定義画面を開く", "「再評価の管理」または一般会計「期間クローズ > 再評価」パネルから「作成(+)」を押下する。"),
            ("Step 2", "再評価パラメータ入力", "名前=「JP_USD_BS_REVAL」、勘定科目体系=「JP_AFF_9SEG」、通貨オプション=「単一通貨(USD)」または「全通貨」、換算レートオプション=「日次レート(JP_PERIOD_END)」を指定する。"),
            ("Step 3", "為替差損益CCID指定", "未実現為替差益勘定=CCID 4003 (4210)、未実現為替差損勘定=CCID 5005 (5310)、自動転記=ON に設定する。"),
            ("Step 4", "再評価対象勘定範囲の指定", "「再評価勘定範囲」に会社「01〜02」、勘定科目「1115〜1120（外貨預金・売掛金）」および「2110〜2110（買掛金）」を追加して保存する。"),
            ("Step 5", "ヒストリカルレート画面を開く", "「ヒストリカル・レートの管理」を開き、元帳=「JP_CORP_LEDGER」、ターゲット通貨=「USD」を選択してスプレッドシートをダウンロードする。"),
            ("Step 6", "資本金用ヒストリカルレートのアップロード", "期間=「2026-04」、CCID=3003 (01-0000-3110-...)、レートタイプ=「H (Historical)」、換算レート=「0.006667」を入力しアップロード確定する。"),
        ],
        "params": [
            ("再評価定義", "JP_USD_BS_REVAL", "必須(外貨保有時)", "GAIN=4003(4210) / LOSS=5005(5310) / RATE=DAILY(JP_PERIOD_END)", "月末実行後、F20により翌月1日に自動逆仕訳(洗替)推奨"),
            ("再評価対象範囲", "1115〜1120 / 2110", "必須(外貨保有時)", "外貨預金・売掛金・買掛金のみ対象（PL科目は対象外）", "コストセンター拡張有無も制御可能"),
            ("ヒストリカルレート", "資本金 (CCID=3003)", "任意", "TARGET=USD / RATE_TYPE=H / RATE=0.006667", "外貨残高換算(Translate General Ledger Balances)時に使用"),
        ],
        "tables": [
            {
                "table_name": "GL_REVALUATIONS",
                "purpose": "外貨再評価定義ヘッダ",
                "cols": ["REVALUATION_ID", "NAME", "CHART_OF_ACCOUNTS_ID", "FROM_CURRENCY_OPTION_CODE", "CONVERSION_RATE_OPTION_CODE", "RANGE_MODE_FLAG", "AUTOMATIC_POST_FLAG", "UNREALIZED_GAIN_CCID", "UNREALIZED_LOSS_CCID", "SECURITY_FLAG"],
                "rows": [
                    {"REVALUATION_ID": 62001, "NAME": "JP_USD_BS_REVAL", "CHART_OF_ACCOUNTS_ID": 101, "FROM_CURRENCY_OPTION_CODE": "SINGLE", "CONVERSION_RATE_OPTION_CODE": "DAILY", "RANGE_MODE_FLAG": "Y", "AUTOMATIC_POST_FLAG": "Y", "UNREALIZED_GAIN_CCID": 4003, "UNREALIZED_LOSS_CCID": 5005, "SECURITY_FLAG": "N"},
                ],
            },
            {
                "table_name": "GL_REVAL_ACCOUNT_RANGES",
                "purpose": "再評価対象の勘定科目範囲",
                "cols": ["REVAL_ACCOUNT_RANGE_ID", "REVALUATION_ID", "EXPAND_BALANCING_FLAG", "EXPAND_NATURAL_ACCOUNT_FLAG", "SEGMENT1_LOW", "SEGMENT1_HIGH", "SEGMENT3_LOW", "SEGMENT3_HIGH"],
                "rows": [
                    {"REVAL_ACCOUNT_RANGE_ID": 62101, "REVALUATION_ID": 62001, "EXPAND_BALANCING_FLAG": "Y", "EXPAND_NATURAL_ACCOUNT_FLAG": "Y", "SEGMENT1_LOW": "01", "SEGMENT1_HIGH": "02", "SEGMENT3_LOW": "1115", "SEGMENT3_HIGH": "1120"},
                    {"REVAL_ACCOUNT_RANGE_ID": 62102, "REVALUATION_ID": 62001, "EXPAND_BALANCING_FLAG": "Y", "EXPAND_NATURAL_ACCOUNT_FLAG": "Y", "SEGMENT1_LOW": "01", "SEGMENT1_HIGH": "02", "SEGMENT3_LOW": "2110", "SEGMENT3_HIGH": "2110"},
                ],
            },
            {
                "table_name": "GL_HISTORICAL_RATES",
                "purpose": "外貨残高換算用ヒストリカルレート",
                "cols": ["LEDGER_ID", "PERIOD_NAME", "PERIOD_YEAR", "PERIOD_NUM", "CODE_COMBINATION_ID", "TARGET_CURRENCY", "RATE_TYPE", "TRANSLATED_RATE", "TRANSLATED_AMOUNT", "ACCOUNT_TYPE", "UPDATE_FLAG"],
                "rows": [
                    {"LEDGER_ID": 300001, "PERIOD_NAME": "2026-04", "PERIOD_YEAR": 2026, "PERIOD_NUM": 1, "CODE_COMBINATION_ID": 3003, "TARGET_CURRENCY": "USD", "RATE_TYPE": "H", "TRANSLATED_RATE": 0.006667, "TRANSLATED_AMOUNT": None, "ACCOUNT_TYPE": "O", "UPDATE_FLAG": "N"},
                ],
            },
        ],
    },
    {
        "id": "F23",
        "sheet_name": "F23_配賦定期仕訳と消込照合",
        "file_name": "GL_F23_配賦定期仕訳と消込照合.xlsx",
        "name": "配賦・定期仕訳ルールと消込勘定照合の定義",
        "phase": "Phase 7: 会社間・外貨評価・決算自動化",
        "required": "任意（月次部門配賦／仮勘定・未達勘定の消込管理利用時）",
        "prerequisites": "F12 統計単位(HEADCOUNT/SQM)、F15 Essbaseキューブ生成完了",
        "purpose": "共通コストセンター(0000)に計上された本社地代家賃(5250)を人員数(9100 STAT)比率で各コストセンター(1100〜3100)へ自動配賦する Calculation Manager ルール、および仮払金(1160)等の貸借照合を自動化する消込照合ルールを定義する。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "一般会計 (General Ledger)",
            "tasks": [
                ("配賦および定期仕訳の管理", "Manage Allocations and Periodic Entries"),
                ("消込勘定照合の管理", "Manage Clearing Accounts Reconciliation"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：一般会計 > 配賦および定期仕訳の管理 / 消込勘定照合の管理",
            "fsm_path": f"{DOCS_URLS['fsm_path']} →「配賦および定期仕訳の管理」をクリックすると EPM Calculation Manager ワークスペースが開くため、Essbaseキューブ(JP_AFF_9SEG)配下に配賦ルールを作成・検証・デプロイする。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "Calculation Manager 起動", "「配賦および定期仕訳の管理」を開き、対象Essbaseキューブ「JP_CORP_LEDGER / JP_AFF_9SEG」を展開して「ルール」新規作成をクリックする。"),
            ("Step 2", "配賦ウィザード（POV・ソース・基準・ターゲット）設定", "配賦元(ソース)=「01-0000-5250-...」(本社共通家賃)、配賦基準(Basis)=「9100 (STAT:人員数)」、配賦先(ターゲット)=「コストセンター1100〜3100の各5250」、相殺(Offset)=「01-0000-5250-...」を設定する。"),
            ("Step 3", "ルール検証とデプロイ", "Calculation Manager メニュー「アクション > 検証およびデプロイ」を実行し、GL「配賦の生成」ジョブから呼び出せる状態にする。"),
            ("Step 4", "定型定期仕訳ルールの追加", "同様の手順で定額リース・前払償却等の定期仕訳ルール「JP_MONTHLY_FIXED_RENT」を作成・デプロイする。"),
            ("Step 5", "消込勘定照合ルールの作成", "「消込勘定照合の管理」を開き、「作成(+)」より名前=「JP_SUSPENSE_AUTO_RECON」、COA=101、元帳=300001、照合ルール=「照合参照(RECON_REF_MATCH)」、許容差額=0円 を設定する。"),
            ("Step 6", "消込対象勘定フィルタ設定と保存", "対象勘定科目に「1160（仮払金・未達消込）」を指定し有効=ONで保存する（※利用する勘定科目値セット値側でも「照合許可=Yes」設定を行う）。"),
        ],
        "params": [
            ("配賦ルール (Essbase)", "JP_RENT_ALLOC_HEADCOUNT", "任意", "ソース: 0000-5250 → 基準: 9100(人員数) → 先: 1100〜3100-5250", "F12で登録したSTAT単位と連動"),
            ("定期仕訳ルール", "JP_MONTHLY_FIXED_RENT", "任意", "毎月同額の定額発生仕訳テンプレート", "期間指定で「配賦の生成」から一括起票"),
            ("消込勘定照合ルール", "JP_SUSPENSE_AUTO_RECON", "任意", "ACCOUNT=1160 / MATCH=RECON_REF_MATCH / TOLERANCE=0", "借方と貸方が消込参照番号一致かつ純額0で自動消込"),
        ],
        "tables": [
            {
                "table_name": "GL_ALLOC_RULES",
                "purpose": "デプロイ済みGL配賦・定期仕訳ルール定義",
                "cols": ["ALLOC_RULE_ID", "RULE_ID", "RULE_NAME", "DISPLAY_NAME", "DESCRIPTION", "RULESET_ID", "RULE_SEQUENCE", "START_DATE", "END_DATE"],
                "rows": [
                    {"ALLOC_RULE_ID": 64001, "RULE_ID": 1001, "RULE_NAME": "JP_RENT_ALLOC_HEADCOUNT", "DISPLAY_NAME": "本社地代家賃_人員数配賦ルール", "DESCRIPTION": "共通(0000)の地代家賃(5250)を人員数統計(9100)比率で各コストセンターへ配賦", "RULESET_ID": 64900, "RULE_SEQUENCE": 1, "START_DATE": "2026-04-01", "END_DATE": None},
                    {"ALLOC_RULE_ID": 64002, "RULE_ID": 1002, "RULE_NAME": "JP_MONTHLY_FIXED_RENT", "DISPLAY_NAME": "月次定額家賃_定期仕訳ルール", "DESCRIPTION": "毎月25日計上の定額オフィス賃料自動仕訳生成", "RULESET_ID": 64900, "RULE_SEQUENCE": 2, "START_DATE": "2026-04-01", "END_DATE": None},
                ],
            },
            {
                "table_name": "GL_RECONCILIATION_RULES",
                "purpose": "消込勘定自動照合ルール定義",
                "cols": ["RECON_RULE_ID", "RECON_RULE_NAME", "DESCRIPTION", "CHART_OF_ACCOUNTS_ID", "LEDGER_ID", "ACCOUNT_MATCHING_RULE_CODE", "TOLERANCE_AMOUNT", "TOLERANCE_PERCENTAGE", "START_DATE", "ENABLED_FLAG"],
                "rows": [
                    {"RECON_RULE_ID": 65001, "RECON_RULE_NAME": "JP_SUSPENSE_AUTO_RECON", "DESCRIPTION": "仮払金・未達消込勘定(1160)の照合参照一致・差額ゼロ自動消込ルール", "CHART_OF_ACCOUNTS_ID": 101, "LEDGER_ID": 300001, "ACCOUNT_MATCHING_RULE_CODE": "RECON_REF_MATCH", "TOLERANCE_AMOUNT": 0, "TOLERANCE_PERCENTAGE": 0, "START_DATE": "2026-04-01", "ENABLED_FLAG": "Y"},
                ],
            },
        ],
    },
    {
        "id": "F24",
        "sheet_name": "F24_予算と会計期間開閉",
        "file_name": "GL_F24_予算と会計期間開閉.xlsx",
        "name": "会計予算・予算管理と会計期間開閉・残高確認",
        "phase": "Phase 8: 予算管理・会計期間オープン・稼働確認",
        "required": "必須（期間オープンは仕訳計上に絶対必須／予算は要件別）",
        "prerequisites": "F04 カレンダ定義、F15 会計構成完了・発行(CONFIRMED)、F17 ユーザーデータアクセス付与完了",
        "purpose": "購買・発注段階での予算消化統制を行う「管理予算(Control Budget)＆エンカンブランス」、GL残高比較用の「GL予算残高」を設定する。最後に初回会計期間「2026-04」をオープン(O)し、将来期間「2026-05」をFステータスにした上で初期残高・GL_BALANCESが正常稼働できる状態を完成させる。",
        "fsm": {
            "offering": "財務 (Financials)",
            "functional_area": "予算管理 (Budgetary Control) / 一般会計 (General Ledger)",
            "tasks": [
                ("管理予算の管理", "Manage Control Budgets"),
                ("エンカンブランス・タイプの管理", "Manage Encumbrance Types"),
                ("会計期間の管理", "Manage Accounting Periods"),
            ],
            "nav_path": "ナビゲータ(≡) > 設定および保守 > オファリング：財務(Financials) > 機能領域：予算管理 > 管理予算の管理 / 一般会計 > 期間クローズ(一般会計作業領域より期間オープン)",
            "fsm_path": f"{DOCS_URLS['fsm_path']} → 機能領域「予算管理」で管理予算・エンカンブランスを設定。実際のGL期間オープンは「ナビゲータ > 一般会計 > 期間クローズ > 一般会計期間オープン」または「会計期間の管理」から実行する。",
            "faigl_url": DOCS_URLS["faigl_index"],
            "oedmf_url": DOCS_URLS["oedmf_index"],
        },
        "steps": [
            ("Step 1", "エンカンブランスタイプの確認・追加", "「エンカンブランス・タイプの管理」を開き、標準 Commitment / Obligation に加え必要に応じ独自引当タイプ「JP_PRJ_RESERVE」を有効化する。"),
            ("Step 2", "管理予算の作成と有効化", "「管理予算の管理」を開き「作成(+)」を押下。名前=「JP_FY2026_CTRL_BUDGET」、元帳=「JP_CORP_LEDGER」、統制レベル=「絶対統制(ABSOLUTE)」または「警告(ADVISORY)」、有効期間=2026-04〜2027-03 を指定し「予算の使用開始」でステータス=IN_USE にする。"),
            ("Step 3", "GL予算シナリオ(FY2026_ORIGINAL_BUDGET)のロード", "一般会計「一般会計予算スプレッドシートでの作成」またはFBDIを使用し、DX開発部(3100)外注費(5110)等の年度予算額を GL_BUDGET_BALANCES へ投入する。"),
            ("Step 4", "会計期間オープン画面を開く", "「一般会計 > 期間クローズ」作業領域を開き、データアクセスセット「JP_ALL_DAS」を選択して「一般会計」タイル（または「会計期間の管理」）をクリックする。"),
            ("Step 5", "初回会計期間 2026-04 のオープン実行", "「処理 > ターゲット期間のオープン」で「2026-04」を指定して実行すると、GL_PERIOD_STATUSES で 2026-04 が「O (Open)」、F14で指定した将来期間数=2 に基づき 2026-05・2026-06 が「F (Future Enterable)」に自動設定される。"),
            ("Step 6", "初期残高投入およびGL_BALANCES疎通検証", "テスト仕訳または期首残高仕訳を1本起票・承認・転記し、GL_BALANCES テーブルおよび「勘定残高の照会」画面で期待通りの残高が表示されることを確認し、GL導入完了とする。"),
        ],
        "params": [
            ("管理予算 (XCC)", "JP_FY2026_CTRL_BUDGET", "任意", "CONTROL_LEVEL_CODE=ADVISORY / STATUS=IN_USE", "発注/AP請求時の予算超過アラート統制"),
            ("エンカンブランス", "Commitment / Obligation / JP_PRJ_RESERVE", "任意", "ENABLED_FLAG=Y", "購買依頼・発注引当用"),
            ("GL予算残高", "FY2026_ORIGINAL_BUDGET", "任意", "5110外注費 月額予算 2,000,000円", "Essbase予実比較レポート用"),
            ("会計期間オープン", "2026-04 (O) / 2026-05,06 (F)", "必須", "APPLICATION_ID=101 (GL) / 2026-04 = O", "AP(200)/AR(222)期間も各モジュールで並行オープン"),
        ],
        "tables": [
            {
                "table_name": "GL_BUDGET_BALANCES",
                "purpose": "一般会計 予算残高サンプル（2026-04度予算）",
                "cols": ["LEDGER_ID", "BUDGET_NAME", "PERIOD_NAME", "CONCAT_ACCOUNT", "CURRENCY_CODE", "CURRENCY_TYPE", "SEGMENT1", "SEGMENT2", "SEGMENT3", "PERIOD_NET_DR", "PERIOD_NET_CR"],
                "rows": [
                    {"LEDGER_ID": 300001, "BUDGET_NAME": "FY2026_ORIGINAL_BUDGET", "PERIOD_NAME": "2026-04", "CONCAT_ACCOUNT": "01-3100-5110-301-V10-PJ01-0000-CT02-0000", "CURRENCY_CODE": "JPY", "CURRENCY_TYPE": "T", "SEGMENT1": "01", "SEGMENT2": "3100", "SEGMENT3": "5110", "PERIOD_NET_DR": 2000000, "PERIOD_NET_CR": 0},
                    {"LEDGER_ID": 300001, "BUDGET_NAME": "FY2026_ORIGINAL_BUDGET", "PERIOD_NAME": "2026-04", "CONCAT_ACCOUNT": "01-2100-4110-000-V10-PJ01-CH01-CT02-0000", "CURRENCY_CODE": "JPY", "CURRENCY_TYPE": "T", "SEGMENT1": "01", "SEGMENT2": "2100", "SEGMENT3": "4110", "PERIOD_NET_DR": 0, "PERIOD_NET_CR": 10000000},
                ],
            },
            {
                "table_name": "XCC_CONTROL_BUDGETS",
                "purpose": "予算管理（Budgetary Control）管理予算ヘッダ",
                "cols": ["CONTROL_BUDGET_ID", "NAME", "DESCRIPTION", "LEDGER_ID", "BUDGET_CHART_OF_ACCOUNTS_ID", "CONTROL_LEVEL_CODE", "CURRENCY_CODE", "START_DATE", "END_DATE", "STATUS_CODE"],
                "rows": [
                    {"CONTROL_BUDGET_ID": 66001, "NAME": "JP_FY2026_CTRL_BUDGET", "DESCRIPTION": "2026年度 経費・開発予算統制用管理予算", "LEDGER_ID": 300001, "BUDGET_CHART_OF_ACCOUNTS_ID": 101, "CONTROL_LEVEL_CODE": "ADVISORY", "CURRENCY_CODE": "JPY", "START_DATE": "2026-04-01", "END_DATE": "2027-03-31", "STATUS_CODE": "IN_USE"},
                ],
            },
            {
                "table_name": "GL_ENCUMBRANCE_TYPES_B",
                "purpose": "エンカンブランスタイプ定義",
                "cols": ["ENCUMBRANCE_TYPE_ID", "ENCUMBRANCE_TYPE_CODE", "ENABLED_FLAG"],
                "rows": [
                    {"ENCUMBRANCE_TYPE_ID": 1000, "ENCUMBRANCE_TYPE_CODE": "Commitment", "ENABLED_FLAG": "Y"},
                    {"ENCUMBRANCE_TYPE_ID": 1001, "ENCUMBRANCE_TYPE_CODE": "Obligation", "ENABLED_FLAG": "Y"},
                    {"ENCUMBRANCE_TYPE_ID": 6701, "ENCUMBRANCE_TYPE_CODE": "JP_PRJ_RESERVE", "ENABLED_FLAG": "Y"},
                ],
            },
            {
                "table_name": "GL_PERIOD_STATUSES",
                "purpose": "元帳別・期間別 会計期間開閉ステータス（2026-04オープン完了状態）",
                "cols": ["APPLICATION_ID", "LEDGER_ID", "PERIOD_NAME", "CLOSING_STATUS", "START_DATE", "END_DATE", "PERIOD_TYPE", "QUARTER_NUM", "ADJUSTMENT_PERIOD_FLAG"],
                "rows": [
                    {"APPLICATION_ID": 101, "LEDGER_ID": 300001, "PERIOD_NAME": "2026-04", "CLOSING_STATUS": "O", "START_DATE": "2026-04-01", "END_DATE": "2026-04-30", "PERIOD_TYPE": "JP_MONTH_13", "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"APPLICATION_ID": 101, "LEDGER_ID": 300001, "PERIOD_NAME": "2026-05", "CLOSING_STATUS": "F", "START_DATE": "2026-05-01", "END_DATE": "2026-05-31", "PERIOD_TYPE": "JP_MONTH_13", "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"APPLICATION_ID": 101, "LEDGER_ID": 300001, "PERIOD_NAME": "2026-06", "CLOSING_STATUS": "F", "START_DATE": "2026-06-01", "END_DATE": "2026-06-30", "PERIOD_TYPE": "JP_MONTH_13", "QUARTER_NUM": 1, "ADJUSTMENT_PERIOD_FLAG": "N"},
                    {"APPLICATION_ID": 101, "LEDGER_ID": 300001, "PERIOD_NAME": "2026-07", "CLOSING_STATUS": "N", "START_DATE": "2026-07-01", "END_DATE": "2026-07-31", "PERIOD_TYPE": "JP_MONTH_13", "QUARTER_NUM": 2, "ADJUSTMENT_PERIOD_FLAG": "N"},
                ],
            },
            {
                "table_name": "GL_BALANCES",
                "purpose": "GL稼働疎通・初期残高＆実績/予算照合確認サンプル",
                "cols": ["LEDGER_ID", "CODE_COMBINATION_ID", "CURRENCY_CODE", "PERIOD_NAME", "ACTUAL_FLAG", "BEGIN_BALANCE_DR", "BEGIN_BALANCE_CR", "PERIOD_NET_DR", "PERIOD_NET_CR"],
                "rows": [
                    {"LEDGER_ID": 300001, "CODE_COMBINATION_ID": 1001, "CURRENCY_CODE": "JPY", "PERIOD_NAME": "2026-04", "ACTUAL_FLAG": "A", "BEGIN_BALANCE_DR": 50000000, "BEGIN_BALANCE_CR": 0, "PERIOD_NET_DR": 0, "PERIOD_NET_CR": 0},
                    {"LEDGER_ID": 300001, "CODE_COMBINATION_ID": 3003, "CURRENCY_CODE": "JPY", "PERIOD_NAME": "2026-04", "ACTUAL_FLAG": "A", "BEGIN_BALANCE_DR": 0, "BEGIN_BALANCE_CR": 50000000, "PERIOD_NET_DR": 0, "PERIOD_NET_CR": 0},
                    {"LEDGER_ID": 300001, "CODE_COMBINATION_ID": 5001, "CURRENCY_CODE": "JPY", "PERIOD_NAME": "2026-04", "ACTUAL_FLAG": "B", "BEGIN_BALANCE_DR": 0, "BEGIN_BALANCE_CR": 0, "PERIOD_NET_DR": 2000000, "PERIOD_NET_CR": 0},
                ],
            },
        ],
    },
]
