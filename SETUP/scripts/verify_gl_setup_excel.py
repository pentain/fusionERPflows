#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Oracle Fusion Cloud ERP Financials 26D — GLセットアップ定義書Excel 自動検証スクリプト
openpyxl を用いて生成された全25ファイルを開き、以下を厳密に検証する:
1. 全25ファイルがエラーなく読み込めること・シート名制約(31文字以内・禁止文字なし)
2. AFF 9セグメント体系「会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3」の完全整合性
3. 計画書セクション3で許可された 26D OEDMF テーブル・カラムのみが使用されていること（旧EBS名等の混入ゼロ）
4. 全24機能に「設定および保守」手順・公式リンク・サンプル値・テーブルデータ・ハイパーリンクが存在すること
"""

import os
import sys
import openpyxl

from aff_and_common_data import AFF_SEGMENTS, OEDMF_TABLES_DICT
from gl_features_f01_f08 import FEATURES_F01_F08
from gl_features_f09_f16 import FEATURES_F09_F16
from gl_features_f17_f24 import FEATURES_F17_F24

ALL_FEATURES = FEATURES_F01_F08 + FEATURES_F09_F16 + FEATURES_F17_F24

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SETUP_DIR = os.path.dirname(SCRIPT_DIR)
GL_DIR = os.path.join(SETUP_DIR, "GL")
MASTER_XLSX = os.path.join(SETUP_DIR, "FusionERP_26D_GL_Setup_Master_Guide.xlsx")

# 計画書セクション3で定義した26D OEDMF許可テーブル・許可カラム完全ホワイトリスト
ALLOWED_SCHEMA = {
    "FND_SETID_SETS": {"ENTERPRISE_ID", "SET_ID", "LANGUAGE", "SET_CODE", "SET_NAME", "DESCRIPTION"},
    "XLE_JURISDICTIONS_B": {"JURISDICTION_ID", "JURISDICTION_CODE", "LEGISLATIVE_CAT_CODE", "GEOGRAPHY_ID", "REGISTRATION_CODE_LE", "IDENTIFYING_FLAG", "EFFECTIVE_FROM"},
    "XLE_ENTITY_PROFILES": {"LEGAL_ENTITY_ID", "PARTY_ID", "LEGAL_ENTITY_IDENTIFIER", "NAME", "GEOGRAPHY_ID", "TYPE_OF_COMPANY", "LE_EFFECTIVE_FROM"},
    "XLE_REGISTRATIONS": {"REGISTRATION_ID", "SOURCE_TABLE", "SOURCE_ID", "JURISDICTION_ID", "REGISTERED_NAME", "REGISTRATION_NUMBER", "LOCATION_ID", "EFFECTIVE_FROM"},
    "FND_CURRENCIES_B": {"ENTERPRISE_ID", "CURRENCY_CODE", "ENABLED_FLAG", "CURRENCY_FLAG", "ISSUING_TERRITORY_CODE", "PRECISION", "EXTENDED_PRECISION", "MINIMUM_ACCOUNTABLE_UNIT", "SYMBOL", "ISO_FLAG", "START_DATE_ACTIVE"},
    "GL_DAILY_CONVERSION_TYPES": {"CONVERSION_TYPE", "USER_CONVERSION_TYPE", "DESCRIPTION", "ENABLE_CROSS_RATE_FLAG", "PIVOT_CURRENCY_CODE"},
    "GL_DAILY_RATES": {"FROM_CURRENCY", "TO_CURRENCY", "CONVERSION_DATE", "CONVERSION_TYPE", "CONVERSION_RATE", "INVERSE_CONVERSION_RATE"},
    "GL_PERIOD_TYPES": {"PERIOD_TYPE", "USER_PERIOD_TYPE", "NUMBER_PER_FISCAL_YEAR", "YEAR_TYPE_IN_NAME", "DESCRIPTION"},
    "GL_PERIOD_SETS": {"PERIOD_SET_NAME", "DESCRIPTION"},
    "GL_CALENDARS": {"CALENDAR_ID", "PERIOD_SET_NAME", "USER_PERIOD_SET_NAME", "PERIOD_TYPE", "DESCRIPTION", "ADJ_PERIODS_NUM", "SECURITY_FLAG"},
    "GL_PERIODS": {"PERIOD_SET_NAME", "PERIOD_NAME", "PERIOD_TYPE", "START_DATE", "END_DATE", "FISCAL_YEAR", "PERIOD_NUM", "QUARTER_NUM", "ADJUSTMENT_PERIOD_FLAG"},
    "FND_VS_VALUE_SETS": {"ENTERPRISE_ID", "SANDBOX_ID", "VALUE_SET_ID", "MODULE_ID", "VALUE_SET_CODE", "DESCRIPTION", "VALIDATION_TYPE", "VALUE_DATA_TYPE", "VALUE_SUBTYPE", "MAXIMUM_LENGTH", "UPPERCASE_ONLY_FLAG", "ZERO_FILL_FLAG", "SECURITY_ENABLED_FLAG", "PROTECTED_FLAG", "DATA_SECURITY_OBJECT_NAME"},
    "FND_KF_STRUCTURES_B": {"ENTERPRISE_ID", "APPLICATION_ID", "KEY_FLEXFIELD_CODE", "STRUCTURE_ID", "STRUCTURE_CODE", "DELIMITER", "ENABLED_FLAG"},
    "FND_KF_SEGMENTS_B": {"ENTERPRISE_ID", "STRUCTURE_ID", "SEGMENT_CODE", "SEGMENT_IDENTIFIER", "COLUMN_NAME", "SEQUENCE_NUMBER", "DEFAULT_VALUE_SET_ID", "DISPLAY_WIDTH", "ENABLED_FLAG"},
    "FND_KF_LABELED_SEGMENTS": {"ENTERPRISE_ID", "STRUCTURE_ID", "SEGMENT_CODE", "SEGMENT_LABEL_CODE"},
    "FND_KF_STR_INSTANCES_B": {"ENTERPRISE_ID", "APPLICATION_ID", "KEY_FLEXFIELD_CODE", "STRUCTURE_INSTANCE_ID", "STRUCTURE_INSTANCE_NUMBER", "STRUCTURE_INSTANCE_CODE", "STRUCTURE_ID", "DYNAMIC_COMBO_CREATION_FLAG", "SHA_ENABLED_FLAG", "ENABLED_FLAG"},
    "FND_KF_SEGMENT_INSTANCES": {"ENTERPRISE_ID", "STRUCTURE_INSTANCE_ID", "SEGMENT_CODE", "VALUE_SET_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "DEFAULT_TYPE", "DEFAULT_VALUE", "REQUIRED_FLAG", "DISPLAY_FLAG", "BI_ENABLED_FLAG", "QUERY_REQUIRED_TYPE"},
    "FND_VS_VALUES_B": {"ENTERPRISE_ID", "SANDBOX_ID", "VALUE_ID", "VALUE_SET_ID", "VALUE", "ENABLED_FLAG", "START_DATE_ACTIVE", "END_DATE_ACTIVE", "SORT_ORDER", "SUMMARY_FLAG", "FLEX_VALUE_ATTRIBUTE1", "FLEX_VALUE_ATTRIBUTE2", "FLEX_VALUE_ATTRIBUTE3"},
    "FND_VS_VALUES_TL": {"ENTERPRISE_ID", "SANDBOX_ID", "VALUE_ID", "LANGUAGE", "SOURCE_LANG", "TRANSLATED_VALUE", "DESCRIPTION"},
    "FND_TREE": {"ENTERPRISE_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "SET_ID"},
    "FND_TREE_VERSION": {"ENTERPRISE_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "TREE_VERSION_ID", "STATUS", "EFFECTIVE_START_DATE", "EFFECTIVE_END_DATE", "LEVEL_COUNT", "NODE_COUNT"},
    "FND_TREE_NODE": {"ENTERPRISE_ID", "TREE_STRUCTURE_CODE", "TREE_CODE", "TREE_VERSION_ID", "TREE_NODE_ID", "PARENT_TREE_NODE_ID", "PK1_START_VALUE", "PARENT_PK1_VALUE", "DEPTH", "CHILD_COUNT", "SORT_ORDER"},
    "GL_SEG_VAL_HIERARCHIES": {"FLEX_VALUE_SET_ID", "TREE_CODE", "TREE_VERSION_ID", "PARENT_FLEX_VALUE", "CHILD_FLEX_VALUE", "SUMMARY_FLAG", "STATUS_CODE", "OBJECT_VERSION_NUMBER"},
    "FND_OBJECT_INSTANCE_SETS": {"ENTERPRISE_ID", "SANDBOX_ID", "INSTANCE_SET_ID", "INSTANCE_SET_NAME", "OBJECT_ID", "PREDICATE"},
    "FND_GRANTS": {"ENTERPRISE_ID", "SANDBOX_ID", "GRANT_GUID", "GRANTEE_TYPE", "GRANTEE_KEY", "OBJECT_ID", "INSTANCE_SET_ID", "MENU_ID", "START_DATE"},
    "GL_CROSS_VALIDATION_RULES_INT": {"GROUP_NUMBER", "ROW_NUMBER", "CHART_OF_ACCOUNTS_CODE", "RULE_CODE", "DESCRIPTION", "IMPORT_ACTION_CODE", "ENABLED_FLAG", "CONDITION_SEGMENT_CODE", "CONDITION_OPERATOR_NAME", "CONDITION_VALUES", "VALIDATION_SEGMENT_CODE", "VALIDATION_OPERATOR_NAME", "VALIDATION_VALUES", "ERROR_MESSAGE_TEXT", "START_DATE_ACTIVE", "STATUS_CODE"},
    "GL_CODE_COMBINATIONS": {"CODE_COMBINATION_ID", "CHART_OF_ACCOUNTS_ID", "ACCOUNT_TYPE", "ENABLED_FLAG", "DETAIL_POSTING_ALLOWED_FLAG", "DETAIL_BUDGETING_ALLOWED_FLAG", "SUMMARY_FLAG", "SEGMENT1", "SEGMENT2", "SEGMENT3", "SEGMENT4", "SEGMENT5", "SEGMENT6", "SEGMENT7", "SEGMENT8", "SEGMENT9", "CONCATENATED_SEGMENTS"},
    "GL_ACCOUNT_ALIASES_B": {"SHORTHAND_ALIAS_CODE", "CHART_OF_ACCOUNTS_ID", "CODE_COMBINATION_ID", "ENABLED_FLAG", "START_DATE_ACTIVE", "END_DATE_ACTIVE"},
    "GL_ACCOUNT_ALIASES_TL": {"CHART_OF_ACCOUNTS_ID", "SHORTHAND_ALIAS_CODE", "LANGUAGE", "SOURCE_LANG", "NAME", "DESCRIPTION", "OBJECT_VERSION_NUMBER"},
    "GL_COA_MAPPINGS": {"COA_MAPPING_ID", "NAME", "FROM_COA_ID", "TO_COA_ID", "DESCRIPTION", "SECURITY_FLAG", "OBJECT_VERSION_NUMBER"},
    "GL_COA_MAP_SEGMENT_RULES": {"SEGMENT_RULE_ID", "COA_MAPPING_ID", "TO_SEG_COLUMN_NAME", "TO_VALUE_SET_ID", "SEGMENT_MAP_TYPE", "FROM_SEG_COLUMN_NAME", "FROM_VALUE_SET_ID", "SINGLE_VALUE", "OBJECT_VERSION_NUMBER"},
    "GL_COA_MAP_ACCOUNT_RULES": {"ACCOUNT_RULE_ID", "COA_MAPPING_ID", "TO_CODE_COMBINATION_ID", "RULE_DESCRIPTION", "SEGMENT1_LOW", "SEGMENT1_HIGH", "SEGMENT3_LOW", "SEGMENT3_HIGH"},
    "GL_STAT_ACCOUNT_UOM": {"CHART_OF_ACCOUNTS_ID", "ACCOUNT_SEGMENT_VALUE", "UNIT_OF_MEASURE", "DESCRIPTION", "OBJECT_VERSION_NUMBER"},
    "GL_LEDGER_CONFIGURATIONS": {"CONFIGURATION_ID", "NAME", "DESCRIPTION", "COMPLETION_STATUS_CODE", "ACCTG_ENVIRONMENT_CODE"},
    "GL_LEDGERS": {"LEDGER_ID", "NAME", "SHORT_NAME", "DESCRIPTION", "LEDGER_CATEGORY_CODE", "OBJECT_TYPE_CODE", "CHART_OF_ACCOUNTS_ID", "CURRENCY_CODE", "PERIOD_SET_NAME", "ACCOUNTED_PERIOD_TYPE", "CONFIGURATION_ID", "FIRST_LEDGER_PERIOD_NAME", "FUTURE_ENTERABLE_PERIODS_LIMIT", "RET_EARN_CODE_COMBINATION_ID", "CUM_TRANS_CODE_COMBINATION_ID", "SUSPENSE_ALLOWED_FLAG", "ENABLE_JE_APPROVAL_FLAG", "CRITERIA_SET_ID", "SLA_ACCOUNTING_METHOD_CODE", "SLA_ACCOUNTING_METHOD_TYPE"},
    "GL_LEDGER_CONFIG_DETAILS": {"CONFIGURATION_ID", "OBJECT_ID", "OBJECT_TYPE_CODE", "OBJECT_NAME", "SETUP_STEP_CODE", "STATUS_CODE", "NEXT_ACTION_CODE"},
    "GL_LEGAL_ENTITIES_BSVS": {"LEGAL_ENTITY_ID", "FLEX_VALUE_SET_ID", "FLEX_SEGMENT_VALUE", "START_DATE", "END_DATE"},
    "GL_LEDGER_NORM_SEG_VALS": {"LEDGER_ID", "SEGMENT_VALUE", "LEGAL_ENTITY_ID", "START_DATE", "END_DATE"},
    "GL_LEDGER_RELATIONSHIPS": {"RELATIONSHIP_ID", "PRIMARY_LEDGER_ID", "SOURCE_LEDGER_ID", "TARGET_LEDGER_ID", "SLA_LEDGER_ID", "TARGET_CURRENCY_CODE", "TARGET_LEDGER_CATEGORY_CODE", "RELATIONSHIP_TYPE_CODE"},
    "GL_JE_INCLUSION_RULES": {"JE_RULE_SET_ID", "JE_SOURCE_NAME", "JE_CATEGORY_NAME", "INCLUDE_FLAG", "USER_UPDATABLE_FLAG"},
    "GL_LEDGER_SET_NORM_ASSIGN": {"LEDGER_SET_ID", "LEDGER_ID", "START_DATE", "END_DATE", "STATUS_CODE"},
    "GL_ACCESS_SETS": {"ACCESS_SET_ID", "NAME", "SECURITY_SEGMENT_CODE", "CHART_OF_ACCOUNTS_ID", "PERIOD_SET_NAME", "ACCOUNTED_PERIOD_TYPE", "DEFAULT_LEDGER_ID", "ENABLED_FLAG"},
    "GL_ACCESS_SET_NORM_ASSIGN": {"ACCESS_SET_ID", "LEDGER_ID", "ALL_SEGMENT_VALUE_FLAG", "SEGMENT_VALUE_TYPE_CODE", "SEGMENT_VALUE", "ACCESS_PRIVILEGE_CODE"},
    "FUN_USER_ROLE_DATA_ASGNMNTS": {"USER_ROLE_DATA_ASSIGNMENT_ID", "DATASEC_CONTEXT_TYPE_CODE", "DATASEC_CONTEXT_VALUE1", "DATASEC_CONTEXT_VALUE2"},
    "FUN_SEQ_HEADERS": {"SEQ_HEADER_ID", "HEADER_NAME", "GAPLESS_FLAG", "DESCRIPTION", "OBSOLETE_FLAG"},
    "FUN_SEQ_VERSIONS": {"SEQ_VERSION_ID", "SEQ_HEADER_ID", "INITIAL_VALUE", "CURRENT_VALUE", "START_DATE", "END_DATE", "USE_STATUS_CODE", "DB_SEQUENCE_NAME"},
    "FUN_SEQ_ASSIGNMENTS": {"ASSIGNMENT_ID", "SEQ_CONTEXT_ID", "SEQ_HEADER_ID", "PRIORITY"},
    "FND_DOCUMENT_SEQUENCES": {"ENTERPRISE_ID", "DOC_SEQUENCE_ID", "NAME", "MODULE_ID", "VALIDATE_TRANSACTION_DATE", "CACHE_SIZE"},
    "GL_JE_SOURCES_B": {"JE_SOURCE_NAME", "OVERRIDE_EDITS_FLAG", "JOURNAL_APPROVAL_FLAG", "EFFECTIVE_DATE_RULE_CODE"},
    "GL_JE_CATEGORIES_B": {"JE_CATEGORY_NAME"},
    "GL_SUSPENSE_ACCOUNTS": {"SUSPENSE_ACCOUNT_ID", "LEDGER_ID", "JE_SOURCE_NAME", "JE_CATEGORY_NAME", "CODE_COMBINATION_ID"},
    "GL_AUTOREV_CRITERIA_SETS": {"CRITERIA_SET_ID", "CRITERIA_SET_NAME", "CRITERIA_SET_DESC"},
    "GL_AUTOREVERSE_OPTIONS": {"CRITERIA_SET_ID", "JE_CATEGORY_NAME", "METHOD_CODE", "REVERSAL_PERIOD_CODE", "REVERSAL_DATE_CODE", "AUTOREVERSE_FLAG", "AUTOPOST_REVERSAL_FLAG"},
    "GL_AUTOMATIC_POSTING_SETS": {"AUTOPOST_SET_ID", "AUTOPOST_SET_NAME", "DESCRIPTION", "ENABLED_FLAG", "SUBMIT_ALL_PRIORITIES_FLAG", "NUM_OF_PRIORITY_OPTIONS", "EFFECTIVE_DAYS_BEFORE", "EFFECTIVE_DAYS_AFTER"},
    "GL_AUTOMATIC_POSTING_OPTIONS": {"AUTOPOST_OPTION_ID", "POSTING_PRIORITY", "SET_OF_BOOKS_ID", "ACTUAL_FLAG", "PERIOD_NAME", "JE_SOURCE_NAME"},
    "FUN_TRX_TYPES_B": {"TRX_TYPE_ID", "TRX_TYPE_CODE", "STATUS"},
    "FUN_INTERCO_ORGANIZATIONS": {"INTERCO_ORG_ID", "INTERCO_ORG_NAME", "LEGAL_ENTITY_ID", "PAY_BU_ID", "REC_BU_ID"},
    "FUN_BAL_INTER_RULES": {"INTER_RULE_ID", "FROM_LEDGER_ID", "TO_LEDGER_ID", "FROM_LE_ID", "TO_LE_ID", "JE_SOURCE_NAME", "JE_CATEGORY_NAME", "DR_CCID", "CR_CCID", "START_DATE", "END_DATE", "PRECEDENCE_NUMBER", "API_RULE_TYPE"},
    "GL_REVALUATIONS": {"REVALUATION_ID", "NAME", "CHART_OF_ACCOUNTS_ID", "FROM_CURRENCY_OPTION_CODE", "CONVERSION_RATE_OPTION_CODE", "RANGE_MODE_FLAG", "AUTOMATIC_POST_FLAG", "UNREALIZED_GAIN_CCID", "UNREALIZED_LOSS_CCID", "SECURITY_FLAG"},
    "GL_REVAL_ACCOUNT_RANGES": {"REVAL_ACCOUNT_RANGE_ID", "REVALUATION_ID", "EXPAND_BALANCING_FLAG", "EXPAND_NATURAL_ACCOUNT_FLAG", "SEGMENT1_LOW", "SEGMENT1_HIGH", "SEGMENT3_LOW", "SEGMENT3_HIGH"},
    "GL_HISTORICAL_RATES": {"LEDGER_ID", "PERIOD_NAME", "PERIOD_YEAR", "PERIOD_NUM", "CODE_COMBINATION_ID", "TARGET_CURRENCY", "RATE_TYPE", "TRANSLATED_RATE", "TRANSLATED_AMOUNT", "ACCOUNT_TYPE", "UPDATE_FLAG"},
    "GL_ALLOC_RULES": {"ALLOC_RULE_ID", "RULE_ID", "RULE_NAME", "DISPLAY_NAME", "DESCRIPTION", "RULESET_ID", "RULE_SEQUENCE", "START_DATE", "END_DATE"},
    "GL_RECONCILIATION_RULES": {"RECON_RULE_ID", "RECON_RULE_NAME", "DESCRIPTION", "CHART_OF_ACCOUNTS_ID", "LEDGER_ID", "ACCOUNT_MATCHING_RULE_CODE", "TOLERANCE_AMOUNT", "TOLERANCE_PERCENTAGE", "START_DATE", "ENABLED_FLAG"},
    "GL_BUDGET_BALANCES": {"LEDGER_ID", "BUDGET_NAME", "PERIOD_NAME", "CONCAT_ACCOUNT", "CURRENCY_CODE", "CURRENCY_TYPE", "SEGMENT1", "SEGMENT2", "SEGMENT3", "PERIOD_NET_DR", "PERIOD_NET_CR"},
    "XCC_CONTROL_BUDGETS": {"CONTROL_BUDGET_ID", "NAME", "DESCRIPTION", "LEDGER_ID", "BUDGET_CHART_OF_ACCOUNTS_ID", "CONTROL_LEVEL_CODE", "CURRENCY_CODE", "START_DATE", "END_DATE", "STATUS_CODE"},
    "GL_ENCUMBRANCE_TYPES_B": {"ENCUMBRANCE_TYPE_ID", "ENCUMBRANCE_TYPE_CODE", "ENABLED_FLAG"},
    "GL_PERIOD_STATUSES": {"APPLICATION_ID", "LEDGER_ID", "PERIOD_NAME", "CLOSING_STATUS", "START_DATE", "END_DATE", "PERIOD_TYPE", "QUARTER_NUM", "ADJUSTMENT_PERIOD_FLAG"},
    "GL_BALANCES": {"LEDGER_ID", "CODE_COMBINATION_ID", "CURRENCY_CODE", "PERIOD_NAME", "ACTUAL_FLAG", "BEGIN_BALANCE_DR", "BEGIN_BALANCE_CR", "PERIOD_NET_DR", "PERIOD_NET_CR"},
}

PROHIBITED_TERMS = [
    "GL_SETS_OF_BOOKS",
    "FND_ID_FLEX_STRUCTURES",
    "FND_ID_FLEX_SEGMENTS",
    "FND_FLEX_VALUE_SETS",
    "FND_FLEX_VALUES",
    "COMPILED_VALUE_ATTRIBUTES",
    "GL_AUTOPOST_CRITERIA_SETS",
    "GL_CROSS_RATE_RULES",
]

FORBIDDEN_SHEET_CHARS = set(":\\/?*[]")


def verify():
    errors = []

    # 1. AFF 9セグメント定義チェック
    expected_names = ["会社", "コストセンター", "勘定科目", "補助科目", "税コード", "管理コード", "備考1", "備考2", "備考3"]
    actual_names = [s["name"] for s in AFF_SEGMENTS]
    if actual_names != expected_names:
        errors.append(f"AFFセグメント順不一致: {actual_names} != {expected_names}")

    # 2. 辞書および機能定義の 26D OEDMF ホワイトリスト厳密チェック
    for tname, tinfo in OEDMF_TABLES_DICT.items():
        if tname not in ALLOWED_SCHEMA:
            errors.append(f"OEDMF_TABLES_DICTに未承認テーブル: {tname}")
            continue
        col_names = {c[0] for c in tinfo["cols"]}
        extra = col_names - ALLOWED_SCHEMA[tname]
        if extra:
            errors.append(f"OEDMF_TABLES_DICT[{tname}]に未承認カラム: {sorted(extra)}")

    if len(ALL_FEATURES) != 24:
        errors.append(f"機能数不一致: {len(ALL_FEATURES)} != 24")

    for feat in ALL_FEATURES:
        fid = feat["id"]
        if not feat["fsm"]["tasks"] or not feat["fsm"]["nav_path"]:
            errors.append(f"{fid}: 設定および保守メニュー情報が不足")
        if not feat["steps"] or len(feat["steps"]) < 4:
            errors.append(f"{fid}: 操作手順ステップ数が不足")
        if not feat["params"]:
            errors.append(f"{fid}: サンプル設定値が空")
        if not feat["tables"]:
            errors.append(f"{fid}: OEDMFテーブル定義が空")
        for t in feat["tables"]:
            tn = t["table_name"]
            if tn not in ALLOWED_SCHEMA:
                errors.append(f"{fid}: 未承認テーブル {tn}")
                continue
            extra_cols = set(t["cols"]) - ALLOWED_SCHEMA[tn]
            if extra_cols:
                errors.append(f"{fid}.{tn}: 未承認カラム {sorted(extra_cols)}")
            if not t["rows"]:
                errors.append(f"{fid}.{tn}: サンプルレコードが0件")
            for idx, r in enumerate(t["rows"]):
                extra_keys = set(r.keys()) - set(t["cols"])
                if extra_keys:
                    errors.append(f"{fid}.{tn} row[{idx}]: colsに無いキー {sorted(extra_keys)}")

    # 3. 統合マスター Excel 検証 (openpyxl)
    if not os.path.exists(MASTER_XLSX):
        errors.append(f"マスターExcelが存在しません: {MASTER_XLSX}")
        return errors

    wb = openpyxl.load_workbook(MASTER_XLSX, read_only=False, data_only=True)
    expected_sheets = [
        "00_表紙と導入全体手順",
        "01_設定および保守メニュー一覧",
        "02_AFF9セグメント全体設計",
        "03_OEDMF26Dテーブル辞書",
    ] + [f["sheet_name"] for f in ALL_FEATURES]

    if wb.sheetnames != expected_sheets:
        errors.append(f"マスターExcelシート構成不一致: {wb.sheetnames}")

    for sname in wb.sheetnames:
        if len(sname) > 31:
            errors.append(f"シート名31文字超過: {sname} ({len(sname)})")
        if any(ch in FORBIDDEN_SHEET_CHARS for ch in sname):
            errors.append(f"シート名に禁止文字: {sname}")

        ws = wb[sname]
        for row in ws.iter_rows(values_only=True):
            for val in row:
                if val is None:
                    continue
                sval = str(val)
                for bad in PROHIBITED_TERMS:
                    if bad in sval:
                        errors.append(f"マスターシート[{sname}]に禁止用語 {bad} 検出: {sval[:80]}")

    # シート02でAFF 9セグメント順序と「コストセンター」表記を直接セル値確認
    ws_aff = wb["02_AFF9セグメント全体設計"]
    aff_sheet_names = [ws_aff.cell(r, 4).value for r in range(7, 16)]
    if aff_sheet_names != expected_names:
        errors.append(f"シート02 AFFセグメントセル検証失敗: {aff_sheet_names}")

    # シート01で全24機能分の内部ハイパーリンクおよび個別ファイルリンク数確認
    ws_menu = wb["01_設定および保守メニュー一覧"]
    internal_links = 0
    ext_file_links = 0
    for r in range(6, 30):
        hl_col1 = ws_menu.cell(r, 1).hyperlink
        hl_col9 = ws_menu.cell(r, 9).hyperlink
        hl_col10 = ws_menu.cell(r, 10).hyperlink
        if hl_col1 and hl_col9:
            internal_links += 1
        if hl_col10:
            ext_file_links += 1
    if internal_links != 24 or ext_file_links != 24:
        errors.append(f"シート01リンク数不足: internal={internal_links}, external_files={ext_file_links}")

    # シート03 (OEDMFテーブル辞書) の全行のテーブル・カラムがホワイトリストに含まれるか検証
    ws_dict = wb["03_OEDMF26Dテーブル辞書"]
    dict_rows = 0
    for r in range(6, ws_dict.max_row + 1):
        tname = ws_dict.cell(r, 2).value
        cname = ws_dict.cell(r, 6).value
        if not tname:
            continue
        dict_rows += 1
        if tname not in ALLOWED_SCHEMA:
            errors.append(f"シート03 行{r}: 未承認テーブル {tname}")
        elif cname not in ALLOWED_SCHEMA[tname]:
            errors.append(f"シート03 行{r}: {tname} に未承認カラム {cname}")

    wb.close()

    # 4. 機能別個別Excel全24ファイルの読み込み検証
    ind_count = 0
    for feat in ALL_FEATURES:
        fpath = os.path.join(GL_DIR, feat["file_name"])
        if not os.path.exists(fpath):
            errors.append(f"個別Excel不在: {fpath}")
            continue
        iwb = openpyxl.load_workbook(fpath, read_only=True, data_only=True)
        if iwb.sheetnames != ["01_設定手順と設定値定義", "02_OEDMF26Dテーブル定義と値"]:
            errors.append(f"{feat['file_name']}: シート名不正 {iwb.sheetnames}")
        for sname in iwb.sheetnames:
            iws = iwb[sname]
            for row in iws.iter_rows(values_only=True):
                for val in row:
                    if val is None:
                        continue
                    sval = str(val)
                    for bad in PROHIBITED_TERMS:
                        if bad in sval:
                            errors.append(f"{feat['file_name']}[{sname}]に禁止用語 {bad} 検出")
        iwb.close()
        ind_count += 1

    print(f"[検証サマリ]")
    print(f" - 統合マスターブック: {MASTER_XLSX} ({len(expected_sheets)}シート / 辞書{dict_rows}カラム行)")
    print(f" - 機能別個別定義書: {ind_count}/24 ファイル検証完了")
    print(f" - AFF 9セグメント: {'-'.join(actual_names)}")
    print(f" - 26D OEDMF 検証済みテーブル種数: {len(OEDMF_TABLES_DICT)} / エラー件数: {len(errors)}")

    if errors:
        for e in errors:
            print(f"[ERROR] {e}", file=sys.stderr)
        sys.exit(1)
    print("すべての自動検証に合格しました！(ERRORS = 0)")


if __name__ == "__main__":
    verify()
