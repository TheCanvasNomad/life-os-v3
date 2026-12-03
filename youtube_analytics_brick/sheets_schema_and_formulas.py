#!/usr/bin/env python3
"""
LifeOS v3.0 — Multi-Channel YouTube Analytics Engine (YouTube_Analytics_Engine / ID_YOUTUBE_ANALYTICS)
Google Sheets Provisioner, Dynamic Formula Architecture & Zero-Error Auditor.

Strictly obeys LifeOS v3.0 Laws 1-8:
  - 12 color-coded tabs, hideGridlines: true everywhere, 0 merged cells
  - 100% blank-safe dynamic formulas IF(ISBLANK(...), "", ...) / IFERROR(..., "")
  - Zero volatile functions (INDIRECT/OFFSET/NOW/TODAY) inside row arrays
  - Zero formulas inside Layer-1 raw tabs (📥 RAW_CHANNEL_DAILY, 📥 RAW_VIDEO_SNAPSHOT, 📥 RAW_TRAFFIC_WEEKLY)
  - Standalone-ready outside live Hub (MODULE_META!B11 intentionally blank until plug-and-play wiring)
  - Strict zero-PII / zero-raw-prose boundary on LOOKER_YOUTUBE & 📤 SIGNALS_OUT
"""

import argparse
import json
import os
import re
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

ERRORS = {"#REF!", "#DIV/0!", "#N/A", "#ERROR!", "#VALUE!", "#NAME?"}

# Exact 13 color-coded tabs in canonical LifeOS v3.0 order
TAB_SPECS = [
    ("📊 YT_EXECUTIVE_HUD",     "#F59E0B", 45,   14, 2),
    ("🧮 METRICS_ENGINE",       "#8B5CF6", 505,  18, 1),
    ("🌱 GROWTH_LEDGER",        "#10B981", 505,  16, 1),
    ("📥 RAW_CHANNEL_DAILY",    "#EF4444", 505,  18, 1),
    ("📥 RAW_VIDEO_SNAPSHOT",   "#EF4444", 2000, 21, 1),
    ("📥 RAW_TRAFFIC_WEEKLY",   "#EF4444", 505,  10, 1),
    ("📥 RAW_PLAYLIST_SNAPSHOT","#EF4444", 505,  10, 1),
    ("LOOKER_YOUTUBE",          "#06B6D4", 60,   10, 1),
    ("⚙️ CHANNEL_REGISTRY",     "#3B82F6", 20,   12, 1),
    ("🎛️ PARAM_CONFIG_HUB",     "#3B82F6", 30,   6,  1),
    ("🧩 MODULE_META",          "#3B82F6", 20,   5,  1),
    ("📡 CONTEXT_IN",           "#3B82F6", 20,   8,  1),
    ("📤 SIGNALS_OUT",          "#3B82F6", 25,   9,  1),
]

RAW_PLAYLIST_SNAPSHOT_HEADERS = [
    "Playlist_ID", "Channel_Key", "Playlist_Title", "Created_Date",
    "Item_Count", "Privacy_Status", "Last_Updated_UTC",
]

RAW_CHANNEL_DAILY_HEADERS = [
    "Composite_Key", "Date", "Channel_Key", "Views", "Engaged_Views",
    "Watch_Minutes", "Likes", "Comments", "Shares", "Subs_Gained",
    "Subs_Lost", "Videos_Published", "Estimated_Revenue", "Ad_Revenue",
    "Monetized_Playbacks", "Ad_Impressions",
]

RAW_VIDEO_SNAPSHOT_HEADERS = [
    "Video_ID", "Channel_Key", "Title", "Published_At", "Duration_Sec",
    "Format_Type", "Lifetime_Views", "Lifetime_Engaged_Views",
    "Lifetime_Watch_Minutes", "Likes", "Comments", "Shares", "Subs_Gained",
    "Card_Clicks", "Card_Impressions", "End_Screen_Clicks",
    "End_Screen_Impressions", "Estimated_Revenue", "Last_Updated_UTC",
]

RAW_TRAFFIC_WEEKLY_HEADERS = [
    "Composite_Key", "Week_Start", "Channel_Key", "Traffic_Source",
    "Views", "Engaged_Views", "Watch_Minutes",
]

METRICS_ENGINE_HEADERS = [
    "Composite_Key", "Date", "Channel_Key", "Views", "Engaged_Views",
    "Watch_Minutes", "Watch_Hours", "Avg_View_Duration_Sec",
    "Engaged_View_Ratio", "Net_Subs_Delta", "Engagement_Rate",
    "Playback_CPM", "RPM", "Rolling_7d_Views", "Rolling_28d_Views",
    "Rolling_7d_Watch_Hours", "Momentum_Index_7d_vs_28d",
]

GROWTH_LEDGER_HEADERS = [
    "Date", "Channel_Key", "Pillar_Tag",
    "Long_Form_Count", "Shorts_Count", "Playlists_Created", "Other_Artifacts",
    "Artifact_XP", "Traction_XP", "Total_Earned_XP", "Cumulative_XP",
    "Behavioral_Conscientiousness_0_100", "Blended_Conscientiousness_0_100",
    "Execution_Tier_Badge",
]

CHANNEL_REGISTRY_HEADERS = [
    "Channel_Key", "Channel_Name", "Channel_Handle", "Channel_ID",
    "Pillar_Tag", "OAuth_Property_Key", "Monetized_Flag", "Sync_Status",
    "Last_Sync_UTC", "Total_Videos_Indexed",
]

SIGNALS_OUT_HEADERS = [
    "Signal_Key", "Source_Brick", "Raw_Value", "Normalized_Score_0_100",
    "State_Tag", "TTL_Hours", "Last_Updated_UTC",
]

LOOKER_HEADERS = [
    "Record_Type", "Channel_Key", "Metric_Key", "Label",
    "Value_Numeric", "Value_Text", "Share_Pct", "Status_Tag", "Last_Updated_UTC",
]

ENGINE_ROWS_MAX = 366  # 1+ year of multi-channel daily rows without bloat


# ==============================================================================
# PURE TESTABLE HELPERS (SHARED LOGIC MIRRORED IN apps_script_yt_sync.gs)
# ==============================================================================
def parse_iso8601_duration(iso_str: Optional[str]) -> int:
    """Parse YouTube ISO-8601 duration (e.g., PT1M30S, PT1H2M3S, P1DT2H) into seconds."""
    if not iso_str or not isinstance(iso_str, str):
        return 0
    m = re.fullmatch(
        r"P(?:(?P<days>\d+)D)?(?:T(?:(?P<hours>\d+)H)?(?:(?P<minutes>\d+)M)?(?:(?P<seconds>\d+)S)?)?",
        iso_str.strip().upper(),
    )
    if not m or not any(m.groupdict().values()):
        return 0
    days = int(m.group("days") or 0)
    hours = int(m.group("hours") or 0)
    minutes = int(m.group("minutes") or 0)
    seconds = int(m.group("seconds") or 0)
    return days * 86400 + hours * 3600 + minutes * 60 + seconds


def classify_video_format(duration_sec: int, short_max_sec: int = 180) -> str:
    """Classify video format: 'Short' if duration <= short_max_sec else 'Long_Form'."""
    if duration_sec is None or duration_sec < 0:
        return "Long_Form"
    return "Short" if duration_sec <= short_max_sec else "Long_Form"


def upsert_channel_daily_rows(
    existing_rows: List[List[object]],
    incoming_rows: List[List[object]],
) -> List[List[object]]:
    """
    Deterministic atomic upsert keyed by Composite_Key (Column 0: Channel_Key|YYYY-MM-DD).
    Updates matching keys in place and appends new keys sorted chronologically by Date then Channel_Key.
    """
    by_key: Dict[str, List[object]] = {}
    for row in existing_rows:
        if row and str(row[0]).strip():
            by_key[str(row[0]).strip()] = list(row)
    for row in incoming_rows:
        if row and str(row[0]).strip():
            by_key[str(row[0]).strip()] = list(row)
    # Sort by Date (col 1) ascending, then Channel_Key (col 2) ascending
    return sorted(by_key.values(), key=lambda r: (str(r[1]) if len(r) > 1 else "", str(r[2]) if len(r) > 2 else ""))


def build_analytics_metrics_list(monetized: bool, for_video_pass: bool = False) -> List[str]:
    """
    Monetization & Scope Guard: never request revenue/CPM metrics when Monetized_Flag is False,
    preventing 403 Forbidden errors on unmonetized channels.
    """
    if for_video_pass:
        base = [
            "views", "engagedViews", "estimatedMinutesWatched", "subscribersGained",
            "cardClicks", "cardImpressions", "endScreenClicks", "endScreenImpressions",
        ]
        if monetized:
            base.append("estimatedRevenue")
        return base

    base = [
        "views", "engagedViews", "estimatedMinutesWatched", "likes",
        "comments", "shares", "subscribersGained", "subscribersLost",
    ]
    if monetized:
        base.extend(["estimatedRevenue", "adRevenue", "monetizedPlaybacks", "cpm"])
    return base


