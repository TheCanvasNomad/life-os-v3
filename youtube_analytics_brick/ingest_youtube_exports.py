#!/usr/bin/env python3
"""
LifeOS v3.0 — YouTube Exports Ingestion & Executive Dashboard Generator
File: youtube_analytics_brick/ingest_youtube_exports.py

Transforms the 7 YouTube Studio exports into the 7 analytical & dashboard tabs
inside YouTube_Analytics_Engine (ID_YOUTUBE_ANALYTICS):
  1. 📈 EXPORTS_DASHBOARD     (Executive KPIs, Long/Short split, custom metrics,
                               6-col Topic Clusters, split Top-10 Long/Short, 2 charts)
  2. 🗓️ EXPORT_MONTHLY_TRENDS (Monthly views, active days, spikes, MoM growth)
  3. 🎬 EXPORT_UNIFIED_VIDEOS (832 unique video IDs + Composite_Score_0_100)
  4. 📜 EXPORT_HIST_TOP500    (Historical 2021-24 Top 500 + Total at Row 2 + custom ratios)
  5. ⚡ EXPORT_RECENT_2025    (Recent 2025 window Top 500 + Total at Row 2 + custom ratios)
  6. 📚 EXPORT_MASTER_1512    (Full 1,512-video catalog + format tiers + topic clusters)
  7. ⏱️ EXPORT_DAILY_1219     (1,219 daily rows + 7d/28d/90d rolling + Momentum + Active flag)

Strictly obeys LifeOS v3.0 Laws 1-8 (0 merged cells, hideGridlines: true,
100% blank-safe dynamic formulas, 0 errors across all tabs).
"""

import json
import math
import re
from collections import defaultdict
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


EXPORT_TAB_SPECS = [
    ("📈 EXPORTS_DASHBOARD",     "#1B365D", 65,   14, 2),
    ("🗓️ EXPORT_MONTHLY_TRENDS", "#2C5282", 60,   12, 1),
    ("🎬 EXPORT_UNIFIED_VIDEOS", "#0F766E", 860,  22, 1),
    ("📜 EXPORT_HIST_TOP500",    "#7C3AED", 520,  30, 1),
    ("⚡ EXPORT_RECENT_2025",    "#D97706", 520,  33, 1),
    ("📚 EXPORT_MASTER_1512",    "#1E40AF", 1540, 13, 1),
    ("⏱️ EXPORT_DAILY_1219",     "#059669", 1240, 13, 1),
]


def to_float(val: Any) -> float:
    if val is None or val == "":
        return 0.0
    try:
        return float(str(val).replace(",", "").strip())
    except ValueError:
        return 0.0


def to_int(val: Any) -> int:
    return int(round(to_float(val)))


def parse_clock_duration(raw: Any) -> int:
    """Parse MM:SS, HH:MM:SS, or raw integer seconds into integer seconds."""
    if raw is None:
        return 0
    s = str(raw).strip()
    if not s or "invalid" in s.lower():
        return 0
    if re.fullmatch(r"\d+(\.\d+)?", s):
        return int(round(float(s)))
    parts = s.split(":")
    if all(p.isdigit() for p in parts):
        if len(parts) == 2:
            return int(parts[0]) * 60 + int(parts[1])
        if len(parts) == 3:
            a, b, c = int(parts[0]), int(parts[1]), int(parts[2])
            # Google Sheets often serializes MM:SS exports as MM:SS:00 (e.g., 29:31:00 = 29m 31s)
            if c == 0 and a >= 10:
                return a * 60 + b
            return a * 3600 + b * 60 + c
    return 0


def format_seconds_label(sec: int) -> str:
    if sec <= 0:
        return "0s"
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    if h > 0:
        return f"{h}h {m:02d}m {s:02d}s"
    if m > 0:
        return f"{m}m {s:02d}s"
    return f"{s}s"


def classify_export_format(sec: int) -> Tuple[str, str]:
    """Return (Format_Type, Format_Tier) obeying >180s Long_Form vs <=60s / 61-180s Short_Form."""
    if sec > 180:
        return ("Long_Form", "Long_Form (>180s)")
    if sec <= 60:
        return ("Short_Form", "Classic_Short (<=60s)")
    return ("Short_Form", "Extended_Short (61-180s)")


