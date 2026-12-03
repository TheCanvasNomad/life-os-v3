# Multi-Channel YouTube Analytics Engine (`YouTube_Analytics_Engine` / `ID_YOUTUBE_ANALYTICS`)

Standalone, **LifeOS v3.0-compliant** multi-channel YouTube Analytics Lego Brick supporting **`The Canvas Nomad`** (`CANVAS_NOMAD`) and **`The Gilded AI`** (`GILDED_AI`) with zero external servers, zero Colab notebooks, zero hardcoded IDs/secrets, and strict zero-PII export boundaries.

---

## 1. Project Files
- [`sheets_schema_and_formulas.py`](./sheets_schema_and_formulas.py) — Provisions, formats, and audits all **13 color-coded tabs** (including `📥 RAW_PLAYLIST_SNAPSHOT`, Artifact XP + Traction XP + Behavioral/Blended Conscientiousness in `🌱 GROWTH_LEDGER`, `hideGridlines: true`, `0` merges, `0` formula errors).
- [`apps_script_yt_sync.gs`](./apps_script_yt_sync.gs) — Copy-paste ready Apps Script deployment bundle (auto-assembled from Law-2 modular sources in [`gas_modules/`](./gas_modules/), including `playlists_sync.gs`).
- [`test_yt_analytics.py`](./test_yt_analytics.py) — Unit & compliance test suite (`unittest` / `pytest`).
- **Live Spreadsheet**: [`YouTube_Analytics_Engine`](https://docs.google.com/spreadsheets/d/1ito0xPxorta8QmlYsTFPwtR1xNjtbTlWZzeEDOBxMpU/edit) (`1ito0xPxorta8QmlYsTFPwtR1xNjtbTlWZzeEDOBxMpU`, standalone inside `LifeOS_v3_Control`).

---

## 2. Two-Tier Quota-Safe Ingestion (Scales to 1,600+ Videos)
1. **Tier 1 — Channel Daily Upsert (`3-day` rolling lookback `today - 3` → `today - 1`)**: Auto-heals YouTube's 48-hour reporting lag via `Channel_Key|YYYY-MM-DD` upsert into formula-free `📥 RAW_CHANNEL_DAILY`. Checks `Monetized_Flag` in `⚙️ CHANNEL_REGISTRY` before requesting `estimatedRevenue`, `adRevenue`, `monetizedPlaybacks`, or `cpm` so unmonetized channels never trigger `403 Forbidden`.
2. **Tier 2 — Video Snapshot Two-Pass Sync**:
   - **Pass A**: Paginates the channel's `uploads` playlist (`playlistItems.list`) + batches `videos.list` (`50` IDs/call = `1` quota unit per 50 videos; **never** `search.list`) to refresh lifetime views, likes, comments, ISO-8601 duration, and `Short` (`<= 180s`) vs. `Long_Form` (`> 180s`) classification.
   - **Pass B**: Queries YouTube Analytics API v2 (`dimensions=video`, `sort=-views`, `maxResults=50`) for `engagedViews`, `estimatedMinutesWatched`, `subscribersGained`, card clicks/impressions, and end-screen clicks/impressions—avoiding Apps Script's 6-minute execution limit.
3. **Zero-PII `Life OS` Calendar Milestone Bridge**: Automatically logs subscriber milestones (`100`, `500`, `1,000`, `5,000`, `10,000+`) and `Momentum_Index >= 1.50` surges onto the secondary **`Life OS`** calendar with a direct `#gid=` link to `📊 YT_EXECUTIVE_HUD`.

---

## 3. Setup Checklist — Google Cloud OAuth2 & Brand Account Authorization

### Step A — Google Cloud Console (One-Time)
1. Enable **YouTube Data API v3** and **YouTube Analytics API** in your Google Cloud project.
2. Create an **OAuth 2.0 Client ID** (`Web application`).
3. Copy your **Client ID** and **Client Secret** (never paste them into spreadsheet cells or git).

### Step B — Bind Apps Script & Deploy Web App Callback
1. Open [`YouTube_Analytics_Engine`](https://docs.google.com/spreadsheets/d/1ito0xPxorta8QmlYsTFPwtR1xNjtbTlWZzeEDOBxMpU/edit) → **Extensions → Apps Script**.
2. Paste [`apps_script_yt_sync.gs`](./apps_script_yt_sync.gs) into `Code.gs` and **Save**.
3. Click **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Only myself`) → copy the generated `/exec` URL.
4. Add that exact `/exec` URL to **Authorized redirect URIs** in your Google Cloud OAuth Client.
5. In Apps Script **Project Settings → Script Properties**, add:
   - `YT_CLIENT_ID` = `<your OAuth Client ID>`
   - `YT_CLIENT_SECRET` = `<your OAuth Client Secret>`
   - `YT_REDIRECT_URI` = `<your Web App /exec URL>`

### Step C — Authorize Both Brand Accounts Sequentially
1. Reload `YouTube_Analytics_Engine` → open **`⚙️ CHANNEL_REGISTRY`** (`#gid=1953901752`).
2. Set `Monetized_Flag` (`Col G`) to `TRUE` only for monetized channels (leave `FALSE` while pre-YPP).
3. Click Row 2 (`CANVAS_NOMAD`) → menu **`📺 YouTube Engine → 1. Authorize Selected Channel`** → pick **The Canvas Nomad** Brand Account → approve → confirms `YT_REFRESH_CANVAS_NOMAD` saved & auto-fills `Channel_ID`.
4. Click Row 3 (`GILDED_AI`) → menu **`📺 YouTube Engine → 1. Authorize Selected Channel`** → pick **The Gilded AI** Brand Account → approve → confirms `YT_REFRESH_GILDED_AI` saved & auto-fills `Channel_ID`.
5. Run **`📺 YouTube Engine → 2. Run Manual Sync Now`**, verify `📊 YT_EXECUTIVE_HUD`, then click **`3. Install Daily 4:00 AM Trigger`**.

---

## 4. Plug-and-Play Wiring Into `LifeOS_feed_hub` (When Ready)
This Brick is intentionally standalone during OAuth verification (`🧩 MODULE_META!B11` is blank, `📡 CONTEXT_IN!F2 = STANDALONE_MODE`). When ready to connect into LifeOS v3.0:
1. Paste `LifeOS_feed_hub`'s Spreadsheet ID into **`🧩 MODULE_META!B11`** and click **Allow access** on **`📡 CONTEXT_IN!F2`**.
2. Register `ID_YOUTUBE_ANALYTICS` in `LifeOS_feed_hub!MODULE_REGISTRY`, `SIGNAL_BUS` (pointing to `📤 SIGNALS_OUT!A2:G9`), and `LifeOS_Master_Bus!WORKBOOK_DIRECTORY`—zero schema changes required.

---

## 5. Local Verification
```bash
python3 -m unittest youtube_analytics_brick/test_yt_analytics.py -v
```
