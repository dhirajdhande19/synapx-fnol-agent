export default function extractFields(text) {
  const get = (regex) => {
    const match = text.match(regex);
    return match ? match[1].trim() : null;
  };

  const safeOrNull = (value) => {
    if (!value) return null;
    const badTokens = ["THE", "AGENCY CUSTOMER ID", "YEAR", "MAKE", "TYPE"];
    if (badTokens.includes(value.toUpperCase())) return null;
    return value;
  };

  const raw = {
    policyNumber: get(/POLICY NUMBER\s*\n?([A-Z0-9-]+)/i),
    insuredName: get(/NAME OF INSURED.*?\n([A-Za-z ,.-]+)/i),
    dateOfLoss: get(/DATE OF LOSS AND TIME.*?([0-9]{2}\/[0-9]{2}\/[0-9]{4})/i),
    locationOfLoss: get(/DESCRIBE LOCATION OF LOSS.*?\n([A-Za-z0-9 ,.-]+)/i),
    description: get(
      /DESCRIPTION OF ACCIDENT[\s\S]*?:(?:\s*)([\s\S]*?)INSURED VEHICLE/i
    ),
    vehicleMake: get(/MAKE:\s*([A-Za-z0-9]+)/i),
    vehicleModel: get(/MODEL:\s*([A-Za-z0-9]+)/i),
    vin: get(/V\.I\.N\.\s*:\s*([A-Z0-9]+)/i),
    estimateAmount: get(/ESTIMATE AMOUNT:?[\s$]*([0-9,]+)/i),
  };

  // If description is just email/phone labels, treat as missing
  const cleanedDescription =
    raw.description &&
    /DRIVER'S NAME AND ADDRESS|PRIMARY E-MAIL ADDRESS/i.test(raw.description)
      ? null
      : raw.description;

  return {
    policyNumber: safeOrNull(raw.policyNumber),
    insuredName: safeOrNull(raw.insuredName),
    dateOfLoss: raw.dateOfLoss,
    locationOfLoss: safeOrNull(raw.locationOfLoss),
    description: cleanedDescription,
    vehicleMake: safeOrNull(raw.vehicleMake),
    vehicleModel: safeOrNull(raw.vehicleModel),
    vin: safeOrNull(raw.vin),
    estimateAmount: raw.estimateAmount,
  };
}