TOPIC_RULES = [
    ("Philippines", [r"\bphilippines?\b", r"\bmanila\b", r"\bmakati\b", r"\bcebu\b", r"\brizal\b", r"\bpaco\b", r"\bburgos\b", r"\bboracay\b", r"\bpalawan\b", r"\bbohol\b", r"\btagaytay\b", r"\bangel[eo]s\b", r"\bbgc\b", r"🇵🇭"]),
    ("Vietnam",     [r"\bvietnam\b", r"\bhanoi\b", r"\bsaigon\b", r"\bho chi minh\b", r"\bda nang\b", r"\bhoi an\b", r"\bha long\b", r"\bhalong\b", r"\bsapa\b", r"\bninh binh\b", r"\bpho\b", r"🇻🇳"]),
    ("Thailand",    [r"\bthailand\b", r"\bpattaya\b", r"\bbangkok\b", r"\bphuket\b", r"\bchiang mai\b", r"\bsoi 6\b", r"\blk metro\b", r"\bwalking street\b", r"\bkrabi\b", r"\bsamui\b", r"🇹🇭"]),
    ("Colombia & LatAm", [r"\bcolombia\b", r"\bmedellin\b", r"\bmedellín\b", r"\bbogota\b", r"\bcartagena\b", r"\bmexico\b", r"\bcancun\b", r"\bcosta rica\b", r"\bbahia del sol\b", r"\bpanama\b", r"\bperu\b", r"\bbolivia\b", r"\bbrazil\b", r"\brio\b", r"\bel salvador\b", r"🇨🇴|🇲🇽|🇨🇷|🇧🇷|🇵🇪"]),
    ("Japan & East Asia", [r"\bjapan\b", r"\btokyo\b", r"\bkyoto\b", r"\bosaka\b", r"\bkorea\b", r"\bseoul\b", r"\btaiwan\b", r"\btaipei\b", r"\bhong kong\b", r"\bsingapore\b", r"\bmalaysia\b", r"\bkuala lumpur\b", r"\bbali\b", r"\bindonesia\b", r"🇯🇵|🇰🇷|🇹🇼|🇸🇬"]),
    ("USA & Cities", [r"\busa\b", r"\bnew york\b", r"\bnyc\b", r"\bsan francisco\b", r"\bmiami\b", r"\blas vegas\b", r"\bvegas\b", r"\bseattle\b", r"\bchicago\b", r"\bcalifornia\b", r"\bflorida\b", r"\btexas\b", r"\bnew orleans\b", r"\bhawaii\b", r"\balaska\b", r"\bwashington\b", r"🇺🇸"]),
    ("Europe & Med", [r"\beurope\b", r"\bitaly\b", r"\brome\b", r"\bparis\b", r"\bfrance\b", r"\bspain\b", r"\bbarcelona\b", r"\bmadrid\b", r"\blondon\b", r"\buk\b", r"\bgermany\b", r"\bgreece\b", r"\bportugal\b", r"\bamsterdam\b", r"\bprague\b", r"\bturkey\b", r"\bistanbul\b", r"🇮🇹|🇫🇷|🇪🇸|🇬🇧|🇬🇷|🇵🇹"]),
    ("Maritime & Ocean", [r"\bship\b", r"\bvessel\b", r"\bsea\b", r"\bocean\b", r"\bmaritime\b", r"\bsailor\b", r"\bdeck\b", r"\bharbor\b", r"\bport\b", r"\bcruise\b", r"\bferry\b", r"\bboat\b", r"\byacht\b", r"\bsunset\b", r"\bsunrise\b"]),
    ("Nightlife & Street Food", [r"\bnightlife\b", r"\bbar\b", r"\bclub\b", r"\bparty\b", r"\bstreet food\b", r"\bfood\b", r"\brestaurant\b", r"\bmarket\b", r"\bcoffee\b", r"\bcafe\b", r"\bdrinks?\b", r"\bbeer\b"]),
    ("Live & Reflections", [r"\blive\b", r"\bstream\b", r"\breflection\b", r"\bvlog\b", r"\btalk\b", r"\bpodcast\b", r"\bupdate\b", r"\bq&a\b", r"\bmindset\b", r"\bthoughts?\b"]),
]


def infer_topic_cluster(title: str) -> str:
    tl = str(title or "").lower()
    for cluster, patterns in TOPIC_RULES:
        for pat in patterns:
            if re.search(pat, tl):
                return cluster
    return "General Travel & Shorts"


def normalize_title_key(title: str) -> str:
    return re.sub(r"\s+", " ", str(title or "").strip().lower())


