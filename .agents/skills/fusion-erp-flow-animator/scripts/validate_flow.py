#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Oracle Fusion ERP 26D アニメーションフローモジュール 自動検証スクリプト
単一シナリオ型（AR_RECON / AP_STD 型）およびマルチケース切替型（LA / FA / DENSAI 型）の双方に対応し、
ファイル構成・data.js 評価・参照整合性・SVG座標・貸借一致・Excel読込を検証する。

使い方:
  /Library/Frameworks/Python.framework/Versions/3.10/bin/python3 \
    .agents/skills/fusion-erp-flow-animator/scripts/validate_flow.py <対象モジュールフォルダパス>
"""

import json
import os
import shutil
import subprocess
import sys
import openpyxl


REQUIRED_FILES = ["index.html", "styles.css", "app.js", "data.js", "generate_excel.py"]
FORBIDDEN_SHEET_CHARS = set(":\\/?*[]")


def find_node_bin():
    for cand in ("/opt/homebrew/bin/node", "/usr/local/bin/node", shutil.which("node")):
        if cand and os.path.exists(cand):
            return cand
    raise RuntimeError("Node.js 実行バイナリが見つかりません。")


def load_module_data(module_dir):
    data_js = os.path.join(module_dir, "data.js")
    node_bin = find_node_bin()
    script = f"""
