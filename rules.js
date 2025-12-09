function applyRules(fields) {
  const mandatory = [
    "policyNumber",
    "insuredName",
    "dateOfLoss",
    "locationOfLoss",
    "description",
    "estimateAmount",
  ];

  const missing = mandatory.filter((f) => !fields[f]);

  // Fraud keywords
  const fraudWords = ["fraud", "inconsistent", "staged"];

  let route = "";
  let reasoning = "";

  if (missing.length > 0) {
    route = "Manual Review";
    reasoning = `Missing mandatory fields: ${missing.join(", ")}`;
  } else if (parseInt(fields.estimateAmount) < 25000) {
    route = "Fast-track";
    reasoning = "Estimated damage < 25,000";
  } else if (
    fields.description &&
    fraudWords.some((w) => fields.description.toLowerCase().includes(w))
  ) {
    route = "Investigation";
    reasoning = "Suspicious keywords found in description";
  } else if (fields.description && fields.description.includes("injury")) {
    route = "Specialist Queue";
    reasoning = "Injury-related claim";
  } else {
    route = "General Queue";
    reasoning = "No routing rules triggered";
  }

  return { missing, route, reasoning };
}

export default applyRules;
