# Supply Chain Control Tower

Finds purchase orders that are about to cause a stockout and drafts the supplier email, for procurement teams who want a person to approve every message.

**[Open the demo](https://supplier-escalation-automation.onrender.com)**

> **The public demo uses sample data.** Every supplier, order and number in it is invented, and its buttons do not send or start anything. The automation is built in n8n. The workflow files are in this repo, but a full recorded run of the current version is not available yet.

![Escalations page with sample data: an order that fails 6 of 6 checks, next to its drafted email](docs/screenshots/escalation.png)

## The problem

A buyer tracks many open orders in a spreadsheet. A late order looks the same as any other row until the stock runs out. This project scores every order each morning, puts the risky ones on top and prepares the email, so the buyer spends time on the decision.

```mermaid
flowchart TD
    A[Google Sheet: open orders] --> B[n8n reads it daily at 08:00]
    B --> C[Fixed rules check 6 criteria]
    C -->|Low risk| D[Write to audit log]
    C -->|At risk| E[AI drafts supplier email]
    E --> F{A person decides}
    F -->|Approve| G[Gmail sends the email]
    F -->|Decline| H[Nothing is sent]
    G --> D
    H --> D
```

The rules decide the risk. The AI only writes text.

## The 6 criteria

| Criterion | Rule | Why it matters |
|---|---|---|
| Overdue | Expected date has passed and the order is not complete | The supplier has already missed the date |
| No dispatch notice | ASN status is Pending | Nothing shows that the goods have left |
| Low stock | Less than 2.0 days of stock | Little time is left to react |
| Weak supplier record | On-time delivery below 85% | Another delay is more likely |
| Short delivery | Less than 90% of the quantity received | The balance is still missing |
| Critical material | Marked High | A shortage can stop production |

Each criterion that is true adds 1 point.

| Result | When |
|---|---|
| Escalate | 4 points or more, **or** low stock with no dispatch notice |
| Follow up | 2 or 3 points |
| Normal | 0 or 1 point |

## Where a person approves, and what is logged

- An at-risk order is marked `PENDING` with its draft email. Nothing goes to the supplier yet.
- **Approve** sends the stored draft. **Decline** sends nothing.
- An order can be decided once. A second click does not send a second email.
- With live data, **Run** and **Approve** ask for a token. n8n refuses the request without it. The token is never stored in the page.
- The audit log keeps the time, order, supplier, risk level, action and decision.

## What happens when something fails

| Failure | What the design does |
|---|---|
| AI does not answer | Uses a standard email written from the rules |
| Google Sheets does not answer | Tries again |
| Gmail does not send | Puts the order back to `PENDING` and tells the reviewer |
| A workflow stops | Sends an alert email |
| Unknown order, or no supplier email | Refuses the approval and gives the reason |
| n8n is asleep or offline | Dashboards show sample data with a banner |
| Outside sites are blocked, as in some offices | Dashboards still show their numbers. Only the font changes, because the pages use no outside library |

The last two were tested in a browser. The AI, Gmail and approval cases were tested by running the workflow files in a small test runner with stand-ins for Sheets, Gmail and Gemini. On 25 December 2026 the main flow also ran in real n8n with dummy data. Four late orders waited for approval, two were approved and two declined. Approving the same order twice was blocked, an unknown order was refused, and requests without the right token were refused. In that run two of the four AI replies failed a format check, so the standard email was used. That check was removed. In the next run Gemini wrote both emails, all 8 checked orders were logged and the recap email arrived. The alert email for a stopped workflow has not been tested in real n8n.

## What is real, sample and not built

| | |
|---|---|
| **Works in the demo** | An overview and 8 dashboards. Every card is calculated from the rows under it. Approve and Decline change the page only |
| **Sample** | All companies, orders, prices and dates, and the summaries on the pages |
| **In the repo, not yet proven end to end** | 11 n8n workflows, including the approval email and the audit log |
| **Known gaps** | The sheet is a fixed sample dataset, so the workflows check it against a fixed date. Anyone can read the dashboard data while n8n is running, so email addresses are hidden in it |
| **Not built** | User login, supplier replies, ERP connection |

## Screens

Each page starts with what needs action and keeps the detail below. All pages fit phone-size screens and have a light and a dark theme.

| Daily digest | Quality |
|---|---|
| ![Daily digest: six actions for today, most urgent first](docs/screenshots/digest.png) | ![Quality page: one supplier is above the 5% reject limit](docs/screenshots/quality.png) |

| Spend | n8n canvas (earlier version) |
|---|---|
| ![Spend page: budget and actual for each month](docs/screenshots/spend.png) | ![Earlier n8n canvas](docs/screenshots/n8n_workflow_canvas.png) |

## How to run it

**Dashboards.** You need Python 3. No install or build step.

```
python -m http.server 8000
```

- Pages: http://localhost:8000/public/index.html
- Card tests: http://localhost:8000/tests/cards.test.html (compares each card and the overview with the rows)
- Workflow tests: http://localhost:8000/tests/workflows.test.html (runs the n8n files without n8n)

**Automation.** You need n8n, a Google Sheet, Gmail and one Gemini API key. All 9 AI steps use the same key and the same model. A morning run makes one Gemini call for each flagged order, plus one for the risk brief. Each dashboard makes one call when the owner presses **Run**. Opening a page makes none.

1. In n8n, create a **Header Auth** credential called `Control Tower token`. Name: `X-Run-Token`. Value: a long random text.
2. Import the files in `workflows/`. They work with n8n 1.123.
3. Connect your own Google, Gmail and Gemini accounts, and choose your own sheet.
4. Replace the alert and recap email addresses with yours.
5. In the settings of each workflow, set **Error Workflow** to `PO Automation - Error Handler`. n8n does not keep this link when you import a file, and without it no alert email is sent.
6. Put your own test inbox in the supplier email column **before** you start anything. Approving an order sends a real email.
7. Set your n8n address in `public/config.js`.

**Where things are**

| Path | Content |
|---|---|
| `public/data/sample.js` | All sample rows and the one "as of" date |
| `public/js/metrics.js` | Every calculation, shared by all pages |
| `public/js/ui.js` | Navigation, theme, data loading, bars, messages and the Run button |
| `public/css/shared.css` | The shared design of all 9 pages |
| `workflows/` | 11 n8n workflow files |
| `tests/` | Card tests and workflow tests |

## Author

**Anshul Silhare** · [GitHub](https://github.com/AnshulSilhare) · [LinkedIn](https://www.linkedin.com/in/anshul-silhare)
