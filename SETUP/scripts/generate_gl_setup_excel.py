#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Oracle Fusion Cloud ERP Financials 26D — GLセットアップ手順書・定義書 Excel生成スクリプト
- 統合マスターガイドブック: /Users/kim/Documents/work/fusionERP/SETUP/FusionERP_26D_GL_Setup_Master_Guide.xlsx (28シート)
- 機能別個別定義書ブック: /Users/kim/Documents/work/fusionERP/SETUP/GL/GL_F01_...xlsx 〜 GL_F24_...xlsx (24ファイル)
"""

import math
import os
import unicodedata
import xlsxwriter

from aff_and_common_data import (
    AFF_SEGMENTS,
    DOCS_URLS,
    ENTERPRISE_PREMISES,
    IMPLEMENTATION_PHASES,
    OEDMF_TABLES_DICT,
    SAMPLE_CCIDS,
)
from gl_features_f01_f08 import FEATURES_F01_F08
from gl_features_f09_f16 import FEATURES_F09_F16
from gl_features_f17_f24 import FEATURES_F17_F24

ALL_FEATURES = FEATURES_F01_F08 + FEATURES_F09_F16 + FEATURES_F17_F24

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SETUP_DIR = os.path.dirname(SCRIPT_DIR)
GL_DIR = os.path.join(SETUP_DIR, "GL")
MASTER_XLSX = os.path.join(SETUP_DIR, "FusionERP_26D_GL_Setup_Master_Guide.xlsx")


def disp_width(text):
    """日本語全角文字を幅2、半角文字を幅1として表示幅を算出する"""
    if text is None:
        return 0
    s = str(text)
    max_w = 0
    for line in s.split("\n"):
        w = 0
        for ch in line:
            ea = unicodedata.east_asian_width(ch)
            w += 2 if ea in ("W", "F", "A") else 1
        if w > max_w:
            max_w = w
    return max_w


def calc_row_height(cell_pairs, base_line_pt=14.5, padding=10, min_h=22, max_h=340):
    """(テキスト, セル実効幅文字数) のリストから最適な行高さを算出する"""
    max_lines = 1
    for text, col_chars in cell_pairs:
        if text is None:
            continue
        s = str(text)
        eff = max(12, col_chars - 2)
        total_lines = 0
        for line in s.split("\n"):
            w = 0
            for ch in line:
                ea = unicodedata.east_asian_width(ch)
                w += 1.95 if ea in ("W", "F", "A") else 1.0
            total_lines += max(1, math.ceil(w / eff))
        if total_lines > max_lines:
            max_lines = total_lines
    h = max_lines * base_line_pt + padding
    return max(min_h, min(max_h, h))


def make_formats(wb):
    f = "Yu Gothic"
    return {
        "title": wb.add_format({
            "font_name": f, "font_size": 14, "bold": True,
            "font_color": "#FFFFFF", "bg_color": "#0F172A", "valign": "vcenter", "indent": 1,
        }),
        "subtitle": wb.add_format({
            "font_name": f, "font_size": 9.5, "italic": True,
            "font_color": "#E2E8F0", "bg_color": "#1E293B", "valign": "vcenter", "indent": 1,
        }),
        "nav_bar": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "underline": True,
            "font_color": "#1D4ED8", "bg_color": "#EFF6FF", "border": 1, "align": "center", "valign": "vcenter",
        }),
        "section": wb.add_format({
            "font_name": f, "font_size": 11, "bold": True,
            "font_color": "#FFFFFF", "bg_color": "#1D4ED8", "valign": "vcenter", "indent": 1, "border": 1,
        }),
        "subsec": wb.add_format({
            "font_name": f, "font_size": 10, "bold": True,
            "font_color": "#0F172A", "bg_color": "#E2E8F0", "border": 1, "valign": "vcenter", "indent": 1,
        }),
        "th": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True,
            "font_color": "#FFFFFF", "bg_color": "#334155", "border": 1,
            "align": "center", "valign": "vcenter", "text_wrap": True,
        }),
        "th_pk": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True,
            "font_color": "#1E3A8A", "bg_color": "#DBEAFE", "border": 1,
            "align": "center", "valign": "vcenter", "text_wrap": True,
        }),
        "td": wb.add_format({
            "font_name": f, "font_size": 9.5, "border": 1,
            "valign": "top", "text_wrap": True,
        }),
        "td_bold": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "border": 1,
            "bg_color": "#F8FAFC", "font_color": "#0F172A", "valign": "top", "text_wrap": True,
        }),
        "td_c": wb.add_format({
            "font_name": f, "font_size": 9.5, "border": 1,
            "align": "center", "valign": "top", "text_wrap": True,
        }),
        "td_c_bold": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "border": 1,
            "bg_color": "#F1F5F9", "font_color": "#0F172A", "align": "center", "valign": "top", "text_wrap": True,
        }),
        "td_sample": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "border": 1,
            "bg_color": "#DCFCE7", "font_color": "#14532D", "valign": "top", "text_wrap": True,
        }),
        "td_sample_c": wb.add_format({
            "font_name": f, "font_size": 9.5, "border": 1,
            "bg_color": "#DCFCE7", "font_color": "#14532D", "align": "center", "valign": "top", "text_wrap": True,
        }),
        "td_num": wb.add_format({
            "font_name": f, "font_size": 9.5, "border": 1,
            "num_format": "#,##0", "align": "right", "valign": "top",
        }),
        "td_rate": wb.add_format({
            "font_name": f, "font_size": 9.5, "border": 1,
            "num_format": "0.######", "align": "right", "valign": "top",
        }),
        "td_null": wb.add_format({
            "font_name": f, "font_size": 9.5, "border": 1,
            "font_color": "#94A3B8", "italic": True, "align": "center", "valign": "top",
        }),
        "td_req": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "border": 1,
            "bg_color": "#FEF3C7", "font_color": "#92400E", "align": "center", "valign": "top", "text_wrap": True,
        }),
        "link": wb.add_format({
            "font_name": f, "font_size": 9.5, "underline": True, "border": 1,
            "font_color": "#2563EB", "valign": "top", "text_wrap": True,
        }),
        "link_c": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "underline": True, "border": 1,
            "font_color": "#2563EB", "align": "center", "valign": "top", "text_wrap": True,
        }),
        "kpi_lbl": wb.add_format({
            "font_name": f, "font_size": 9.5, "bold": True, "border": 1,
            "bg_color": "#F1F5F9", "font_color": "#334155", "valign": "vcenter", "indent": 1,
        }),
        "kpi_val": wb.add_format({
            "font_name": f, "font_size": 10, "bold": True, "border": 1,
            "bg_color": "#EFF6FF", "font_color": "#1E3A8A", "valign": "vcenter", "text_wrap": True, "indent": 1,
        }),
    }


def setup_print(ws, freeze_row=None):
    ws.set_landscape()
    ws.set_paper(9)  # A4
    ws.fit_to_pages(1, 0)
    ws.hide_gridlines(2)
    if freeze_row is not None:
        ws.freeze_panes(freeze_row, 0)


def write_banner(ws, fmt, title, subtitle, max_col):
    ws.set_row(0, 30)
    ws.set_row(1, 22)
    ws.merge_range(0, 0, 0, max_col, title, fmt["title"])
    ws.merge_range(1, 0, 1, max_col, subtitle, fmt["subtitle"])


def is_amount_or_count_col(cname):
    up = cname.upper()
    if up.endswith("_ID") or up.endswith("_NUMBER") or up.endswith("_NUM") or up == "ENTERPRISE_ID":
        return False
    return any(k in up for k in (
        "BALANCE", "PERIOD_NET", "AMOUNT", "INITIAL_VALUE", "CURRENT_VALUE",
        "NUMBER_PER_FISCAL_YEAR", "CACHE_SIZE", "LIMIT", "LEVEL_COUNT", "NODE_COUNT", "CHILD_COUNT"
    ))


def is_rate_col(cname):
    up = cname.upper()
    return "RATE" in up or "MINIMUM_ACCOUNTABLE_UNIT" in up or "TOLERANCE_PERCENTAGE" in up


def write_table_record_cell(ws, fmt, row, col, cname, val, is_pk=False):
    if val is None:
        ws.write(row, col, "NULL", fmt["td_null"])
        return 6
    if isinstance(val, bool):
        s = "Y" if val else "N"
        ws.write_string(row, col, s, fmt["td_c"])
        return 4
    if isinstance(val, float):
        ws.write_number(row, col, val, fmt["td_rate"])
        return len(f"{val:.6f}".rstrip("0").rstrip(".")) + 2
    if isinstance(val, int):
        if is_amount_or_count_col(cname):
            ws.write_number(row, col, val, fmt["td_num"])
            return len(f"{val:,}") + 3
        ws.write_number(row, col, val, fmt["td_c"])
        return len(str(val)) + 3
    s = str(val)
    if len(s) <= 12 and not any(ord(c) > 127 for c in s):
        ws.write_string(row, col, s, fmt["td_sample_c"] if is_pk else fmt["td_c"])
    else:
        ws.write_string(row, col, s, fmt["td"])
    return min(44, disp_width(s) + 3)


def build_feature_usage_map():
    usage = {}
    for feat in ALL_FEATURES:
        fid = feat["id"]
        for t in feat["tables"]:
            tname = t["table_name"]
            usage.setdefault(tname, []).append(fid)
    return usage


def build_sheet_00_cover(wb, fmt, usage_map):
    ws = wb.add_worksheet("00_表紙と導入全体手順")
    setup_print(ws)
    write_banner(
        ws, fmt,
        "Oracle Fusion Cloud ERP Financials 26D — GL（一般会計）全機能セットアップ手順書・定義書",
        "26D OEDMF公式テーブル準拠 / 勘定科目体系(AFF 9セグメント): 会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3",
        5,
    )

    col_w = [18, 30, 34, 48, 22, 22]
    for i, w in enumerate(col_w):
        ws.set_column(i, i, w)

    # ナビゲーションバー
    ws.set_row(2, 24)
    ws.write_url(2, 0, "internal:'01_設定および保守メニュー一覧'!A1", fmt["nav_bar"], "📋 メニュー一覧 (F01〜F24)")
    ws.write_url(2, 1, "internal:'02_AFF9セグメント全体設計'!A1", fmt["nav_bar"], "🧩 AFF 9セグメント全体設計")
    ws.write_url(2, 2, "internal:'03_OEDMF26Dテーブル辞書'!A1", fmt["nav_bar"], "🗄️ 26D OEDMFテーブル辞書")
    ws.write_url(2, 3, DOCS_URLS["oedmf_index"], fmt["nav_bar"], "📖 26D OEDMF テーブル定義トップ ↗")
    ws.write_url(2, 4, DOCS_URLS["faigl_index"], fmt["nav_bar"], "📘 26D GL実装ガイド ↗")
    ws.write_url(2, 5, DOCS_URLS["faigl_toc"], fmt["nav_bar"], "📑 実装ガイド目次 ↗")

    # Part 1: サマリKPI
    row = 4
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, 5, "1. 本定義書の構成サマリと設計準拠基準", fmt["section"])
    row += 1
    kpis = [
        ("対象リリース", "Oracle Fusion Cloud ERP Financials 26D", "収録GL機能数", f"全 {len(ALL_FEATURES)} 機能 (F01〜F24)"),
        ("使用テーブル総数", f"全 {len(OEDMF_TABLES_DICT)} テーブル（26D OEDMF実在表のみ）", "出力ファイル構成", "統合マスター1冊＋個別定義書24冊"),
        ("勘定科目体系(AFF)", "会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3", "共通企業・元帳", "JP_CORP_LEDGER (JPY / 4月期首・年13期間)"),
    ]
    for l1, v1, l2, v2 in kpis:
        ws.set_row(row, 28)
        ws.write(row, 0, l1, fmt["kpi_lbl"])
        ws.merge_range(row, 1, row, 2, v1, fmt["kpi_val"])
        ws.write(row, 3, l2, fmt["kpi_lbl"])
        ws.merge_range(row, 4, row, 5, v2, fmt["kpi_val"])
        row += 1

    # Part 2: 導入8フェーズ一覧
    row += 1
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, 5, "2. GLセットアップ 導入8フェーズ 全体実施順序", fmt["section"])
    row += 1
    headers = ["フェーズ", "フェーズ名", "対象機能範囲", "主な実施内容・設計ポイント", "前提条件確認", "主要成果物"]
    ws.set_row(row, 24)
    for c, h in enumerate(headers):
        ws.write(row, c, h, fmt["th"])
    row += 1

    phase_notes = {
        "Phase 1": ("企業設定済み", "SetID, 法的管轄区域, LE 2社"),
        "Phase 2": ("Phase 1", "通貨有効化, レート, 会計カレンダ"),
        "Phase 3": ("Phase 2", "9値セット, AFFデプロイ, 55値, 3階層"),
        "Phase 4": ("Phase 3", "SVS, CVR, 代表25CCID, 別名, COAマップ"),
        "Phase 5": ("Phase 1〜4", "主元帳, オプション, BSV割当, キューブ生成"),
        "Phase 6": ("Phase 5", "元帳セット, DAS, 連番, ソース/逆仕訳/承認"),
        "Phase 7": ("Phase 5〜6", "会社間ルール, 外貨再評価, 配賦, 消込照合"),
        "Phase 8": ("Phase 1〜7", "予算/XCC, 2026-04期間オープン, 残高疎通"),
    }
    for ph, pname, frange, pdesc in IMPLEMENTATION_PHASES:
        pre, outp = phase_notes[ph]
        ws.set_row(row, calc_row_height([(pname, col_w[1]), (pdesc, col_w[3]), (outp, col_w[5])]))
        ws.write(row, 0, ph, fmt["td_c_bold"])
        ws.write(row, 1, pname, fmt["td_bold"])
        ws.write(row, 2, frange, fmt["td_c"])
        ws.write(row, 3, pdesc, fmt["td"])
        ws.write(row, 4, pre, fmt["td_c"])
        ws.write(row, 5, outp, fmt["td"])
        row += 1

    # Part 3: サンプル企業グループ・元帳共通前提
    row += 1
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, 5, "3. 本手順書で共通採用しているサンプル企業・組織・元帳設定前提", fmt["section"])
    row += 1
    ws.set_row(row, 24)
    ws.write(row, 0, "設定項目", fmt["th"])
    ws.merge_range(row, 1, row, 3, "サンプル設定値", fmt["th"])
    ws.merge_range(row, 4, row, 5, "備考・設計意図", fmt["th"])
    row += 1
    for p in ENTERPRISE_PREMISES:
        ws.set_row(row, calc_row_height([(p["項目"], col_w[0]), (p["設定サンプル値"], col_w[1]+col_w[2]+col_w[3]), (p["備考"], col_w[4]+col_w[5])]))
        ws.write(row, 0, p["項目"], fmt["td_bold"])
        ws.merge_range(row, 1, row, 3, p["設定サンプル値"], fmt["td_sample"])
        ws.merge_range(row, 4, row, 5, p["備考"], fmt["td"])
        row += 1


def build_sheet_01_menu(wb, fmt):
    ws = wb.add_worksheet("01_設定および保守メニュー一覧")
    setup_print(ws, freeze_row=5)
    write_banner(
        ws, fmt,
        "GL全24機能 「設定および保守」メニュー・操作パス・公式リンク・OEDMFテーブル対応一覧",
        "機能IDまたはシートリンクをクリックすると各機能の詳細セットアップ定義書シートへ移動します",
        10,
    )

    col_w = [8, 22, 26, 12, 24, 34, 42, 34, 18, 20, 16]
    for i, w in enumerate(col_w):
        ws.set_column(i, i, w)

    ws.set_row(2, 24)
    ws.write_url(2, 0, "internal:'00_表紙と導入全体手順'!A1", fmt["nav_bar"], "◀ 表紙へ")
    ws.merge_range(2, 1, 2, 2, "共通リンク:", fmt["subsec"])
    ws.write_url(2, 3, "internal:'02_AFF9セグメント全体設計'!A1", fmt["nav_bar"], "🧩 AFF9軸設計")
    ws.write_url(2, 4, "internal:'03_OEDMF26Dテーブル辞書'!A1", fmt["nav_bar"], "🗄️ 26Dテーブル辞書")
    ws.merge_range(2, 5, 2, 6, f"FSMルート: {DOCS_URLS['fsm_path']}", fmt["subsec"])
    ws.merge_range(2, 7, 2, 8, "Oracle 26D 公式マニュアル:", fmt["subsec"])
    ws.write_url(2, 9, DOCS_URLS["faigl_index"], fmt["nav_bar"], "📘 FAIGL 26D ↗")
    ws.write_url(2, 10, DOCS_URLS["oedmf_index"], fmt["nav_bar"], "📖 OEDMF 26D ↗")

    headers = [
        "機能ID", "導入フェーズ", "機能名称", "必須区分",
        "オファリング / 機能領域", "「設定および保守」タスク名（日/英）",
        "ナビゲーション経路", "対象 OEDMF 26D テーブル",
        "詳細シートへ移動", "個別定義書(Excel)", "公式OEDMF仕様",
    ]
    ws.set_row(4, 28)
    for c, h in enumerate(headers):
        ws.write(4, c, h, fmt["th"])

    row = 5
    for feat in ALL_FEATURES:
        tasks_str = "\n".join([f"・{jp} ({en})" for jp, en in feat["fsm"]["tasks"]])
        area_str = f"{feat['fsm']['offering']}\n> {feat['fsm']['functional_area']}"
        tables_str = ", ".join([t["table_name"] for t in feat["tables"]])
        nav_str = feat["fsm"]["nav_path"]

        rh = calc_row_height([
            (feat["phase"], col_w[1]),
            (feat["name"], col_w[2]),
            (area_str, col_w[4]),
            (tasks_str, col_w[5]),
            (nav_str, col_w[6]),
            (tables_str, col_w[7]),
        ], min_h=30)
        ws.set_row(row, rh)

        ws.write_url(row, 0, f"internal:'{feat['sheet_name']}'!A1", fmt["link_c"], feat["id"])
        ws.write(row, 1, feat["phase"], fmt["td"])
        ws.write(row, 2, feat["name"], fmt["td_bold"])
        ws.write(row, 3, feat["required"], fmt["td_req"] if feat["required"].startswith("必須") else fmt["td_c"])
        ws.write(row, 4, area_str, fmt["td"])
        ws.write(row, 5, tasks_str, fmt["td"])
        ws.write(row, 6, nav_str, fmt["td"])
        ws.write(row, 7, tables_str, fmt["td"])
        ws.write_url(row, 8, f"internal:'{feat['sheet_name']}'!A1", fmt["link_c"], "▶ シートを開く")
        ws.write_url(row, 9, f"external:GL/{feat['file_name']}", fmt["link_c"], "📄 個別定義書")
        ws.write_url(row, 10, feat["fsm"]["oedmf_url"], fmt["link_c"], "📖 OEDMF 26D ↗")
        row += 1

    ws.autofilter(4, 0, row - 1, 10)


def build_sheet_02_aff(wb, fmt):
    ws = wb.add_worksheet("02_AFF9セグメント全体設計")
    setup_print(ws, freeze_row=6)
    write_banner(
        ws, fmt,
        "勘定科目体系（AFF）9セグメント全体設計 ＆ 代表勘定科目組合せ（CCID）一覧",
        "構成: 会社 - コストセンター - 勘定科目 - 補助科目 - 税コード - 管理コード - 備考1 - 備考2 - 備考3 (STRUCTURE_CODE: JP_AFF_9SEG / COA_ID: 101)",
        10,
    )

    col_w = [7, 14, 16, 18, 7, 22, 24, 14, 16, 36, 36]
    for i, w in enumerate(col_w):
        ws.set_column(i, i, w)

    ws.set_row(2, 24)
    ws.write_url(2, 0, "internal:'01_設定および保守メニュー一覧'!A1", fmt["nav_bar"], "◀ 一覧")
    ws.merge_range(2, 1, 2, 10, "AFF文字列書式例: 01-3100-5110-301-V10-PJ01-0000-CT02-0000 （日本フュージョン - DX開発部 - 外注費 - 開発業務委託 - 課税10% - 刷新PJ - 標準 - スポット契約 - 予備）", fmt["td_sample"])

    row = 4
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, 10, "1. AFF 9セグメント構造・値セット・ラベル・初期値一覧（第2セグメント = コストセンター）", fmt["section"])
    row += 1
    headers = [
        "順", "物理列名", "セグメントコード", "セグメント名", "桁数",
        "値セットコード (ID)", "セグメントラベル", "セキュリティ", "デフォルト値",
        "サンプル値一覧", "業務目的・設計ポイント",
    ]
    ws.set_row(row, 26)
    for c, h in enumerate(headers):
        ws.write(row, c, h, fmt["th_pk"] if c in (0, 1, 3) else fmt["th"])
    row += 1

    for seg in AFF_SEGMENTS:
        vs_txt = f"{seg['value_set_code']}\n(ID:{seg['value_set_id']})"
        lbl_txt = seg["label_code"] or "(ラベルなし)"
        def_txt = f"{seg['default_value']} (定数)" if seg["default_value"] else "(入力必須・初期値なし)"
        sec_txt = "Y (SVS有効)" if seg["security_enabled"] == "Y" else "N"
        rh = calc_row_height([
            (vs_txt, col_w[5]), (lbl_txt, col_w[6]),
            (seg["sample_values"], col_w[9]), (seg["desc"], col_w[10]),
        ], min_h=28)
        ws.set_row(row, rh)
        ws.write_number(row, 0, seg["num"], fmt["td_c_bold"])
        ws.write(row, 1, seg["col"], fmt["td_c_bold"])
        ws.write(row, 2, seg["segment_code"], fmt["td_c"])
        ws.write(row, 3, seg["name"], fmt["td_sample"])
        ws.write_number(row, 4, seg["length"], fmt["td_c"])
        ws.write(row, 5, vs_txt, fmt["td"])
        ws.write(row, 6, lbl_txt, fmt["td"])
        ws.write(row, 7, sec_txt, fmt["td_c"])
        ws.write(row, 8, def_txt, fmt["td_c"])
        ws.write(row, 9, seg["sample_values"], fmt["td"])
        ws.write(row, 10, seg["desc"], fmt["td"])
        row += 1

    # Part 2: 代表CCID一覧
    row += 1
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, 10, "2. 代表勘定科目組合せ（CCID）マスタ一覧（全25件 — GL_CODE_COMBINATIONS サンプル）", fmt["section"])
    row += 1
    ccid_headers = ["CCID", "勘定タイプ", "勘定科目組合せ名称", "9セグメント連結文字列 (SEGMENT1〜9)", "用途・参照機能"]
    ws.set_row(row, 24)
    ws.write(row, 0, ccid_headers[0], fmt["th_pk"])
    ws.write(row, 1, ccid_headers[1], fmt["th"])
    ws.merge_range(row, 2, row, 3, ccid_headers[2], fmt["th"])
    ws.merge_range(row, 4, row, 7, ccid_headers[3], fmt["th"])
    ws.merge_range(row, 8, row, 10, ccid_headers[4], fmt["th"])
    row += 1

    type_map = {"A": "A (資産)", "L": "L (負債)", "O": "O (純資産)", "R": "R (収益)", "E": "E (費用)"}
    for c in SAMPLE_CCIDS:
        ws.set_row(row, 22)
        ws.write_number(row, 0, c["ccid"], fmt["td_c_bold"])
        ws.write(row, 1, type_map.get(c["type"], c["type"]), fmt["td_c"])
        ws.merge_range(row, 2, row, 3, c["name"], fmt["td"])
        ws.merge_range(row, 4, row, 7, c["aff"], fmt["td_sample"])
        ws.merge_range(row, 8, row, 10, c["note"], fmt["td"])
        row += 1


def build_sheet_03_oedmf_dict(wb, fmt, usage_map):
    ws = wb.add_worksheet("03_OEDMF26Dテーブル辞書")
    setup_print(ws, freeze_row=5)
    write_banner(
        ws, fmt,
        "Oracle Fusion Financials 26D OEDMF テーブル・カラム定義リファレンス辞書",
        "本定義書で使用する全52テーブル（FUSION / FND / XLE / FUN / GL / XCC）の公式準拠カラム仕様",
        8,
    )

    col_w = [14, 28, 16, 36, 7, 28, 16, 15, 42]
    for i, w in enumerate(col_w):
        ws.set_column(i, i, w)

    ws.set_row(2, 24)
    ws.write_url(2, 0, "internal:'01_設定および保守メニュー一覧'!A1", fmt["nav_bar"], "◀ 一覧へ")
    ws.merge_range(2, 1, 2, 6, "公式テーブル定義索引 (26D OEDMF): 旧EBSテーブル・未検証カラムは一切含みません", fmt["subsec"])
    ws.write_url(2, 7, DOCS_URLS["oedmf_index"], fmt["nav_bar"], "📖 OEDMF 26D ↗")
    ws.write_url(2, 8, DOCS_URLS["oedmf_toc"], fmt["nav_bar"], "📑 OEDMF 目次 ↗")

    headers = ["使用機能ID", "物理テーブル名", "スキーマ/所有", "テーブル概要", "順", "物理カラム名", "データ型(桁)", "キー / 必須", "カラム説明（日本語）"]
    ws.set_row(4, 26)
    for c, h in enumerate(headers):
        ws.write(4, c, h, fmt["th_pk"] if c in (1, 5) else fmt["th"])

    row = 5
    for tname, tinfo in OEDMF_TABLES_DICT.items():
        fids = ", ".join(usage_map.get(tname, ["-"]))
        for idx, (cname, dtype, key_req, cdesc) in enumerate(tinfo["cols"], start=1):
            is_pk = "PK" in key_req
            rh = calc_row_height([(tinfo["desc"], col_w[3]), (cdesc, col_w[8])], min_h=22)
            ws.set_row(row, rh)
            ws.write(row, 0, fids, fmt["td_c"])
            ws.write(row, 1, tname, fmt["td_bold"])
            ws.write(row, 2, tinfo["schema"], fmt["td_c"])
            ws.write(row, 3, tinfo["desc"], fmt["td"])
            ws.write_number(row, 4, idx, fmt["td_c"])
            ws.write(row, 5, cname, fmt["td_sample"] if is_pk else fmt["td_bold"])
            ws.write(row, 6, dtype, fmt["td_c"])
            ws.write(row, 7, key_req, fmt["td_req"] if is_pk else fmt["td_c"])
            ws.write(row, 8, cdesc, fmt["td"])
            row += 1

    ws.autofilter(4, 0, row - 1, 8)


def write_feature_detail_to_ws(ws, fmt, feat, is_master=True):
    """機能定義データのセットアップ手順・サンプル値部分をシートに書き込む（マスター/個別共通）"""
    setup_print(ws)
    max_col = 7
    col_w = [20, 24, 16, 26, 22, 22, 24, 28]
    for i, w in enumerate(col_w):
        ws.set_column(i, i, w)

    write_banner(
        ws, fmt,
        f"[{feat['id']}] {feat['name']} — セットアップ手順書・設定定義書",
        f"Oracle Fusion Cloud Financials 26D | {feat['phase']} | 必須区分: {feat['required']}",
        max_col,
    )

    # ナビゲーション行
    ws.set_row(2, 24)
    if is_master:
        ws.write_url(2, 0, "internal:'01_設定および保守メニュー一覧'!A1", fmt["nav_bar"], "◀ メニュー一覧へ戻る")
        ws.write_url(2, 1, "internal:'02_AFF9セグメント全体設計'!A1", fmt["nav_bar"], "🧩 AFF9セグメント設計")
        ws.write_url(2, 2, f"external:GL/{feat['file_name']}", fmt["nav_bar"], "📄 個別ファイルを開く")
    else:
        ws.write_url(2, 0, "external:../FusionERP_26D_GL_Setup_Master_Guide.xlsx", fmt["nav_bar"], "◀ 統合マスターブックへ")
        ws.write_url(2, 1, "internal:'02_OEDMF26Dテーブル定義と値'!A1", fmt["nav_bar"], "🗄️ OEDMFテーブル定義へ")
        ws.write(2, 2, f"機能ID: {feat['id']}", fmt["subsec"])
    ws.write_url(2, 3, DOCS_URLS["faigl_index"], fmt["nav_bar"], "📘 26D GL実装ガイド ↗")
    ws.write_url(2, 4, DOCS_URLS["oedmf_index"], fmt["nav_bar"], "📖 26D OEDMF仕様 ↗")
    ws.merge_range(2, 5, 2, 7, "AFF体系: 会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3", fmt["subsec"])

    row = 4
    # Section 1: 機能概要
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, max_col, "1. 機能概要および設計前提", fmt["section"])
    row += 1
    meta_rows = [
        ("機能ID / 名称", f"{feat['id']} : {feat['name']}", "必須区分 / フェーズ", f"{feat['required']} / {feat['phase']}"),
        ("前提機能・条件", feat["prerequisites"], "対象OEDMF 26Dテーブル", ", ".join([t["table_name"] for t in feat["tables"]])),
    ]
    for l1, v1, l2, v2 in meta_rows:
        rh = calc_row_height([(v1, col_w[1]+col_w[2]+col_w[3]), (v2, col_w[5]+col_w[6]+col_w[7])], min_h=24)
        ws.set_row(row, rh)
        ws.write(row, 0, l1, fmt["kpi_lbl"])
        ws.merge_range(row, 1, row, 3, v1, fmt["td_bold"])
        ws.write(row, 4, l2, fmt["kpi_lbl"])
        ws.merge_range(row, 5, row, 7, v2, fmt["td"])
        row += 1
    rh = calc_row_height([(feat["purpose"], sum(col_w[1:]))], min_h=30)
    ws.set_row(row, rh)
    ws.write(row, 0, "業務目的・設計方針", fmt["kpi_lbl"])
    ws.merge_range(row, 1, row, 7, feat["purpose"], fmt["td"])
    row += 2

    # Section 2: 「設定および保守」メニュー定義・リンク
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, max_col, "2. 「設定および保守」メニュー定義 ＆ 公式ドキュメントリンク", fmt["section"])
    row += 1
    tasks_lines = "\n".join([f"・{jp}  ({en})" for jp, en in feat["fsm"]["tasks"]])
    fsm_rows = [
        ("オファリング / 機能領域", f"{feat['fsm']['offering']} > {feat['fsm']['functional_area']}", False, None),
        ("実行タスク名（日本語/英語）", tasks_lines, False, None),
        ("UIメニュー・ナビゲーション経路", feat["fsm"]["nav_path"], True, None),
        ("タスクマネージャ操作・スコープ手順", feat["fsm"]["fsm_path"], False, None),
        ("26D 公式実装ガイド (FAIGL)", feat["fsm"]["faigl_url"], False, feat["fsm"]["faigl_url"]),
        ("26D 公式テーブル定義 (OEDMF)", feat["fsm"]["oedmf_url"], False, feat["fsm"]["oedmf_url"]),
    ]
    for lbl, val, is_samp, url in fsm_rows:
        rh = calc_row_height([(val, sum(col_w[1:]))], min_h=24)
        ws.set_row(row, rh)
        ws.write(row, 0, lbl, fmt["kpi_lbl"])
        if url:
            ws.merge_range(row, 1, row, 7, val, fmt["link"])
            ws.write_url(row, 1, url, fmt["link"], val)
        else:
            ws.merge_range(row, 1, row, 7, val, fmt["td_sample"] if is_samp else fmt["td"])
        row += 1
    row += 1

    # Section 3: 画面操作手順
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, max_col, "3. ステップ・バイ・ステップ画面操作手順（「設定および保守」実行手順）", fmt["section"])
    row += 1
    ws.set_row(row, 24)
    ws.write(row, 0, "ステップ", fmt["th"])
    ws.merge_range(row, 1, row, 2, "操作フェーズ", fmt["th"])
    ws.merge_range(row, 3, row, 7, "具体的な画面操作手順・押下ボタン・注意事項", fmt["th"])
    row += 1
    for st_no, st_title, st_detail in feat["steps"]:
        rh = calc_row_height([(st_title, col_w[1]+col_w[2]), (st_detail, sum(col_w[3:]))], min_h=24)
        ws.set_row(row, rh)
        ws.write(row, 0, st_no, fmt["td_c_bold"])
        ws.merge_range(row, 1, row, 2, st_title, fmt["td_bold"])
        ws.merge_range(row, 3, row, 7, st_detail, fmt["td"])
        row += 1
    row += 1

    # Section 4: サンプル設定値一覧
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, max_col, "4. 画面設定項目・サンプル設定値一覧", fmt["section"])
    row += 1
    ws.set_row(row, 24)
    ws.write(row, 0, "UIセクション / タスク", fmt["th"])
    ws.merge_range(row, 1, row, 2, "設定項目名（日本語 / 英語）", fmt["th"])
    ws.write(row, 3, "必須区分", fmt["th"])
    ws.merge_range(row, 4, row, 5, "サンプル設定値", fmt["th_pk"])
    ws.merge_range(row, 6, row, 7, "設定基準・解説", fmt["th"])
    row += 1
    for ui_sec, pname, preq, pval, pdesc in feat["params"]:
        rh = calc_row_height([
            (ui_sec, col_w[0]), (pname, col_w[1]+col_w[2]),
            (pval, col_w[4]+col_w[5]), (pdesc, col_w[6]+col_w[7]),
        ], min_h=24)
        ws.set_row(row, rh)
        ws.write(row, 0, ui_sec, fmt["td_bold"])
        ws.merge_range(row, 1, row, 2, pname, fmt["td"])
        ws.write(row, 3, preq, fmt["td_req"] if "必須" in preq else fmt["td_c"])
        ws.merge_range(row, 4, row, 5, pval, fmt["td_sample"])
        ws.merge_range(row, 6, row, 7, pdesc, fmt["td"])
        row += 1

    return row + 1


def write_feature_tables_block(ws, fmt, feat, start_row, include_schema_def=False):
    """OEDMF 26D 実格納テーブル定義（オプション）およびサンプルデータレコードを書き込む"""
    row = start_row
    max_col = max(7, max((len(t["cols"]) - 1 for t in feat["tables"]), default=7))
    ws.set_row(row, 24)
    ws.merge_range(row, 0, row, max_col, "5. Oracle Fusion 26D OEDMF 実格納テーブル定義 ＆ サンプル登録レコード", fmt["section"])
    row += 1

    col_widths = {i: 16 for i in range(max_col + 1)}

    for t in feat["tables"]:
        tname = t["table_name"]
        tdict = OEDMF_TABLES_DICT[tname]
        pks = set(tdict["pk"])
        cols = t["cols"]
        rows_data = t["rows"]

        ws.set_row(row, 22)
        ws.merge_range(row, 0, row, max(5, len(cols) - 1),
                       f"■ {tname} ({tdict['schema']}) — {t['purpose']}  [{len(rows_data)}件]", fmt["subsec"])
        row += 1

        if include_schema_def:
            ws.set_row(row, 22)
            ws.write(row, 0, "順", fmt["th"])
            ws.write(row, 1, "物理カラム名", fmt["th_pk"])
            ws.write(row, 2, "データ型(桁)", fmt["th"])
            ws.write(row, 3, "キー / 必須", fmt["th"])
            ws.merge_range(row, 4, row, max(5, len(cols) - 1), "カラム説明（26D OEDMF準拠）", fmt["th"])
            row += 1
            col_meta = {c[0]: c for c in tdict["cols"]}
            for ci, cname in enumerate(cols, start=1):
                _, dtype, kreq, cdesc = col_meta[cname]
                ws.set_row(row, 20)
                ws.write_number(row, 0, ci, fmt["td_c"])
                ws.write(row, 1, cname, fmt["td_sample"] if "PK" in kreq else fmt["td_bold"])
                ws.write(row, 2, dtype, fmt["td_c"])
                ws.write(row, 3, kreq, fmt["td_req"] if "PK" in kreq else fmt["td_c"])
                ws.merge_range(row, 4, row, max(5, len(cols) - 1), cdesc, fmt["td"])
                row += 1

        # 実サンプルレコードヘッダ
        ws.set_row(row, 24)
        for ci, cname in enumerate(cols):
            ws.write(row, ci, cname, fmt["th_pk"] if cname in pks else fmt["th"])
            col_widths[ci] = max(col_widths.get(ci, 14), min(32, len(cname) + 4))
        row += 1

        # 実サンプルレコード本体
        for rdict in rows_data:
            row_pairs = []
            for ci, cname in enumerate(cols):
                val = rdict.get(cname)
                w_used = write_table_record_cell(ws, fmt, row, ci, cname, val, is_pk=(cname in pks))
                col_widths[ci] = max(col_widths.get(ci, 14), min(42, w_used))
                row_pairs.append((val, col_widths[ci]))
            ws.set_row(row, calc_row_height(row_pairs, min_h=21))
            row += 1

        row += 1

    return col_widths


def build_master_guide(usage_map):
    os.makedirs(SETUP_DIR, exist_ok=True)
    wb = xlsxwriter.Workbook(MASTER_XLSX)
    fmt = make_formats(wb)

    build_sheet_00_cover(wb, fmt, usage_map)
    build_sheet_01_menu(wb, fmt)
    build_sheet_02_aff(wb, fmt)
    build_sheet_03_oedmf_dict(wb, fmt, usage_map)

    for feat in ALL_FEATURES:
        ws = wb.add_worksheet(feat["sheet_name"])
        next_row = write_feature_detail_to_ws(ws, fmt, feat, is_master=True)
        col_widths = write_feature_tables_block(ws, fmt, feat, next_row, include_schema_def=False)
        base_widths = {0: 22, 1: 24, 2: 18, 3: 24, 4: 22, 5: 22, 6: 24, 7: 26}
        for ci, bw in base_widths.items():
            w = max(bw, min(42, col_widths.get(ci, bw)))
            ws.set_column(ci, ci, w)
        for ci, w in col_widths.items():
            if ci > 7:
                ws.set_column(ci, ci, max(14, min(38, w)))

    wb.close()
    print(f"生成完了 (統合マスター): {MASTER_XLSX} (全{4 + len(ALL_FEATURES)}シート)")


def build_individual_books():
    os.makedirs(GL_DIR, exist_ok=True)
    for feat in ALL_FEATURES:
        out_path = os.path.join(GL_DIR, feat["file_name"])
        wb = xlsxwriter.Workbook(out_path)
        fmt = make_formats(wb)

        ws1 = wb.add_worksheet("01_設定手順と設定値定義")
        write_feature_detail_to_ws(ws1, fmt, feat, is_master=False)

        ws2 = wb.add_worksheet("02_OEDMF26Dテーブル定義と値")
        setup_print(ws2)
        max_c = max(7, max((len(t["cols"]) - 1 for t in feat["tables"]), default=7))
        write_banner(
            ws2, fmt,
            f"[{feat['id']}] {feat['name']} — OEDMF 26D テーブル定義 ＆ サンプルデータ",
            f"準拠: {DOCS_URLS['oedmf_index']} | 使用テーブル数: {len(feat['tables'])}",
            max_c,
        )
        ws2.set_row(2, 24)
        ws2.write_url(2, 0, "internal:'01_設定手順と設定値定義'!A1", fmt["nav_bar"], "◀ 設定手順シートへ戻る")
        ws2.write_url(2, 1, "external:../FusionERP_26D_GL_Setup_Master_Guide.xlsx", fmt["nav_bar"], "📚 統合マスターブックへ")
        ws2.write_url(2, 2, DOCS_URLS["oedmf_index"], fmt["nav_bar"], "📖 26D OEDMF公式仕様 ↗")
        ws2.merge_range(2, 3, 2, max_c, "AFF 9セグメント体系: 会社-コストセンター-勘定科目-補助科目-税コード-管理コード-備考1-備考2-備考3", fmt["subsec"])

        col_widths = write_feature_tables_block(ws2, fmt, feat, 4, include_schema_def=True)
        for ci in range(max_c + 1):
            w = max(16, min(42, col_widths.get(ci, 18)))
            if ci == 1:
                w = max(w, 26)
            elif ci == 4:
                w = max(w, 28)
            ws2.set_column(ci, ci, w)

        wb.close()
    print(f"生成完了 (個別定義書): {GL_DIR} 配下に {len(ALL_FEATURES)} ファイル")


def main():
    usage_map = build_feature_usage_map()
    build_master_guide(usage_map)
    build_individual_books()


if __name__ == "__main__":
    main()
