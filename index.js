import extractText from "./extractor.js";
import extractFields from "./fields.js";
import applyRules from "./rules.js";
import fs from "fs";

async function run() {
  const text = await extractText("sample.pdf");
  const fields = extractFields(text);
  const ruleOutput = applyRules(fields);

  const final = {
    extractedFields: fields,
    missingFields: ruleOutput.missing,
    recommendedRoute: ruleOutput.route,
    reasoning: ruleOutput.reasoning,
  };

  fs.writeFileSync("output.json", JSON.stringify(final, null, 2));
  console.log("DONE → output.json created");
}

run();
