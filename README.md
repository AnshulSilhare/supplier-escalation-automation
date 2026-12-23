# 🌐 Supply Chain AI Control Tower

> **Supply chain control tower with 8 dashboards and 11 n8n workflows, Google Sheets as the data source, and Gemini for written summaries. The public demo uses sample data.**

> **Demo data notice (16 Dec 2026):** The n8n backend runs on a free-tier Render service that may be asleep or offline. When a dashboard cannot reach it, the page shows embedded sample data under a visible **"SAMPLE DATA"** banner, and Run/Approve buttons report that nothing was executed. The scheduled `daily-po-run` GitHub Action is disabled until the backend is redeployed (it can still be run manually).

---

## 🏗️ Architecture

```
Frontend (Render Static Site)
├── Control Tower Navigation Hub (index.html)
├── Daily Operations Brief (digest.html)
├── Escalation Console (escalation.html)
├── Supplier Scorecard (scorecard.html)
├── Quality Incident Tracker (quality.html)
├── Freight & Shipment Tracker (freight.html)
├── Contract & SLA Manager (contracts.html)
├── Procurement Spend Tracker (spend.html)
└── Customer Order Fulfillment (fulfillment.html)
      │
      ▼ (REST Webhook Calls)
n8n Automation Engine (Render Web Service + Supabase PostgreSQL)
├── 11 Orchestrated Workflows
      │
      ├── Google Sheets API (data source)
      └── Google Gemini AI (Narratives, Root Cause, SLA Risk)
```

---


## 🤖 n8n Workflow Automation Pipeline

The core PO automation orchestrates data ingestion from Google Sheets, the 6-criteria risk scoring engine, and automated email escalation with human-in-the-loop approvals:

![n8n Workflow Canvas](docs/screenshots/n8n_workflow_canvas.png)
*Screenshot of an earlier version. The current workflow is in `workflows/PO Automation.json`.*

### Key Orchestrated Pipeline Stages:
1. **Daily Cron Trigger & Sheets Ingestion**: Fires on an 08:00 AM daily schedule (or webhook) and reads the PO tracker from Google Sheets.
2. **6-Criteria Operational Scoring Engine**: Evaluates each PO against 6 standardized operational benchmarks:
   - 📅 **Overdue Delivery Date**: `Expected_Date < as-of date`
   - 📦 **Pending ASN**: `ASN_Status == 'Pending'`
   - ⏱️ **Critical Inventory Runway**: `Inventory_Days < 2.0 days`
   - 📉 **Historical OTD Shortfall**: `Supplier_OTD < 85.0%`
   - 📊 **Fill Rate Shortfall**: `Fill_Rate < 90.0%`
   - ⚠️ **High Material Criticality**: `Material_Criticality == 'High'`
3. **Decision Branching (IF Node)**: Bypasses compliant suppliers (score 0–1) to auto-pass audit logging, while routing at-risk orders (score 4+ or critical runway + ASN) to the remediation flow.
4. **AI & Dynamic Email Escalation**: Auto-drafts targeted escalation emails citing specific runway deficits and unfulfilled quantities, sends via Gmail after a person approves, and records each step in the `Execution_Log` audit log.

---

## 📦 Project Structure

```
├── public/                 # Static web application files (Render publish directory)
│   ├── index.html          # Control Tower Hub
│   ├── data/sample.js      # All sample rows and the one "as of" date
│   ├── js/metrics.js       # Every calculation, shared by all pages
│   ├── js/ui.js            # Shared messages, Run button, data source label
│   ├── css/shared.css      # Shared styles and phone layout
│   ├── config.js           # Environment-aware n8n endpoint configuration
│   ├── digest.html         # Executive daily operations briefing
│   ├── escalation.html     # PO tracking & automated tier escalation
│   ├── scorecard.html      # Supplier performance grading & radar charts
│   ├── quality.html        # Defect tracking & AI root cause analysis
│   ├── freight.html        # Carrier performance & delay alerts
│   ├── contracts.html      # Contract lifecycle & 30-day expiry radar
│   ├── spend.html          # Budget variance & category breakdown
│   └── fulfillment.html    # Order funnel pipeline & OTIF metrics
├── workflows/              # 11 n8n workflow exports
│   ├── Contracts_Workflow.json
│   ├── Digest_Workflow.json
│   ├── Freight_Workflow.json
│   ├── Fulfillment_Workflow.json
│   ├── PO Automation - Approve Webhook.json
│   ├── PO Automation - Dashboard API.json
│   ├── PO Automation - Error Handler.json
│   ├── PO Automation.json
│   ├── Quality_Workflow.json
│   ├── Scorecard_Workflow.json
│   └── Spend_Workflow.json
└── docs/                   # Setup guides and diagrams
```

---

## 🚀 Deployment Instructions

### 1. n8n Engine (Render Web Service)
1. Deploy Docker image `n8nio/n8n:latest` on Render (Free tier).
2. Connect to a free **Supabase PostgreSQL** instance (`DB_TYPE=postgresdb`).
3. Set `N8N_ENCRYPTION_KEY`, `WEBHOOK_URL`, and timezone.
4. Import the 11 workflow JSONs from `/workflows`.

### 2. Frontend Dashboards (Render Static Site)
1. Link this repository to Render as a **Static Site**.
2. Set **Publish Directory** to `public`.
3. Set your n8n production URL in `public/config.js`.

### 3. Free hosting limits
Do not use an uptime monitor to keep n8n awake. Free Render services share 750 hours a month, and one service kept awake uses almost all of them. The public demo is a static site, so it does not sleep and does not need n8n.

---

## 👨‍💻 Author
**Anshul Silhare**  
Supply Chain AI Engineering & Automation  
[GitHub](https://github.com/AnshulSilhare) • [LinkedIn](https://www.linkedin.com/in/anshul-silhare)