# ==============================================================================
# FORMULA & TAB PAYLOAD BUILDERS (100% BLANK-SAFE, ZERO VOLATILE ROW ARRAYS)
# ==============================================================================
def build_all_tab_payloads(hud_gid: int = 0) -> Dict[str, List[List[object]]]:
    """Build all 12 tab data grids (pure atomic headers for RAW tabs, dynamic formulas for analytical tabs)."""
    # 1. ⚙️ CHANNEL_REGISTRY
    channel_registry = [
        CHANNEL_REGISTRY_HEADERS,
        [
            "CANVAS_NOMAD", "The Canvas Nomad", "@TheCanvasNomad", "",
            "P4_Creative_Brand", "YT_REFRESH_CANVAS_NOMAD", False,
            "AWAITING_OAUTH", "",
            '=IF(ISBLANK(A2),"",COUNTIF(\'📥 RAW_VIDEO_SNAPSHOT\'!$B$2:$B$2000,A2))',
        ],
        [
            "GILDED_AI", "The Gilded AI", "@TheGildedAI", "",
            "P4_Creative_Brand", "YT_REFRESH_GILDED_AI", False,
            "AWAITING_OAUTH", "",
            '=IF(ISBLANK(A3),"",COUNTIF(\'📥 RAW_VIDEO_SNAPSHOT\'!$B$2:$B$2000,A3))',
        ],
    ]

    # 2. 🎛️ PARAM_CONFIG_HUB (Maritime_Hitch_Mode stays at B10; Artifact XP & Conscientiousness in B11:B17)
    param_config = [
        ["Parameter_Key", "Value", "Unit_Or_Type", "Description"],
        ["Upsert_Lookback_Days", 3, "Days", "Rolling daily lookback window (today-3..today-1) to auto-heal 48h YT reporting lag"],
        ["Daily_Trigger_Hour", 4, "Hour (0-23)", "Scheduled daily Apps Script sync hour (local script timezone)"],
        ["Analytics_Top_Videos_Limit", 50, "Videos", "Pass B YouTube Analytics API v2 video cap (prevents 6-min timeout)"],
        ["XP_Per_1000_Engaged_Views", 15, "XP", "Traction XP earned per 1,000 engaged views"],
        ["XP_Per_Watch_Hour", 5, "XP", "Traction XP earned per watch hour"],
        ["XP_Per_Net_Sub", 2, "XP", "Traction XP earned per net subscriber gained (floored at 0)"],
        ["XP_Per_Video_Published", 25, "XP", "Legacy generic video XP reference (superseded by Long-Form / Short split)"],
        ["Short_Max_Duration_Sec", 180, "Seconds", "Maximum duration classified as Short (<= 180s = Short, > 180s = Long_Form)"],
        ["Maritime_Hitch_Mode", False, "Boolean", "When TRUE, offshore hitches never trigger inactivity penalties on GROWTH_LEDGER"],
        ["XP_Per_Long_Form_Video", 40, "XP", "Artifact XP awarded for each Long-Form video published (>180s)"],
        ["XP_Per_Short_Video", 15, "XP", "Artifact XP awarded for each YouTube Short published (<=180s)"],
        ["XP_Per_Playlist", 20, "XP", "Artifact XP awarded for each Playlist created or curated"],
        ["XP_Per_Channel_Artifact", 10, "XP", "Artifact XP awarded for other logged channel artifacts (posts/chapters)"],
        ["Trait_Conscientiousness_Baseline", 56.2, "Score (0-100)", "Periodic psychometric trait baseline (0-100 scale)"],
        ["Behavioral_Conscientiousness_Weight", 0.60, "Weight (0-1)", "Blend weight given to real-world artifact execution (0.00-1.00)"],
        ["Weekly_Artifact_Target_Points", 100, "XP / 7d", "7-day Artifact XP benchmark equal to 100/100 Behavioral Conscientiousness"],
    ]

    # 3. 🧩 MODULE_META (Hub_Spreadsheet_ID in EXACT cell B11 — blank while standalone!)
    module_meta = [
        ["Field", "Value", "Notes"],
        ["Module_ID", "ID_YOUTUBE_ANALYTICS", "Canonical LifeOS v3.0 standalone YouTube Analytics Lego Brick"],
        ["Brick_Name", "YouTube_Analytics_Engine", "Multi-Channel YouTube Analytics Engine (The Canvas Nomad + The Gilded AI)"],
        ["Version", "1.1.0", "Two-tier quota-safe ingestion + Artifact XP + Behavioral Conscientiousness blend"],
        ["Domain_Pillar", "P4_Creative_Brand / P2_Wealth", "Creative velocity, audience retention, artifact execution & monetization telemetry"],
        ["Cadence", "Daily_0400_UTC", "Daily 04:00 trigger with 3-day rolling upsert lookback + playlist sync"],
        ["Relay_Status", "STANDALONE_READY", "Plug-and-play ready; populate B11 to connect to LifeOS_feed_hub"],
        ["Looker_Export_Tab", "LOOKER_YOUTUBE", "Flat, unmerged, strictly zero-PII BI export"],
        ["Signals_Published", "YT_PORTFOLIO_VIEWS_7D, YT_PORTFOLIO_ENGAGED_VIEWS_7D, YT_PORTFOLIO_WATCH_HOURS_28D, YT_PORTFOLIO_NET_SUBS_28D, YT_PORTFOLIO_REVENUE_28D, YT_CANVAS_NOMAD_ENGAGED_7D, YT_GILDED_AI_ENGAGED_7D, YT_CREATIVE_VELOCITY_XP_7D, YT_ARTIFACT_XP_7D, YT_BEHAVIORAL_CONSCIENTIOUSNESS, YT_BLENDED_CONSCIENTIOUSNESS", "11 strictly zero-PII signals exported via 📤 SIGNALS_OUT"],
        ["Privacy_Boundary", "STRICT_ZERO_PII", "Numeric KPIs, channel keys, format splits, Artifact XP & Conscientiousness only — zero secrets or prose"],
        ["Hub_Spreadsheet_ID", "", "Leave blank while standalone; paste LifeOS_feed_hub ID here to activate 📡 CONTEXT_IN"],
        ["OAuth_Storage", "ScriptProperties Only", "YT_CLIENT_ID, YT_CLIENT_SECRET & YT_REFRESH_<CHANNEL_KEY> stored strictly in ScriptProperties"],
    ]

    # 4. 📡 CONTEXT_IN (F2 unwrapped Hub_Auth_Trigger — STANDALONE_MODE when B11 is blank)
    ctx_signals = [
        "DAILY_ENERGY",
        "ACUTE_STRESS",
        "BIO_READINESS_SCORE",
        "ACTIVE_OPERATIONAL_PHASE",
    ]
    context_in = [["Signal_Key", "Upstream_Raw_Summary", "Upstream_Score_0_100", "State_Tag", "Freshness_Status", "Hub_Auth_Trigger"]]
    for idx, sig in enumerate(ctx_signals):
        r = 2 + idx
        f_col = (
            '=IF(ISBLANK(\'🧩 MODULE_META\'!$B$11),"STANDALONE_MODE",IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!A1"))'
            if r == 2 else
            '=IF(ISBLANK(\'🧩 MODULE_META\'!$B$11),"STANDALONE_MODE",IF(ISERROR($F$2),"CLICK ALLOW ACCESS IN F2","AUTHORIZED"))'
        )
        context_in.append([
            sig,
            f'=IF(OR(ISBLANK($A{r}),ISBLANK(\'🧩 MODULE_META\'!$B$11),ISERROR($F$2)),"",IFERROR(XLOOKUP($A{r},IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$A$2:$A$350"),IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$E$2:$E$350"),""),""))',
            f'=IF(OR(ISBLANK($A{r}),ISBLANK(\'🧩 MODULE_META\'!$B$11),ISERROR($F$2)),"",IFERROR(LET(v_n,XLOOKUP($A{r},IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$A$2:$A$350"),IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$F$2:$F$350"),""),IF(v_n="","",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(VALUE(v_n),"")))),""))',
            f'=IF(OR(ISBLANK($A{r}),ISBLANK(\'🧩 MODULE_META\'!$B$11),ISERROR($F$2)),"STANDALONE",IFERROR(XLOOKUP($A{r},IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$A$2:$A$350"),IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$G$2:$G$350"),"UNLOGGED"),""))',
            f'=IF(ISBLANK($A{r}),"",IF(ISBLANK(\'🧩 MODULE_META\'!$B$11),"STANDALONE",IF(ISERROR($F$2),"AWAITING_AUTH",IFERROR(XLOOKUP($A{r},IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$A$2:$A$350"),IMPORTRANGE(\'🧩 MODULE_META\'!$B$11,"SIGNAL_BUS!$J$2:$J$350"),"STALE"),"AWAITING_AUTH"))))',
            f_col,
        ])

    # 5. 🧮 METRICS_ENGINE (Row-by-row mirror of 📥 RAW_CHANNEL_DAILY — 100% blank-safe, ZERO volatile functions!)
    R = "'📥 RAW_CHANNEL_DAILY'"
    metrics_engine = [METRICS_ENGINE_HEADERS]
    for r in range(2, ENGINE_ROWS_MAX + 1):
        metrics_engine.append([
            f'=IF(ISBLANK({R}!A{r}),"",{R}!A{r})',
            f'=IF(ISBLANK({R}!A{r}),"",{R}!B{r})',
            f'=IF(ISBLANK({R}!A{r}),"",{R}!C{r})',
            f'=IF(ISBLANK({R}!A{r}),"",{R}!D{r})',
            f'=IF(ISBLANK({R}!A{r}),"",{R}!E{r})',
            f'=IF(ISBLANK({R}!A{r}),"",{R}!F{r})',
            # G: Watch_Hours
            f'=IF(ISBLANK(A{r}),"",IFERROR(ROUND(F{r}/60,2),""))',
            # H: Avg_View_Duration_Sec
            f'=IF(ISBLANK(A{r}),"",IFERROR(IF(D{r}=0,"",ROUND((F{r}*60)/D{r},1)),""))',
            # I: Engaged_View_Ratio
            f'=IF(ISBLANK(A{r}),"",IFERROR(IF(D{r}=0,"",ROUND(E{r}/D{r},4)),""))',
            # J: Net_Subs_Delta
            f'=IF(ISBLANK(A{r}),"",IFERROR({R}!J{r}-{R}!K{r},""))',
            # K: Engagement_Rate ((Likes+Comments+Shares)/Views)
            f'=IF(ISBLANK(A{r}),"",IFERROR(IF(D{r}=0,"",ROUND(({R}!G{r}+{R}!H{r}+{R}!I{r})/D{r},4)),""))',
            # L: Playback_CPM (Ad_Revenue / Monetized_Playbacks * 1000)
            f'=IF(ISBLANK(A{r}),"",IFERROR(IF(OR(ISBLANK({R}!O{r}),{R}!O{r}=0),"",ROUND(({R}!N{r}/{R}!O{r})*1000,2)),""))',
            # M: RPM (Estimated_Revenue / Views * 1000)
            f'=IF(ISBLANK(A{r}),"",IFERROR(IF(OR(ISBLANK({R}!M{r}),D{r}=0),"",ROUND(({R}!M{r}/D{r})*1000,2)),""))',
            # N: Rolling_7d_Views (non-volatile SUMIFS per channel)
            f'=IF(ISBLANK(A{r}),"",SUMIFS($D$2:$D${ENGINE_ROWS_MAX},$C$2:$C${ENGINE_ROWS_MAX},$C{r},$B$2:$B${ENGINE_ROWS_MAX},">="&($B{r}-6),$B$2:$B${ENGINE_ROWS_MAX},"<="&$B{r}))',
            # O: Rolling_28d_Views (non-volatile SUMIFS per channel)
            f'=IF(ISBLANK(A{r}),"",SUMIFS($D$2:$D${ENGINE_ROWS_MAX},$C$2:$C${ENGINE_ROWS_MAX},$C{r},$B$2:$B${ENGINE_ROWS_MAX},">="&($B{r}-27),$B$2:$B${ENGINE_ROWS_MAX},"<="&$B{r}))',
            # P: Rolling_7d_Watch_Hours (non-volatile SUMIFS per channel)
            f'=IF(ISBLANK(A{r}),"",ROUND(SUMIFS($G$2:$G${ENGINE_ROWS_MAX},$C$2:$C${ENGINE_ROWS_MAX},$C{r},$B$2:$B${ENGINE_ROWS_MAX},">="&($B{r}-6),$B$2:$B${ENGINE_ROWS_MAX},"<="&$B{r}),2))',
            # Q: Momentum_Index_7d_vs_28d ((7d/7) / (28d/28))
            f'=IF(ISBLANK(A{r}),"",IFERROR(IF(O{r}=0,"",ROUND((N{r}/7)/(O{r}/28),2)),""))',
        ])

    # 6. 🌱 GROWTH_LEDGER (Artifact XP + Traction XP + Behavioral & Blended Conscientiousness; Maritime_Hitch_Mode protected!)
    M = "'🧮 METRICS_ENGINE'"
    P = "'🎛️ PARAM_CONFIG_HUB'"
    C = "'⚙️ CHANNEL_REGISTRY'"
    V = "'📥 RAW_VIDEO_SNAPSHOT'"
    PL = "'📥 RAW_PLAYLIST_SNAPSHOT'"
    growth_ledger = [GROWTH_LEDGER_HEADERS]
    for r in range(2, ENGINE_ROWS_MAX + 1):
        # Per-channel 7-day rolling Artifact XP (non-volatile SUMIFS — never mixes channels!)
        r7_art = f'SUMIFS($H$2:$H${ENGINE_ROWS_MAX},$B$2:$B${ENGINE_ROWS_MAX},B{r},$A$2:$A${ENGINE_ROWS_MAX},">="&(A{r}-6),$A$2:$A${ENGINE_ROWS_MAX},"<="&A{r})'
        growth_ledger.append([
            f'=IF(ISBLANK({M}!A{r}),"",{M}!B{r})',
            f'=IF(ISBLANK({M}!A{r}),"",{M}!C{r})',
            f'=IF(ISBLANK(B{r}),"",IFERROR(XLOOKUP(B{r},{C}!$A$2:$A$20,{C}!$E$2:$E$20,"P4_Creative_Brand"),"P4_Creative_Brand"))',
            # D: Long_Form_Count (>180s published on Date & Channel)
            f'=IF(ISBLANK(A{r}),"",COUNTIFS({V}!$B$2:$B$2000,B{r},{V}!$D$2:$D$2000,A{r},{V}!$F$2:$F$2000,"Long_Form"))',
            # E: Shorts_Count (<=180s published on Date & Channel)
            f'=IF(ISBLANK(A{r}),"",COUNTIFS({V}!$B$2:$B$2000,B{r},{V}!$D$2:$D$2000,A{r},{V}!$F$2:$F$2000,"Short"))',
            # F: Playlists_Created (on Date & Channel)
            f'=IF(ISBLANK(A{r}),"",COUNTIFS({PL}!$B$2:$B$500,B{r},{PL}!$D$2:$D$500,A{r}))',
            # G: Other_Artifacts (0 when active row; user-overridable for posts/chapters)
            f'=IF(ISBLANK(A{r}),"",0)',
            # H: Artifact_XP (Long*B11 + Short*B12 + Playlists*B13 + Other*B14)
            f'=IF(ISBLANK(A{r}),"",ROUND((D{r}*{P}!$B$11)+(E{r}*{P}!$B$12)+(F{r}*{P}!$B$13)+(G{r}*{P}!$B$14),1))',
            # I: Traction_XP ((Engaged_Views/1000)*B5 + Watch_Hours*B6 + MAX(0,Net_Subs)*B7)
            f'=IF(ISBLANK(A{r}),"",IFERROR(ROUND(({M}!E{r}/1000)*{P}!$B$5+{M}!G{r}*{P}!$B$6+MAX(0,{M}!J{r})*{P}!$B$7,1),0))',
            # J: Total_Earned_XP
            f'=IF(ISBLANK(A{r}),"",ROUND(H{r}+I{r},1))',
            # K: Cumulative_XP (non-volatile per-channel running sum)
            f'=IF(ISBLANK(A{r}),"",ROUND(SUMIFS($J$2:J{r},$B$2:B{r},B{r}),1))',
            # L: Behavioral_Conscientiousness_0_100 (7-day channel Artifact XP vs B17 target, floored 50, Hitch-protected!)
            f'=IF(ISBLANK(A{r}),"",IF(AND({P}!$B$10=TRUE,H{r}=0),{P}!$B$15,IFERROR(ROUND(MIN(100,MAX(50,({r7_art}/{P}!$B$17)*100)),1),50)))',
            # M: Blended_Conscientiousness_0_100 = ((1-w)*Trait_Baseline) + (w*Behavioral_C)
            f'=IF(ISBLANK(A{r}),"",ROUND(((1-{P}!$B$16)*{P}!$B$15)+({P}!$B$16*L{r}),1))',
            # N: Execution_Tier_Badge (honors Maritime_Hitch_Mode in PARAM_CONFIG_HUB!$B$10!)
            f'=IF(ISBLANK(A{r}),"",IF(AND({P}!$B$10=TRUE,J{r}=0),"⚓ OFFSHORE_HITCH_PROTECTED",IF(L{r}>=85,"HIGH_OUTPUT_BUILDER",IF(L{r}>=70,"CONSISTENT_SHIPPER","ACTIVE_CALIBRATION"))))',
        ])

    # Helper expressions for latest synced date anchor (avoids volatile TODAY() inside row math!)
    # Uses MAX('📥 RAW_CHANNEL_DAILY'!$B$2:$B$366) so 7d/28d/90d rollups always anchor to latest ingested date!
    MAX_DT = f"MAX({R}!$B$2:$B${ENGINE_ROWS_MAX})"
    HAS_DATA = f"(COUNTA({R}!$A$2:$A${ENGINE_ROWS_MAX})>0)"
    RAW_N = f"COUNTA({R}!$A$2:$A${ENGINE_ROWS_MAX})"
    LAST_SYNC_TS = f'=IF({HAS_DATA},TEXT({MAX_DT},"yyyy-mm-dd"),"")'

    def sum_win(col_let, days, ch_key=None):
        tab = R if col_let in ("D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P") else M
        if days is None:
            if ch_key:
                return f'SUMIFS({tab}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{tab}!$C$2:$C${ENGINE_ROWS_MAX},"{ch_key}")'
            return f'SUM({tab}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX})'
        if ch_key:
            return f'SUMIFS({tab}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{tab}!$C$2:$C${ENGINE_ROWS_MAX},"{ch_key}",{tab}!$B$2:$B${ENGINE_ROWS_MAX},">="&({MAX_DT}-{days-1}))'
        return f'SUMIFS({tab}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{tab}!$B$2:$B${ENGINE_ROWS_MAX},">="&({MAX_DT}-{days-1}))'

    G = "'🌱 GROWTH_LEDGER'"
    def xp_win(days, ch_key=None, col_let="J"):
        if ch_key:
            return f'SUMIFS({G}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{G}!$B$2:$B${ENGINE_ROWS_MAX},"{ch_key}",{G}!$A$2:$A${ENGINE_ROWS_MAX},">="&({MAX_DT}-{days-1}))'
        return f'SUMIFS({G}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{G}!$A$2:$A${ENGINE_ROWS_MAX},">="&({MAX_DT}-{days-1}))'

    LATEST_BEH_C = f'INDEX({G}!$L$2:$L${ENGINE_ROWS_MAX},{RAW_N})'
    LATEST_BLEND_C = f'INDEX({G}!$M$2:$M${ENGINE_ROWS_MAX},{RAW_N})'

    # 7. 📤 SIGNALS_OUT (Exact 7-column SIGNAL_BUS Contract)
    signals_out = [
        SIGNALS_OUT_HEADERS,
        [
            "YT_PORTFOLIO_VIEWS_7D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({sum_win("D",7)},"#,##0")&" Views (7d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,{sum_win("D",7)}/10000*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({sum_win("D",7)}>=5000,"SURGING",IF({sum_win("D",7)}>0,"ACTIVE","QUIET")))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_PORTFOLIO_ENGAGED_VIEWS_7D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({sum_win("E",7)},"#,##0")&" Engaged Views (7d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,{sum_win("E",7)}/5000*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({sum_win("E",7)}>=2500,"HIGH_ENGAGEMENT",IF({sum_win("E",7)}>0,"STEADY","QUIET")))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_PORTFOLIO_WATCH_HOURS_28D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT(ROUND({sum_win("F",28)}/60,1),"#,##0.0")&" Watch Hours (28d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,({sum_win("F",28)}/60)/400*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF(({sum_win("F",28)}/60)>=200,"STRONG_RETENTION",IF({sum_win("F",28)}>0,"BUILDING","QUIET")))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_PORTFOLIO_NET_SUBS_28D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({sum_win("J",28)}-{sum_win("K",28)},"#,##0")&" Net Subs (28d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,MAX(0,({sum_win("J",28)}-{sum_win("K",28)})/100*100)),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF(({sum_win("J",28)}-{sum_win("K",28)})>=50,"COMPOUNDING",IF(({sum_win("J",28)}-{sum_win("K",28)})>0,"GROWING","FLAT")))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_PORTFOLIO_REVENUE_28D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync","$"&TEXT({sum_win("M",28)},"#,##0.00")&" Est. Rev (28d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,{sum_win("M",28)}/1000*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({sum_win("M",28)}>0,"MONETIZED_ACTIVE","PRE_MONETIZATION"))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_CANVAS_NOMAD_ENGAGED_7D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({sum_win("E",7,"CANVAS_NOMAD")},"#,##0")&" Engaged Views (7d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,{sum_win("E",7,"CANVAS_NOMAD")}/3000*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({sum_win("E",7,"CANVAS_NOMAD")}>0,"ACTIVE","QUIET"))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_GILDED_AI_ENGAGED_7D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({sum_win("E",7,"GILDED_AI")},"#,##0")&" Engaged Views (7d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,{sum_win("E",7,"GILDED_AI")}/3000*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({sum_win("E",7,"GILDED_AI")}>0,"ACTIVE","QUIET"))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_CREATIVE_VELOCITY_XP_7D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({xp_win(7)},"#,##0")&" Creative XP (7d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,{xp_win(7)}/350*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({P}!$B$10=TRUE,"HITCH_PROTECTED",IF({xp_win(7)}>=200,"HIGH_VELOCITY",IF({xp_win(7)}>0,"STEADY","IDLE"))))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_ARTIFACT_XP_7D", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({xp_win(7,None,"H")},"#,##0.0")&" Artifact XP (7d)")',
            f'=IF(NOT({HAS_DATA}),"",ROUND(MIN(100,({xp_win(7,None,"H")}/{P}!$B$17)*100),1))',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({xp_win(7,None,"H")}>={P}!$B$17,"SURGING_OUTPUT","ACTIVE_BUILD"))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_BEHAVIORAL_CONSCIENTIOUSNESS", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({LATEST_BEH_C},"0.0")&" / 100 Behavioral C")',
            f'=IF(NOT({HAS_DATA}),"",{LATEST_BEH_C})',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({LATEST_BEH_C}>=85,"HIGH_OUTPUT_BUILDER",IF({LATEST_BEH_C}>=70,"CONSISTENT_SHIPPER","ACTIVE_CALIBRATION")))',
            24, LAST_SYNC_TS,
        ],
        [
            "YT_BLENDED_CONSCIENTIOUSNESS", "YouTube_Analytics_Engine",
            f'=IF(NOT({HAS_DATA}),"Awaiting OAuth Sync",TEXT({LATEST_BLEND_C},"0.0")&" / 100 Blended C")',
            f'=IF(NOT({HAS_DATA}),"",{LATEST_BLEND_C})',
            f'=IF(NOT({HAS_DATA}),"UNLOGGED",IF({LATEST_BLEND_C}>=75,"ELEVATED_EXECUTION","CALIBRATED"))',
            24, LAST_SYNC_TS,
        ],
    ]

    # 8. LOOKER_YOUTUBE (Flat, unmerged, strictly zero-PII export)
    T = "'📥 RAW_TRAFFIC_WEEKLY'"
    HAS_VID = f"(COUNTA({V}!$A$2:$A$2000)>0)"
    HAS_TRF = f"(COUNTA({T}!$A$2:$A$500)>0)"
    HAS_PL = f"(COUNTA({PL}!$A$2:$A$500)>0)"

    looker_youtube = [
        LOOKER_HEADERS,
        # Channel Comparison (28d Engaged Views & Watch Hours)
        ["CHANNEL_KPI_28D", "PORTFOLIO",    "VIEWS_28D",         "Portfolio Views (28d)",             f'=IF(NOT({HAS_DATA}),"",{sum_win("D",28)})',                  "=IF(NOT(ISNUMBER(E2)),\"UNLOGGED\",TEXT(E2,\"#,##0\"))", 100.0, f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_KPI_28D", "PORTFOLIO",    "ENGAGED_VIEWS_28D", "Portfolio Engaged Views (28d)",     f'=IF(NOT({HAS_DATA}),"",{sum_win("E",28)})',                  "=IF(NOT(ISNUMBER(E3)),\"UNLOGGED\",TEXT(E3,\"#,##0\"))", 100.0, f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_KPI_28D", "PORTFOLIO",    "WATCH_HOURS_28D",   "Portfolio Watch Hours (28d)",       f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",28)}/60,2))',      "=IF(NOT(ISNUMBER(E4)),\"UNLOGGED\",TEXT(E4,\"#,##0.0\")&\"h\")", 100.0, f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_KPI_28D", "PORTFOLIO",    "NET_SUBS_28D",      "Portfolio Net Subscribers (28d)",   f'=IF(NOT({HAS_DATA}),"",{sum_win("J",28)}-{sum_win("K",28)})',"=IF(NOT(ISNUMBER(E5)),\"UNLOGGED\",TEXT(E5,\"#,##0\"))", "",    f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_KPI_28D", "PORTFOLIO",    "EST_REVENUE_28D",   "Portfolio Est. Revenue USD (28d)",  f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",28)},2))',         "=IF(NOT(ISNUMBER(E6)),\"UNLOGGED\",\"$\"&TEXT(E6,\"#,##0.00\"))", "", f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_SPLIT",   "CANVAS_NOMAD", "ENGAGED_VIEWS_28D", "The Canvas Nomad Engaged Views (28d)", f'=IF(NOT({HAS_DATA}),"",{sum_win("E",28,"CANVAS_NOMAD")})', "=IF(NOT(ISNUMBER(E7)),\"UNLOGGED\",TEXT(E7,\"#,##0\"))", '=IF(OR(NOT(ISNUMBER(E3)),E3=0,NOT(ISNUMBER(E7))),"",ROUND(E7/E3*100,1))', f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_SPLIT",   "GILDED_AI",    "ENGAGED_VIEWS_28D", "The Gilded AI Engaged Views (28d)", f'=IF(NOT({HAS_DATA}),"",{sum_win("E",28,"GILDED_AI")})',      "=IF(NOT(ISNUMBER(E8)),\"UNLOGGED\",TEXT(E8,\"#,##0\"))", '=IF(OR(NOT(ISNUMBER(E3)),E3=0,NOT(ISNUMBER(E8))),"",ROUND(E8/E3*100,1))', f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_SPLIT",   "CANVAS_NOMAD", "WATCH_HOURS_28D",   "The Canvas Nomad Watch Hours (28d)",f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",28,"CANVAS_NOMAD")}/60,2))', "=IF(NOT(ISNUMBER(E9)),\"UNLOGGED\",TEXT(E9,\"#,##0.0\")&\"h\")", '=IF(OR(NOT(ISNUMBER(E4)),E4=0,NOT(ISNUMBER(E9))),"",ROUND(E9/E4*100,1))', f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["CHANNEL_SPLIT",   "GILDED_AI",    "WATCH_HOURS_28D",   "The Gilded AI Watch Hours (28d)",   f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",28,"GILDED_AI")}/60,2))',    "=IF(NOT(ISNUMBER(E10)),\"UNLOGGED\",TEXT(E10,\"#,##0.0\")&\"h\")", '=IF(OR(NOT(ISNUMBER(E4)),E4=0,NOT(ISNUMBER(E10))),"",ROUND(E10/E4*100,1))', f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        # Shorts vs Long-Form Catalog Split
        ["FORMAT_SPLIT",    "PORTFOLIO",    "SHORTS_COUNT",      "Shorts Catalog Count (<=180s)",     f'=IF(NOT({HAS_VID}),"",COUNTIF({V}!$F$2:$F$2000,"Short"))',   '=IF(NOT(ISNUMBER(E11)),"UNLOGGED",E11&" Shorts")', f'=IF(NOT({HAS_VID}),"",IFERROR(ROUND(E11/COUNTA({V}!$A$2:$A$2000)*100,1),""))', f'=IF(NOT({HAS_VID}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["FORMAT_SPLIT",    "PORTFOLIO",    "LONG_FORM_COUNT",   "Long-Form Catalog Count (>180s)",   f'=IF(NOT({HAS_VID}),"",COUNTIF({V}!$F$2:$F$2000,"Long_Form"))','=IF(NOT(ISNUMBER(E12)),"UNLOGGED",E12&" Long-Form")', f'=IF(NOT({HAS_VID}),"",IFERROR(ROUND(E12/COUNTA({V}!$A$2:$A$2000)*100,1),""))', f'=IF(NOT({HAS_VID}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["FORMAT_SPLIT",    "PORTFOLIO",    "SHORTS_VIEWS",      "Shorts Lifetime Views",             f'=IF(NOT({HAS_VID}),"",SUMIF({V}!$F$2:$F$2000,"Short",{V}!$G$2:$G$2000))', '=IF(NOT(ISNUMBER(E13)),"UNLOGGED",TEXT(E13,"#,##0"))', f'=IF(NOT({HAS_VID}),"",IFERROR(ROUND(E13/SUM({V}!$G$2:$G$2000)*100,1),""))', f'=IF(NOT({HAS_VID}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["FORMAT_SPLIT",    "PORTFOLIO",    "LONG_FORM_VIEWS",   "Long-Form Lifetime Views",          f'=IF(NOT({HAS_VID}),"",SUMIF({V}!$F$2:$F$2000,"Long_Form",{V}!$G$2:$G$2000))', '=IF(NOT(ISNUMBER(E14)),"UNLOGGED",TEXT(E14,"#,##0"))', f'=IF(NOT({HAS_VID}),"",IFERROR(ROUND(E14/SUM({V}!$G$2:$G$2000)*100,1),""))', f'=IF(NOT({HAS_VID}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        # Traffic Source Shares (Top 4 YouTube Discovery Buckets)
        ["TRAFFIC_SHARE",   "PORTFOLIO",    "YT_SEARCH",         "Traffic: YouTube Search",           f'=IF(NOT({HAS_TRF}),"",SUMIF({T}!$D$2:$D$500,"YT_SEARCH",{T}!$E$2:$E$500))', '=IF(NOT(ISNUMBER(E15)),"UNLOGGED",TEXT(E15,"#,##0"))', f'=IF(NOT({HAS_TRF}),"",IFERROR(ROUND(E15/SUM({T}!$E$2:$E$500)*100,1),""))', f'=IF(NOT({HAS_TRF}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["TRAFFIC_SHARE",   "PORTFOLIO",    "SUBSCRIBER",        "Traffic: Browse / Home Feed",       f'=IF(NOT({HAS_TRF}),"",SUMIF({T}!$D$2:$D$500,"SUBSCRIBER",{T}!$E$2:$E$500))', '=IF(NOT(ISNUMBER(E16)),"UNLOGGED",TEXT(E16,"#,##0"))', f'=IF(NOT({HAS_TRF}),"",IFERROR(ROUND(E16/SUM({T}!$E$2:$E$500)*100,1),""))', f'=IF(NOT({HAS_TRF}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["TRAFFIC_SHARE",   "PORTFOLIO",    "RELATED_VIDEO",     "Traffic: Suggested Videos",         f'=IF(NOT({HAS_TRF}),"",SUMIF({T}!$D$2:$D$500,"RELATED_VIDEO",{T}!$E$2:$E$500))', '=IF(NOT(ISNUMBER(E17)),"UNLOGGED",TEXT(E17,"#,##0"))', f'=IF(NOT({HAS_TRF}),"",IFERROR(ROUND(E17/SUM({T}!$E$2:$E$500)*100,1),""))', f'=IF(NOT({HAS_TRF}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["TRAFFIC_SHARE",   "PORTFOLIO",    "SHORTS",            "Traffic: Shorts Feed",              f'=IF(NOT({HAS_TRF}),"",SUMIF({T}!$D$2:$D$500,"SHORTS",{T}!$E$2:$E$500))', '=IF(NOT(ISNUMBER(E18)),"UNLOGGED",TEXT(E18,"#,##0"))', f'=IF(NOT({HAS_TRF}),"",IFERROR(ROUND(E18/SUM({T}!$E$2:$E$500)*100,1),""))', f'=IF(NOT({HAS_TRF}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        # Creative Velocity XP Series
        ["XP_SERIES",       "PORTFOLIO",    "CREATIVE_XP_7D",    "LifeOS Creative Velocity XP (7d)",  f'=IF(NOT({HAS_DATA}),"",{xp_win(7)})',                        "=IF(NOT(ISNUMBER(E19)),\"UNLOGGED\",TEXT(E19,\"#,##0\")&\" XP\")", "", "='📤 SIGNALS_OUT'!E9", LAST_SYNC_TS],
        ["XP_SERIES",       "PORTFOLIO",    "CREATIVE_XP_28D",   "LifeOS Creative Velocity XP (28d)", f'=IF(NOT({HAS_DATA}),"",{xp_win(28)})',                       "=IF(NOT(ISNUMBER(E20)),\"UNLOGGED\",TEXT(E20,\"#,##0\")&\" XP\")", "", f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["XP_SERIES",       "CANVAS_NOMAD", "CREATIVE_XP_28D",   "The Canvas Nomad XP (28d)",         f'=IF(NOT({HAS_DATA}),"",{xp_win(28,"CANVAS_NOMAD")})',        "=IF(NOT(ISNUMBER(E21)),\"UNLOGGED\",TEXT(E21,\"#,##0\")&\" XP\")", '=IF(OR(NOT(ISNUMBER(E20)),E20=0,NOT(ISNUMBER(E21))),"",ROUND(E21/E20*100,1))', f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        ["XP_SERIES",       "GILDED_AI",    "CREATIVE_XP_28D",   "The Gilded AI XP (28d)",            f'=IF(NOT({HAS_DATA}),"",{xp_win(28,"GILDED_AI")})',           "=IF(NOT(ISNUMBER(E22)),\"UNLOGGED\",TEXT(E22,\"#,##0\")&\" XP\")", '=IF(OR(NOT(ISNUMBER(E20)),E20=0,NOT(ISNUMBER(E22))),"",ROUND(E22/E20*100,1))', f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIVE")', LAST_SYNC_TS],
        # Artifact XP, Playlists & Behavioral/Blended Conscientiousness (R23..R28)
        ["ARTIFACT_XP",     "PORTFOLIO",    "YT_TOTAL_ARTIFACT_XP",           "Lifetime Artifact XP (Videos+Shorts+Playlists)", f'=IF(NOT({HAS_DATA}),"",ROUND(SUM({G}!$H$2:$H${ENGINE_ROWS_MAX}),1))', '=IF(NOT(ISNUMBER(E23)),"UNLOGGED",TEXT(E23,"#,##0.0")&" XP")', "", f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIFETIME_ARTIFACTS")', LAST_SYNC_TS],
        ["ARTIFACT_XP",     "PORTFOLIO",    "YT_TOTAL_TRACTION_XP",           "Lifetime Traction XP (Views+WatchHrs+Subs)",     f'=IF(NOT({HAS_DATA}),"",ROUND(SUM({G}!$I$2:$I${ENGINE_ROWS_MAX}),1))', '=IF(NOT(ISNUMBER(E24)),"UNLOGGED",TEXT(E24,"#,##0.0")&" XP")', "", f'=IF(NOT({HAS_DATA}),"UNLOGGED","LIFETIME_TRACTION")', LAST_SYNC_TS],
        ["ARTIFACT_XP",     "PORTFOLIO",    "YT_TOTAL_COMBINED_XP",           "Lifetime Combined YouTube XP",                   f'=IF(NOT({HAS_DATA}),"",ROUND(SUM({G}!$J$2:$J${ENGINE_ROWS_MAX}),1))', '=IF(NOT(ISNUMBER(E25)),"UNLOGGED",TEXT(E25,"#,##0.0")&" XP")', "", f'=IF(NOT({HAS_DATA}),"UNLOGGED","COMBINED_XP")', LAST_SYNC_TS],
        ["ARTIFACT_XP",     "PORTFOLIO",    "YT_TOTAL_PLAYLISTS_INDEXED",     "Total Curated Playlists Indexed",                f'=IF(NOT({HAS_PL}),"",COUNTA({PL}!$A$2:$A$500))',                      '=IF(NOT(ISNUMBER(E26)),"UNLOGGED",E26&" Playlists")',          "", f'=IF(NOT({HAS_PL}),"UNLOGGED","PLAYLIST_LIBRARY")', LAST_SYNC_TS],
        ["CONSCIENTIOUS",   "PORTFOLIO",    "YT_BEHAVIORAL_CONSCIENTIOUSNESS","Behavioral Conscientiousness (0-100 Execution)", f'=IF(NOT({HAS_DATA}),"",{LATEST_BEH_C})',                              '=IF(NOT(ISNUMBER(E27)),"UNLOGGED",TEXT(E27,"0.0")&" / 100")',  "", "='📤 SIGNALS_OUT'!E11", LAST_SYNC_TS],
        ["CONSCIENTIOUS",   "PORTFOLIO",    "YT_BLENDED_CONSCIENTIOUSNESS",   "Blended Conscientiousness (Trait 56.2 + 60% Exec)", f'=IF(NOT({HAS_DATA}),"",{LATEST_BLEND_C})',                         '=IF(NOT(ISNUMBER(E28)),"UNLOGGED",TEXT(E28,"0.0")&" / 100")',  "", "='📤 SIGNALS_OUT'!E12", LAST_SYNC_TS],
    ]

    # 9. 📊 YT_EXECUTIVE_HUD (Gold #F59E0B — Unmerged Executive Cockpit, 0 Merges!)
    hud = [[""] * 12 for _ in range(36)]
    hud[0][1] = "📺 LIFE OS v3.0 — MULTI-CHANNEL YOUTUBE ANALYTICS ENGINE (EXECUTIVE HUD • STANDALONE-READY)"
    hud[1][1] = (
        f'="Channels: "&COUNTA({C}!A2:A20)&" Registered  •  Videos Indexed: "&COUNTA({V}!A2:A2000)'
        f'&"  •  Relay: "&\'📡 CONTEXT_IN\'!F2&"  •  Hitch Mode: "&IF({P}!B10=TRUE,"⚓ PROTECTED","STANDARD")'
    )

    # Section 1: Portfolio Rollup Matrix (7d / 28d / 90d / Lifetime) — Rows 4..14 (idx 3..13)
    hud[3][1] = "1. COMBINED PORTFOLIO ROLLUPS (7D / 28D / 90D / LIFETIME) & LIFEOS XP MOMENTUM"
    hud[4][1:11] = [
        "Portfolio Metric", "7-Day", "28-Day", "90-Day", "Lifetime (Raw)",
        "Trend Gauge", "The Canvas Nomad (28d)", "The Gilded AI (28d)", "Channel Share", "Status / Notes",
    ]

    def safe_ratio_win(num_col, den_col, days, ch_key=None, mult=1.0, dec=2):
        n_e = sum_win(num_col, days, ch_key)
        d_e = sum_win(den_col, days, ch_key)
        return f'=IF(NOT({HAS_DATA}),"",IFERROR(IF({d_e}=0,"",ROUND(({n_e}/{d_e})*{mult},{dec})),""))'

    def safe_eng_rate(days, ch_key=None):
        l_e, c_e, s_e = sum_win("G", days, ch_key), sum_win("H", days, ch_key), sum_win("I", days, ch_key)
        v_e = sum_win("D", days, ch_key)
        return f'=IF(NOT({HAS_DATA}),"",IFERROR(IF({v_e}=0,"",ROUND(({l_e}+{c_e}+{s_e})/{v_e}*100,2)),""))'

    def safe_net_subs(days, ch_key=None):
        return f'=IF(NOT({HAS_DATA}),"",{sum_win("J",days,ch_key)}-{sum_win("K",days,ch_key)})'

    kpi_rows = [
        (
            "Views",
            f'=IF(NOT({HAS_DATA}),"",{sum_win("D",7)})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("D",28)})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("D",90)})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("D",None)})',
            '=IF(ISNUMBER(D6),SPARKLINE({C6,D6,E6},{"charttype","column";"color","#F59E0B"}),"")',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("D",28,"CANVAS_NOMAD")})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("D",28,"GILDED_AI")})',
            '=IF(OR(NOT(ISNUMBER(H6)),NOT(ISNUMBER(I6)),(H6+I6)=0),"",SPARKLINE({H6,I6},{"charttype","bar";"color1","#F59E0B";"color2","#3B82F6"}))',
            "Total channel views",
        ),
        (
            "Engaged Views",
            f'=IF(NOT({HAS_DATA}),"",{sum_win("E",7)})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("E",28)})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("E",90)})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("E",None)})',
            '=IF(ISNUMBER(D7),SPARKLINE({C7,D7,E7},{"charttype","column";"color","#10B981"}),"")',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("E",28,"CANVAS_NOMAD")})',
            f'=IF(NOT({HAS_DATA}),"",{sum_win("E",28,"GILDED_AI")})',
            '=IF(OR(NOT(ISNUMBER(H7)),NOT(ISNUMBER(I7)),(H7+I7)=0),"",SPARKLINE({H7,I7},{"charttype","bar";"color1","#10B981";"color2","#06B6D4"}))',
            "Primary quality view metric",
        ),
        (
            "Watch Hours",
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",7)}/60,1))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",28)}/60,1))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",90)}/60,1))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",None)}/60,1))',
            '=IF(ISNUMBER(D8),SPARKLINE({C8,D8,E8},{"charttype","column";"color","#8B5CF6"}),"")',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",28,"CANVAS_NOMAD")}/60,1))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("F",28,"GILDED_AI")}/60,1))',
            '=IF(OR(NOT(ISNUMBER(H8)),NOT(ISNUMBER(I8)),(H8+I8)=0),"",SPARKLINE({H8,I8},{"charttype","bar";"color1","#8B5CF6";"color2","#6366F1"}))',
            "Monetization YPP watch floor",
        ),
        (
            "Avg View Duration (sec)",
            safe_ratio_win("F", "D", 7, None, 60.0, 1),
            safe_ratio_win("F", "D", 28, None, 60.0, 1),
            safe_ratio_win("F", "D", 90, None, 60.0, 1),
            safe_ratio_win("F", "D", None, None, 60.0, 1),
            '=IF(ISNUMBER(D9),SPARKLINE({C9,D9,E9},{"charttype","line";"color","#2563EB";"linewidth",2}),"")',
            safe_ratio_win("F", "D", 28, "CANVAS_NOMAD", 60.0, 1),
            safe_ratio_win("F", "D", 28, "GILDED_AI", 60.0, 1),
            "",
            "Watch Minutes * 60 / Views",
        ),
        (
            "Net Subscribers",
            safe_net_subs(7),
            safe_net_subs(28),
            safe_net_subs(90),
            safe_net_subs(None),
            '=IF(ISNUMBER(D10),SPARKLINE({C10,D10,E10},{"charttype","column";"color","#16A34A"}),"")',
            safe_net_subs(28, "CANVAS_NOMAD"),
            safe_net_subs(28, "GILDED_AI"),
            "",
            "Subs Gained - Subs Lost",
        ),
        (
            "Engagement Rate (%)",
            safe_eng_rate(7),
            safe_eng_rate(28),
            safe_eng_rate(90),
            safe_eng_rate(None),
            '=IF(ISNUMBER(D11),SPARKLINE({C11,D11,E11},{"charttype","line";"color","#F59E0B";"linewidth",2}),"")',
            safe_eng_rate(28, "CANVAS_NOMAD"),
            safe_eng_rate(28, "GILDED_AI"),
            "",
            "(Likes+Comments+Shares)/Views",
        ),
        (
            "Estimated Revenue ($)",
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",7)},2))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",28)},2))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",90)},2))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",None)},2))',
            '=IF(ISNUMBER(D12),SPARKLINE({C12,D12,E12},{"charttype","column";"color","#059669"}),"")',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",28,"CANVAS_NOMAD")},2))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({sum_win("M",28,"GILDED_AI")},2))',
            "",
            "Guarded by Monetized_Flag",
        ),
        (
            "Playback CPM ($)",
            safe_ratio_win("N", "O", 7, None, 1000.0, 2),
            safe_ratio_win("N", "O", 28, None, 1000.0, 2),
            safe_ratio_win("N", "O", 90, None, 1000.0, 2),
            safe_ratio_win("N", "O", None, None, 1000.0, 2),
            "",
            safe_ratio_win("N", "O", 28, "CANVAS_NOMAD", 1000.0, 2),
            safe_ratio_win("N", "O", 28, "GILDED_AI", 1000.0, 2),
            "",
            "Ad_Revenue / Monetized_Playbacks * 1000",
        ),
        (
            "RPM ($)",
            safe_ratio_win("M", "D", 7, None, 1000.0, 2),
            safe_ratio_win("M", "D", 28, None, 1000.0, 2),
            safe_ratio_win("M", "D", 90, None, 1000.0, 2),
            safe_ratio_win("M", "D", None, None, 1000.0, 2),
            "",
            safe_ratio_win("M", "D", 28, "CANVAS_NOMAD", 1000.0, 2),
            safe_ratio_win("M", "D", 28, "GILDED_AI", 1000.0, 2),
            "",
            "Estimated_Revenue / Views * 1000",
        ),
    ]
    for i, row in enumerate(kpi_rows):
        hud[5 + i][1:11] = list(row)

    # Section 2: Channel Comparison Cards + Active LifeOS XP & Momentum Badge (Rows 16..20 -> idx 15..19)
    hud[15][1] = "2. CHANNEL SYNC ROSTER & ACTIVE LIFEOS XP / MOMENTUM BADGE"
    hud[16][1:11] = [
        "Channel Key", "Channel Name", "Pillar Tag", "Monetized", "Sync Status",
        "Videos Indexed", "7d Creative XP", "28d Creative XP", "Active Momentum Badge", "Last Sync UTC",
    ]
    hud[17][1:11] = [
        f"={C}!A2", f"={C}!B2", f"={C}!E2", f"={C}!G2", f"={C}!H2", f"={C}!J2",
        f'=IF(NOT({HAS_DATA}),"",{xp_win(7,"CANVAS_NOMAD")})',
        f'=IF(NOT({HAS_DATA}),"",{xp_win(28,"CANVAS_NOMAD")})',
        f'=IF(NOT({HAS_DATA}),"AWAITING_OAUTH",IF({P}!$B$10=TRUE,"⚓ HITCH_PROTECTED",IF({xp_win(7,"CANVAS_NOMAD")}>=100,"🔥 HIGH_VELOCITY","✅ STEADY")))',
        f"={C}!I2",
    ]
    hud[18][1:11] = [
        f"={C}!A3", f"={C}!B3", f"={C}!E3", f"={C}!G3", f"={C}!H3", f"={C}!J3",
        f'=IF(NOT({HAS_DATA}),"",{xp_win(7,"GILDED_AI")})',
        f'=IF(NOT({HAS_DATA}),"",{xp_win(28,"GILDED_AI")})',
        f'=IF(NOT({HAS_DATA}),"AWAITING_OAUTH",IF({P}!$B$10=TRUE,"⚓ HITCH_PROTECTED",IF({xp_win(7,"GILDED_AI")}>=100,"🔥 HIGH_VELOCITY","✅ STEADY")))',
        f"={C}!I3",
    ]
    hud[19][1:11] = [
        "PORTFOLIO", "Combined YouTube Portfolio", "P4 / P2",
        f'=IF(COUNTIF({C}!G2:G20,TRUE)>0,"ACTIVE","PRE-YPP")',
        f'=IF({HAS_DATA},"LIVE_SYNCED","AWAITING_OAUTH")',
        f'=COUNTA({V}!A2:A2000)',
        f'=IF(NOT({HAS_DATA}),"",{xp_win(7)})',
        f'=IF(NOT({HAS_DATA}),"",{xp_win(28)})',
        "='📤 SIGNALS_OUT'!E9",
        LAST_SYNC_TS,
    ]

    # Section 3: Shorts vs. Long-Form Split & Traffic Discovery Mix (Rows 22..27 -> idx 21..26)
    hud[21][1] = "3. SHORTS VS. LONG-FORM SPLIT & WEEKLY TRAFFIC DISCOVERY MIX"
    hud[22][1:11] = [
        "Format / Source", "Catalog Count", "Catalog Share %", "Lifetime Views", "Views Share %",
        "Format Gauge", "Traffic Source", "Weekly Views", "Traffic Share %", "Privacy / Boundary",
    ]
    hud[23][1:11] = [
        "Shorts (<= 180s)", "=LOOKER_YOUTUBE!E11", "=LOOKER_YOUTUBE!G11", "=LOOKER_YOUTUBE!E13", "=LOOKER_YOUTUBE!G13",
        '=IF(ISNUMBER(F24),SPARKLINE(F24,{"charttype","bar";"max",100;"color1","#F59E0B";"color2","#E2E8F0"}),"")',
        "YouTube Search", "=LOOKER_YOUTUBE!E15", "=LOOKER_YOUTUBE!G15", "STRICT_ZERO_PII",
    ]
    hud[24][1:11] = [
        "Long-Form (> 180s)", "=LOOKER_YOUTUBE!E12", "=LOOKER_YOUTUBE!G12", "=LOOKER_YOUTUBE!E14", "=LOOKER_YOUTUBE!G14",
        '=IF(ISNUMBER(F25),SPARKLINE(F25,{"charttype","bar";"max",100;"color1","#3B82F6";"color2","#E2E8F0"}),"")',
        "Browse / Home Feed", "=LOOKER_YOUTUBE!E16", "=LOOKER_YOUTUBE!G16", "ZERO_RAW_PROSE",
    ]
    hud[25][1:11] = [
        "Total Indexed Catalog", f'=COUNTA({V}!A2:A2000)', '=IF(ISNUMBER(C24),100,"")', f'=IF(NOT({HAS_VID}),"",SUM({V}!G2:G2000))', '=IF(ISNUMBER(F24),100,"")',
        "", "Suggested Videos", "=LOOKER_YOUTUBE!E17", "=LOOKER_YOUTUBE!G17", "STANDALONE_READY",
    ]
    hud[26][1:11] = [
        "Top-50 Analytics Cap", f"={P}!B4&\" Videos / Pass B\"", "", "Pass A: Full Catalog", "1 Unit / 50 Vids",
        "", "Shorts Feed", "=LOOKER_YOUTUBE!E18", "=LOOKER_YOUTUBE!G18", "ZERO_SECRETS_IN_SHEET",
    ]

    # Section 4: Artifact XP & Behavioral/Blended Conscientiousness (Rows 29..32 -> idx 28..31)
    hud[28][1] = "4. ARTIFACT XP & BEHAVIORAL CONSCIENTIOUSNESS (TRAIT 56.2 × 60% SHIPPING EXECUTION BLEND)"
    hud[29][1:11] = [
        "7d Artifact XP", "Lifetime Artifact XP", "Lifetime Traction XP", "Playlists Indexed",
        "Trait C Baseline", "Behavioral C (0-100)", "Blended C (0-100)", "Conscientiousness Gauge", "Execution Tier", "Blend Formula",
    ]
    hud[30][1:11] = [
        f'=IF(NOT({HAS_DATA}),"",{xp_win(7,None,"H")})',
        "=LOOKER_YOUTUBE!E23",
        "=LOOKER_YOUTUBE!E24",
        f'=COUNTA({PL}!$A$2:$A$500)',
        f"={P}!B15",
        "=LOOKER_YOUTUBE!E27",
        "=LOOKER_YOUTUBE!E28",
        '=IF(ISNUMBER(H31),SPARKLINE(H31,{"charttype","bar";"max",100;"color1","#10B981";"color2","#E2E8F0"}),"")',
        "='📤 SIGNALS_OUT'!E12",
        "40% Trait + 60% 7d Shipping",
    ]

    return {
        "📊 YT_EXECUTIVE_HUD": hud[:33],
        "🧮 METRICS_ENGINE": metrics_engine,
        "🌱 GROWTH_LEDGER": growth_ledger,
        "📥 RAW_CHANNEL_DAILY": [RAW_CHANNEL_DAILY_HEADERS],
        "📥 RAW_VIDEO_SNAPSHOT": [RAW_VIDEO_SNAPSHOT_HEADERS],
        "📥 RAW_TRAFFIC_WEEKLY": [RAW_TRAFFIC_WEEKLY_HEADERS],
        "📥 RAW_PLAYLIST_SNAPSHOT": [RAW_PLAYLIST_SNAPSHOT_HEADERS],
        "LOOKER_YOUTUBE": looker_youtube,
        "⚙️ CHANNEL_REGISTRY": channel_registry,
        "🎛️ PARAM_CONFIG_HUB": param_config,
        "🧩 MODULE_META": module_meta,
        "📡 CONTEXT_IN": context_in,
        "📤 SIGNALS_OUT": signals_out,
    }


