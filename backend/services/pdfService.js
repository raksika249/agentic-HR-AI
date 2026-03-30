import puppeteer from "puppeteer-core"; 
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const generateOfferLetter = async (employee) => {
  try {
    const templatePath = path.join(__dirname, "../templates/offerLetter.html");
    let html = fs.readFileSync(templatePath, "utf-8");

    // Replace placeholders
    html = html
      .replace(/{{companyName}}/g, "Your Company Pvt Ltd")
      .replace(/{{companyAddress}}/g, "123 Tech Park")
      .replace(/{{companyCity}}/g, "Madurai, Tamil Nadu, 625001")
      .replace(/{{companyPhone}}/g, "9876543210")
      .replace(/{{companyEmail}}/g, "hr@yourcompany.com")
      .replace(/{{currentDate}}/g, new Date().toLocaleDateString())
      .replace(/{{candidateName}}/g, employee.name)
      .replace(/{{candidateAddress}}/g, employee.address || "N/A")
      .replace(/{{candidateCity}}/g, employee.city || "")
      .replace(/{{role}}/g, employee.role)
      .replace(/{{joiningDate}}/g, employee.joiningDate)
      .replace(/{{salary}}/g, employee.salary);

    const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox"]
});
    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "networkidle0" });

    const fileName = `${employee._id}_offer_letter.pdf`;
    const filePath = path.join(__dirname, "../uploads/offerLetters", fileName);

    await page.pdf({
      path: filePath,
      format: "A4",
      printBackground: true
    });

    await browser.close();

    return `uploads/offerLetters/${fileName}`;

  } catch (error) {
    console.error("PDF Generation Error:", error);
    throw error;
  }
};