const d = require({json.dumps(data_js)});
const payload = {{
  AFF_SEGMENTS: d.AFF_SEGMENTS || [],
  CCID_LIST: d.CCID_LIST || [],
  DOMAINS: d.DOMAINS || [],
  TABLES: d.TABLES || [],
  RELATIONS: d.RELATIONS || [],
  mode: d.CASES ? 'multi_case' : (d.STEPS ? 'single_scenario' : 'unknown'),
  CASES: d.CASES || null,
  STEPS: d.STEPS || null,
  snapshots: {{}}
}};
if (payload.mode === 'multi_case') {{
  for (const cid of Object.keys(d.CASES)) {{
    payload.snapshots[cid] = [];
    const steps = d.CASES[cid].steps || [];
    for (let i = 0; i < steps.length; i++) {{
      const res = d.computeStateAtStep(cid, i);
      payload.snapshots[cid].push(res.state ? res.state : res);
    }}
  }}
}} else if (payload.mode === 'single_scenario') {{
  payload.snapshots['SINGLE'] = [];
  for (let i = 0; i < d.STEPS.length; i++) {{
    const res = d.computeStateAtStep(i);
    if (res.tablesState) {{
      const flat = {{}};
      for (const [tid, obj] of Object.entries(res.tablesState)) {{
        flat[tid] = (obj.rows || []).map(r => r.data ? r.data : r);
      }}
      payload.snapshots['SINGLE'].push(flat);
    }} else {{
      payload.snapshots['SINGLE'].push(res.state ? res.state : res);
    }}
  }}
}}
process.stdout.write(JSON.stringify(payload));
"""
    proc = subprocess.run([node_bin, "-e", script], capture_output=True, text=True, check=True)
    return json.loads(proc.stdout)


def normalize_domains(raw_domains):
    if isinstance(raw_domains, list):
        return {d["id"]: d for d in raw_domains}
    if isinstance(raw_domains, dict):
        return raw_domains
    return {}


def normalize_tables(raw_tables):
    if isinstance(raw_tables, list):
        out = {}
        for t in raw_tables:
            pos = t.get("pos") or {}
            out[t["id"]] = {
                "id": t["id"],
                "name": t.get("name", t["id"]),
                "domain": t.get("domain"),
                "x": t.get("x", pos.get("x")),
                "y": t.get("y", pos.get("y")),
                "w": t.get("w", pos.get("w")),
                "h": t.get("h", pos.get("h")),
            }
        return out
    if isinstance(raw_tables, dict):
        out = {}
        for tid, t in raw_tables.items():
            pos = t.get("pos") or {}
            out[tid] = {
                "id": tid,
                "name": t.get("name", tid),
                "domain": t.get("domain"),
                "x": t.get("x", pos.get("x")),
                "y": t.get("y", pos.get("y")),
                "w": t.get("w", pos.get("w")),
                "h": t.get("h", pos.get("h")),
            }
        return out
    return {}


def check_balance(rows, label, errors):
    if not rows:
        return
    dr_sum = sum((r.get("ACCOUNTED_DR") or 0) for r in rows)
    cr_sum = sum((r.get("ACCOUNTED_CR") or 0) for r in rows)
    if abs(dr_sum - cr_sum) > 1e-6:
        errors.append(f"貸借不一致 [{label}]: 借方合計={dr_sum} != 貸方合計={cr_sum}")


def validate_module(module_dir):
    module_dir = os.path.abspath(module_dir)
    errors = []
    warnings = []

    if not os.path.isdir(module_dir):
        print(f"[ERROR] ディレクトリが存在しません: {module_dir}", file=sys.stderr)
        sys.exit(1)

    # 1. 必須ファイル確認
    for fname in REQUIRED_FILES:
        fpath = os.path.join(module_dir, fname)
        if not os.path.isfile(fpath) or os.path.getsize(fpath) == 0:
            errors.append(f"必須ファイルが不足または空です: {fpath}")

    xlsx_files = [
        f for f in os.listdir(module_dir)
        if f.endswith(".xlsx") and not f.startswith("~$")
    ]
    if not xlsx_files:
        errors.append(f"Excelファイル (.xlsx) が見つかりません: {module_dir}")

    if errors:
        return errors, warnings, {}

    # 2. data.js 評価
    try:
        data = load_module_data(module_dir)
    except Exception as exc:
        errors.append(f"data.js の Node.js 評価に失敗しました: {exc}")
        return errors, warnings, {}

    mode = data["mode"]
    if mode == "unknown":
        errors.append("data.js に CASES または STEPS が定義されていません。")
        return errors, warnings, {}

    # 3. AFF 9セグメントチェック
    aff_segs = data.get("AFF_SEGMENTS", [])
    if len(aff_segs) != 9:
        errors.append(f"AFF_SEGMENTS が9セグメントではありません (件数={len(aff_segs)})")

    domains = normalize_domains(data.get("DOMAINS"))
    tables = normalize_tables(data.get("TABLES"))
    relations = data.get("RELATIONS", [])
    rel_ids = {r.get("id") for r in relations if r.get("id")}

    # 4. RELATIONS 参照整合性チェック
    for idx, rel in enumerate(relations):
        fr = rel.get("from")
        to = rel.get("to")
        if fr not in tables:
            errors.append(f"RELATIONS[{idx}] ({rel.get('id')}): from '{fr}' が TABLES に存在しません")
        if to not in tables:
            errors.append(f"RELATIONS[{idx}] ({rel.get('id')}): to '{to}' が TABLES に存在しません")

    # 5. テーブル座標・ドメイン収容・重複チェック
    seen_coords = {}
    for tid, tbl in tables.items():
        dom_id = tbl["domain"]
        if dom_id not in domains:
            errors.append(f"TABLES[{tid}]: ドメイン '{dom_id}' が DOMAINS に存在しません")
            continue
        dom = domains[dom_id]
        tx, ty, tw, th = tbl["x"], tbl["y"], tbl["w"], tbl["h"]
        if None in (tx, ty, tw, th):
            errors.append(f"TABLES[{tid}]: SVG座標 (x, y, w, h) が不足しています")
            continue
        # 完全重複チェック
        coord_key = (tx, ty, tw, th)
        if coord_key in seen_coords:
            errors.append(f"TABLES[{tid}] と TABLES[{seen_coords[coord_key]}] の座標が完全重複しています: {coord_key}")
        seen_coords[coord_key] = tid

        # ドメイン枠はみ出しチェック (許容誤差12px超で警告)
        if (
            tx < dom["x"] - 12
            or ty < dom["y"] - 12
            or tx + tw > dom["x"] + dom["w"] + 12
            or ty + th > dom["y"] + dom["h"] + 12
        ):
            warnings.append(
                f"TABLES[{tid}] ({tx},{ty},{tw},{th}) がドメイン {dom_id} ({dom['x']},{dom['y']},{dom['w']},{dom['h']}) から外れています"
            )

    # 6. ステップ参照整合性 ＆ 最終ステップ貸借一致チェック
    total_steps = 0
    if mode == "multi_case":
        for cid, cdef in data["CASES"].items():
            steps = cdef.get("steps", [])
            total_steps += len(steps)
            for s_idx, st in enumerate(steps):
                for ft in st.get("focusTables", []):
                    if ft not in tables:
                        errors.append(f"CASES[{cid}].steps[{s_idx}].focusTables: '{ft}' が TABLES に存在しません")
                for rid in st.get("activeRelIds", []):
                    if rid not in rel_ids:
                        errors.append(f"CASES[{cid}].steps[{s_idx}].activeRelIds: '{rid}' が RELATIONS に存在しません")
                for fl in st.get("flows", []):
                    if fl.get("from") not in tables or fl.get("to") not in tables:
                        errors.append(f"CASES[{cid}].steps[{s_idx}].flows: 存在しないテーブル参照 {fl}")

            snaps = data["snapshots"].get(cid, [])
            if snaps:
                last_snap = snaps[-1]
                check_balance(last_snap.get("XLA_AE_LINES", []), f"{cid}/最終XLA_AE_LINES", errors)
                check_balance(last_snap.get("GL_JE_LINES", []), f"{cid}/最終GL_JE_LINES", errors)
    else:
        steps = data["STEPS"] or []
        total_steps = len(steps)
        for s_idx, st in enumerate(steps):
            act = st.get("activeTables", {})
            for grp in ("inserted", "updated", "referenced"):
                for tid in act.get(grp, []):
                    if tid not in tables:
                        errors.append(f"STEPS[{s_idx}].activeTables.{grp}: '{tid}' が TABLES に存在しません")
            for fe in st.get("flowEdges", []):
                if fe.get("from") not in tables or fe.get("to") not in tables:
                    errors.append(f"STEPS[{s_idx}].flowEdges: 存在しないテーブル参照 {fe}")

        snaps = data["snapshots"].get("SINGLE", [])
        if snaps:
            last_snap = snaps[-1]
            check_balance(last_snap.get("XLA_AE_LINES", []), "SINGLE/最終XLA_AE_LINES", errors)
            check_balance(last_snap.get("GL_JE_LINES", []), "SINGLE/最終GL_JE_LINES", errors)

    # 7. Excel ファイル検証 (openpyxl)
    excel_info = []
    for xf in sorted(xlsx_files):
        xpath = os.path.join(module_dir, xf)
        try:
            wb = openpyxl.load_workbook(xpath, read_only=True, data_only=True)
            for sname in wb.sheetnames:
                if len(sname) > 31:
                    errors.append(f"{xf}: シート名が31文字超過 ({sname})")
                if any(ch in FORBIDDEN_SHEET_CHARS for ch in sname):
                    errors.append(f"{xf}: シート名に禁止文字 ({sname})")
            excel_info.append(f"{xf} ({len(wb.sheetnames)}シート)")
            wb.close()
        except Exception as exc:
            errors.append(f"Excel読み込み失敗 ({xpath}): {exc}")

    summary = {
        "module_dir": module_dir,
        "mode": mode,
        "tables_count": len(tables),
        "relations_count": len(relations),
        "cases_count": len(data["CASES"]) if mode == "multi_case" else 1,
        "total_steps": total_steps,
        "excel_info": excel_info,
    }
    return errors, warnings, summary


def main():
    if len(sys.argv) != 2:
        print("使い方: python3 validate_flow.py <対象モジュールフォルダパス>", file=sys.stderr)
        sys.exit(2)

    target_dir = sys.argv[1]
    errors, warnings, summary = validate_module(target_dir)

    print(f"[Fusion ERP フロー検証サマリ]")
    print(f" - 対象フォルダ: {summary.get('module_dir', target_dir)}")
    print(f" - 構成モード  : {summary.get('mode')} (ケース数={summary.get('cases_count')}, 総ステップ={summary.get('total_steps')})")
    print(f" - テーブル/ER : {summary.get('tables_count')} テーブル / {summary.get('relations_count')} リレーション")
    print(f" - Excel検証   : {', '.join(summary.get('excel_info', []))}")
    print(f" - 警告件数    : {len(warnings)} / エラー件数: {len(errors)}")

    for w in warnings:
        print(f"[WARN] {w}")
    for e in errors:
        print(f"[ERROR] {e}", file=sys.stderr)

    if errors:
        sys.exit(1)
    print("検証に合格しました！(ERRORS = 0)")


if __name__ == "__main__":
    main()