# ==============================================================================
# GSHEETS CLI RUNNER & STYLING HELPERS
# ==============================================================================
def run_gs(args: List[str], attempts: int = 6) -> str:
    last_err = ""
    for a in range(attempts):
        try:
            return subprocess.check_output(["gsheets"] + args, text=True, stderr=subprocess.STDOUT)
        except subprocess.CalledProcessError as e:
            last_err = e.output
            time.sleep(1.5 * (a + 1))
    raise RuntimeError(f"gsheets failed after {attempts} attempts: {args}\n{last_err}")


def gs_info(sid: str) -> dict:
    return json.loads(run_gs(["readonly", "info", sid, "--json"]))


def gs_read(sid: str, rng: str) -> list:
    out = run_gs(["readonly", "read", sid, rng, "--json"]).strip()
    return json.loads(out) if out and out != "null" else []


def gs_batch(sid: str, ops: list) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as tf:
        json.dump(ops, tf)
        p = tf.name
    try:
        run_gs(["mutate", "batch", sid, "-f", p])
    finally:
        os.unlink(p)


def gs_raw_batch(sid: str, reqs: list) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as tf:
        json.dump({"requests": reqs}, tf)
        p = tf.name
    try:
        run_gs(["mutate", "raw-batch", sid, "-f", p])
    finally:
        os.unlink(p)


