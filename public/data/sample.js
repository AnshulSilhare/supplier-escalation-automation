// SAMPLE DATA for the public demo. Every company, person, order and number here is invented.
//
// One file and one date for all pages:
//   - AS_OF is "today" for the sample data. Do not type another date in a page.
//   - Rows hold inputs only. Scores, rates, days left, grades and totals are
//     calculated from these rows by the page, never typed in here.
//
// All pages read this file. The calculations are in js/metrics.js.
window.CT_SAMPLE = {
  AS_OF: '2026-09-27',

  escalation: {
    // Assumed cost per unit in INR, used for "Value at Stake"
    unitCosts: {
      'Wire-Harness-WH4': 450, 'Molded-Bumper-F': 3200, 'Bearing-6205-2RS': 120,
      'Roller-Bearing-30206': 180, 'Crankshaft-Forging-V6': 4500, 'Steering-Knuckle-Front': 2100,
      'Fuel-Injector-CommonRail': 1800, 'ECU-Controller-Gen4': 8500, 'Cold-Rolled-Coil-1.2mm': 550,
      'Hot-Rolled-Sheet-3mm': 480
    },

    // Approval_State: PENDING = waiting for a person, APPROVED = email approved, '' = no escalation
    tracker: [
      {
        PO_Number: '45001242', Supplier_Name: 'Tarnika Steel Works', Supplier_Email: 'supplier01@example.com',
        SKU: 'Cold-Rolled-Coil-1.2mm', Qty: 65, Delivered_Qty: 0, Expected_Date: '2026-09-19',
        ASN_Status: 'Pending', Last_Shipment_Update: '2026-09-10', Supplier_OTD: 72, Inventory_Days: 0.8,
        Material_Criticality: 'High', Last_Action: 'Pending Human Approval', Approval_State: 'PENDING',
        supplier_email_body: 'Dear Tarnika Steel Works Team,\n\nPurchase Order 45001242 for Cold-Rolled-Coil-1.2mm (65 units) was due on 2026-09-19. Nothing has been delivered and the ASN is still pending. Our stock is down to 0.8 days.\n\nWithout a delivery in the next 24 hours our press line is at risk of stopping. Please confirm the dispatch time and vehicle details today.\n\nRegards,\nProcurement Operations'
      },
      {
        PO_Number: '45001236', Supplier_Name: 'Vindhya Bearings', Supplier_Email: 'supplier02@example.com',
        SKU: 'Bearing-6205-2RS', Qty: 5000, Delivered_Qty: 3600, Expected_Date: '2026-09-20',
        ASN_Status: 'Pending', Last_Shipment_Update: '2026-09-11', Supplier_OTD: 76, Inventory_Days: 1.2,
        Material_Criticality: 'High', Last_Action: 'Pending Human Approval', Approval_State: 'PENDING',
        supplier_email_body: 'Dear Vindhya Bearings Team,\n\nPurchase Order 45001236 for Bearing-6205-2RS was due on 2026-09-20. We have received 3,600 of 5,000 units (fill rate 72.0%). There is no ASN for the balance and our stock is down to 1.2 days.\n\nPlease check with your dispatch warehouse and confirm the delivery date today.\n\nRegards,\nProcurement Operations'
      },
      {
        PO_Number: '45001234', Supplier_Name: 'Aravali Wiring', Supplier_Email: 'supplier03@example.com',
        SKU: 'Wire-Harness-WH4', Qty: 1200, Delivered_Qty: 960, Expected_Date: '2026-09-21',
        ASN_Status: 'Pending', Last_Shipment_Update: '2026-09-14', Supplier_OTD: 84, Inventory_Days: 1.8,
        Material_Criticality: 'High', Last_Action: 'Escalation Email Sent', Approval_State: 'APPROVED',
        supplier_email_body: 'Dear Aravali Wiring Team,\n\nPurchase Order 45001234 for Wire-Harness-WH4 was due on 2026-09-21. We have received 960 of 1,200 units (fill rate 80.0%) and the ASN is still pending. Our stock is down to 1.8 days.\n\nPlease share the dispatch status and tracking details within 24 hours.\n\nRegards,\nProcurement Operations'
      },
      {
        PO_Number: '45001238', Supplier_Name: 'Satpura Forgings', Supplier_Email: 'supplier04@example.com',
        SKU: 'Crankshaft-Forging-V6', Qty: 180, Delivered_Qty: 145, Expected_Date: '2026-09-22',
        ASN_Status: 'Pending', Last_Shipment_Update: '2026-09-13', Supplier_OTD: 79, Inventory_Days: 2.1,
        Material_Criticality: 'High', Last_Action: 'Escalation Email Sent', Approval_State: 'APPROVED',
        supplier_email_body: 'Dear Satpura Forgings Team,\n\nPurchase Order 45001238 for Crankshaft-Forging-V6 was due on 2026-09-22. We have received 145 of 180 units (fill rate 80.6%). There is no ASN for the remaining 35 units.\n\nPlease send the balance and share the freight docket number by end of day.\n\nRegards,\nProcurement Operations'
      },
      {
        PO_Number: '45001237', Supplier_Name: 'Vindhya Bearings', Supplier_Email: 'supplier02@example.com',
        SKU: 'Roller-Bearing-30206', Qty: 1400, Delivered_Qty: 1350, Expected_Date: '2026-09-29',
        ASN_Status: 'Pending', Last_Shipment_Update: '2026-09-23', Supplier_OTD: 89, Inventory_Days: 6.5,
        Material_Criticality: 'Low', Last_Action: 'No Action Required', Approval_State: '', supplier_email_body: ''
      },
      {
        PO_Number: '45001235', Supplier_Name: 'Aravali Wiring', Supplier_Email: 'supplier03@example.com',
        SKU: 'Molded-Bumper-F', Qty: 350, Delivered_Qty: 345, Expected_Date: '2026-10-04',
        ASN_Status: 'In-Transit', Last_Shipment_Update: '2026-09-22', Supplier_OTD: 92, Inventory_Days: 8.0,
        Material_Criticality: 'Medium', Last_Action: 'No Action Required', Approval_State: '', supplier_email_body: ''
      },
      {
        PO_Number: '45001239', Supplier_Name: 'Satpura Forgings', Supplier_Email: 'supplier04@example.com',
        SKU: 'Steering-Knuckle-Front', Qty: 450, Delivered_Qty: 445, Expected_Date: '2026-10-02',
        ASN_Status: 'In-Transit', Last_Shipment_Update: '2026-09-23', Supplier_OTD: 94, Inventory_Days: 11.0,
        Material_Criticality: 'Medium', Last_Action: 'No Action Required', Approval_State: '', supplier_email_body: ''
      },
      {
        PO_Number: '45001240', Supplier_Name: 'Nilgiri Controls', Supplier_Email: 'supplier05@example.com',
        SKU: 'Fuel-Injector-CommonRail', Qty: 800, Delivered_Qty: 800, Expected_Date: '2026-09-28',
        ASN_Status: 'In-Transit', Last_Shipment_Update: '2026-09-22', Supplier_OTD: 96, Inventory_Days: 9.0,
        Material_Criticality: 'High', Last_Action: 'No Action Required', Approval_State: '', supplier_email_body: ''
      },
      {
        PO_Number: '45001241', Supplier_Name: 'Nilgiri Controls', Supplier_Email: 'supplier05@example.com',
        SKU: 'ECU-Controller-Gen4', Qty: 300, Delivered_Qty: 295, Expected_Date: '2026-10-10',
        ASN_Status: 'Pending', Last_Shipment_Update: '2026-09-23', Supplier_OTD: 98, Inventory_Days: 14.0,
        Material_Criticality: 'Medium', Last_Action: 'No Action Required', Approval_State: '', supplier_email_body: ''
      },
      {
        PO_Number: '45001243', Supplier_Name: 'Tarnika Steel Works', Supplier_Email: 'supplier01@example.com',
        SKU: 'Hot-Rolled-Sheet-3mm', Qty: 120, Delivered_Qty: 118, Expected_Date: '2026-10-01',
        ASN_Status: 'In-Transit', Last_Shipment_Update: '2026-09-21', Supplier_OTD: 88, Inventory_Days: 7.2,
        Material_Criticality: 'Low', Last_Action: 'No Action Required', Approval_State: '', supplier_email_body: ''
      }
    ],

    // Oldest first. One 08:00 run scores all 10 POs, then a person approves two of the four escalations.
    audit_log: [
      { Timestamp: '2026-09-27T08:00:00+05:30', PO_Number: '45001235', Supplier_Name: 'Aravali Wiring', Risk_Level: 'NORMAL', Action_Taken: 'No Action Required', Approval_Status: 'Auto-Passed' },
      { Timestamp: '2026-09-27T08:00:00+05:30', PO_Number: '45001237', Supplier_Name: 'Vindhya Bearings', Risk_Level: 'NORMAL', Action_Taken: 'No Action Required', Approval_Status: 'Auto-Passed' },
      { Timestamp: '2026-09-27T08:00:00+05:30', PO_Number: '45001239', Supplier_Name: 'Satpura Forgings', Risk_Level: 'NORMAL', Action_Taken: 'No Action Required', Approval_Status: 'Auto-Passed' },
      { Timestamp: '2026-09-27T08:00:00+05:30', PO_Number: '45001240', Supplier_Name: 'Nilgiri Controls', Risk_Level: 'NORMAL', Action_Taken: 'No Action Required', Approval_Status: 'Auto-Passed' },
      { Timestamp: '2026-09-27T08:00:00+05:30', PO_Number: '45001241', Supplier_Name: 'Nilgiri Controls', Risk_Level: 'NORMAL', Action_Taken: 'No Action Required', Approval_Status: 'Auto-Passed' },
      { Timestamp: '2026-09-27T08:00:00+05:30', PO_Number: '45001243', Supplier_Name: 'Tarnika Steel Works', Risk_Level: 'NORMAL', Action_Taken: 'No Action Required', Approval_Status: 'Auto-Passed' },
      { Timestamp: '2026-09-27T08:01:00+05:30', PO_Number: '45001234', Supplier_Name: 'Aravali Wiring', Risk_Level: 'ESCALATE', Action_Taken: 'Pending Human Approval', Approval_Status: 'Pending' },
      { Timestamp: '2026-09-27T08:01:00+05:30', PO_Number: '45001238', Supplier_Name: 'Satpura Forgings', Risk_Level: 'ESCALATE', Action_Taken: 'Pending Human Approval', Approval_Status: 'Pending' },
      { Timestamp: '2026-09-27T08:01:00+05:30', PO_Number: '45001236', Supplier_Name: 'Vindhya Bearings', Risk_Level: 'ESCALATE', Action_Taken: 'Pending Human Approval', Approval_Status: 'Pending' },
      { Timestamp: '2026-09-27T08:01:00+05:30', PO_Number: '45001242', Supplier_Name: 'Tarnika Steel Works', Risk_Level: 'ESCALATE', Action_Taken: 'Pending Human Approval', Approval_Status: 'Pending' },
      { Timestamp: '2026-09-27T09:10:00+05:30', PO_Number: '45001238', Supplier_Name: 'Satpura Forgings', Risk_Level: 'ESCALATE', Action_Taken: 'Supplier Email Sent', Approval_Status: 'Approved' },
      { Timestamp: '2026-09-27T09:15:00+05:30', PO_Number: '45001234', Supplier_Name: 'Aravali Wiring', Risk_Level: 'ESCALATE', Action_Taken: 'Supplier Email Sent', Approval_Status: 'Approved' }
    ],

    risk_brief: {
      Supplier_Name: 'Tarnika Steel Works',
      Brief_Content: `### Verified Facts
- Supplier: Tarnika Steel Works (PO 45001242)
- Material: Cold-Rolled-Coil-1.2mm, 0 of 65 units delivered (0.0% fill rate)
- Stock left: 0.8 days (threshold: 2.0 days)
- Expected delivery date: 2026-09-19 (8 days overdue on 2026-09-27), ASN pending
- Supplier on-time delivery: 72% (threshold: 85%)

### Operational Inferences
- With no ASN raised, the delay is more likely at the supplier's production or dispatch stage than in transit.
- At 0.8 days of stock, the press line could run out within 24 hours.

### Operational Unknowns
- No carrier docket number has been shared.
- The supplier has not confirmed a new dispatch date.

### Prescribed Countermeasures
- Approve the escalation email and ask for same-day dispatch confirmation.
- Ask an approved backup supplier for a spot quantity of the same coil.
- Re-sequence the press schedule towards parts that still have stock.`
    }
  },

  freight: {
    shipments: [
      { id: 'SHP-001', po: 'PO-2001', carrier: 'Carrier A', origin: 'Mumbai', dest: 'Delhi NCR', shipDate: '2026-09-07', eta: '2026-09-10', status: 'DELIVERED', deliveredOn: '2026-09-10' },
      { id: 'SHP-002', po: 'PO-2003', carrier: 'Carrier C', origin: 'Chennai', dest: 'Kolkata', shipDate: '2026-09-10', eta: '2026-09-15', status: 'DELIVERED', deliveredOn: '2026-09-17' },
      { id: 'SHP-003', po: 'PO-2004', carrier: 'Carrier B', origin: 'Delhi NCR', dest: 'Mumbai', shipDate: '2026-09-12', eta: '2026-09-16', status: 'DELIVERED', deliveredOn: '2026-09-16' },
      { id: 'SHP-004', po: 'PO-2005', carrier: 'Carrier A', origin: 'Mumbai', dest: 'Nagpur', shipDate: '2026-09-15', eta: '2026-09-18', status: 'DELIVERED', deliveredOn: '2026-09-18' },
      { id: 'SHP-005', po: 'PO-2008', carrier: 'Carrier B', origin: 'Chennai', dest: 'Kolkata', shipDate: '2026-09-22', eta: '2026-09-27', status: 'IN_TRANSIT' },
      { id: 'SHP-006', po: 'PO-2009', carrier: 'Carrier D', origin: 'Nagpur', dest: 'Delhi NCR', shipDate: '2026-09-23', eta: '2026-09-28', status: 'IN_TRANSIT' },
      { id: 'SHP-007', po: 'PO-2010', carrier: 'Carrier E', origin: 'Mumbai', dest: 'Chennai', shipDate: '2026-09-24', eta: '2026-09-29', status: 'IN_TRANSIT' },
      { id: 'SHP-008', po: 'PO-2012', carrier: 'Carrier C', origin: 'Nagpur', dest: 'Mumbai', shipDate: '2026-09-18', eta: '2026-09-23', status: 'DELAYED' },
      { id: 'SHP-009', po: 'PO-2013', carrier: 'Carrier D', origin: 'Delhi NCR', dest: 'Kolkata', shipDate: '2026-09-20', eta: '2026-09-25', status: 'DELAYED' },
      { id: 'SHP-010', po: 'PO-2014', carrier: 'Carrier A', origin: 'Mumbai', dest: 'Delhi NCR', shipDate: '2026-09-25', eta: '2026-09-30', status: 'IN_TRANSIT' },
      { id: 'SHP-011', po: 'PO-2015', carrier: 'Carrier E', origin: 'Chennai', dest: 'Nagpur', shipDate: '2026-09-24', eta: '2026-09-28', status: 'AT_RISK' },
      { id: 'SHP-012', po: 'PO-2016', carrier: 'Carrier C', origin: 'Kolkata', dest: 'Mumbai', shipDate: '2026-09-19', eta: '2026-09-24', status: 'DELAYED' }
    ]
  },

  fulfillment: {
    // Order counts for the month. The orders below are the 15 most recent, not all of them.
    pipeline: [
      { stage: 'Orders Placed', value: 156 },
      { stage: 'Orders Picked', value: 148 },
      { stage: 'Orders Shipped', value: 138 },
      { stage: 'Orders Delivered', value: 131 },
      { stage: 'Perfect Orders', value: 118 }
    ],
    orders: [
      { id: 'ORD-4001', customer: 'Retailer 01', region: 'Delhi NCR', sku: 'SKU001', qty: 50, date: '2026-09-20', status: 'DELIVERED', days: 3 },
      { id: 'ORD-4002', customer: 'Retailer 02', region: 'Mumbai', sku: 'SKU005', qty: 100, date: '2026-09-21', status: 'DELIVERED', days: 2 },
      { id: 'ORD-4003', customer: 'Retailer 03', region: 'Chennai', sku: 'SKU003', qty: 75, date: '2026-09-22', status: 'DELIVERED', days: 4 },
      { id: 'ORD-4004', customer: 'Retailer 04', region: 'Kolkata', sku: 'SKU007', qty: 200, date: '2026-09-22', status: 'DELIVERED', days: 3 },
      { id: 'ORD-4005', customer: 'Retailer 05', region: 'Delhi NCR', sku: 'SKU009', qty: 30, date: '2026-09-23', status: 'DELIVERED', days: 3 },
      { id: 'ORD-4006', customer: 'Retailer 06', region: 'Mumbai', sku: 'SKU001', qty: 80, date: '2026-09-24', status: 'IN_TRANSIT', days: 3 },
      { id: 'ORD-4007', customer: 'Retailer 07', region: 'Nagpur', sku: 'SKU013', qty: 150, date: '2026-09-24', status: 'IN_TRANSIT', days: 3 },
      { id: 'ORD-4008', customer: 'Retailer 08', region: 'Mumbai', sku: 'SKU017', qty: 60, date: '2026-09-25', status: 'SHIPPED', days: 2 },
      { id: 'ORD-4009', customer: 'Retailer 09', region: 'Delhi NCR', sku: 'SKU005', qty: 120, date: '2026-09-25', status: 'SHIPPED', days: 2 },
      { id: 'ORD-4010', customer: 'Retailer 10', region: 'Chennai', sku: 'SKU003', qty: 90, date: '2026-09-25', status: 'SHIPPED', days: 2 },
      { id: 'ORD-4011', customer: 'Retailer 11', region: 'Kolkata', sku: 'SKU011', qty: 45, date: '2026-09-26', status: 'PICKED', days: 1 },
      { id: 'ORD-4012', customer: 'Retailer 12', region: 'Mumbai', sku: 'SKU001', qty: 200, date: '2026-09-26', status: 'PICKED', days: 1 },
      { id: 'ORD-4013', customer: 'Retailer 13', region: 'Delhi NCR', sku: 'SKU007', qty: 80, date: '2026-09-26', status: 'PLACED', days: 1 },
      { id: 'ORD-4014', customer: 'Retailer 14', region: 'Mumbai', sku: 'SKU009', qty: 55, date: '2026-09-27', status: 'PLACED', days: 0 },
      { id: 'ORD-4015', customer: 'Retailer 15', region: 'Chennai', sku: 'SKU005', qty: 70, date: '2026-09-27', status: 'PLACED', days: 0 }
    ]
  },

  quality: {
    incidents: [
      { id: "QA-001", date: '2026-09-05', supplier: "Tarnika Steel Works", sku: "SKU012", qtyRcv: 200, qtyRej: 20, type: "Dimensional", severity: "HIGH", status: "OPEN", ai: "High reject rate of 10% on SKU012 indicates systematic machining tolerance drift. Recommend supplier audit and process capability study (Cpk analysis)." },
      { id: "QA-002", date: '2026-09-12', supplier: "Velmora Chemicals", sku: "SKU001", qtyRcv: 500, qtyRej: 5, type: "Packaging", severity: "LOW", status: "CLOSED", ai: "Minor cosmetic denting on outer cartons. No product impact. Root cause: transit handling." },
      { id: "QA-003", date: '2026-09-15', supplier: "Gujarat Oils Ltd", sku: "SKU009", qtyRcv: 300, qtyRej: 12, type: "Contamination", severity: "MEDIUM", status: "INVESTIGATING", ai: "Contamination particles detected in 4% of batch. Possible cross-contamination during filling. Awaiting lab results." },
      { id: "QA-004", date: '2026-09-18', supplier: "Palash Valley Foods", sku: "SKU007", qtyRcv: 400, qtyRej: 8, type: "Labeling", severity: "LOW", status: "CLOSED", ai: "Incorrect MRP printed on 8 units. Isolated batch error. Corrective: label verification checkpoint added." },
      { id: "QA-005", date: '2026-09-20', supplier: "Tarnika Steel Works", sku: "SKU012", qtyRcv: 150, qtyRej: 12, type: "Dimensional", severity: "HIGH", status: "OPEN", ai: "Repeat dimensional defect from same supplier. Confirms systematic issue. Escalation to supplier quality team initiated." },
      { id: "QA-006", date: '2026-09-22', supplier: "Ishtaran Polymers", sku: "SKU005", qtyRcv: 600, qtyRej: 3, type: "Functional", severity: "LOW", status: "CLOSED", ai: "3 units failed seal integrity test. Within acceptable AQL limits (AQL=1.0). No action required." },
      { id: "QA-007", date: '2026-09-23', supplier: "Velmora Chemicals", sku: "SKU003", qtyRcv: 250, qtyRej: 4, type: "Packaging", severity: "LOW", status: "CLOSED", ai: "Outer shrink wrap loose on 4 cartons. Transit damage during monsoon. Recommended: moisture-resistant packaging." },
      { id: "QA-008", date: '2026-09-24', supplier: "Gujarat Oils Ltd", sku: "SKU009", qtyRcv: 200, qtyRej: 3, type: "Labeling", severity: "LOW", status: "CLOSED", ai: "Expiry date font size non-compliant on 3 units. Supplier notified, corrected in next batch." },
      { id: "QA-009", date: '2026-09-24', supplier: "Tarnika Steel Works", sku: "SKU015", qtyRcv: 100, qtyRej: 5, type: "Dimensional", severity: "HIGH", status: "INVESTIGATING", ai: "Third dimensional defect incident. Defect rate trending upward. SCAR recommended." },
      { id: "QA-010", date: '2026-09-25', supplier: "Palash Valley Foods", sku: "SKU017", qtyRcv: 350, qtyRej: 4, type: "Contamination", severity: "MEDIUM", status: "INVESTIGATING", ai: "Minor foreign particle in 4 units of mango pulp batch. Sent for lab testing." },
      { id: "QA-011", date: '2026-09-26', supplier: "Meruvan Spice Traders", sku: "SKU011", qtyRcv: 180, qtyRej: 6, type: "Functional", severity: "MEDIUM", status: "OPEN", ai: "6 units failed weight tolerance check (±2%). Indicates inconsistent portioning at source." },
      { id: "QA-012", date: '2026-09-26', supplier: "Tamil Packaging Co", sku: "SKU001", qtyRcv: 400, qtyRej: 3, type: "Packaging", severity: "LOW", status: "CLOSED", ai: "3 cartons had printing smudges. Cosmetic only. Root cause: press roller maintenance overdue." }
    ]
  },

  scorecard: {
    suppliers: [
      { name: "Velmora Chemicals", otif: 85.2, quality: 92.0, costVar: -1.2, lead: 5.8, commentary: "Strong performer. Consistent delivery and quality." },
      { name: "Tarnika Steel Works", otif: 62.0, quality: 71.3, costVar: 8.5, lead: 9.2, commentary: "Significant quality issues. 3 incidents this month." },
      { name: "Ishtaran Polymers", otif: 91.4, quality: 95.1, costVar: -0.3, lead: 4.5, commentary: "Top-tier supplier. Very low reject rate." },
      { name: "Gujarat Oils Ltd", otif: 78.0, quality: 85.5, costVar: 2.1, lead: 7.1, commentary: "Adequate performance but lead time is above 7 days." },
      { name: "Palash Valley Foods", otif: 88.3, quality: 90.2, costVar: 0.8, lead: 5.2, commentary: "Reliable food staples supplier. Minor cost increase." },
      { name: "Tamil Packaging Co", otif: 75.0, quality: 82.0, costVar: 3.4, lead: 6.8, commentary: "Packaging quality is inconsistent in the monsoon." },
      { name: "Meruvan Spice Traders", otif: 68.5, quality: 78.0, costVar: 5.2, lead: 8.5, commentary: "Frequent short-deliveries. Needs supplier development." },
      { name: "Quillora Logistics", otif: 79.0, quality: 88.0, costVar: 1.0, lead: 6.0, commentary: "Good quality but OTIF affected by transit delays." }
    ]
  },

  contracts: {
    rows: [
      { id: "CNT-001", supplier: "Velmora Chemicals", type: "Annual Supply Agreement", start: "2026-01-01", end: "2026-12-31", valueLakhs: 45.2, terms: "Net 30", sla: "95%" },
      { id: "CNT-002", supplier: "Tarnika Steel Works", type: "Annual Supply Agreement", start: "2026-04-01", end: "2027-03-31", valueLakhs: 32.0, terms: "Net 45", sla: "90%" },
      { id: "CNT-003", supplier: "Ishtaran Polymers", type: "Annual Supply Agreement", start: "2026-07-01", end: "2027-06-30", valueLakhs: 12.5, terms: "Net 30", sla: "95%" },
      { id: "CNT-004", supplier: "Gujarat Oils Ltd", type: "Annual Supply Agreement", start: "2026-01-01", end: "2026-12-31", valueLakhs: 22.8, terms: "Net 45", sla: "92%" },
      { id: "CNT-005", supplier: "Palash Valley Foods", type: "Annual Supply Agreement", start: "2026-03-01", end: "2027-02-28", valueLakhs: 18.0, terms: "Net 30", sla: "95%" },
      { id: "CNT-006", supplier: "Tamil Packaging Co", type: "Annual Supply Agreement", start: "2026-06-01", end: "2027-05-31", valueLakhs: 8.2, terms: "Net 30", sla: "90%" },
      { id: "CNT-007", supplier: "Meruvan Spice Traders", type: "Annual Supply Agreement", start: "2026-01-01", end: "2026-10-31", valueLakhs: 9.6, terms: "Net 60", sla: "88%" },
      { id: "CNT-008", supplier: "Quillora Logistics", type: "Annual Supply Agreement", start: "2026-05-01", end: "2027-04-30", valueLakhs: 15.4, terms: "Net 30", sla: "93%" },
      { id: "CNT-009", supplier: "Ovalika Chemicals", type: "Annual Supply Agreement", start: "2026-02-01", end: "2026-10-31", valueLakhs: 6.8, terms: "Net 30", sla: "90%" },
      { id: "CNT-010", supplier: "Sagar Freight Services", type: "Annual Supply Agreement", start: "2026-08-01", end: "2027-07-31", valueLakhs: 14.2, terms: "Net 45", sla: "92%" }
    ]
  },

  // All amounts in INR lakhs
  spend: {
    months: [
      { month: "Apr 2026", budget: 38.0, actual: 35.0 },
      { month: "May 2026", budget: 38.0, actual: 40.0 },
      { month: "Jun 2026", budget: 38.0, actual: 40.0 },
      { month: "Jul 2026", budget: 40.0, actual: 40.0 },
      { month: "Aug 2026", budget: 40.0, actual: 46.0 },
      { month: "Sep 2026", budget: 42.0, actual: 42.0 }
    ],
    // One value per month, Apr to Sep 2026
    categories: {
      'Raw Materials': [18, 20, 22, 19, 24, 21],
      'Packaging': [6, 7, 8, 7, 9, 8],
      'Logistics': [8, 9, 7, 10, 8, 9],
      'Services': [3, 4, 3, 4, 5, 4]
    },
    // Largest named suppliers. The page works out "Others" from the monthly total.
    suppliers: {
      'Velmora Chemicals': 38.2, 'Tarnika Steel Works': 28.5, 'Gujarat Oils Ltd': 24.1, 'Palash Valley Foods': 19.8
    }
  }
};
