#!/usr/bin/env python3
"""
Unit & Compliance Tests for LifeOS v3.0 Multi-Channel YouTube Analytics Engine
(youtube_analytics_brick/).

Verifies:
  1. ISO-8601 duration parsing (PT1M30S -> 90, PT45S -> 45, PT1H2M3S -> 3723, P1DT2H -> 93600)
  2. Short vs. Long-Form classification (<= 180s Short, > 180s Long_Form)
  3. Composite-key atomic upsert deduplication & chronological sorting
  4. Monetization & Scope Guard (Monetized_Flag=False never requests revenue/CPM)
  5. Formula syntax balance, Law-3 blank-safety, zero volatile row arrays, and formula-free RAW tabs
  6. Exact 12-tab LifeOS v3.0 architecture, 7-column SIGNALS_OUT, standalone MODULE_META!B11
  7. Apps Script JS syntax balance, zero duplicate functions, zero hardcoded secrets/IDs
"""

import re
import sys
import unittest
from pathlib import Path

BRICK_DIR = Path(__file__).resolve().parent
if str(BRICK_DIR) not in sys.path:
    sys.path.insert(0, str(BRICK_DIR))

from sheets_schema_and_formulas import (
    RAW_CHANNEL_DAILY_HEADERS,
    RAW_PLAYLIST_SNAPSHOT_HEADERS,
    RAW_TRAFFIC_WEEKLY_HEADERS,
    RAW_VIDEO_SNAPSHOT_HEADERS,
    SIGNALS_OUT_HEADERS,
    TAB_SPECS,
    build_all_tab_payloads,
    build_analytics_metrics_list,
    classify_video_format,
    parse_iso8601_duration,
    upsert_channel_daily_rows,
)


def check_balanced_parens(expr: str) -> bool:
    depth = 0
    in_str = False
    for ch in expr:
        if ch == '"':
            in_str = not in_str
        elif not in_str:
            if ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth < 0:
                    return False
    return depth == 0 and not in_str


def verify_js_lexer_balance(js_text: str) -> None:
    i, n, line = 0, len(js_text), 1
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    while i < n:
        ch = js_text[i]
        if ch == "\n":
            line += 1
            i += 1
            continue
        if ch == "/" and i + 1 < n and js_text[i + 1] == "/":
            while i < n and js_text[i] != "\n":
                i += 1
            continue
        if ch == "/" and i + 1 < n and js_text[i + 1] == "*":
            i += 2
            while i + 1 < n and not (js_text[i] == "*" and js_text[i + 1] == "/"):
                if js_text[i] == "\n":
                    line += 1
                i += 1
            i += 2
            continue
        if ch in ("'", '"', "`"):
            q = ch
            i += 1
            while i < n:
                if js_text[i] == "\\":
                    i += 2
                    continue
                if js_text[i] == q:
                    i += 1
                    break
                if js_text[i] == "\n":
                    line += 1
                i += 1
            continue
        if ch == "/" and i > 0:
            prev = js_text[:i].rstrip()
            if prev and prev[-1] in "(=,:[!&|?+*;{\n":
                i += 1
                in_cls = False
                while i < n:
                    if js_text[i] == "\\":
                        i += 2
                        continue
                    if js_text[i] == "[":
                        in_cls = True
                    elif js_text[i] == "]":
                        in_cls = False
                    elif js_text[i] == "/" and not in_cls:
                        i += 1
                        break
                    i += 1
                continue
        if ch in "([{":
            stack.append((ch, line))
        elif ch in ")]}":
            if not stack or stack[-1][0] != pairs[ch]:
                raise AssertionError(f"Unmatched {ch} at line {line} (stack={stack})")
            stack.pop()
        i += 1
    if stack:
        raise AssertionError(f"Unclosed brackets: {stack}")