def rgb(hx: str) -> dict:
    hx = hx.lstrip("#")
    return {
        "red": int(hx[0:2], 16) / 255.0,
        "green": int(hx[2:4], 16) / 255.0,
        "blue": int(hx[4:6], 16) / 255.0,
    }


def col_letter(n: int) -> str:
    s = ""
    while n > 0:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


def fmt_cell(sheet_id, r1, r2, c1, c2, bg=None, fg=None, bold=False, italic=False, size=10, halign=None, valign="MIDDLE", wrap="WRAP"):
    cf = {
        "textFormat": {"fontFamily": "Inter", "fontSize": size, "bold": bold, "italic": italic},
        "verticalAlignment": valign,
        "wrapStrategy": wrap,
    }
    fields = ["userEnteredFormat.textFormat", "userEnteredFormat.verticalAlignment", "userEnteredFormat.wrapStrategy"]
    if bg:
        cf["backgroundColor"] = rgb(bg)
        fields.append("userEnteredFormat.backgroundColor")
    if fg:
        cf["textFormat"]["foregroundColor"] = rgb(fg)
    if halign:
        cf["horizontalAlignment"] = halign
        fields.append("userEnteredFormat.horizontalAlignment")
    return {
        "repeatCell": {
            "range": {"sheetId": sheet_id, "startRowIndex": r1, "endRowIndex": r2, "startColumnIndex": c1, "endColumnIndex": c2},
            "cell": {"userEnteredFormat": cf},
            "fields": ",".join(fields),
        }
    }


