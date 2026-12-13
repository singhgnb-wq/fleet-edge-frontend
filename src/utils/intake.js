function matchText(text, patterns, fallback = "") {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return fallback;
}

function cleanMoney(value) {
  const amount = String(value || "").replace(/[^0-9.]/g, "");
  return Number(amount || 0);
}

export function sampleExtractedLoad(fileName) {
  const samples = [
    {
      broker: "Coyote Logistics",
      customer: "Coyote Logistics",
      reference: "COY-774219",
      pickup: "Laredo, TX",
      drop: "Memphis, TN",
      rate: 2850,
      loadedMiles: 1182,
      deadheadMiles: 18,
      pickupAppt: "Apr 29, 2026 08:00",
      deliveryAppt: "Apr 30, 2026 16:00",
      confidence: 92
    },
    {
      broker: "Echo Global Logistics",
      customer: "Echo Global Logistics",
      reference: "ECHO-581430",
      pickup: "Columbus, OH",
      drop: "Jacksonville, FL",
      rate: 2450,
      loadedMiles: 901,
      deadheadMiles: 26,
      pickupAppt: "Apr 28, 2026 13:30",
      deliveryAppt: "Apr 29, 2026 18:00",
      confidence: 88
    }
  ];
  return { ...samples[fileName.length % samples.length], fileName };
}

export function sampleRepairInvoice(fileName, emailBody) {
  const sourceText = `${emailBody || ""}\n${fileName || ""}`;
  const mentionsTire = /tire|wheel|roadside/i.test(sourceText);
  const vendor = matchText(sourceText, [
    /vendor\s*[:#-]\s*([^\n\r]+)/i,
    /from\s*[:#-]\s*([^\n\r<]+)/i,
    /repair shop\s*[:#-]\s*([^\n\r]+)/i
  ], mentionsTire ? "Roadside Tire Co." : "Metro Truck Repair");
  const invoiceNumber = matchText(sourceText, [
    /invoice\s*(?:number|#|no\.?)?\s*[:#-]\s*([A-Z0-9-]+)/i,
    /\binv(?:oice)?\s*[:#-]\s*([A-Z0-9-]+)/i
  ], mentionsTire ? "RTC-44891" : "MTR-20377");
  const unit = matchText(sourceText, [
    /(?:truck|unit|vehicle)\s*[:#-]\s*([A-Z0-9-]+)/i,
    /\b(T-\d{2,4})\b/i,
    /\b(TRL-\d{2,4})\b/i
  ], mentionsTire ? "T-315" : "T-077").toUpperCase();
  const costMatch = matchText(sourceText, [
    /(?:total|amount due|balance due|invoice amount|cost)\s*[:#-]?\s*\$?\s*([0-9,]+(?:\.[0-9]{2})?)/i,
    /\$\s*([0-9,]+(?:\.[0-9]{2})?)/
  ]);
  const dueDate = matchText(sourceText, [
    /due date\s*[:#-]\s*([^\n\r]+)/i,
    /due\s*[:#-]\s*([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})/i
  ], "May 10, 2026");
  const issue = matchText(sourceText, [
    /(?:description|repair|service|work performed)\s*[:#-]\s*([^\n\r]+)/i,
    /issue\s*[:#-]\s*([^\n\r]+)/i
  ], mentionsTire ? "Drive tire replacement and roadside service" : "Air leak diagnosis, valve repair, and DOT inspection");
  const category = /tire|wheel/i.test(issue) ? "Tires" : /oil|pm|maintenance/i.test(issue) ? "Maintenance" : "Repair";
  const extractedFields = [vendor, invoiceNumber, unit, costMatch, dueDate, issue].filter(Boolean).length;

  return {
    vendor,
    invoiceNumber,
    unit,
    issue,
    category,
    cost: cleanMoney(costMatch) || (mentionsTire ? 1185 : 1640),
    dueDate,
    status: "Pending Review",
    confidence: Math.min(97, 72 + extractedFields * 4 + ((emailBody || "").length > 30 ? 5 : 0)),
    source: fileName || "Pasted email"
  };
}