class TestYouTubeAnalyticsEngine(unittest.TestCase):
    def test_iso8601_duration_parsing(self):
        self.assertEqual(parse_iso8601_duration("PT1M30S"), 90)
        self.assertEqual(parse_iso8601_duration("PT45S"), 45)
        self.assertEqual(parse_iso8601_duration("PT3M"), 180)
        self.assertEqual(parse_iso8601_duration("PT3M1S"), 181)
        self.assertEqual(parse_iso8601_duration("PT1H2M3S"), 3723)
        self.assertEqual(parse_iso8601_duration("P1DT2H"), 93600)
        self.assertEqual(parse_iso8601_duration(""), 0)
        self.assertEqual(parse_iso8601_duration(None), 0)
        self.assertEqual(parse_iso8601_duration("INVALID"), 0)

    def test_short_vs_long_form_classification(self):
        self.assertEqual(classify_video_format(0), "Short")
        self.assertEqual(classify_video_format(59), "Short")
        self.assertEqual(classify_video_format(180), "Short")
        self.assertEqual(classify_video_format(181), "Long_Form")
        self.assertEqual(classify_video_format(900), "Long_Form")
        self.assertEqual(classify_video_format(65, short_max_sec=60), "Long_Form")
        self.assertEqual(classify_video_format(-5), "Long_Form")

    def test_composite_key_upsert_deduplication(self):
        existing = [
            ["CANVAS_NOMAD|2026-11-29", "2026-11-29", "CANVAS_NOMAD", 100, 60],
            ["CANVAS_NOMAD|2026-11-30", "2026-11-30", "CANVAS_NOMAD", 120, 70],
            ["GILDED_AI|2026-11-30", "2026-11-30", "GILDED_AI", 50, 35],
        ]
        # 3-day rolling lookback overwrites 2026-11-30 with healed numbers & inserts 2026-12-01
        incoming = [
            ["CANVAS_NOMAD|2026-11-30", "2026-11-30", "CANVAS_NOMAD", 185, 112],
            ["CANVAS_NOMAD|2026-12-01", "2026-12-01", "CANVAS_NOMAD", 240, 150],
            ["GILDED_AI|2026-12-01", "2026-12-01", "GILDED_AI", 95, 68],
        ]
        merged = upsert_channel_daily_rows(existing, incoming)
        self.assertEqual(len(merged), 5)
        keys = [r[0] for r in merged]
        self.assertEqual(len(keys), len(set(keys)))
        # Confirm 2026-11-30 healed in place and 2026-11-29 preserved
        by_k = {r[0]: r for r in merged}
        self.assertEqual(by_k["CANVAS_NOMAD|2026-11-29"][3], 100)
        self.assertEqual(by_k["CANVAS_NOMAD|2026-11-30"][3], 185)
        self.assertEqual(by_k["CANVAS_NOMAD|2026-11-30"][4], 112)
        self.assertEqual(by_k["CANVAS_NOMAD|2026-12-01"][3], 240)
        # Chronological ordering verified
        self.assertEqual([r[1] for r in merged], sorted(r[1] for r in merged))

    def test_monetization_scope_guard(self):
        unmon_daily = build_analytics_metrics_list(monetized=False, for_video_pass=False)
        self.assertIn("views", unmon_daily)
        self.assertIn("engagedViews", unmon_daily)
        for forbidden in ("estimatedRevenue", "adRevenue", "monetizedPlaybacks", "cpm"):
            self.assertNotIn(forbidden, unmon_daily)

        mon_daily = build_analytics_metrics_list(monetized=True, for_video_pass=False)
        for req in ("estimatedRevenue", "adRevenue", "monetizedPlaybacks", "cpm"):
            self.assertIn(req, mon_daily)

        unmon_vid = build_analytics_metrics_list(monetized=False, for_video_pass=True)
        self.assertIn("engagedViews", unmon_vid)
        self.assertNotIn("estimatedRevenue", unmon_vid)
        mon_vid = build_analytics_metrics_list(monetized=True, for_video_pass=True)
        self.assertIn("estimatedRevenue", mon_vid)

    def test_16_tab_schema_and_formula_compliance(self):
        self.assertEqual(len(TAB_SPECS), 16)
        payloads = build_all_tab_payloads()
        self.assertEqual(set(payloads.keys()), {t[0] for t in TAB_SPECS})

        # Verify all 3 dedicated Studio Mirror HUDs have 9-horizon YPP matrix + SEPARATE Long-Form & Short-Form Top 10 Leaderboards
        for hud_tab in ("📊 YT_EXECUTIVE_HUD", "🧭 HUD_CANVAS_NOMAD", "🤖 HUD_GILDED_AI"):
            self.assertIn(hud_tab, payloads)
            self.assertEqual(len(payloads[hud_tab][4][0:15]), 15)
            self.assertIn("Long-Form Watch Hrs", payloads[hud_tab][4])
            self.assertIn("Short-Form Watch Hrs", payloads[hud_tab][4])
            self.assertIn("Long-Form Watch %", payloads[hud_tab][4])
            self.assertIn("TOP 10 LONG-FORM VIDEOS", str(payloads[hud_tab][27][0]))
            self.assertIn("F = 'Long_Form'", str(payloads[hud_tab][29][0]))
            self.assertIn("TOP 10 SHORT-FORM VIDEOS", str(payloads[hud_tab][40][0]))
            self.assertIn("F = 'Short'", str(payloads[hud_tab][42][0]))

        # Verify 💰 YPP_MONETIZATION_RADAR covers Tier 1 (500/3,000h/3M), Tier 2 (1,000/4,000h/10M) & Daily Pace for both channels
        ypp = payloads["💰 YPP_MONETIZATION_RADAR"]
        self.assertEqual(ypp[5][0], "CANVAS_NOMAD")
        self.assertEqual(ypp[6][0], "GILDED_AI")
        self.assertEqual(ypp[11][1], 500)
        self.assertEqual(ypp[11][5], 3000)
        self.assertEqual(ypp[11][9], 3000000)
        self.assertEqual(ypp[16][1], 1000)
        self.assertEqual(ypp[16][5], 4000)
        self.assertEqual(ypp[16][9], 10000000)
        self.assertIn("Est_Days_to_T1_(3000h)", ypp[20])
        self.assertIn("Est_Days_to_T2_(4000h)", ypp[20])

        # Verify 🧮 METRICS_ENGINE & 🌱 GROWTH_LEDGER expanded to >= 1,825 data rows (3,000 multi-channel 5-yr capacity = 3,001 incl. header)
        self.assertGreaterEqual(len(payloads["🧮 METRICS_ENGINE"]), 1826)
        self.assertEqual(len(payloads["🧮 METRICS_ENGINE"]), 3001)
        self.assertEqual(len(payloads["🌱 GROWTH_LEDGER"]), 3001)

        # Verify exact headers on RAW tabs (incl. Q:T format split) and ZERO formulas inside all 4 RAW tabs
        self.assertEqual(payloads["📥 RAW_CHANNEL_DAILY"][0], RAW_CHANNEL_DAILY_HEADERS)
        self.assertEqual(len(RAW_CHANNEL_DAILY_HEADERS), 20)
        self.assertEqual(
            RAW_CHANNEL_DAILY_HEADERS[16:20],
            ["Long_Form_Views", "Long_Form_Watch_Minutes", "Short_Form_Views", "Short_Form_Watch_Minutes"],
        )
        self.assertEqual(payloads["📥 RAW_VIDEO_SNAPSHOT"][0], RAW_VIDEO_SNAPSHOT_HEADERS)
        self.assertEqual(payloads["📥 RAW_TRAFFIC_WEEKLY"][0], RAW_TRAFFIC_WEEKLY_HEADERS)
        self.assertEqual(payloads["📥 RAW_PLAYLIST_SNAPSHOT"][0], RAW_PLAYLIST_SNAPSHOT_HEADERS)
        for raw_tab in ("📥 RAW_CHANNEL_DAILY", "📥 RAW_VIDEO_SNAPSHOT", "📥 RAW_TRAFFIC_WEEKLY", "📥 RAW_PLAYLIST_SNAPSHOT"):
            for row in payloads[raw_tab]:
                for cell in row:
                    self.assertFalse(str(cell).startswith("="), f"Formula forbidden in {raw_tab}: {cell}")

        # Verify exact 7-column SIGNALS_OUT contract and all 11 canonical signals
        sig_rows = payloads["📤 SIGNALS_OUT"]
        self.assertEqual(sig_rows[0], SIGNALS_OUT_HEADERS)
        self.assertEqual(len(sig_rows[0]), 7)
        sig_keys = [r[0] for r in sig_rows[1:]]
        self.assertEqual(sig_keys, [
            "YT_PORTFOLIO_VIEWS_7D",
            "YT_PORTFOLIO_ENGAGED_VIEWS_7D",
            "YT_PORTFOLIO_WATCH_HOURS_28D",
            "YT_PORTFOLIO_NET_SUBS_28D",
            "YT_PORTFOLIO_REVENUE_28D",
            "YT_CANVAS_NOMAD_ENGAGED_7D",
            "YT_GILDED_AI_ENGAGED_7D",
            "YT_CREATIVE_VELOCITY_XP_7D",
            "YT_ARTIFACT_XP_7D",
            "YT_BEHAVIORAL_CONSCIENTIOUSNESS",
            "YT_BLENDED_CONSCIENTIOUSNESS",
        ])

        # Verify LOOKER_YOUTUBE exposes all 27 zero-PII metric rows (incl. Artifact XP & Conscientiousness)
        self.assertEqual(len(payloads["LOOKER_YOUTUBE"]) - 1, 27)

        # Verify MODULE_META!B11 is Hub_Spreadsheet_ID and intentionally blank (standalone)
        meta_rows = payloads["🧩 MODULE_META"]
        self.assertEqual(meta_rows[10][0], "Hub_Spreadsheet_ID")
        self.assertEqual(meta_rows[10][1], "")

        # Verify CONTEXT_IN!F2 has STANDALONE_MODE guard
        ctx_f2 = payloads["📡 CONTEXT_IN"][1][5]
        self.assertIn("STANDALONE_MODE", ctx_f2)
        self.assertIn("IMPORTRANGE", ctx_f2)

        # Verify ALL formulas across all 12 tabs have balanced parens & no literal {placeholder}
        volatile_rx = re.compile(r"\b(INDIRECT|OFFSET|NOW|TODAY)\s*\(", re.I)
        for tab, rows in payloads.items():
            for ri, row in enumerate(rows, 1):
                for ci, cell in enumerate(row, 1):
                    s = str(cell)
                    if s.startswith("="):
                        self.assertTrue(check_balanced_parens(s), f"Unbalanced parens at {tab}!R{ri}C{ci}: {s}")
                        self.assertNotIn("{HAS_", s, f"Uninterpolated placeholder at {tab}!R{ri}C{ci}: {s}")
                        if tab in ("🧮 METRICS_ENGINE", "🌱 GROWTH_LEDGER"):
                            self.assertIsNone(volatile_rx.search(s), f"Volatile formula forbidden in {tab}!R{ri}C{ci}: {s}")

    def test_apps_script_syntax_and_zero_secrets(self):
        bundle = BRICK_DIR / "apps_script_yt_sync.gs"
        self.assertTrue(bundle.exists(), "apps_script_yt_sync.gs missing")
        txt = bundle.read_text(encoding="utf-8")

        # Balanced JS lexer check on bundle + all Law-2 modules
        verify_js_lexer_balance(txt)
        for mod in sorted((BRICK_DIR / "gas_modules").glob("*.gs")):
            verify_js_lexer_balance(mod.read_text(encoding="utf-8"))

        # Zero duplicate function declarations
        funcs = re.findall(r"^function\s+([A-Za-z0-9_]+)\s*\(", txt, re.M)
        self.assertEqual(len(funcs), len(set(funcs)), f"Duplicate functions in bundle: {funcs}")

        # Required entrypoints present (incl. Day-1 backfill, Sparkline Consolidation & unified metadata sync)
        for req_fn in (
            "onOpen", "authorizeChannel", "authCallback", "getAccessTokenForChannel",
            "runManualYouTubeSync", "installDailyYouTubeTrigger", "syncAllChannelPlaylists",
            "syncChannelDailyFormatSplit_", "syncChannelVideoMetadata_",
            "backfillHistoricalYouTubeData", "backfillHistoricalYouTubeDaily",
            "auditAndEnhanceYouTubeEngine", "consolidateAndUpgradeToSparklines",
        ):
            self.assertIn(req_fn, funcs)
        self.assertIn("⏪ Backfill Day-1 Historical Data", txt)
        self.assertIn("✨ Consolidate & Sparkline Upgrade", txt)
        self.assertEqual(len(RAW_VIDEO_SNAPSHOT_HEADERS), 25)
        self.assertEqual(
            RAW_VIDEO_SNAPSHOT_HEADERS[19:25],
            ["Category_ID", "Privacy_Status", "Default_Language", "Tags", "Description_Snippet", "Thumbnail_High_URL"],
        )

        # Never uses search.list (100 quota units/call)
        self.assertNotIn("youtube/v3/search", txt)
        # Zero hardcoded OAuth client secrets or refresh tokens
        self.assertNotRegex(txt, r"GOCSPX-[A-Za-z0-9_-]+")
        self.assertNotRegex(txt, r"1//[0-9A-Za-z_-]{20,}")

    def test_youtube_exports_helpers(self):
        from ingest_youtube_exports import (
            classify_export_format,
            format_seconds_label,
            infer_topic_cluster,
            parse_clock_duration,
        )
        self.assertEqual(parse_clock_duration("0:09"), 9)
        self.assertEqual(parse_clock_duration("3:28"), 208)
        self.assertEqual(parse_clock_duration("29:31:00"), 1771)
        self.assertEqual(parse_clock_duration("1:02:15"), 3735)
        self.assertEqual(parse_clock_duration("Invalid input format"), 0)
        self.assertEqual(format_seconds_label(1771), "29m 31s")
        self.assertEqual(format_seconds_label(9), "9s")
        self.assertEqual(classify_export_format(9), ("Short_Form", "Classic_Short (<=60s)"))
        self.assertEqual(classify_export_format(120), ("Short_Form", "Extended_Short (61-180s)"))
        self.assertEqual(classify_export_format(208), ("Long_Form", "Long_Form (>180s)"))
        self.assertEqual(infer_topic_cluster("🇵🇭 Jose Rizal Old Gravesite in Paco Park"), "Philippines")
        self.assertEqual(infer_topic_cluster("Exploring Pattaya's LK Metro Alley"), "Thailand")


if __name__ == "__main__":
    unittest.main(verbosity=2)