def set_col_widths(sheet_id: int, widths: List[int]) -> list:
    return [
        {
            "updateDimensionProperties": {
                "range": {"sheetId": sheet_id, "dimension": "COLUMNS", "startIndex": i, "endIndex": i + 1},
                "properties": {"pixelSize": px},
                "fields": "pixelSize",
            }
        }
        for i, px in enumerate(widths)
    ]


def provision_spreadsheet(spreadsheet_id: Optional[str] = None) -> Tuple[str, dict]:
    """Create (or update) YouTube_Analytics_Engine with all 12 tabs, styling & full formula audit."""
    if not spreadsheet_id:
        raw_out = run_gs(["mutate", "create", "YouTube_Analytics_Engine", "--json"]).strip()
        try:
            created = json.loads(raw_out)
            spreadsheet_id = created.get("spreadsheetId") or created.get("id")
        except json.JSONDecodeError:
            m = re.search(r"([A-Za-z0-9_-]{30,})", raw_out)
            if not m:
                raise RuntimeError(f"Could not parse created Spreadsheet ID from: {raw_out}")
            spreadsheet_id = m.group(1)
        print(f"Created YouTube_Analytics_Engine: {spreadsheet_id}")

    meta = gs_info(spreadsheet_id)
    existing = {s["properties"]["title"]: s["properties"].get("sheetId", 0) for s in meta["sheets"]}

    # Rename default Sheet1 -> 📊 YT_EXECUTIVE_HUD if present
    prep_reqs = []
    if "Sheet1" in existing and "📊 YT_EXECUTIVE_HUD" not in existing:
        prep_reqs.append({
            "updateSheetProperties": {
                "properties": {
                    "sheetId": existing["Sheet1"],
                    "title": "📊 YT_EXECUTIVE_HUD",
                    "index": 0,
                    "tabColorStyle": {"rgbColor": rgb("#F59E0B")},
                    "gridProperties": {"rowCount": 45, "columnCount": 14, "frozenRowCount": 2, "hideGridlines": True},
                },
                "fields": "title,index,tabColorStyle,gridProperties",
            }
        })
        existing["📊 YT_EXECUTIVE_HUD"] = existing.pop("Sheet1")

    existing_cols = {s["properties"]["title"]: s["properties"].get("gridProperties", {}).get("columnCount", 0) for s in meta["sheets"]}
    for idx, (title, hx, rc, cc, fr) in enumerate(TAB_SPECS):
        if title not in existing:
            prep_reqs.append({
                "addSheet": {
                    "properties": {
                        "title": title,
                        "index": idx,
                        "tabColorStyle": {"rgbColor": rgb(hx)},
                        "gridProperties": {"rowCount": rc, "columnCount": cc, "frozenRowCount": fr, "hideGridlines": True},
                    }
                }
            })
        elif existing_cols.get(title, 0) < cc:
            prep_reqs.append({
                "updateSheetProperties": {
                    "properties": {
                        "sheetId": existing[title],
                        "gridProperties": {"columnCount": cc},
                    },
                    "fields": "gridProperties.columnCount",
                }
            })

    if prep_reqs:
        gs_raw_batch(spreadsheet_id, prep_reqs)

    meta = gs_info(spreadsheet_id)
    sids = {s["properties"]["title"]: s["properties"].get("sheetId", 0) for s in meta["sheets"]}
    payloads = build_all_tab_payloads(hud_gid=sids["📊 YT_EXECUTIVE_HUD"])

    # Write tabs in two clean batches (large engine tabs separated for reliability)
    small_ops = []
    for title in [
        "📥 RAW_CHANNEL_DAILY", "📥 RAW_VIDEO_SNAPSHOT", "📥 RAW_TRAFFIC_WEEKLY",
        "📥 RAW_PLAYLIST_SNAPSHOT",
        "⚙️ CHANNEL_REGISTRY", "🎛️ PARAM_CONFIG_HUB", "🧩 MODULE_META",
        "📡 CONTEXT_IN", "📤 SIGNALS_OUT", "LOOKER_YOUTUBE", "📊 YT_EXECUTIVE_HUD",
    ]:
        rows = payloads[title]
        end_col = col_letter(max(len(r) for r in rows))
        small_ops.append({"op": "write", "range": f"'{title}'!A1:{end_col}{len(rows)}", "data": rows})
    gs_batch(spreadsheet_id, small_ops)

    # Write 🧮 METRICS_ENGINE & 🌱 GROWTH_LEDGER
    for title in ["🧮 METRICS_ENGINE", "🌱 GROWTH_LEDGER"]:
        rows = payloads[title]
        end_col = col_letter(max(len(r) for r in rows))
        gs_batch(spreadsheet_id, [{"op": "write", "range": f"'{title}'!A1:{end_col}{len(rows)}", "data": rows}])

    # Apply Law 8 Executive Styling, Uniform Tab Colors & hideGridlines: true everywhere
    style_reqs = []
    for idx, (title, hx, _, cc, fr) in enumerate(TAB_SPECS):
        sid = sids[title]
        style_reqs.append({
            "updateSheetProperties": {
                "properties": {
                    "sheetId": sid,
                    "index": idx,
                    "tabColorStyle": {"rgbColor": rgb(hx)},
                    "gridProperties": {"hideGridlines": True, "frozenRowCount": fr},
                },
                "fields": "index,tabColorStyle,gridProperties.hideGridlines,gridProperties.frozenRowCount",
            }
        })
        if title != "📊 YT_EXECUTIVE_HUD":
            style_reqs.append(fmt_cell(sid, 0, 1, 0, cc, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"))
            style_reqs.append(fmt_cell(sid, 1, 25, 0, cc, bg="#F8FAFC", fg="#0F172A", size=10, halign="LEFT"))

    # Executive HUD styling
    hs = sids["📊 YT_EXECUTIVE_HUD"]
    style_reqs.extend([
        fmt_cell(hs, 0, 33, 0, 12, bg="#F8FAFC", fg="#0F172A", size=10, valign="MIDDLE", wrap="WRAP"),
        fmt_cell(hs, 0, 1, 0, 12, bg="#0F172A", fg="#F8FAFC", bold=True, size=13, halign="LEFT"),
        fmt_cell(hs, 1, 2, 0, 12, bg="#1E293B", fg="#CBD5E1", italic=True, size=10, halign="LEFT"),
        # Section banners
        fmt_cell(hs, 3, 4, 1, 11, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(hs, 4, 5, 1, 11, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        fmt_cell(hs, 15, 16, 1, 11, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(hs, 16, 17, 1, 11, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        fmt_cell(hs, 19, 20, 1, 11, bg="#FEF3C7", fg="#78350F", bold=True, size=10, halign="LEFT"),
        fmt_cell(hs, 21, 22, 1, 11, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(hs, 22, 23, 1, 11, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        fmt_cell(hs, 28, 29, 1, 11, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(hs, 29, 30, 1, 11, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        fmt_cell(hs, 30, 31, 1, 11, bg="#ECFDF5", fg="#065F46", bold=True, size=10, halign="LEFT"),
        # Conditional badges on HUD Sync/Status & Signals
        {
            "addConditionalFormatRule": {
                "rule": {
                    "ranges": [{"sheetId": hs, "startRowIndex": 17, "endRowIndex": 20, "startColumnIndex": 5, "endColumnIndex": 10}],
                    "booleanRule": {
                        "condition": {"type": "TEXT_CONTAINS", "values": [{"userEnteredValue": "HIGH_VELOCITY"}]},
                        "format": {"backgroundColor": rgb("#DCFCE7"), "textFormat": {"foregroundColor": rgb("#166534"), "bold": True}},
                    },
                },
                "index": 0,
            }
        },
        {
            "addConditionalFormatRule": {
                "rule": {
                    "ranges": [{"sheetId": hs, "startRowIndex": 17, "endRowIndex": 20, "startColumnIndex": 5, "endColumnIndex": 10}],
                    "booleanRule": {
                        "condition": {"type": "TEXT_CONTAINS", "values": [{"userEnteredValue": "AWAITING"}]},
                        "format": {"backgroundColor": rgb("#FEF3C7"), "textFormat": {"foregroundColor": rgb("#92400E"), "bold": True}},
                    },
                },
                "index": 1,
            }
        },
    ] + set_col_widths(hs, [24, 195, 115, 115, 115, 120, 130, 165, 165, 145, 220, 24]))

    style_reqs.extend(set_col_widths(sids["⚙️ CHANNEL_REGISTRY"], [135, 175, 155, 210, 155, 215, 115, 145, 175, 155]))
    style_reqs.extend(set_col_widths(sids["🎛️ PARAM_CONFIG_HUB"], [230, 115, 120, 440]))
    style_reqs.extend(set_col_widths(sids["🧩 MODULE_META"], [175, 290, 460]))
    style_reqs.extend(set_col_widths(sids["📡 CONTEXT_IN"], [215, 230, 155, 145, 145, 215]))
    style_reqs.extend(set_col_widths(sids["📤 SIGNALS_OUT"], [245, 210, 225, 175, 165, 100, 165]))
    style_reqs.extend(set_col_widths(sids["LOOKER_YOUTUBE"], [145, 130, 185, 265, 125, 155, 105, 130, 155]))

    gs_raw_batch(spreadsheet_id, style_reqs)

    # Full 12-Tab Audit
    time.sleep(2.5)
    audit_meta = gs_info(spreadsheet_id)
    unexpected_errors = []
    missing_hide = []
    total_merges = 0
    tab_gids = {}

    for s in audit_meta["sheets"]:
        p = s["properties"]
        t = p["title"]
        tab_gids[t] = p.get("sheetId", 0)
        if not p.get("gridProperties", {}).get("hideGridlines", False):
            missing_hide.append(t)
        total_merges += len(s.get("merges", []))
        # Scan populated/key region of every tab
        scan_rows = 40 if t in ("🧮 METRICS_ENGINE", "🌱 GROWTH_LEDGER") else 60
        vals = gs_read(spreadsheet_id, f"'{t}'!A1:Z{scan_rows}")
        for ri, row in enumerate(vals, 1):
            for ci, cell in enumerate(row, 1):
                cv = str(cell).strip()
                if cv in ERRORS:
                    unexpected_errors.append((t, f"{col_letter(ci)}{ri}", cv))

    report = {
        "spreadsheet_id": spreadsheet_id,
        "tab_count": len(audit_meta["sheets"]),
        "tab_gids": tab_gids,
        "unexpected_errors": unexpected_errors,
        "missing_hide_gridlines": missing_hide,
        "total_merges": total_merges,
        "context_in_f2": gs_read(spreadsheet_id, "'📡 CONTEXT_IN'!F2"),
        "signals_out": gs_read(spreadsheet_id, "'📤 SIGNALS_OUT'!A1:G13"),
    }
    print(json.dumps(report, indent=2))
    return spreadsheet_id, report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Provision LifeOS v3.0 YouTube_Analytics_Engine spreadsheet.")
    parser.add_argument("--spreadsheet-id", default=None, help="Optional existing Spreadsheet ID to update idempotently.")
    args = parser.parse_args()
    provision_spreadsheet(args.spreadsheet_id)