def build_all_export_datasets(export_dir: Path) -> Dict[str, List[List[Any]]]:
    """Parse raw JSON dumps from the 7 YouTube Studio exports into all 7 canonical tabs."""
    master_raw = json.loads((export_dir / "master_raw.json").read_text(encoding="utf-8"))
    hist_raw = json.loads((export_dir / "hist_raw.json").read_text(encoding="utf-8"))
    daily_raw = json.loads((export_dir / "daily_raw.json").read_text(encoding="utf-8"))
    rec_raw = json.loads((export_dir / "rec_raw.json").read_text(encoding="utf-8"))

    # ------------------------------------------------------------------
    # 1. 📚 EXPORT_MASTER_1512 (1,512 catalog videos)
    # ------------------------------------------------------------------
    master_items = []
    title_to_sec: Dict[str, int] = {}
    title_to_views: Dict[str, int] = {}
    for row in master_raw[1:]:
        if not row or not str(row[0]).strip():
            continue
        title = str(row[0]).strip()
        dur_raw = str(row[1]).strip() if len(row) > 1 else ""
        views = to_int(row[2]) if len(row) > 2 else 0
        sec = parse_clock_duration(dur_raw)
        fmt_type, fmt_tier = classify_export_format(sec)
        topic = infer_topic_cluster(title)
        master_items.append({
            "title": title, "dur_raw": dur_raw, "views": views, "sec": sec,
            "length_lbl": format_seconds_label(sec) if sec > 0 else dur_raw,
            "fmt_type": fmt_type, "fmt_tier": fmt_tier, "topic": topic,
            "vps": round(views / max(1, sec), 2) if sec > 0 else 0.0,
        })
        tk = normalize_title_key(title)
        if tk not in title_to_sec or sec > 0:
            title_to_sec[tk] = sec
        title_to_views[tk] = max(title_to_views.get(tk, 0), views)

    master_items.sort(key=lambda x: (-x["views"], x["title"]))
    total_master_views = sum(x["views"] for x in master_items) or 1
    cum_views = 0
    master_rows: List[List[Any]] = [[
        "Rank", "Title", "Duration_Raw", "Views", "Duration_Sec", "Length_Label",
        "Format_Type", "Format_Tier", "Topic_Cluster", "Views_Per_Sec",
        "View_Share_Pct", "Cumulative_View_Share_Pct",
    ]]
    for rank, item in enumerate(master_items, 1):
        cum_views += item["views"]
        master_rows.append([
            rank, item["title"], item["dur_raw"], item["views"], item["sec"],
            item["length_lbl"], item["fmt_type"], item["fmt_tier"], item["topic"],
            item["vps"],
            round(item["views"] / total_master_views * 100, 4),
            round(cum_views / total_master_views * 100, 2),
        ])

    # ------------------------------------------------------------------
    # 2. ⚡ EXPORT_RECENT_2025 (Row 2 = Total, Rows 3..502 = 500 videos)
    # ------------------------------------------------------------------
    rec_hdr_map = {h.strip(): i for i, h in enumerate(rec_raw[0])}
    def rget(r: list, key: str) -> Any:
        idx = rec_hdr_map.get(key)
        return r[idx] if idx is not None and idx < len(r) else ""

    rec_total_row = None
    rec_video_rows = []
    rec_by_id: Dict[str, dict] = {}
    id_to_sec: Dict[str, int] = {}

    for r in rec_raw[1:]:
        if not r or not str(r[0]).strip():
            continue
        vid = str(r[0]).strip()
        if vid.lower().startswith("showing top"):
            continue
        is_total = vid.lower() == "total"
        title = "" if is_total else str(rget(r, "Video title")).strip()
        pub = "" if is_total else str(rget(r, "Video publish time")).strip()
        sec = 0 if is_total else parse_clock_duration(rget(r, "Duration"))
        if is_total:
            fmt_type, fmt_tier = "TOTAL", "TOTAL"
        else:
            fmt_type, fmt_tier = classify_export_format(sec)
            id_to_sec[vid] = sec
        views = to_int(rget(r, "Views"))
        engaged = to_int(rget(r, "Engaged views"))
        eng_ratio = round(engaged / views * 100, 2) if views > 0 else 0.0
        wh = round(to_float(rget(r, "Watch time (hours)")), 4)
        avd = str(rget(r, "Average view duration")).strip()
        impr = to_int(rget(r, "Impressions"))
        ctr = round(to_float(rget(r, "Impressions click-through rate (%)")), 2)
        stayed = round(to_float(rget(r, "Stayed to watch (%)")), 2)
        apv = round(to_float(rget(r, "Average percentage viewed (%)")), 2)
        ret_v = to_int(rget(r, "Returning viewers"))
        new_v = to_int(rget(r, "New viewers"))
        avpv = round(to_float(rget(r, "Average views per viewer")), 4)
        uniq = to_int(rget(r, "Unique viewers"))
        likes = to_int(rget(r, "Likes"))
        dislikes = to_int(rget(r, "Dislikes"))
        lvd = round(to_float(rget(r, "Likes (vs. dislikes) (%)")), 2)
        comments = to_int(rget(r, "Comments added"))
        shares = to_int(rget(r, "Shares"))
        pl_v = to_int(rget(r, "Views from playlist"))
        pl_wh = round(to_float(rget(r, "Playlist watch time (hours)")), 4)
        vpps = round(to_float(rget(r, "Views per playlist start")), 4)
        sg = to_int(rget(r, "Subscribers gained"))
        sl = to_int(rget(r, "Subscribers lost"))
        net_subs = to_int(rget(r, "Subscribers"))
        vpi = round(views / impr * 1000, 2) if impr > 0 else 0.0
        spv = round(net_subs / views * 1000, 2) if views > 0 else 0.0

        out_row = [
            vid, title, pub, ("" if is_total else sec), fmt_type, fmt_tier,
            views, engaged, eng_ratio, wh, avd, impr, ctr, stayed, apv,
            ret_v, new_v, avpv, uniq, likes, dislikes, lvd, comments, shares,
            pl_v, pl_wh, vpps, sg, sl, net_subs, vpi, spv,
        ]
        if is_total:
            rec_total_row = out_row
        else:
            rec_video_rows.append(out_row)
            rec_by_id[vid] = {
                "vid": vid, "title": title, "pub": pub, "sec": sec,
                "fmt_type": fmt_type, "fmt_tier": fmt_tier, "views": views,
                "engaged": engaged, "wh": wh, "subs": net_subs, "stayed": stayed, "ctr": ctr,
            }

    rec_video_rows.sort(key=lambda x: (-to_int(x[6]), str(x[1])))
    rec_rows: List[List[Any]] = [[
        "Video_ID", "Video_Title", "Publish_Date", "Duration_Sec", "Format_Type", "Format_Tier",
        "Views", "Engaged_Views", "Engaged_View_Ratio_Pct", "Watch_Time_Hours", "Avg_View_Duration",
        "Impressions", "Impressions_CTR_Pct", "Stayed_To_Watch_Pct", "Avg_Pct_Viewed",
        "Returning_Viewers", "New_Viewers", "Avg_Views_Per_Viewer", "Unique_Viewers",
        "Likes", "Dislikes", "Likes_Vs_Dislikes_Pct", "Comments", "Shares",
        "Playlist_Views", "Playlist_Watch_Hours", "Views_Per_Playlist_Start",
        "Subs_Gained", "Subs_Lost", "Net_Subscribers",
        "Views_Per_1K_Impressions", "Net_Subs_Per_1K_Views",
    ]]
    if rec_total_row:
        rec_rows.append(rec_total_row)
    rec_rows.extend(rec_video_rows)

    # ------------------------------------------------------------------
    # 3. 📜 EXPORT_HIST_TOP500 (Row 2 = Total, Rows 3..502 = 500 historical videos)
    # ------------------------------------------------------------------
    hist_hdr_map = {h.strip(): i for i, h in enumerate(hist_raw[0])}
    def hget(r: list, key: str) -> Any:
        idx = hist_hdr_map.get(key)
        return r[idx] if idx is not None and idx < len(r) else ""

    hist_total_row = None
    hist_video_rows = []
    hist_by_id: Dict[str, dict] = {}

    for r in hist_raw[1:]:
        if not r or not str(r[0]).strip():
            continue
        vid = str(r[0]).strip()
        if vid.lower().startswith("showing top"):
            continue
        is_total = vid.lower() == "total"
        title = "" if is_total else str(hget(r, "Video title")).strip()
        pub = "" if is_total else str(hget(r, "Video publish time")).strip()
        sec = 0 if is_total else (id_to_sec.get(vid) or title_to_sec.get(normalize_title_key(title), 0))
        if is_total:
            fmt_hint = "TOTAL"
        elif sec > 0:
            fmt_hint, _ = classify_export_format(sec)
        else:
            shown = to_int(hget(r, "Shown in feed"))
            fmt_hint = "Short_Form" if shown > 0 else "Long_Form"

        views = to_int(hget(r, "Views"))
        avd = str(hget(r, "Average view duration")).strip()
        wh = round(to_float(hget(r, "Watch time (hours)")), 4)
        apv = round(to_float(hget(r, "Average percentage viewed (%)")), 2)
        impr = to_int(hget(r, "Impressions"))
        ctr = round(to_float(hget(r, "Impressions click-through rate (%)")), 2)
        shown = to_int(hget(r, "Shown in feed"))
        vvs = round(to_float(hget(r, "Viewed (vs. swiped away) (%)")), 2)
        uniq = to_int(hget(r, "Unique viewers"))
        avpv = round(to_float(hget(r, "Average views per viewer")), 4)
        new_v = to_int(hget(r, "New viewers"))
        ret_v = to_int(hget(r, "Returning viewers"))
        likes = to_int(hget(r, "Likes"))
        lvd = round(to_float(hget(r, "Likes (vs. dislikes) (%)")), 2)
        comments = to_int(hget(r, "Comments added"))
        shares = to_int(hget(r, "Shares"))
        sg = to_int(hget(r, "Subscribers gained"))
        net_subs = to_int(hget(r, "Subscribers"))
        sl = to_int(hget(r, "Subscribers lost"))
        pl_v = to_int(hget(r, "Views from playlist"))
        pl_wh = round(to_float(hget(r, "Playlist watch time (hours)")), 4)
        vpi = round(views / impr * 1000, 2) if impr > 0 else 0.0
        spv = round(net_subs / views * 1000, 2) if views > 0 else 0.0
        eng_rate = round((likes + comments + shares) / views * 100, 2) if views > 0 else 0.0

        out_row = [
            vid, title, pub, fmt_hint, ("" if is_total else sec), views, avd,
            wh, apv, impr, ctr, shown, vvs, uniq, avpv, new_v, ret_v,
            likes, lvd, comments, shares, sg, net_subs, sl, pl_v, pl_wh,
            vpi, spv, eng_rate,
        ]
        if is_total:
            hist_total_row = out_row
        else:
            hist_video_rows.append(out_row)
            hist_by_id[vid] = {
                "vid": vid, "title": title, "pub": pub, "sec": sec,
                "fmt_hint": fmt_hint, "views": views, "wh": wh,
                "subs": net_subs, "ctr": ctr, "apv": apv,
            }

    hist_video_rows.sort(key=lambda x: (-to_int(x[5]), str(x[1])))
    hist_rows: List[List[Any]] = [[
        "Video_ID", "Video_Title", "Publish_Date", "Format_Hint", "Duration_Sec",
        "Views", "Avg_View_Duration", "Watch_Time_Hours", "Avg_Pct_Viewed",
        "Impressions", "Impressions_CTR_Pct", "Shown_In_Feed", "Viewed_Vs_Swiped_Pct",
        "Unique_Viewers", "Avg_Views_Per_Viewer", "New_Viewers", "Returning_Viewers",
        "Likes", "Likes_Vs_Dislikes_Pct", "Comments", "Shares",
        "Subs_Gained", "Net_Subscribers", "Subs_Lost",
        "Playlist_Views", "Playlist_Watch_Hours",
        "Views_Per_1K_Impressions", "Net_Subs_Per_1K_Views", "Engagement_Rate_Pct",
    ]]
    if hist_total_row:
        hist_rows.append(hist_total_row)
    hist_rows.extend(hist_video_rows)

    # ------------------------------------------------------------------
    # 4. ⏱️ EXPORT_DAILY_1219 (1,219 daily rows + 7d/28d/90d & Momentum)
    # ------------------------------------------------------------------
    daily_clean = []
    for r in daily_raw[1:]:
        if not r or not str(r[0]).strip():
            continue
        dt_str = str(r[0]).strip()[:10]
        vw = to_int(r[1]) if len(r) > 1 else 0
        daily_clean.append((dt_str, vw))
    daily_clean.sort(key=lambda x: x[0])

    daily_rows: List[List[Any]] = [[
        "Date", "Views", "Year_Month", "Day_Of_Week",
        "Rolling_7d_Views", "Rolling_28d_Views", "Rolling_90d_Views",
        "Avg_Daily_7d", "Avg_Daily_28d", "Momentum_7d_vs_28d",
        "Cumulative_Views", "Active_Day_Flag",
    ]]
    views_seq = [x[1] for x in daily_clean]
    cum_daily = 0
    monthly_buckets: Dict[str, List[Tuple[str, int]]] = defaultdict(list)

    for idx, (dt_str, vw) in enumerate(daily_clean):
        cum_daily += vw
        ym = dt_str[:7]
        try:
            dow = datetime.strptime(dt_str, "%Y-%m-%d").strftime("%a")
        except ValueError:
            dow = ""
        r7 = sum(views_seq[max(0, idx - 6): idx + 1])
        r28 = sum(views_seq[max(0, idx - 27): idx + 1])
        r90 = sum(views_seq[max(0, idx - 89): idx + 1])
        avg7 = round(r7 / min(7, idx + 1), 2)
        avg28 = round(r28 / min(28, idx + 1), 2)
        mom = round(avg7 / avg28, 2) if avg28 > 0 else ""
        active = 1 if vw > 0 else 0
        daily_rows.append([
            dt_str, vw, ym, dow, r7, r28, r90, avg7, avg28, mom, cum_daily, active
        ])
        monthly_buckets[ym].append((dt_str, vw))

    # ------------------------------------------------------------------
    # 5. 🗓️ EXPORT_MONTHLY_TRENDS (Monthly views, active days, spikes, MoM)
    # ------------------------------------------------------------------
    monthly_rows: List[List[Any]] = [[
        "Year_Month", "Days_In_Window", "Monthly_Views", "Active_Days",
        "Active_Day_Pct", "Avg_Daily_Views", "Peak_Day_Views", "Peak_Day_Date",
        "Spike_Ratio_Peak_vs_Avg", "MoM_Growth_Pct", "Cumulative_Views",
    ]]
    cum_m = 0
    prev_m_views: Optional[int] = None
    for ym in sorted(monthly_buckets.keys()):
        items = monthly_buckets[ym]
        n_days = len(items)
        m_views = sum(v for _, v in items)
        cum_m += m_views
        act_days = sum(1 for _, v in items if v > 0)
        act_pct = round(act_days / n_days * 100, 1) if n_days > 0 else 0.0
        avg_d = round(m_views / n_days, 2) if n_days > 0 else 0.0
        peak_dt, peak_v = max(items, key=lambda x: x[1])
        spike = round(peak_v / avg_d, 2) if avg_d > 0 else 0.0
        mom = round((m_views - prev_m_views) / prev_m_views * 100, 1) if (prev_m_views is not None and prev_m_views > 0) else ""
        monthly_rows.append([
            ym, n_days, m_views, act_days, act_pct, avg_d, peak_v, peak_dt, spike, mom, cum_m
        ])
        prev_m_views = m_views

    # ------------------------------------------------------------------
    # 6. 🎬 EXPORT_UNIFIED_VIDEOS (832 unique video IDs + Composite_Score_0_100)
    # ------------------------------------------------------------------
    all_vids = sorted(set(hist_by_id.keys()) | set(rec_by_id.keys()))
    unified_items = []
    for vid in all_vids:
        h = hist_by_id.get(vid)
        rc = rec_by_id.get(vid)
        title = (rc["title"] if rc else h["title"])
        pub = (rc["pub"] if rc else h["pub"])
        sec = (rc["sec"] if rc and rc["sec"] > 0 else (h["sec"] if h and h["sec"] > 0 else title_to_sec.get(normalize_title_key(title), 0)))
        if sec > 0:
            fmt_type, fmt_tier = classify_export_format(sec)
        else:
            fmt_type = h["fmt_hint"] if h else "Short_Form"
            fmt_tier = "Long_Form (>180s)" if fmt_type == "Long_Form" else "Classic_Short (<=60s)"
        topic = infer_topic_cluster(title)
        window = "BOTH_HIST_AND_REC" if (h and rc) else ("HIST_ONLY" if h else "RECENT_ONLY")
        hv = h["views"] if h else 0
        hwh = h["wh"] if h else 0.0
        hsub = h["subs"] if h else 0
        hctr = h["ctr"] if h else 0.0
        rv = rc["views"] if rc else 0
        reng = rc["engaged"] if rc else 0
        rwh = rc["wh"] if rc else 0.0
        rsub = rc["subs"] if rc else 0
        rstay = rc["stayed"] if rc else 0.0
        comb_v = max(hv, rv, title_to_views.get(normalize_title_key(title), 0))
        comb_wh = round(hwh + rwh, 3)
        comb_sub = max(0, hsub + rsub)
        ret_sig = rstay if rstay > 0 else (h["apv"] if h else 0.0)
        unified_items.append({
            "vid": vid, "title": title, "pub": pub, "sec": sec,
            "fmt_type": fmt_type, "fmt_tier": fmt_tier, "topic": topic,
            "window": window, "hv": hv, "hwh": hwh, "hsub": hsub, "hctr": hctr,
            "rv": rv, "reng": reng, "rwh": rwh, "rsub": rsub, "rstay": rstay,
            "comb_v": comb_v, "comb_wh": comb_wh, "comb_sub": comb_sub, "ret_sig": ret_sig,
        })

    max_log_v = max((math.log10(x["comb_v"] + 1) for x in unified_items), default=1.0) or 1.0
    max_log_wh = max((math.log10(x["comb_wh"] + 1) for x in unified_items), default=1.0) or 1.0
    max_log_sub = max((math.log10(x["comb_sub"] + 1) for x in unified_items), default=1.0) or 1.0
    for x in unified_items:
        s_v = (math.log10(x["comb_v"] + 1) / max_log_v) * 40.0
        s_wh = (math.log10(x["comb_wh"] + 1) / max_log_wh) * 30.0
        s_sub = (math.log10(x["comb_sub"] + 1) / max_log_sub) * 15.0
        s_ret = min(1.0, x["ret_sig"] / 100.0) * 15.0
        x["score"] = round(s_v + s_wh + s_sub + s_ret, 1)

    unified_items.sort(key=lambda x: (-x["score"], -x["comb_v"]))
    unified_rows: List[List[Any]] = [[
        "Rank", "Video_ID", "Video_Title", "Publish_Date", "Duration_Sec",
        "Format_Type", "Format_Tier", "Topic_Cluster", "Presence_Window",
        "Hist_Views", "Hist_Watch_Hrs", "Hist_Net_Subs", "Hist_CTR_Pct",
        "Recent_Views", "Recent_Engaged_Views", "Recent_Watch_Hrs",
        "Recent_Net_Subs", "Recent_Stayed_Pct",
        "Combined_Views_Max", "Combined_Watch_Hrs", "Composite_Score_0_100",
    ]]
    for rank, x in enumerate(unified_items, 1):
        unified_rows.append([
            rank, x["vid"], x["title"], x["pub"], x["sec"],
            x["fmt_type"], x["fmt_tier"], x["topic"], x["window"],
            x["hv"], x["hwh"], x["hsub"], x["hctr"],
            x["rv"], x["reng"], x["rwh"], x["rsub"], x["rstay"],
            x["comb_v"], x["comb_wh"], x["score"],
        ])

    # ------------------------------------------------------------------
    # 7. 📈 EXPORTS_DASHBOARD (Zero merges, 100% live dynamic formulas!)
    # ------------------------------------------------------------------
    mTab = "'📚 EXPORT_MASTER_1512'"
    hTab = "'📜 EXPORT_HIST_TOP500'"
    rTab = "'⚡ EXPORT_RECENT_2025'"
    dTab = "'⏱️ EXPORT_DAILY_1219'"

    dash = [[""] * 12 for _ in range(52)]
    dash[0][0] = "📈 YOUTUBE ANALYTICS EXECUTIVE DASHBOARD — COMPLETE MULTI-PERIOD & FORMAT INTELLIGENCE"
    dash[1][0] = "Unified Audit Across All 7 YouTube Exports • Historical Archive (2021–2024), Recent Window (2025) & Full 1,512-Video Catalog"

    # Section 1: Headline KPIs (Rows 4..6)
    dash[3][0] = "1. PORTFOLIO HEADLINE KPIs (LIVE FORMULAS LINKED TO EXPORT TABS)"
    dash[4][0:12] = [
        "Catalog Videos", "Catalog Views", "Daily Views (2021-24)", "Hist Watch Hrs",
        "Hist Net Subs", "Hist Impressions", "Hist CTR (%)", "Recent Views",
        "Recent Engaged", "Recent Unique Viewers", "Stayed to Watch (%)", "Recent CTR (%)",
    ]
    dash[5][0:12] = [
        f"=IFERROR(COUNTA({mTab}!B2:B), 0)",
        f"=IFERROR(SUM({mTab}!D2:D), 0)",
        f"=IFERROR(SUM({dTab}!B2:B), 0)",
        f"=IFERROR({hTab}!H2, 0)",
        f"=IFERROR({hTab}!W2, 0)",
        f"=IFERROR({hTab}!J2, 0)",
        f"=IFERROR({hTab}!K2, 0)",
        f"=IFERROR({rTab}!G2, 0)",
        f"=IFERROR({rTab}!H2, 0)",
        f"=IFERROR({rTab}!S2, 0)",
        f"=IFERROR({rTab}!N2, 0)",
        f"=IFERROR({rTab}!M2, 0)",
    ]

    # Section 2: Long-Form vs Short-Form Tiers (Rows 8..13)
    dash[7][0] = "2. LONG-FORM (MONETIZATION & RETENTION ENGINE) vs. SHORT-FORM (DISCOVERY & REACH FUNNEL)"
    dash[8][0:12] = [
        "Format Tier", "Catalog Videos", "Catalog Video %", "Catalog Views",
        "Catalog View %", "Avg Views / Video", "Recent Videos", "Recent Views",
        "Recent Watch Hrs", "Recent Watch %", "Engaged / View %", "Strategic Role",
    ]
    dash[9][0:12] = [
        "Long_Form (>180s)",
        f'=COUNTIF({mTab}!G2:G, "Long_Form")',
        "=IFERROR(B10/$B$13, 0)",
        f'=SUMIF({mTab}!G2:G, "Long_Form", {mTab}!D2:D)',
        "=IFERROR(D10/$D$13, 0)",
        "=IFERROR(D10/B10, 0)",
        f'=COUNTIF({rTab}!E3:E, "Long_Form")',
        f'=SUMIF({rTab}!E3:E, "Long_Form", {rTab}!G3:G)',
        f'=SUMIF({rTab}!E3:E, "Long_Form", {rTab}!J3:J)',
        "=IFERROR(I10/$I$13, 0)",
        f'=IFERROR(SUMIF({rTab}!E3:E, "Long_Form", {rTab}!H3:H)/MAX(1, H10), 0)',
        "Monetization Core (YPP 4,000h Engine)",
    ]
    dash[10][0:12] = [
        "Classic_Short (<=60s)",
        f'=COUNTIF({mTab}!H2:H, "Classic_Short (<=60s)")',
        "=IFERROR(B11/$B$13, 0)",
        f'=SUMIF({mTab}!H2:H, "Classic_Short (<=60s)", {mTab}!D2:D)',
        "=IFERROR(D11/$D$13, 0)",
        "=IFERROR(D11/B11, 0)",
        f'=COUNTIFS({rTab}!E3:E, "Short_Form", {rTab}!D3:D, "<=60")',
        f'=SUMIFS({rTab}!G3:G, {rTab}!E3:E, "Short_Form", {rTab}!D3:D, "<=60")',
        f'=SUMIFS({rTab}!J3:J, {rTab}!E3:E, "Short_Form", {rTab}!D3:D, "<=60")',
        "=IFERROR(I11/$I$13, 0)",
        f'=IFERROR(SUMIFS({rTab}!H3:H, {rTab}!E3:E, "Short_Form", {rTab}!D3:D, "<=60")/MAX(1, H11), 0)',
        "Viral Reach & Discovery Funnel",
    ]
    dash[11][0:12] = [
        "Extended_Short (61-180s)",
        f'=COUNTIF({mTab}!H2:H, "Extended_Short (61-180s)")',
        "=IFERROR(B12/$B$13, 0)",
        f'=SUMIF({mTab}!H2:H, "Extended_Short (61-180s)", {mTab}!D2:D)',
        "=IFERROR(D12/$D$13, 0)",
        "=IFERROR(D12/B12, 0)",
        f'=COUNTIFS({rTab}!E3:E, "Short_Form", {rTab}!D3:D, ">60")',
        f'=SUMIFS({rTab}!G3:G, {rTab}!E3:E, "Short_Form", {rTab}!D3:D, ">60")',
        f'=SUMIFS({rTab}!J3:J, {rTab}!E3:E, "Short_Form", {rTab}!D3:D, ">60")',
        "=IFERROR(I12/$I$13, 0)",
        f'=IFERROR(SUMIFS({rTab}!H3:H, {rTab}!E3:E, "Short_Form", {rTab}!D3:D, ">60")/MAX(1, H12), 0)',
        "Mid-Length Shorts Bridge",
    ]
    dash[12][0:12] = [
        "TOTAL PORTFOLIO",
        "=SUM(B10:B12)", "=SUM(C10:C12)", "=SUM(D10:D12)", "=SUM(E10:E12)",
        "=IFERROR(D13/B13, 0)", "=SUM(G10:G12)", "=SUM(H10:H12)",
        "=SUM(I10:I12)", "=SUM(J10:J12)",
        f"=IFERROR({rTab}!H2/MAX(1, {rTab}!G2), 0)",
        "Combined Portfolio",
    ]

    # Section 3 (A15:F22): Engineered Custom Metrics + Section 4 (G15:L26): Full 6-Col Topic Clusters
    dash[14][0] = "3. ENGINEERED CUSTOM METRICS & MONETIZATION BENCHMARKS"
    dash[14][6] = "4. TOPIC & GEOGRAPHY CLUSTER BREAKDOWN (MASTER CATALOG)"
    dash[15][0:6] = ["Custom Metric", "Historical / Catalog", "Recent Window", "Definition", "", ""]
    dash[15][6:12] = ["Topic Cluster", "Videos", "Long-Form", "Shorts", "Total Views", "Avg Views"]

    custom_rows = [
        ["YPP 4,000h Progress (%)", "=MIN(1, D6/4000)", "=MIN(1, I10/4000)", "Progress toward 4,000 Long-Form watch hours"],
        ["Views per 1,000 Impressions", "=IFERROR(C6/F6*1000, 0)", f"=IFERROR(H6/{rTab}!L2*1000, 0)", "Impression-to-view packaging efficiency"],
        ["Net Subs per 1,000 Views", "=IFERROR(E6/C6*1000, 0)", f"=IFERROR({rTab}!AD2/H6*1000, 0)", "Subscriber conversion velocity per 1K views"],
        ["Active Daily Consistency", f"=IFERROR(AVERAGE({dTab}!L2:L), 0)", f'=IFERROR(COUNTIF({rTab}!G3:G, ">0")/MAX(1, COUNTA({rTab}!G3:G)), 0)', "% of days/items with active views"],
        ["Peak Single-Day / Video Views", f"=IFERROR(MAX({dTab}!B2:B), 0)", f"=IFERROR(MAX({rTab}!G3:G), 0)", "Peak single-day spike / top video views"],
        ["Top-10 Hit Concentration", f"=IFERROR(SUM({mTab}!D2:D11)/MAX(1, B6), 0)", f"=IFERROR(SUM({rTab}!G3:G12)/MAX(1, H6), 0)", "% of views concentrated in Top 10 videos"],
    ]
    for i, cr in enumerate(custom_rows):
        dash[16 + i][0:4] = cr

    dash[16][6] = f'=IF(COUNTA({mTab}!I2:I)=0, "", IFERROR(INDEX(QUERY({mTab}!A2:L, "select I, sum(D) where I is not null group by I order by sum(D) desc limit 10 label I \'\', sum(D) \'\'", 0), 0, 1), ""))'
    for r in range(17, 27):
        dash[r - 1][7:12] = [
            f'=IF(OR(ISBLANK(G{r}),G{r}=""),"",COUNTIF({mTab}!$I$2:$I,G{r}))',
            f'=IF(OR(ISBLANK(G{r}),G{r}=""),"",COUNTIFS({mTab}!$I$2:$I,G{r},{mTab}!$G$2:$G,"Long_Form"))',
            f'=IF(OR(ISBLANK(G{r}),G{r}=""),"",COUNTIFS({mTab}!$I$2:$I,G{r},{mTab}!$G$2:$G,"Short_Form"))',
            f'=IF(OR(ISBLANK(G{r}),G{r}=""),"",SUMIF({mTab}!$I$2:$I,G{r},{mTab}!$D$2:$D))',
            f'=IF(OR(ISBLANK(G{r}),G{r}="",H{r}=0),"",ROUND(K{r}/H{r},1))',
        ]

    # Section 5A: Top 10 Long-Form Videos (Row 28..39)
    dash[27][0] = "5A. TOP 10 LONG-FORM VIDEOS (MONETIZATION & RETENTION LEADERS • >180s)"
    dash[28][0] = (
        f'=IF(COUNTIF({mTab}!G2:G, "Long_Form")=0, "", '
        f'IFERROR(QUERY({mTab}!A1:L, "select A, B, I, F, D, J where G = \'Long_Form\' order by D desc limit 10 '
        f'label A \'#\', B \'Long-Form Title\', I \'Topic\', F \'Length\', D \'Views\', J \'Views/Sec\'", 1), ""))'
    )

    # Section 5B: Top 10 Short-Form Videos (Row 41..52)
    dash[40][0] = "5B. TOP 10 SHORT-FORM VIDEOS (DISCOVERY & REACH LEADERS • <=180s)"
    dash[41][0] = (
        f'=IF(COUNTIF({mTab}!G2:G, "Short_Form")=0, "", '
        f'IFERROR(QUERY({mTab}!A1:L, "select A, B, I, F, D, J where G = \'Short_Form\' order by D desc limit 10 '
        f'label A \'#\', B \'Short-Form Title\', I \'Topic\', F \'Length\', D \'Views\', J \'Views/Sec\'", 1), ""))'
    )

    return {
        "📈 EXPORTS_DASHBOARD": dash[:42],
        "🗓️ EXPORT_MONTHLY_TRENDS": monthly_rows,
        "🎬 EXPORT_UNIFIED_VIDEOS": unified_rows,
        "📜 EXPORT_HIST_TOP500": hist_rows,
        "⚡ EXPORT_RECENT_2025": rec_rows,
        "📚 EXPORT_MASTER_1512": master_rows,
        "⏱️ EXPORT_DAILY_1219": daily_rows,
    }


if __name__ == "__main__":
    ds = build_all_export_datasets(Path("/tmp/yt_exports"))
    for k, v in ds.items():
        print(f"{k}: {len(v)} rows x {len(v[0])} cols")
