// Every number on every dashboard is worked out here, from the rows it is given.
// The digest calls the same functions as the pages, so two pages cannot disagree.
window.CT = window.CT || {};
(function (CT) {
  const num = (v, fallback = 0) => { const n = parseFloat(v); return isNaN(n) ? fallback : n; };
  const sum = (rows, f) => rows.reduce((t, r) => t + num(f(r)), 0);
  const round1 = (n) => Math.round(n * 10) / 10;
  const pct = (part, whole) => (whole > 0 ? round1((part / whole) * 100) : null);
  const same = (a, b) => String(a || '').trim().toLowerCase() === b;

  // A calendar day as a number of days. Reads YYYY-MM-DD and DD/MM/YYYY, same result in every time zone.
  function day(str) {
    const s = String(str || '').trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5;
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
    return m ? Date.UTC(+m[3], m[2] - 1, +m[1]) / 864e5 : null;
  }
  // Days from asOf until a date. Negative means the date has passed.
  function daysUntil(date, asOf) {
    const a = day(date), b = day(asOf);
    return a === null || b === null ? null : a - b;
  }

  // ── Purchase orders ────────────────────────────────────────────────
  const RULES = { RUNWAY_DAYS: 2, OTD_MIN: 85, FILL_MIN: 90 };

  function evaluatePO(po, asOf) {
    const qty = num(po.Qty), delivered = num(po.Delivered_Qty);
    const left = daysUntil(po.Expected_Date, asOf);
    po.Fill_Rate = qty > 0 ? round1((delivered / qty) * 100) : 100;
    po._undelivered = Math.max(0, qty - delivered);
    po._runway = num(po.Inventory_Days, null);
    po._otd = num(po.Supplier_OTD, null);
    const c = po._criteria = {
      overdue: left !== null && left < 0 && delivered < qty,
      asn: same(po.ASN_Status, 'pending'),
      runway: po._runway !== null && po._runway < RULES.RUNWAY_DAYS,
      otd: po._otd !== null && po._otd < RULES.OTD_MIN,
      fill: po.Fill_Rate < RULES.FILL_MIN,
      critical: same(po.Material_Criticality, 'high'),
    };
    po._failed = [
      c.overdue && 'Overdue Delivery Date',
      c.asn && 'Pending ASN',
      c.runway && `Critical Runway (${po._runway.toFixed(1)}d < 2.0d)`,
      c.otd && `Historical OTD Shortfall (${po._otd.toFixed(1)}% < 85%)`,
      c.fill && `Fill Rate Shortfall (${po.Fill_Rate.toFixed(1)}% < 90%)`,
      c.critical && 'High Material Criticality',
    ].filter(Boolean);
    po.risk_score = po._failed.length;
    po.risk_level = (po.risk_score >= 4 || (c.runway && c.asn)) ? 'ESCALATE' : po.risk_score >= 2 ? 'FOLLOW_UP' : 'NORMAL';
    return po;
  }

  // Where an escalated PO stands: APPROVED, DECLINED or PENDING. Empty for a NORMAL PO.
  function approvalState(po) {
    if (po.risk_level === 'NORMAL') return '';
    const text = `${po.Approval_State || ''} ${po.Last_Action || ''}`.toLowerCase();
    if (/declined/.test(text)) return 'DECLINED';
    if (/approved|sent/.test(text)) return 'APPROVED';
    return 'PENDING';
  }

  const byRisk = (a, b) => (b.risk_score - a.risk_score) || ((a._runway ?? 99) - (b._runway ?? 99));

  // rows must already be evaluated
  function escalation(rows, unitCosts) {
    const level = (l) => rows.filter((p) => p.risk_level === l);
    const state = (s) => rows.filter((p) => approvalState(p) === s);
    const hits = (k) => rows.filter((p) => p._criteria[k]).length;
    return {
      total: rows.length,
      normal: level('NORMAL').length, followUp: level('FOLLOW_UP').length, escalated: level('ESCALATE').length,
      approved: state('APPROVED').length, pending: state('PENDING').length, declined: state('DECLINED').length,
      pendingRows: state('PENDING').sort(byRisk),
      overdue: hits('overdue'), criticalRunway: hits('runway'),
      hits: { overdue: hits('overdue'), asn: hits('asn'), runway: hits('runway'), otd: hits('otd'), fill: hits('fill'), critical: hits('critical') },
      // Undelivered goods on escalated POs, not the full order
      valueAtStake: sum(level('ESCALATE'), (p) => p._undelivered * (unitCosts[p.SKU] || 0)),
    };
  }

  // ── Freight ────────────────────────────────────────────────────────
  const MIN_DELIVERIES = 3; // below this an on-time % says nothing
  function onTime(rows) {
    const done = rows.filter((r) => r.status === 'DELIVERED');
    const good = done.filter((r) => daysUntil(r.deliveredOn, r.eta) <= 0).length;
    return { delivered: done.length, onTime: good, otd: done.length >= MIN_DELIVERIES ? pct(good, done.length) : null };
  }
  function freight(rows) {
    const count = (list, s) => list.filter((r) => r.status === s).length;
    const carriers = [...new Set(rows.map((r) => r.carrier))].sort().map((carrier) => {
      const own = rows.filter((r) => r.carrier === carrier);
      return { carrier, total: own.length, inTransit: count(own, 'IN_TRANSIT'), atRisk: count(own, 'AT_RISK'), delayed: count(own, 'DELAYED'), ...onTime(own) };
    });
    return { total: rows.length, inTransit: count(rows, 'IN_TRANSIT'), atRisk: count(rows, 'AT_RISK'), delayed: count(rows, 'DELAYED'), ...onTime(rows), carriers };
  }

  // ── Quality ────────────────────────────────────────────────────────
  const DEFECT_LIMIT = 5;
  function quality(rows) {
    const types = {};
    rows.forEach((r) => { types[r.type] = (types[r.type] || 0) + 1; });
    const suppliers = [...new Set(rows.map((r) => r.supplier))].map((name) => {
      const own = rows.filter((r) => r.supplier === name);
      return { name, incidents: own, rate: pct(sum(own, (r) => r.qtyRej), sum(own, (r) => r.qtyRcv)) };
    }).sort((a, b) => b.rate - a.rate);
    const rejected = pct(sum(rows, (r) => r.qtyRej), sum(rows, (r) => r.qtyRcv));
    return {
      total: rows.length,
      open: rows.filter((r) => r.status === 'OPEN' || r.status === 'INVESTIGATING').length,
      index: rejected === null ? null : round1(100 - rejected),
      types, suppliers, flagged: suppliers.filter((s) => s.rate > DEFECT_LIMIT), limit: DEFECT_LIMIT,
    };
  }

  // ── Contracts ──────────────────────────────────────────────────────
  function contracts(input, asOf) {
    const rows = input.map((r) => {
      const days = daysUntil(r.end, asOf);
      const status = days < 0 ? 'EXPIRED' : days <= 30 ? 'URGENT' : days <= 60 ? 'WARNING' : days <= 90 ? 'UPCOMING' : 'OK';
      return { ...r, days, status };
    }).sort((a, b) => a.days - b.days);
    return {
      rows, total: rows.length,
      expiring30: rows.filter((r) => r.status === 'URGENT').length,
      soon: rows.filter((r) => r.status === 'URGENT' || r.status === 'WARNING'),
      active: rows.filter((r) => r.days >= 0 && daysUntil(r.start, asOf) <= 0).length,
      avgValue: rows.length ? round1(sum(rows, (r) => r.valueLakhs) / rows.length) : 0,
    };
  }

  // ── Spend (INR lakhs) ──────────────────────────────────────────────
  function spend(d) {
    const months = d.months.map((m) => {
      const variance = round1(m.actual - m.budget);
      return { ...m, variance, varPct: pct(variance, m.budget), status: variance > 0 ? 'OVER' : variance < 0 ? 'UNDER' : 'ON_TRACK' };
    });
    const actual = round1(sum(months, (m) => m.actual)), budget = round1(sum(months, (m) => m.budget));
    const categories = Object.entries(d.categories)
      .map(([name, values]) => ({ name, values, total: sum(values, (v) => v) })).sort((a, b) => b.total - a.total);
    const catTotal = sum(categories, (c) => c.total);
    categories.forEach((c) => { c.share = pct(c.total, catTotal); });
    const named = Object.entries(d.suppliers).map(([name, value]) => ({ name, value }));
    // "Others" is whatever the named suppliers do not cover, so the chart always adds up to the total
    const suppliers = [...named, { name: 'Others', value: round1(actual - sum(named, (s) => s.value)) }];
    return { months, actual, budget, variance: round1(actual - budget), used: pct(actual, budget), categories, suppliers,
      worst: [...months].sort((a, b) => b.varPct - a.varPct)[0] };
  }

  // ── Supplier scorecard (same formula as the Scorecard workflow) ────
  function scorecard(input) {
    const rows = input.map((r) => {
      const lead = num(r.lead ?? r.leadDays);
      const parts = { otif: num(r.otif), quality: num(r.quality), cost: 100 - Math.abs(num(r.costVar)), leadTime: 100 - lead * 5 };
      const score = parts.otif * 0.3 + parts.quality * 0.3 + parts.cost * 0.2 + parts.leadTime * 0.2;
      return { ...r, lead, parts, score, grade: score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : 'D' };
    });
    const avg = (f) => (rows.length ? round1(sum(rows, f) / rows.length) : 0);
    return { rows, total: rows.length, avgOtif: avg((r) => r.otif), avgQuality: avg((r) => r.quality),
      gradeA: rows.filter((r) => r.grade === 'A').length, atRisk: rows.filter((r) => r.grade === 'C' || r.grade === 'D') };
  }

  // ── Fulfillment ────────────────────────────────────────────────────
  function fulfillment(d) {
    const v = d.pipeline.map((s) => num(s.value)); // placed, picked, shipped, delivered, perfect
    const drops = d.pipeline.slice(1, 4).map((s, i) => ({ from: d.pipeline[i].stage, to: s.stage, lost: v[i] - v[i + 1], pct: pct(v[i] - v[i + 1], v[i]) }));
    const done = d.orders.filter((o) => o.status === 'DELIVERED');
    return { total: v[0], delivered: v[3], perfect: v[4], perfectRate: pct(v[4], v[3]), pendingDispatch: v[0] - v[2],
      cycleDays: done.length ? round1(sum(done, (o) => o.days) / done.length) : null, cycleSample: done.length,
      biggestDrop: [...drops].sort((a, b) => b.pct - a.pct)[0] };
  }

  // Lakhs to text: 7 becomes ₹7.0L, 243 becomes ₹2.43 Cr
  const lakhs = (n) => (Math.abs(n) >= 100 ? `₹${(n / 100).toFixed(2)} Cr` : `₹${n.toFixed(1)}L`);
  // Text from a sheet must never be read as HTML
  const esc = (s) => String(s ?? '').replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);

  Object.assign(CT, { esc, lakhs, daysUntil, evaluatePO, approvalState, byRisk, escalation, freight, quality, contracts, spend, scorecard, fulfillment });
})(window.CT);
