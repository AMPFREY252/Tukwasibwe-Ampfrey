const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");

const cvPath = path.join(process.cwd(), "Tukwasibwe_Ampfrey_CV.docx");
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "ampfrey-cv-refs-"));
const zipPath = path.join(tempRoot, "cv.zip");
const extractPath = path.join(tempRoot, "extract");

fs.copyFileSync(cvPath, zipPath);
fs.mkdirSync(extractPath, { recursive: true });

execFileSync("powershell", [
  "-NoProfile",
  "-Command",
  `Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${extractPath.replace(/'/g, "''")}' -Force`,
], { stdio: "inherit" });

const documentPath = path.join(extractPath, "word", "document.xml");
let xml = fs.readFileSync(documentPath, "utf8");

const smithPosition = '<w:p><w:pPr><w:spacing w:after="30"/></w:pPr><w:r><w:t xml:space="preserve">Assistant Information Technology Officer, EYIT</w:t></w:r></w:p>';
const smithWithPhoneAndTonny = [
  '<w:p><w:pPr><w:spacing w:after="20"/></w:pPr><w:r><w:t xml:space="preserve">Assistant Information Technology Officer, EYIT</w:t></w:r></w:p>',
  '<w:p><w:pPr><w:spacing w:after="30"/></w:pPr><w:r><w:t xml:space="preserve">Phone: +256 776 784131</w:t></w:r></w:p>',
  '<w:p><w:pPr><w:spacing w:after="20"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">Tonny Engwau</w:t></w:r></w:p>',
  '<w:p><w:pPr><w:spacing w:after="30"/></w:pPr><w:r><w:t xml:space="preserve">Lecturer, Faculty of Computing and Informatics, Mbarara University of Science and Technology</w:t></w:r></w:p>',
].join("\n");

xml = xml.replace(smithPosition, smithWithPhoneAndTonny);
fs.writeFileSync(documentPath, xml, "utf8");

const outputZip = `${cvPath}.zip`;
if (fs.existsSync(outputZip)) fs.unlinkSync(outputZip);
if (fs.existsSync(cvPath)) fs.unlinkSync(cvPath);

execFileSync("powershell", [
  "-NoProfile",
  "-Command",
  `Compress-Archive -Path '${path.join(extractPath, "*").replace(/'/g, "''")}' -DestinationPath '${outputZip.replace(/'/g, "''")}' -Force`,
], { stdio: "inherit" });

fs.renameSync(outputZip, cvPath);
fs.rmSync(tempRoot, { recursive: true, force: true });

console.log(cvPath);
