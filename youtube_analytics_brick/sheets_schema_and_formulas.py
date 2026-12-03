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

ERRORS = {"#REF!", "#DIV/0!", "#N/A", "#ERROR!", "#VALUE!", "#NAME?", "#NUM!"}

# Exact 16 color-coded tabs in canonical LifeOS v3.0 order (3 Studio Mirror HUDs + YPP Monetization Radar + 5-Yr Engine!)
TAB_SPECS = [
    ("📊 YT_EXECUTIVE_HUD",      "#F59E0B", 85,   16, 2),
    ("🧭 HUD_CANVAS_NOMAD",      "#F59E0B", 85,   16, 2),
    ("🤖 HUD_GILDED_AI",         "#F59E0B", 85,   16, 2),
    ("💰 YPP_MONETIZATION_RADAR","#10B981", 48,   14, 2),
    ("🧮 METRICS_ENGINE",        "#8B5CF6", 3020, 18, 1),
    ("🌱 GROWTH_LEDGER",         "#10B981", 3020, 16, 1),
    ("📥 RAW_CHANNEL_DAILY",     "#EF4444", 4000, 22, 1),
    ("📥 RAW_VIDEO_SNAPSHOT",    "#EF4444", 2500, 21, 1),
    ("📥 RAW_TRAFFIC_WEEKLY",    "#EF4444", 505,  10, 1),
    ("📥 RAW_PLAYLIST_SNAPSHOT", "#EF4444", 505,  10, 1),
    ("LOOKER_YOUTUBE",           "#06B6D4", 60,   10, 1),
    ("⚙️ CHANNEL_REGISTRY",      "#3B82F6", 20,   12, 1),
    ("🎛️ PARAM_CONFIG_HUB",      "#3B82F6", 30,   6,  1),
    ("🧩 MODULE_META",           "#3B82F6", 20,   5,  1),
    ("📡 CONTEXT_IN",            "#3B82F6", 20,   8,  1),
    ("📤 SIGNALS_OUT",           "#3B82F6", 25,   9,  1),
]

STUDIO_HORIZONS = [
    ("Daily (Latest)",   1),
    ("Weekly (7d)",      7),
    ("Monthly (28d)",    28),
    ("Quarter (90d)",    90),
    ("6-Month (180d)",   180),
    ("Yearly (365d)",    365),
    ("3-Year (1,095d)",  1095),
    ("5-Year (1,825d)",  1825),
    ("Lifetime (All)",   99999),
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
    "Long_Form_Views", "Long_Form_Watch_Minutes",
    "Short_Form_Views", "Short_Form_Watch_Minutes",
]

RAW_VIDEO_SNAPSHOT_HEADERS = [
    "Video_ID", "Channel_Key", "Title", "Published_At", "Duration_Sec",
    "Format_Type", "Lifetime_Views", "Lifetime_Engaged_Views",
    "Lifetime_Watch_Minutes", "Likes", "Comments", "Shares", "Subs_Gained",
    "Card_Clicks", "Card_Impressions", "End_Screen_Clicks",
    "End_Screen_Impressions", "Estimated_Revenue", "Last_Updated_UTC",
    "Category_ID", "Privacy_Status", "Default_Language",
    "Tags", "Description_Snippet", "Thumbnail_High_URL",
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
    "Last_Sync_UTC", "Total_Videos_Indexed", "Current_Subscribers",
    "Channel_Created_Date",
]

SIGNALS_OUT_HEADERS = [
    "Signal_Key", "Source_Brick", "Raw_Value", "Normalized_Score_0_100",
    "State_Tag", "TTL_Hours", "Last_Updated_UTC",
]

LOOKER_HEADERS = [
    "Record_Type", "Channel_Key", "Metric_Key", "Label",
    "Value_Numeric", "Value_Text", "Share_Pct", "Status_Tag", "Last_Updated_UTC",
]

