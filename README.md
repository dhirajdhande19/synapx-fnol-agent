# Synapx FNOL Claims Routing Agent  
A lightweight Node.js agent that processes First Notice of Loss (FNOL) documents, extracts important claim fields, identifies missing information, and routes the claim according to business rules.

This implementation follows the Synapx Assessment Brief requirements:
- Extract key FNOL fields  
- Identify missing or inconsistent values  
- Classify and route the claim  
- Provide a reasoning summary  


---

## 🚀 Features

### ✔ PDF Text Extraction  
Uses `pdfjs-dist` (legacy build) to extract text from PDF FNOL documents.

### ✔ Field Extraction  
Parses key claim fields, including:
- **Policy Number**
- **Policyholder Name**
- **Date of Loss / Time**
- **Location of Loss**
- **Incident Description**
- **Vehicle / Asset Details**
- **Estimated Damage Amount**

### ✔ Missing Field Detection  
Mandatory fields are validated:
```txt
policyNumber  
insuredName  
dateOfLoss  
locationOfLoss  
description  
estimateAmount
```

### ✔ Rule-Based Claim Routing

Implements routing logic exactly as described in the assessment brief:

* Damage < 25,000 → **Fast-track**
* Missing mandatory fields → **Manual Review**
* Suspicious wording → **Investigation**
* Injury claims → **Specialist Queue**
* Otherwise → **General Queue**

### ✔ JSON Output

All results are written to `output.json` using the required format.

---

## 📂 Project Structure

```
.
├─ index.js          # Main orchestrator (extract → fields → rules → json)
├─ extractor.js      # PDF text extraction using pdfjs-dist legacy build
├─ fields.js         # Regex-based field extraction + cleaning
├─ rules.js          # Business routing rules
├─ sample.pdf        # ACORD FNOL template used for demonstration
├─ output.json       # Example output for the sample PDF
└─ package.json
```

---

## ⚠️ Important Note About the ACORD PDF

The provided `sample.pdf` is an **interactive blank ACORD 2-Page Automobile Loss Notice form**.
Entered values inside form fields (what a user types) are **not part of the PDF text layer** and therefore **cannot be extracted by pdfjs**.
Only static labels like:

* `NAME OF INSURED`
* `DATE OF LOSS AND TIME`
* `POLICY NUMBER`
* `MAKE / MODEL / YEAR`

appear in the text layer.
Because of this, the agent correctly identifies all mandatory fields as **missing** and routes the claim to **Manual Review**, which is the appropriate behavior in such cases.

---

## 🛠 Installation & Running

Clone the repo and install dependencies:

```bash
npm install
```

Run the agent:

```bash
npm start
# or
node index.js
```

This reads `sample.pdf` and produces:

```
output.json
```

Formatted like:

```json
{
  "extractedFields": {
    "policyNumber": null,
    "insuredName": null,
    "dateOfLoss": null,
    "locationOfLoss": null,
    "description": null,
    "vehicleMake": null,
    "vehicleModel": null,
    "vin": null,
    "estimateAmount": null
  },
  "missingFields": [
    "policyNumber",
    "insuredName",
    "dateOfLoss",
    "locationOfLoss",
    "description",
    "estimateAmount"
  ],
  "recommendedRoute": "Manual Review",
  "reasoning": "Missing mandatory fields: policyNumber, insuredName, dateOfLoss, locationOfLoss, description, estimateAmount"
}
```

This matches the routing rule:

> **If any mandatory field is missing → Manual Review**

---

## 🧠 How It Works (Technical Overview)

### 1. Extractor

`extractor.js` loads the PDF and extracts text page-by-page using pdfjs-dist legacy mode.

### 2. Field Parser

`fields.js` runs regexes on the extracted text.
If only template labels exist (as with ACORD interactive forms), all fields return `null`.

### 3. Rules Engine

`rules.js` analyzes:

* Missing mandatory fields
* Estimated damage
* Suspicious patterns
* Claim type hints

It produces:

* `missingFields`
* `recommendedRoute`
* `reasoning`

### 4. Output

`index.js` writes a clean JSON response.

---

## 🧩 Extensibility

Possible improvements:

* Support TXT FNOL documents (very easy to add)
* Read AcroForm field values (requires annotation APIs)
* Add LLM-powered extraction for weak PDFs
* Build REST API using Express around this agent

---

## 🏁 Conclusion

This agent demonstrates:

* Accurate missing-field detection
* Correct rule-based routing
* Reliable PDF extraction
* Clean modular structure
* Transparent explanation of the ACORD PDF limitations

Even with interactive PDFs, the agent behaves safely and predictably by routing to **Manual Review**.