ENGINE_ROWS_MAX = 3001  # Row 2..3001 = 3,000 data rows (5-year multi-channel capacity > 1,825 rows!)
RAW_DAILY_ROWS_MAX = 4000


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
            '=IF(ISBLANK(A2),"",COUNTIF(\'📥 RAW_VIDEO_SNAPSHOT\'!$B$2:$B$2500,A2))',
            "", "",
        ],
        [
            "GILDED_AI", "The Gilded AI", "@TheGildedAI", "",
            "P4_Creative_Brand", "YT_REFRESH_GILDED_AI", False,
            "AWAITING_OAUTH", "",
            '=IF(ISBLANK(A3),"",COUNTIF(\'📥 RAW_VIDEO_SNAPSHOT\'!$B$2:$B$2500,A3))',
            "", "",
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
        ["Version", "1.4.0", "Two-tier quota-safe ingestion + YPP Monetization Radar + Long/Short Split Leaderboards + 5-Year 1,825-row Engine"],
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

    # 5. 🧮 METRICS_ENGINE (Row-by-row mirror of 📥 RAW_CHANNEL_DAILY — strict OR(ISBLANK, ="") guards!)
    R = "'📥 RAW_CHANNEL_DAILY'"
    metrics_engine = [METRICS_ENGINE_HEADERS]
    for r in range(2, ENGINE_ROWS_MAX + 1):
        empty_raw = f'OR(ISBLANK({R}!A{r}),{R}!A{r}="",ISBLANK({R}!B{r}),{R}!B{r}="")'
        metrics_engine.append([
            f'=IF({empty_raw},"",{R}!A{r})',
            f'=IF({empty_raw},"",{R}!B{r})',
            f'=IF({empty_raw},"",{R}!C{r})',
            f'=IF({empty_raw},"",{R}!D{r})',
            f'=IF({empty_raw},"",{R}!E{r})',
            f'=IF({empty_raw},"",{R}!F{r})',
            # G: Watch_Hours
            f'=IF({empty_raw},"",IFERROR(ROUND(F{r}/60,2),""))',
            # H: Avg_View_Duration_Sec
            f'=IF({empty_raw},"",IFERROR(IF(D{r}=0,"",ROUND((F{r}*60)/D{r},1)),""))',
            # I: Engaged_View_Ratio
            f'=IF({empty_raw},"",IFERROR(IF(D{r}=0,"",ROUND(E{r}/D{r},4)),""))',
            # J: Net_Subs_Delta
            f'=IF({empty_raw},"",IFERROR({R}!J{r}-{R}!K{r},""))',
            # K: Engagement_Rate ((Likes+Comments+Shares)/Views)
            f'=IF({empty_raw},"",IFERROR(IF(D{r}=0,"",ROUND(({R}!G{r}+{R}!H{r}+{R}!I{r})/D{r},4)),""))',
            # L: Playback_CPM (Ad_Revenue / Monetized_Playbacks * 1000)
            f'=IF({empty_raw},"",IFERROR(IF(OR(ISBLANK({R}!O{r}),{R}!O{r}=0),"",ROUND(({R}!N{r}/{R}!O{r})*1000,2)),""))',
            # M: RPM (Estimated_Revenue / Views * 1000)
            f'=IF({empty_raw},"",IFERROR(IF(OR(ISBLANK({R}!M{r}),D{r}=0),"",ROUND(({R}!M{r}/D{r})*1000,2)),""))',
            # N: Rolling_7d_Views (non-volatile SUMIFS per channel)
            f'=IF({empty_raw},"",SUMIFS($D$2:$D${ENGINE_ROWS_MAX},$C$2:$C${ENGINE_ROWS_MAX},$C{r},$B$2:$B${ENGINE_ROWS_MAX},">="&($B{r}-6),$B$2:$B${ENGINE_ROWS_MAX},"<="&$B{r}))',
            # O: Rolling_28d_Views (non-volatile SUMIFS per channel)
            f'=IF({empty_raw},"",SUMIFS($D$2:$D${ENGINE_ROWS_MAX},$C$2:$C${ENGINE_ROWS_MAX},$C{r},$B$2:$B${ENGINE_ROWS_MAX},">="&($B{r}-27),$B$2:$B${ENGINE_ROWS_MAX},"<="&$B{r}))',
            # P: Rolling_7d_Watch_Hours (non-volatile SUMIFS per channel)
            f'=IF({empty_raw},"",ROUND(SUMIFS($G$2:$G${ENGINE_ROWS_MAX},$C$2:$C${ENGINE_ROWS_MAX},$C{r},$B$2:$B${ENGINE_ROWS_MAX},">="&($B{r}-6),$B$2:$B${ENGINE_ROWS_MAX},"<="&$B{r}),2))',
            # Q: Momentum_Index_7d_vs_28d ((7d/7) / (28d/28))
            f'=IF({empty_raw},"",IFERROR(IF(O{r}=0,"",ROUND((N{r}/7)/(O{r}/28),2)),""))',
        ])

    # 6. 🌱 GROWTH_LEDGER (Strict blank-row guard against RAW_CHANNEL_DAILY — kills 337-playlist phantom bug!)
    M = "'🧮 METRICS_ENGINE'"
    P = "'🎛️ PARAM_CONFIG_HUB'"
    C = "'⚙️ CHANNEL_REGISTRY'"
    V = "'📥 RAW_VIDEO_SNAPSHOT'"
    PL = "'📥 RAW_PLAYLIST_SNAPSHOT'"
    growth_ledger = [GROWTH_LEDGER_HEADERS]
    for r in range(2, ENGINE_ROWS_MAX + 1):
        empty_gl = f'OR(ISBLANK({R}!B{r}),{R}!B{r}="",ISBLANK({R}!C{r}),{R}!C{r}="")'
        r7_art = f'SUMIFS($H$2:$H${ENGINE_ROWS_MAX},$B$2:$B${ENGINE_ROWS_MAX},B{r},$A$2:$A${ENGINE_ROWS_MAX},">="&(A{r}-6),$A$2:$A${ENGINE_ROWS_MAX},"<="&A{r})'
        growth_ledger.append([
            f'=IF({empty_gl},"",{R}!B{r})',
            f'=IF({empty_gl},"",{R}!C{r})',
            f'=IF({empty_gl},"",IFERROR(XLOOKUP(B{r},{C}!$A$2:$A$20,{C}!$E$2:$E$20,"P4_Creative_Brand"),"P4_Creative_Brand"))',
            # D: Long_Form_Count (>180s published on Date & Channel)
            f'=IF({empty_gl},"",COUNTIFS({V}!$B$2:$B$2500,B{r},{V}!$D$2:$D$2500,TEXT(A{r},"yyyy-mm-dd"),{V}!$F$2:$F$2500,"Long_Form"))',
            # E: Shorts_Count (<=180s published on Date & Channel)
            f'=IF({empty_gl},"",COUNTIFS({V}!$B$2:$B$2500,B{r},{V}!$D$2:$D$2500,TEXT(A{r},"yyyy-mm-dd"),{V}!$F$2:$F$2500,"Short"))',
            # F: Playlists_Created (on Date & Channel)
            f'=IF({empty_gl},"",COUNTIFS({PL}!$B$2:$B$500,B{r},{PL}!$D$2:$D$500,TEXT(A{r},"yyyy-mm-dd")))',
            # G: Other_Artifacts (0 when active row; user-overridable for posts/chapters)
            f'=IF({empty_gl},"",0)',
            # H: Artifact_XP (Long*B11 + Short*B12 + Playlists*B13 + Other*B14)
            f'=IF({empty_gl},"",ROUND((D{r}*{P}!$B$11)+(E{r}*{P}!$B$12)+(F{r}*{P}!$B$13)+(G{r}*{P}!$B$14),1))',
            # I: Traction_XP ((Engaged_Views/1000)*B5 + Watch_Hours*B6 + MAX(0,Net_Subs)*B7)
            f'=IF({empty_gl},"",IFERROR(ROUND(({R}!E{r}/1000)*{P}!$B$5+({R}!F{r}/60)*{P}!$B$6+MAX(0,{R}!J{r}-{R}!K{r})*{P}!$B$7,1),0))',
            # J: Total_Earned_XP
            f'=IF({empty_gl},"",ROUND(H{r}+I{r},1))',
            # K: Cumulative_XP (non-volatile per-channel running sum)
            f'=IF({empty_gl},"",ROUND(SUMIFS($J$2:J{r},$B$2:B{r},B{r}),1))',
            # L: Behavioral_Conscientiousness_0_100 (7-day channel Artifact XP vs B17 target, Hitch-protected!)
            f'=IF({empty_gl},"",IF(AND({P}!$B$10=TRUE,H{r}=0),{P}!$B$15,IFERROR(ROUND(MIN(100,MAX(50,({r7_art}/{P}!$B$17)*100)),1),50)))',
            # M: Blended_Conscientiousness_0_100 = ((1-w)*Trait_Baseline) + (w*Behavioral_C)
            f'=IF({empty_gl},"",ROUND(((1-{P}!$B$16)*{P}!$B$15)+({P}!$B$16*L{r}),1))',
            # N: Execution_Tier_Badge (honors Maritime_Hitch_Mode in PARAM_CONFIG_HUB!$B$10!)
            f'=IF({empty_gl},"",IF(AND({P}!$B$10=TRUE,J{r}=0),"⚓ OFFSHORE_HITCH_PROTECTED",IF(L{r}>=85,"HIGH_OUTPUT_BUILDER",IF(L{r}>=70,"CONSISTENT_SHIPPER","ACTIVE_CALIBRATION"))))',
        ])

    # Helper expressions for latest synced date anchor (avoids volatile TODAY() inside row math!)
    # Uses MAX('📥 RAW_CHANNEL_DAILY'!$B$2:$B$4000) so 7d/28d/90d/365d rollups always anchor to latest ingested date!
    MAX_DT = f"MAX({R}!$B$2:$B${RAW_DAILY_ROWS_MAX})"
    HAS_DATA = f"(COUNTA({R}!$A$2:$A${RAW_DAILY_ROWS_MAX})>0)"
    RAW_N = f"MIN({ENGINE_ROWS_MAX - 1},COUNTA({R}!$A$2:$A${RAW_DAILY_ROWS_MAX}))"
    LAST_SYNC_TS = f'=IF({HAS_DATA},TEXT({MAX_DT},"yyyy-mm-dd"),"")'

    def sum_win(col_let, days, ch_key=None):
        is_raw = col_let in ("D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T")
        tab = R if is_raw else M
        max_r = RAW_DAILY_ROWS_MAX if is_raw else ENGINE_ROWS_MAX
        if days is None:
            if ch_key:
                return f'SUMIFS({tab}!${col_let}$2:${col_let}${max_r},{tab}!$C$2:$C${max_r},"{ch_key}")'
            return f'SUM({tab}!${col_let}$2:${col_let}${max_r})'
        if ch_key:
            return f'SUMIFS({tab}!${col_let}$2:${col_let}${max_r},{tab}!$C$2:$C${max_r},"{ch_key}",{tab}!$B$2:$B${max_r},">="&({MAX_DT}-{days-1}))'
        return f'SUMIFS({tab}!${col_let}$2:${col_let}${max_r},{tab}!$B$2:$B${max_r},">="&({MAX_DT}-{days-1}))'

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

    # 9. THREE UNMERGED STUDIO MIRROR HUDS (Gold #F59E0B, 0 Merges, 9 Horizons × Long/Short YPP Split + Separated Leaderboards!)
    def build_studio_hud(banner_title: str, channel_key: Optional[str] = None) -> List[List[object]]:
        hud = [[""] * 16 for _ in range(44)]
        hud[0][0] = banner_title
        if channel_key:
            hud[1][0] = (
                f'="Channel: {channel_key}  •  Videos Indexed: "&COUNTIF({V}!B2:B2500,"{channel_key}")'
                f'&"  •  Playlists: "&COUNTIF({PL}!B2:B500,"{channel_key}")'
                f'&"  •  Last Sync: "&IF({HAS_DATA},TEXT({MAX_DT},"yyyy-mm-dd"),"Awaiting Sync")'
                f'&"  •  YPP Core: 4,000h Long-Form (365d) / 10M Shorts (90d)"'
            )
        else:
            hud[1][0] = (
                f'="Channels: "&COUNTA({C}!A2:A20)&" Registered  •  Videos Indexed: "&COUNTA({V}!A2:A2500)'
                f'&"  •  Playlists: "&COUNTA({PL}!A2:A500)&"  •  Last Sync: "&IF({HAS_DATA},TEXT({MAX_DT},"yyyy-mm-dd"),"Awaiting Sync")'
                f'&"  •  Relay: "&\'📡 CONTEXT_IN\'!F2&"  •  Hitch: "&IF({P}!B10=TRUE,"⚓ PROTECTED","STANDARD")'
            )

        # Section 1: 9-Horizon YPP Long-Form vs Short-Form Matrix (Rows 4..14 -> idx 3..13, Cols A..O)
        scope_tag = f"{channel_key} DEDICATED" if channel_key else "COMBINED PORTFOLIO"
        hud[3][0] = f"1. MULTI-HORIZON YPP STUDIO MATRIX ({scope_tag} • LONG-FORM 4,000H CORE vs SHORT-FORM 10M/90D FUNNEL)"
        hud[4][0:15] = [
            "Time Horizon", "Window Days",
            "Combined Views", "Long-Form Views", "Short-Form Views", "Engaged Views",
            "Combined Watch Hrs", "Long-Form Watch Hrs", "Short-Form Watch Hrs", "Long-Form Watch %",
            "Net Subs", "Videos Published", "Artifact XP", "Traction XP", "Total XP",
        ]

        def raw_sum(col_let: str, cutoff_expr: Optional[str]) -> str:
            if cutoff_expr is None:
                if channel_key:
                    return f'SUMIFS({R}!${col_let}$2:${col_let}$4000,{R}!$C$2:$C$4000,"{channel_key}")'
                return f'SUM({R}!${col_let}$2:${col_let}$4000)'
            if channel_key:
                return f'SUMIFS({R}!${col_let}$2:${col_let}$4000,{R}!$C$2:$C$4000,"{channel_key}",{R}!$B$2:$B$4000,">="&{cutoff_expr})'
            return f'SUMIFS({R}!${col_let}$2:${col_let}$4000,{R}!$B$2:$B$4000,">="&{cutoff_expr})'

        def gl_sum(col_let: str, cutoff_expr: Optional[str]) -> str:
            if cutoff_expr is None:
                if channel_key:
                    return f'SUMIFS({G}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{G}!$B$2:$B${ENGINE_ROWS_MAX},"{channel_key}")'
                return f'SUM({G}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX})'
            if channel_key:
                return f'SUMIFS({G}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{G}!$B$2:$B${ENGINE_ROWS_MAX},"{channel_key}",{G}!$A$2:$A${ENGINE_ROWS_MAX},">="&{cutoff_expr})'
            return f'SUMIFS({G}!${col_let}$2:${col_let}${ENGINE_ROWS_MAX},{G}!$A$2:$A${ENGINE_ROWS_MAX},">="&{cutoff_expr})'

        for i, (h_label, h_days) in enumerate(STUDIO_HORIZONS):
            r = 6 + i
            cutoff = None if h_days >= 90000 else f"({MAX_DT}-{h_days-1})"
            f_views   = f'=IF(NOT({HAS_DATA}),"",{raw_sum("D", cutoff)})'
            f_lf_vw   = f'=IF(NOT({HAS_DATA}),"",{raw_sum("Q", cutoff)})'
            f_sf_vw   = f'=IF(NOT({HAS_DATA}),"",{raw_sum("S", cutoff)})'
            f_engv    = f'=IF(NOT({HAS_DATA}),"",{raw_sum("E", cutoff)})'
            f_wh      = f'=IF(NOT({HAS_DATA}),"",ROUND({raw_sum("F", cutoff)}/60,2))'
            f_lf_wh   = f'=IF(NOT({HAS_DATA}),"",ROUND({raw_sum("R", cutoff)}/60,2))'
            f_sf_wh   = f'=IF(NOT({HAS_DATA}),"",ROUND({raw_sum("T", cutoff)}/60,2))'
            f_lf_pct  = f'=IF(OR(NOT(ISNUMBER(G{r})),G{r}=0,NOT(ISNUMBER(H{r}))),"",ROUND(H{r}/G{r}*100,1))'
            f_subs    = f'=IF(NOT({HAS_DATA}),"",{raw_sum("J", cutoff)}-{raw_sum("K", cutoff)})'
            if cutoff is None:
                f_pubs = f'=IF(NOT({HAS_VID}),"",COUNTIF({V}!$B$2:$B$2500,"{channel_key}"))' if channel_key else f'=IF(NOT({HAS_VID}),"",COUNTA({V}!$A$2:$A$2500))'
            else:
                cutoff_txt = f'TEXT({cutoff},"yyyy-mm-dd")'
                if channel_key:
                    f_pubs = f'=IF(OR(NOT({HAS_VID}),NOT({HAS_DATA})),"",COUNTIFS({V}!$B$2:$B$2500,"{channel_key}",{V}!$D$2:$D$2500,">="&{cutoff_txt}))'
                else:
                    f_pubs = f'=IF(OR(NOT({HAS_VID}),NOT({HAS_DATA})),"",COUNTIFS({V}!$D$2:$D$2500,">="&{cutoff_txt}))'
            f_axp = f'=IF(NOT({HAS_DATA}),"",ROUND({gl_sum("H", cutoff)},1))'
            f_txp = f'=IF(NOT({HAS_DATA}),"",ROUND({gl_sum("I", cutoff)},1))'
            f_tot = f'=IF(OR(NOT(ISNUMBER(M{r})),NOT(ISNUMBER(N{r}))),"",ROUND(M{r}+N{r},1))'
            hud[5 + i][0:15] = [
                h_label, h_days, f_views, f_lf_vw, f_sf_vw, f_engv,
                f_wh, f_lf_wh, f_sf_wh, f_lf_pct,
                f_subs, f_pubs, f_axp, f_txp, f_tot,
            ]

        # Section 2 (Cols A..G, Rows 16..21) & Section 3: Weekly Traffic Sources (Cols I..L, Rows 16..22)
        hud[15][0] = (
            f"2. {channel_key} FORMAT CATALOG & YPP MONETIZATION GATE TRACKER"
            if channel_key else
            "2. CHANNEL & FORMAT INTELLIGENCE (CANVAS_NOMAD vs GILDED_AI • LONGS vs SHORTS)"
        )
        hud[15][8] = f"3. WEEKLY TRAFFIC SOURCES ({scope_tag})"
        hud[16][0:7] = ["Segment / Format", "Videos Indexed", "Catalog Views", "Catalog Likes", "Daily Watch Hrs", "Artifact XP", "YPP Role / Gate"]
        hud[16][8:12] = ["Traffic Source", "Views", "Engaged Views", "Watch Minutes"]

        if channel_key:
            hud[17][0:7] = [
                "Long-Form (>180s)",
                f'=IF(NOT({HAS_VID}),0,COUNTIFS({V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Long_Form"))',
                f'=IF(NOT({HAS_VID}),0,SUMIFS({V}!$G$2:$G$2500,{V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Long_Form"))',
                f'=IF(NOT({HAS_VID}),0,SUMIFS({V}!$J$2:$J$2500,{V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Long_Form"))',
                "=IF(ISNUMBER(H14),H14,0)",
                f'=IF(NOT({HAS_DATA}),0,ROUND(SUMIFS({G}!$D$2:$D${ENGINE_ROWS_MAX},{G}!$B$2:$B${ENGINE_ROWS_MAX},"{channel_key}")*{P}!$B$11,1))',
                '=IF(ISNUMBER(H11),TEXT(ROUND(H11/4000*100,1),"0.0")&"% of 4,000h YPP (365d)","YPP 4,000h Core")',
            ]
            hud[18][0:7] = [
                "Shorts (<=180s)",
                f'=IF(NOT({HAS_VID}),0,COUNTIFS({V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Short"))',
                f'=IF(NOT({HAS_VID}),0,SUMIFS({V}!$G$2:$G$2500,{V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Short"))',
                f'=IF(NOT({HAS_VID}),0,SUMIFS({V}!$J$2:$J$2500,{V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Short"))',
                "=IF(ISNUMBER(I14),I14,0)",
                f'=IF(NOT({HAS_DATA}),0,ROUND(SUMIFS({G}!$E$2:$E${ENGINE_ROWS_MAX},{G}!$B$2:$B${ENGINE_ROWS_MAX},"{channel_key}")*{P}!$B$12,1))',
                '=IF(ISNUMBER(E9),TEXT(ROUND(E9/10000000*100,2),"0.00")&"% of 10M YPP (90d)","YPP 10M/90d Funnel")',
            ]
            hud[19][0:7] = [
                f"{channel_key} Total",
                "=B18+B19", "=C18+C19", "=D18+D19",
                "=IF(ISNUMBER(G14),G14,0)",
                f'=IF(NOT({HAS_DATA}),0,ROUND({gl_sum("H", None)},1))',
                '=IF(ISNUMBER(H11),SPARKLINE(MIN(4000,H11),{"charttype","bar";"max",4000;"color1","#10B981";"color2","#E2E8F0"}),"")',
            ]
            hud[20][0:7] = [
                "Curated Playlists",
                f'=COUNTIF({PL}!$B$2:$B$500,"{channel_key}")',
                "", "", "",
                f'=IF(NOT({HAS_DATA}),0,ROUND(SUMIFS({G}!$F$2:$F${ENGINE_ROWS_MAX},{G}!$B$2:$B${ENGINE_ROWS_MAX},"{channel_key}")*{P}!$B$13,1))',
                "Catalog Organization Artifacts",
            ]
            hud[17][8] = f'=IF(NOT({HAS_TRF}),"",IFERROR(QUERY({T}!A2:G500,"select D, sum(E), sum(F), sum(G) where C = \'{channel_key}\' and D is not null group by D order by sum(E) desc limit 5 label D \'\', sum(E) \'\', sum(F) \'\', sum(G) \'\'",0),""))'
        else:
            seg_specs = [
                ("CANVAS_NOMAD", False, "Primary Travel / Adventure Brand"),
                ("GILDED_AI",    False, "AI Systems & Architecture Brand"),
                ("Long_Form",    True,  "YPP 4,000h Watch-Hour Core"),
                ("Short",        True,  "YPP 10M/90d Discovery Funnel"),
            ]
            for idx, (skey, is_fmt, role_note) in enumerate(seg_specs):
                crit_col = f"{V}!$F$2:$F$2500" if is_fmt else f"{V}!$B$2:$B$2500"
                f_cnt = f'=IF(NOT({HAS_VID}),0,COUNTIF({crit_col},"{skey}"))'
                f_vw  = f'=IF(NOT({HAS_VID}),0,SUMIF({crit_col},"{skey}",{V}!$G$2:$G$2500))'
                f_lk  = f'=IF(NOT({HAS_VID}),0,SUMIF({crit_col},"{skey}",{V}!$J$2:$J$2500))'
                if is_fmt:
                    f_wh = "=IF(ISNUMBER(H14),H14,0)" if skey == "Long_Form" else "=IF(ISNUMBER(I14),I14,0)"
                    f_ax = f'=IF(NOT({HAS_DATA}),0,ROUND(SUM({G}!$D$2:$D${ENGINE_ROWS_MAX})*{P}!$B$11,1))' if skey == "Long_Form" else f'=IF(NOT({HAS_DATA}),0,ROUND(SUM({G}!$E$2:$E${ENGINE_ROWS_MAX})*{P}!$B$12,1))'
                    lbl = "Long-Form (>180s)" if skey == "Long_Form" else "Shorts (<=180s)"
                else:
                    f_wh = f'=IF(NOT({HAS_DATA}),0,ROUND(SUMIF({R}!$C$2:$C$4000,"{skey}",{R}!$F$2:$F$4000)/60,2))'
                    f_ax = f'=IF(NOT({HAS_DATA}),0,ROUND(SUMIF({G}!$B$2:$B${ENGINE_ROWS_MAX},"{skey}",{G}!$H$2:$H${ENGINE_ROWS_MAX}),1))'
                    lbl = skey
                hud[17 + idx][0:7] = [lbl, f_cnt, f_vw, f_lk, f_wh, f_ax, role_note]
            hud[17][8] = f'=IF(NOT({HAS_TRF}),"",IFERROR(QUERY({T}!A2:G500,"select D, sum(E), sum(F), sum(G) where D is not null group by D order by sum(E) desc limit 5 label D \'\', sum(E) \'\', sum(F) \'\', sum(G) \'\'",0),""))'

        # Section 4: Artifact XP & Behavioral/Blended Conscientiousness Strip (Rows 24..26 -> idx 23..25)
        hud[23][0] = f"4. ARTIFACT XP & BEHAVIORAL CONSCIENTIOUSNESS ({scope_tag} • TRAIT 56.2 × 60% EXECUTION BLEND)"
        hud[24][0:11] = [
            "7d Artifact XP", "Lifetime Artifact XP", "Lifetime Traction XP", "Playlists Indexed",
            "Trait C Baseline", "Behavioral C (0-100)", "Blended C (0-100)", "Conscientiousness Gauge",
            "Execution Tier", "CANVAS_NOMAD Status", "GILDED_AI Status",
        ]
        hud[25][0:11] = [
            f'=IF(NOT({HAS_DATA}),"",{xp_win(7, channel_key, "H")})',
            f'=IF(NOT({HAS_DATA}),"",ROUND({gl_sum("H", None)},1))',
            f'=IF(NOT({HAS_DATA}),"",ROUND({gl_sum("I", None)},1))',
            f'=COUNTIF({PL}!$B$2:$B$500,"{channel_key}")' if channel_key else f'=COUNTA({PL}!$A$2:$A$500)',
            f"={P}!B15",
            "=LOOKER_YOUTUBE!E27",
            "=LOOKER_YOUTUBE!E28",
            '=IF(ISNUMBER(G26),SPARKLINE(G26,{"charttype","bar";"max",100;"color1","#10B981";"color2","#E2E8F0"}),"")',
            "='📤 SIGNALS_OUT'!E12",
            f"={C}!H2",
            f"={C}!H3",
        ]

        # Section 5: TOP 10 LONG-FORM VIDEOS (Monetization & Retention Engine, >180s) — Rows 28..39 (idx 27..38)
        hud[27][0] = f"5. TOP 10 LONG-FORM VIDEOS — MONETIZATION & RETENTION ENGINE (>180s • {scope_tag})"
        hud[28][0:8] = ["Channel", "Video Title", "Published", "Duration (s)", "Lifetime Views", "Engaged Views", "Watch Mins", "Likes"]
        lf_where = f"where B = '{channel_key}' and F = 'Long_Form' and A is not null" if channel_key else "where F = 'Long_Form' and A is not null"
        lf_cnt = (
            f'COUNTIFS({V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Long_Form")'
            if channel_key else
            f'COUNTIF({V}!$F$2:$F$2500,"Long_Form")'
        )
        hud[29][0] = (
            f'=IF(OR(NOT({HAS_VID}),{lf_cnt}=0),"No Long-Form videos indexed yet",'
            f'IFERROR(QUERY({V}!A2:K2500,"select B, C, D, E, G, H, I, J {lf_where} order by G desc limit 10",0),""))'
        )

        # Section 6: TOP 10 SHORT-FORM VIDEOS (Discovery & Reach Funnel, <=180s) — Rows 41..52 (idx 40..51)
        hud[40][0] = f"6. TOP 10 SHORT-FORM VIDEOS — DISCOVERY & REACH FUNNEL (<=180s • {scope_tag})"
        hud[41][0:8] = ["Channel", "Video Title", "Published", "Duration (s)", "Lifetime Views", "Engaged Views", "Watch Mins", "Likes"]
        sf_where = f"where B = '{channel_key}' and F = 'Short' and A is not null" if channel_key else "where F = 'Short' and A is not null"
        sf_cnt = (
            f'COUNTIFS({V}!$B$2:$B$2500,"{channel_key}",{V}!$F$2:$F$2500,"Short")'
            if channel_key else
            f'COUNTIF({V}!$F$2:$F$2500,"Short")'
        )
        hud[42][0] = (
            f'=IF(OR(NOT({HAS_VID}),{sf_cnt}=0),"No Short-Form videos indexed yet",'
            f'IFERROR(QUERY({V}!A2:K2500,"select B, C, D, E, G, H, I, J {sf_where} order by G desc limit 10",0),""))'
        )
        return hud[:43]

    # 10. 💰 YPP_MONETIZATION_RADAR (Tier 1 & Tier 2 YPP Eligibility + Daily Long-Form Watch-Hour Pace & Est. Days to Unlock)
    def build_ypp_monetization_radar() -> List[List[object]]:
        rad = [[""] * 13 for _ in range(24)]
        rad[0][0] = "💰 LIFE OS v3.0 — YOUTUBE PARTNER PROGRAM (YPP) MONETIZATION RADAR (TIER 1 & TIER 2 PACE ENGINE)"
        rad[1][0] = (
            f'="Last Sync Anchor: "&IF({HAS_DATA},TEXT({MAX_DT},"yyyy-mm-dd"),"Awaiting Sync")'
            f'&"  •  Tier 1 (Fan Funding): 500 Subs + (3,000 Long-Form Hrs / 365d OR 3M Shorts / 90d)"'
            f'&"  •  Tier 2 (Ad Revenue): 1,000 Subs + (4,000 Long-Form Hrs / 365d OR 10M Shorts / 90d)"'
        )

        # Section 1: Channel Snapshot & YPP Eligibility Baseline (Rows 4..8 -> idx 3..7)
        rad[3][0] = "1. LIVE CHANNEL SUBSCRIBERS, 365D LONG-FORM WATCH HOURS & 90D SHORTS VIEWS BASELINE"
        rad[4][0:13] = [
            "Channel_Key", "Channel_Name", "Created_Date", "Current_Subs",
            "LF_Watch_Hrs_365d", "SF_Views_90d", "SF_Watch_Hrs_90d",
            "Combined_Watch_Hrs_365d", "LF_Watch_Share_%", "Monetized_Flag",
            "Tier_1_Status", "Tier_2_Status", "Primary_YPP_Path",
        ]
        ch_specs = [
            (6, 2, "CANVAS_NOMAD", "The Canvas Nomad"),
            (7, 3, "GILDED_AI",    "The Gilded AI"),
        ]
        for row_num, reg_r, ck, cname in ch_specs:
            idx = row_num - 1
            f_created = f'=IF(OR(ISBLANK({C}!L{reg_r}),{C}!L{reg_r}=""),"Run Day-1 Backfill",{C}!L{reg_r})'
            f_subs = (
                f'=IF(ISNUMBER({C}!K{reg_r}),{C}!K{reg_r},'
                f'IF(NOT({HAS_DATA}),0,MAX(0,{sum_win("J", None, ck)}-{sum_win("K", None, ck)})))'
            )
            f_lf365 = f'=IF(NOT({HAS_DATA}),0,ROUND({sum_win("R", 365, ck)}/60,2))'
            f_sf90v = f'=IF(NOT({HAS_DATA}),0,{sum_win("S", 90, ck)})'
            f_sf90h = f'=IF(NOT({HAS_DATA}),0,ROUND({sum_win("T", 90, ck)}/60,2))'
            f_comb  = f'=IF(NOT({HAS_DATA}),0,ROUND({sum_win("F", 365, ck)}/60,2))'
            f_share = f'=IF(OR(NOT(ISNUMBER(H{row_num})),H{row_num}=0),"",ROUND(E{row_num}/H{row_num}*100,1))'
            f_mon   = f'={C}!G{reg_r}'
            f_t1st  = (
                f'=IF(J{row_num}=TRUE,"✅ MONETIZED",'
                f'IF(AND(D{row_num}>=500,OR(E{row_num}>=3000,F{row_num}>=3000000)),"🟢 TIER_1_UNLOCKED",'
                f'IF(OR(D{row_num}>=250,E{row_num}>=1500,F{row_num}>=1500000),"🟡 APPROACHING","🔵 BUILDING")))'
            )
            f_t2st  = (
                f'=IF(J{row_num}=TRUE,"✅ MONETIZED",'
                f'IF(AND(D{row_num}>=1000,OR(E{row_num}>=4000,F{row_num}>=10000000)),"🟢 TIER_2_UNLOCKED",'
                f'IF(OR(D{row_num}>=500,E{row_num}>=2000,F{row_num}>=5000000),"🟡 APPROACHING","🔵 BUILDING")))'
            )
            f_path  = f'=IF((E{row_num}/4000)>=(F{row_num}/10000000),"Long-Form 4,000h Core","Shorts 10M/90d Funnel")'
            rad[idx][0:13] = [
                ck, cname, f_created, f_subs, f_lf365, f_sf90v, f_sf90h,
                f_comb, f_share, f_mon, f_t1st, f_t2st, f_path,
            ]

        # Row 8: Portfolio Reference Rollup
        rad[7][0:13] = [
            "PORTFOLIO_REF", "Combined Portfolio (Info Only)", "",
            "=SUM(D6:D7)", "=ROUND(SUM(E6:E7),2)", "=SUM(F6:F7)", "=ROUND(SUM(G6:G7),2)",
            "=ROUND(SUM(H6:H7),2)", '=IF(OR(NOT(ISNUMBER(H8)),H8=0),"",ROUND(E8/H8*100,1))',
            "", "Per-Channel Gate", "Per-Channel Gate", "YPP Evaluates Per Channel",
        ]

        # Section 2: Tier 1 YPP Radar (500 Subs + 3,000 LF Hrs/365d OR 3M Shorts Views/90d) — Rows 10..13 (idx 9..12)
        rad[9][0] = "2. TIER 1 YPP — FAN FUNDING & EARLY ACCESS (500 SUBS + 3,000 LONG-FORM WATCH HRS [365D] OR 3M SHORTS VIEWS [90D])"
        rad[10][0:12] = [
            "Channel_Key", "Subs_Target", "Subs_Current", "Subs_Pct_%", "Subs_Remaining",
            "LF_Hrs_Target", "LF_Hrs_365d", "LF_Hrs_Pct_%", "LF_Hrs_Remaining",
            "Shorts_90d_Target", "Shorts_90d_Pct_%", "Tier_1_Progress_Bar",
        ]
        for offset, (src_r, ck) in enumerate([(6, "CANVAS_NOMAD"), (7, "GILDED_AI")]):
            r = 12 + offset
            rad[r - 1][0:12] = [
                ck, 500, f"=D{src_r}",
                f"=ROUND(MIN(100,C{r}/B{r}*100),1)", f"=MAX(0,B{r}-C{r})",
                3000, f"=E{src_r}",
                f"=ROUND(MIN(100,G{r}/F{r}*100),1)", f"=ROUND(MAX(0,F{r}-G{r}),1)",
                3000000, f"=ROUND(MIN(100,F{src_r}/J{r}*100),2)",
                f'=SPARKLINE(MIN(100,MAX(H{r},K{r})),{{"charttype","bar";"max",100;"color1","#10B981";"color2","#E2E8F0"}})',
            ]

        # Section 3: Tier 2 YPP Radar (1,000 Subs + 4,000 LF Hrs/365d OR 10M Shorts Views/90d) — Rows 15..18 (idx 14..17)
        rad[14][0] = "3. TIER 2 YPP — FULL AD REVENUE PARTNER (1,000 SUBS + 4,000 LONG-FORM WATCH HRS [365D] OR 10M SHORTS VIEWS [90D])"
        rad[15][0:12] = [
            "Channel_Key", "Subs_Target", "Subs_Current", "Subs_Pct_%", "Subs_Remaining",
            "LF_Hrs_Target", "LF_Hrs_365d", "LF_Hrs_Pct_%", "LF_Hrs_Remaining",
            "Shorts_90d_Target", "Shorts_90d_Pct_%", "Tier_2_Progress_Bar",
        ]
        for offset, (src_r, ck) in enumerate([(6, "CANVAS_NOMAD"), (7, "GILDED_AI")]):
            r = 17 + offset
            rad[r - 1][0:12] = [
                ck, 1000, f"=D{src_r}",
                f"=ROUND(MIN(100,C{r}/B{r}*100),1)", f"=MAX(0,B{r}-C{r})",
                4000, f"=E{src_r}",
                f"=ROUND(MIN(100,G{r}/F{r}*100),1)", f"=ROUND(MAX(0,F{r}-G{r}),1)",
                10000000, f"=ROUND(MIN(100,F{src_r}/J{r}*100),2)",
                f'=SPARKLINE(MIN(100,MAX(H{r},K{r})),{{"charttype","bar";"max",100;"color1","#2563EB";"color2","#E2E8F0"}})',
            ]

        # Section 4: Daily Long-Form Watch-Hour Pace & Estimated Days to Unlock — Rows 20..23 (idx 19..22)
        rad[19][0] = "4. DAILY LONG-FORM WATCH-HOUR PACE & ESTIMATED DAYS TO UNLOCK (MONETIZATION VELOCITY ENGINE)"
        rad[20][0:12] = [
            "Channel_Key", "7d_LF_Hrs_Per_Day", "28d_LF_Hrs_Per_Day", "90d_LF_Hrs_Per_Day",
            "Active_Daily_Pace_Hrs", "Steady_Pace_T1_(8.22h/d)", "Steady_Pace_T2_(10.96h/d)",
            "Est_Days_to_T1_(3000h)", "Est_Days_to_T2_(4000h)",
            "Projected_T1_Unlock", "Projected_T2_Unlock", "Pace_Verdict",
        ]
        for offset, (src_r, ck) in enumerate([(6, "CANVAS_NOMAD"), (7, "GILDED_AI")]):
            r = 22 + offset
            rad[r - 1][0:12] = [
                ck,
                f'=IF(NOT({HAS_DATA}),0,ROUND({sum_win("R", 7, ck)}/60/7,2))',
                f'=IF(NOT({HAS_DATA}),0,ROUND({sum_win("R", 28, ck)}/60/28,2))',
                f'=IF(NOT({HAS_DATA}),0,ROUND({sum_win("R", 90, ck)}/60/90,2))',
                f"=IF(C{r}>0,C{r},IF(D{r}>0,D{r},B{r}))",
                "=ROUND(3000/365,2)",
                "=ROUND(4000/365,2)",
                f'=IF(E{src_r}>=3000,0,IF(E{r}<=0,"",CEILING((3000-E{src_r})/E{r},1)))',
                f'=IF(E{src_r}>=4000,0,IF(E{r}<=0,"",CEILING((4000-E{src_r})/E{r},1)))',
                f'=IF(NOT(ISNUMBER(H{r})),"",IF(H{r}=0,"UNLOCKED",TEXT({MAX_DT}+H{r},"yyyy-mm-dd")))',
                f'=IF(NOT(ISNUMBER(I{r})),"",IF(I{r}=0,"UNLOCKED",TEXT({MAX_DT}+I{r},"yyyy-mm-dd")))',
                f'=IF(E{src_r}>=4000,"✅ YPP_4000H_MET",IF(E{r}>=G{r},"🚀 ON_PACE_FOR_T2",IF(E{r}>=F{r},"📈 ON_PACE_FOR_T1",IF(E{r}>0,"⚡ ACCELERATE_LONG_FORM","⏳ AWAITING_BACKFILL"))))',
            ]
        return rad[:23]

    return {
        "📊 YT_EXECUTIVE_HUD": build_studio_hud("📺 LIFE OS v3.0 — COMBINED PORTFOLIO YOUTUBE STUDIO MIRROR (9 HORIZONS • YPP LONG/SHORT SPLIT)", None),
        "🧭 HUD_CANVAS_NOMAD": build_studio_hud("🧭 LIFE OS v3.0 — THE CANVAS NOMAD STUDIO MIRROR (DEDICATED 9-HORIZON YPP COCKPIT)", "CANVAS_NOMAD"),
        "🤖 HUD_GILDED_AI":    build_studio_hud("🤖 LIFE OS v3.0 — THE GILDED AI STUDIO MIRROR (DEDICATED 9-HORIZON YPP COCKPIT)", "GILDED_AI"),
        "💰 YPP_MONETIZATION_RADAR": build_ypp_monetization_radar(),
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

    existing_gp = {s["properties"]["title"]: s["properties"].get("gridProperties", {}) for s in meta["sheets"]}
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
        else:
            cur_rc = existing_gp[title].get("rowCount", 0)
            cur_cc = existing_gp[title].get("columnCount", 0)
            if cur_rc < rc or cur_cc < cc:
                prep_reqs.append({
                    "updateSheetProperties": {
                        "properties": {
                            "sheetId": existing[title],
                            "gridProperties": {"rowCount": max(cur_rc, rc), "columnCount": max(cur_cc, cc)},
                        },
                        "fields": "gridProperties.rowCount,gridProperties.columnCount",
                    }
                })

    if prep_reqs:
        gs_raw_batch(spreadsheet_id, prep_reqs)

    meta = gs_info(spreadsheet_id)
    sids = {s["properties"]["title"]: s["properties"].get("sheetId", 0) for s in meta["sheets"]}
    payloads = build_all_tab_payloads(hud_gid=sids["📊 YT_EXECUTIVE_HUD"])

    HUD_TABS = ["📊 YT_EXECUTIVE_HUD", "🧭 HUD_CANVAS_NOMAD", "🤖 HUD_GILDED_AI"]
    YPP_TAB = "💰 YPP_MONETIZATION_RADAR"

    # Clear old HUD & YPP Radar values, unmerge any legacy merges & remove existing charts
    clear_reqs = []
    sheets_by_title = {s["properties"]["title"]: s for s in meta["sheets"]}
    for ht in HUD_TABS + [YPP_TAB]:
        hs_id = sids[ht]
        end_r = 56 if ht in HUD_TABS else 30
        end_c = 16 if ht in HUD_TABS else 14
        clear_reqs.append({"unmergeCells": {"range": {"sheetId": hs_id, "startRowIndex": 0, "endRowIndex": end_r, "startColumnIndex": 0, "endColumnIndex": end_c}}})
        clear_reqs.append({
            "updateCells": {
                "range": {"sheetId": hs_id, "startRowIndex": 0, "endRowIndex": end_r, "startColumnIndex": 0, "endColumnIndex": end_c},
                "fields": "userEnteredValue",
            }
        })
        for ch_obj in sheets_by_title[ht].get("charts", []):
            if ch_obj.get("chartId") is not None:
                clear_reqs.append({"deleteEmbeddedObject": {"objectId": ch_obj["chartId"]}})
    gs_raw_batch(spreadsheet_id, clear_reqs)

    # Write non-destructive tabs: preserve existing synced rows in RAW_* and CHANNEL_REGISTRY!
    small_ops = []
    for raw_t in ["📥 RAW_CHANNEL_DAILY", "📥 RAW_VIDEO_SNAPSHOT", "📥 RAW_TRAFFIC_WEEKLY", "📥 RAW_PLAYLIST_SNAPSHOT"]:
        existing_hdr = gs_read(spreadsheet_id, f"'{raw_t}'!A1:Z1")
        rows = payloads[raw_t]
        if not existing_hdr or len(existing_hdr[0]) < len(rows[0]):
            end_col = col_letter(len(rows[0]))
            small_ops.append({"op": "write", "range": f"'{raw_t}'!A1:{end_col}1", "data": rows})

    reg_existing = gs_read(spreadsheet_id, "'⚙️ CHANNEL_REGISTRY'!A1:L3")
    if len(reg_existing) < 2:
        rows = payloads["⚙️ CHANNEL_REGISTRY"]
        end_col = col_letter(max(len(r) for r in rows))
        small_ops.append({"op": "write", "range": f"'⚙️ CHANNEL_REGISTRY'!A1:{end_col}{len(rows)}", "data": rows})
    elif len(reg_existing[0]) < len(CHANNEL_REGISTRY_HEADERS):
        end_col = col_letter(len(CHANNEL_REGISTRY_HEADERS))
        small_ops.append({"op": "write", "range": f"'⚙️ CHANNEL_REGISTRY'!A1:{end_col}1", "data": [CHANNEL_REGISTRY_HEADERS]})

    for title in ["🎛️ PARAM_CONFIG_HUB", "🧩 MODULE_META", "📡 CONTEXT_IN", "📤 SIGNALS_OUT", "LOOKER_YOUTUBE", YPP_TAB] + HUD_TABS:
        rows = payloads[title]
        end_col = col_letter(max(len(r) for r in rows))
        small_ops.append({"op": "write", "range": f"'{title}'!A1:{end_col}{len(rows)}", "data": rows})
    gs_batch(spreadsheet_id, small_ops)

    # Write 🧮 METRICS_ENGINE & 🌱 GROWTH_LEDGER (1,825 data rows = Row 2..1826, written in safe 450-row chunks)
    CHUNK_SIZE = 450
    for title in ["🧮 METRICS_ENGINE", "🌱 GROWTH_LEDGER"]:
        rows = payloads[title]
        end_col = col_letter(max(len(r) for r in rows))
        for start_i in range(0, len(rows), CHUNK_SIZE):
            chunk = rows[start_i:start_i + CHUNK_SIZE]
            r_start = start_i + 1
            r_end = start_i + len(chunk)
            gs_batch(spreadsheet_id, [{"op": "write", "range": f"'{title}'!A{r_start}:{end_col}{r_end}", "data": chunk}])

    # Apply Law 8 Executive Styling, Number Formats, Canonical Tab Colors, hideGridlines & Embedded Charts
    def num_fmt(sheet_id, r1, r2, c1, c2, pattern):
        return {
            "repeatCell": {
                "range": {"sheetId": sheet_id, "startRowIndex": r1, "endRowIndex": r2, "startColumnIndex": c1, "endColumnIndex": c2},
                "cell": {"userEnteredFormat": {"numberFormat": {"type": "NUMBER", "pattern": pattern}}},
                "fields": "userEnteredFormat.numberFormat",
            }
        }

    def multi_series_chart(sheet_id, chart_type, title_txt, domain_range, series_specs, anchor_row, anchor_col, stacked=False, w=540, h=290):
        basic = {
            "chartType": chart_type,
            "legendPosition": "TOP_LEGEND" if len(series_specs) > 1 else "NO_LEGEND",
            "headerCount": 1,
            "domains": [{"domain": {"sourceRange": {"sources": [domain_range]}}}],
            "series": [
                {
                    "series": {"sourceRange": {"sources": [sr]}},
                    "colorStyle": {"rgbColor": rgb(chx)},
                }
                for sr, chx in series_specs
            ],
        }
        if stacked:
            basic["stackedType"] = "STACKED"
        return {
            "addChart": {
                "chart": {
                    "spec": {"title": title_txt, "basicChart": basic},
                    "position": {
                        "overlayPosition": {
                            "anchorCell": {"sheetId": sheet_id, "rowIndex": anchor_row, "columnIndex": anchor_col},
                            "widthPixels": w,
                            "heightPixels": h,
                        }
                    },
                }
            }
        }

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
        if title not in HUD_TABS and title != YPP_TAB:
            style_reqs.append(fmt_cell(sid, 0, 1, 0, cc, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"))
            style_reqs.append(fmt_cell(sid, 1, 25, 0, cc, bg="#F8FAFC", fg="#0F172A", size=10, halign="LEFT"))

    # Style ALL 3 Studio Mirror HUDs identically (0 merges, separated Long/Short Leaderboards, 3 embedded charts each!)
    for ht in HUD_TABS:
        hs = sids[ht]
        style_reqs.extend([
            fmt_cell(hs, 0, 56, 0, 16, bg="#F8FAFC", fg="#0F172A", size=10, valign="MIDDLE", wrap="WRAP"),
            fmt_cell(hs, 0, 1, 0, 15, bg="#0F172A", fg="#F8FAFC", bold=True, size=13, halign="LEFT"),
            fmt_cell(hs, 1, 2, 0, 15, bg="#1E293B", fg="#CBD5E1", italic=True, size=10, halign="LEFT"),
            # Section 1: 9-Horizon YPP Long/Short Matrix (Rows 4..14, Cols A..O)
            fmt_cell(hs, 3, 4, 0, 15, bg="#1D4ED8", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
            fmt_cell(hs, 4, 5, 0, 15, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
            fmt_cell(hs, 13, 14, 0, 15, bg="#FEF3C7", fg="#78350F", bold=True, size=10, halign="LEFT"),
            # Section 2 & 3: Format/YPP (Cols A..G) + Traffic Sources (Cols I..L)
            fmt_cell(hs, 15, 16, 0, 7, bg="#047857", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
            fmt_cell(hs, 15, 16, 8, 12, bg="#6D28D9", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
            fmt_cell(hs, 16, 17, 0, 7, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
            fmt_cell(hs, 16, 17, 8, 12, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
            # Section 4: Artifact XP & Behavioral/Blended Conscientiousness (Rows 24..26)
            fmt_cell(hs, 23, 24, 0, 11, bg="#0F172A", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
            fmt_cell(hs, 24, 25, 0, 11, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
            fmt_cell(hs, 25, 26, 0, 11, bg="#ECFDF5", fg="#065F46", bold=True, size=10, halign="LEFT"),
            # Section 5: TOP 10 LONG-FORM VIDEOS — Monetization & Retention Engine (Rows 28..39)
            fmt_cell(hs, 27, 28, 0, 8, bg="#047857", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
            fmt_cell(hs, 28, 29, 0, 8, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
            # Section 6: TOP 10 SHORT-FORM VIDEOS — Discovery & Reach Funnel (Rows 41..52)
            fmt_cell(hs, 40, 41, 0, 8, bg="#6D28D9", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
            fmt_cell(hs, 41, 42, 0, 8, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
            # Crisp number formatting
            num_fmt(hs, 5, 14, 1, 6, "#,##0"),
            num_fmt(hs, 5, 14, 6, 9, "#,##0.0"),
            num_fmt(hs, 5, 14, 9, 10, "0.0"),
            num_fmt(hs, 5, 14, 10, 12, "#,##0"),
            num_fmt(hs, 5, 14, 12, 15, "#,##0.0"),
            num_fmt(hs, 17, 21, 1, 4, "#,##0"),
            num_fmt(hs, 17, 21, 4, 6, "#,##0.0"),
            num_fmt(hs, 17, 22, 9, 12, "#,##0"),
            num_fmt(hs, 29, 39, 3, 8, "#,##0"),
            num_fmt(hs, 42, 52, 3, 8, "#,##0"),
            {"repeatCell": {"range": {"sheetId": hs, "startRowIndex": 29, "endRowIndex": 39, "startColumnIndex": 2, "endColumnIndex": 3}, "cell": {"userEnteredFormat": {"numberFormat": {"type": "DATE", "pattern": "yyyy-mm-dd"}}}, "fields": "userEnteredFormat.numberFormat"}},
            {"repeatCell": {"range": {"sheetId": hs, "startRowIndex": 42, "endRowIndex": 52, "startColumnIndex": 2, "endColumnIndex": 3}, "cell": {"userEnteredFormat": {"numberFormat": {"type": "DATE", "pattern": "yyyy-mm-dd"}}}, "fields": "userEnteredFormat.numberFormat"}},
            # 3 Embedded Native Google Sheets Charts placed cleanly below Section 6 (Row 54+)
            multi_series_chart(
                hs, "COLUMN", "Long-Form vs. Short-Form Watch Hours by Horizon",
                {"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 0, "endColumnIndex": 1},
                [
                    ({"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 7, "endColumnIndex": 8}, "#2563EB"),
                    ({"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 8, "endColumnIndex": 9}, "#F59E0B"),
                ],
                anchor_row=53, anchor_col=0, stacked=True,
            ),
            multi_series_chart(
                hs, "COLUMN", "Long-Form vs. Short-Form Views by Horizon",
                {"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 0, "endColumnIndex": 1},
                [
                    ({"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 3, "endColumnIndex": 4}, "#8B5CF6"),
                    ({"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 4, "endColumnIndex": 5}, "#06B6D4"),
                ],
                anchor_row=53, anchor_col=6, stacked=True,
            ),
            multi_series_chart(
                hs, "LINE", "Total LifeOS XP Across Time Horizons",
                {"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 0, "endColumnIndex": 1},
                [({"sheetId": hs, "startRowIndex": 4, "endRowIndex": 14, "startColumnIndex": 14, "endColumnIndex": 15}, "#10B981")],
                anchor_row=68, anchor_col=0, stacked=False,
            ),
        ] + set_col_widths(hs, [160, 240, 110, 110, 115, 115, 120, 120, 120, 115, 95, 110, 95, 95, 95, 24]))

    # Style 💰 YPP_MONETIZATION_RADAR (0 merges, Tier 1 & Tier 2 Pace Engine + 2 Embedded YPP Charts)
    ys = sids[YPP_TAB]
    style_reqs.extend([
        fmt_cell(ys, 0, 26, 0, 14, bg="#F8FAFC", fg="#0F172A", size=10, valign="MIDDLE", wrap="WRAP"),
        fmt_cell(ys, 0, 1, 0, 13, bg="#0F172A", fg="#F8FAFC", bold=True, size=13, halign="LEFT"),
        fmt_cell(ys, 1, 2, 0, 13, bg="#1E293B", fg="#CBD5E1", italic=True, size=10, halign="LEFT"),
        # Section 1: Baseline Snapshot (Rows 4..8)
        fmt_cell(ys, 3, 4, 0, 13, bg="#047857", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(ys, 4, 5, 0, 13, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        fmt_cell(ys, 7, 8, 0, 13, bg="#FEF3C7", fg="#78350F", bold=True, size=10, halign="LEFT"),
        # Section 2: Tier 1 YPP (Rows 10..13)
        fmt_cell(ys, 9, 10, 0, 12, bg="#0F766E", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(ys, 10, 11, 0, 12, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        # Section 3: Tier 2 YPP (Rows 15..18)
        fmt_cell(ys, 14, 15, 0, 12, bg="#1D4ED8", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(ys, 15, 16, 0, 12, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        # Section 4: Daily Long-Form Pace & Est. Days to Unlock (Rows 20..23)
        fmt_cell(ys, 19, 20, 0, 12, bg="#6D28D9", fg="#F8FAFC", bold=True, size=10, halign="LEFT"),
        fmt_cell(ys, 20, 21, 0, 12, bg="#1E293B", fg="#E2E8F0", bold=True, size=9, halign="LEFT"),
        fmt_cell(ys, 21, 23, 0, 12, bg="#ECFDF5", fg="#065F46", bold=True, size=10, halign="LEFT"),
        # Number formats
        num_fmt(ys, 5, 8, 3, 4, "#,##0"),
        num_fmt(ys, 5, 8, 4, 5, "#,##0.0"),
        num_fmt(ys, 5, 8, 5, 6, "#,##0"),
        num_fmt(ys, 5, 8, 6, 9, "#,##0.0"),
        num_fmt(ys, 11, 13, 1, 3, "#,##0"),
        num_fmt(ys, 11, 13, 3, 4, "0.0"),
        num_fmt(ys, 11, 13, 4, 6, "#,##0"),
        num_fmt(ys, 11, 13, 6, 9, "#,##0.0"),
        num_fmt(ys, 11, 13, 9, 10, "#,##0"),
        num_fmt(ys, 11, 13, 10, 11, "0.00"),
        num_fmt(ys, 16, 18, 1, 3, "#,##0"),
        num_fmt(ys, 16, 18, 3, 4, "0.0"),
        num_fmt(ys, 16, 18, 4, 6, "#,##0"),
        num_fmt(ys, 16, 18, 6, 9, "#,##0.0"),
        num_fmt(ys, 16, 18, 9, 10, "#,##0"),
        num_fmt(ys, 16, 18, 10, 11, "0.00"),
        num_fmt(ys, 21, 23, 1, 7, "0.00"),
        num_fmt(ys, 21, 23, 7, 9, "#,##0"),
        # 2 Embedded YPP Progress Charts
        multi_series_chart(
            ys, "COLUMN", "Tier 1 YPP Gate Progress (%) — Subs (500) vs Long-Form (3,000h)",
            {"sheetId": ys, "startRowIndex": 10, "endRowIndex": 13, "startColumnIndex": 0, "endColumnIndex": 1},
            [
                ({"sheetId": ys, "startRowIndex": 10, "endRowIndex": 13, "startColumnIndex": 3, "endColumnIndex": 4}, "#10B981"),
                ({"sheetId": ys, "startRowIndex": 10, "endRowIndex": 13, "startColumnIndex": 7, "endColumnIndex": 8}, "#06B6D4"),
            ],
            anchor_row=24, anchor_col=0, stacked=False,
        ),
        multi_series_chart(
            ys, "COLUMN", "Tier 2 YPP Gate Progress (%) — Subs (1,000) vs Long-Form (4,000h)",
            {"sheetId": ys, "startRowIndex": 15, "endRowIndex": 18, "startColumnIndex": 0, "endColumnIndex": 1},
            [
                ({"sheetId": ys, "startRowIndex": 15, "endRowIndex": 18, "startColumnIndex": 3, "endColumnIndex": 4}, "#2563EB"),
                ({"sheetId": ys, "startRowIndex": 15, "endRowIndex": 18, "startColumnIndex": 7, "endColumnIndex": 8}, "#8B5CF6"),
            ],
            anchor_row=24, anchor_col=6, stacked=False,
        ),
    ] + set_col_widths(ys, [150, 155, 130, 120, 135, 130, 135, 135, 135, 145, 150, 175, 190, 24]))

    gl_sid = sids["🌱 GROWTH_LEDGER"]
    style_reqs.extend([
        num_fmt(gl_sid, 1, ENGINE_ROWS_MAX, 3, 7, "#,##0"),
        num_fmt(gl_sid, 1, ENGINE_ROWS_MAX, 7, 11, "#,##0.0"),
        num_fmt(gl_sid, 1, ENGINE_ROWS_MAX, 11, 13, "0.0"),
    ])

    style_reqs.extend(set_col_widths(sids["⚙️ CHANNEL_REGISTRY"], [135, 175, 155, 210, 155, 215, 115, 145, 175, 155, 145, 155]))
    style_reqs.extend(set_col_widths(sids["🎛️ PARAM_CONFIG_HUB"], [230, 115, 120, 440]))
    style_reqs.extend(set_col_widths(sids["🧩 MODULE_META"], [175, 290, 460]))
    style_reqs.extend(set_col_widths(sids["📡 CONTEXT_IN"], [215, 230, 155, 145, 145, 215]))
    style_reqs.extend(set_col_widths(sids["📤 SIGNALS_OUT"], [245, 210, 225, 175, 165, 100, 165]))
    style_reqs.extend(set_col_widths(sids["LOOKER_YOUTUBE"], [145, 130, 185, 265, 125, 155, 105, 130, 155]))

    gs_raw_batch(spreadsheet_id, style_reqs)

    # Full 16-Tab Audit (#REF!, #DIV/0!, #VALUE!, #NAME?, #N/A, #NUM!, #ERROR!)
    time.sleep(3.0)
    audit_meta = gs_info(spreadsheet_id)
    unexpected_errors = []
    missing_hide = []
    total_merges = 0
    tab_gids = {}
    hud_charts = {}
    engine_row_checks = {}

    for s in audit_meta["sheets"]:
        p = s["properties"]
        if p.get("sheetType", "GRID") != "GRID":
            continue
        t = p["title"]
        tab_gids[t] = p.get("sheetId", 0)
        if t in HUD_TABS + [YPP_TAB]:
            hud_charts[t] = len(s.get("charts", []))
        if not p.get("gridProperties", {}).get("hideGridlines", False):
            missing_hide.append(t)
        total_merges += len(s.get("merges", []))
        scan_rows = 60
        vals = gs_read(spreadsheet_id, f"'{t}'!A1:Z{scan_rows}")
        for ri, row in enumerate(vals, 1):
            for ci, cell in enumerate(row, 1):
                cv = str(cell).strip()
                if cv in ERRORS:
                    unexpected_errors.append((t, f"{col_letter(ci)}{ri}", cv))
        # Also verify bottom boundary of 1,825-row 5-year engines (Rows 1815..1826)
        if t in ("🧮 METRICS_ENGINE", "🌱 GROWTH_LEDGER"):
            tail = gs_read(spreadsheet_id, f"'{t}'!A1815:Q1826")
            tail_nonempty = 0
            for ri_off, row in enumerate(tail):
                for ci, cell in enumerate(row, 1):
                    cv = str(cell).strip()
                    if cv in ERRORS:
                        unexpected_errors.append((t, f"{col_letter(ci)}{1815 + ri_off}", cv))
                    if cv != "":
                        tail_nonempty += 1
            engine_row_checks[t] = {"capacity_rows": ENGINE_ROWS_MAX - 1, "tail_1815_1826_nonempty": tail_nonempty}

    report = {
        "spreadsheet_id": spreadsheet_id,
        "tab_count": len(audit_meta["sheets"]),
        "hud_charts": hud_charts,
        "tab_gids": tab_gids,
        "unexpected_errors": unexpected_errors,
        "missing_hide_gridlines": missing_hide,
        "total_merges": total_merges,
        "engine_5yr_capacity": engine_row_checks,
        "ypp_radar_r5_r8": gs_read(spreadsheet_id, "'💰 YPP_MONETIZATION_RADAR'!A5:M8"),
        "ypp_radar_pace_r21_r23": gs_read(spreadsheet_id, "'💰 YPP_MONETIZATION_RADAR'!A21:L23"),
        "hud_portfolio_longs_r28_r32": gs_read(spreadsheet_id, "'📊 YT_EXECUTIVE_HUD'!A28:H32"),
        "hud_portfolio_shorts_r41_r45": gs_read(spreadsheet_id, "'📊 YT_EXECUTIVE_HUD'!A41:H45"),
        "hud_gilded_shorts_r41_r43": gs_read(spreadsheet_id, "'🤖 HUD_GILDED_AI'!A41:H43"),
        "context_in_f2": gs_read(spreadsheet_id, "'📡 CONTEXT_IN'!F2"),
    }
    print(json.dumps(report, indent=2))
    return spreadsheet_id, report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Provision LifeOS v3.0 YouTube_Analytics_Engine spreadsheet.")
    parser.add_argument("--spreadsheet-id", default=None, help="Optional existing Spreadsheet ID to update idempotently.")
    args = parser.parse_args()
    provision_spreadsheet(args.spreadsheet_id)
