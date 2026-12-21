
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const money = (value) =>
  value == null
    ? "Not available"
    : `INR ${Number(value).toLocaleString("en-IN")}`;

const label = (value) =>
  String(value ?? "Not available")
    .replaceAll("_", " ");

export function downloadHealthcareReport(plan) {

  const doc = new jsPDF();

  const expenses = plan.expenses ?? [];

  const spent = expenses.reduce(
    (total, expense) =>
      total + Number(expense.amount || 0),
    0
  );

  const remaining = Number(plan.budget) - spent;

  // Header

  doc.setFillColor(16, 46, 59);
  doc.rect(0, 0, 210, 42, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text("AarogyaPath AI", 14, 18);

  doc.setFontSize(11);
  doc.text("Personal Healthcare Financial Plan", 14, 28);

  doc.setFontSize(9);
  doc.text(
    `Generated: ${new Date().toLocaleDateString("en-IN")}`,
    14,
    35
  );

  // Plan details

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(15);
  doc.text("Healthcare Plan Overview", 14, 55);

  autoTable(doc, {
    startY: 60,
    head: [["Parameter", "Details"]],
    body: [
      ["Treatment", label(plan.treatment)],
      ["Hospital", label(plan.hospital_name)],
      ["City", label(plan.city)],
      ["Hospital category", label(plan.hospital_category)],
      ["Room category", label(plan.room_category)],
      ["Data source", "Synthetic demonstration data"],
    ],
    theme: "striped",
    headStyles: {
      fillColor: [15, 118, 110],
    },
  });

  // Budget summary

  let y = doc.lastAutoTable.finalY + 12;

  doc.setFontSize(15);
  doc.text("Financial Summary", 14, y);

  autoTable(doc, {
    startY: y + 5,
    head: [["Financial parameter", "Amount"]],
    body: [
      ["Available budget", money(plan.budget)],
      ["Catalog estimate", money(plan.estimated_cost)],
      ["Lower ML estimate", money(plan.lower_estimate)],
      ["Upper ML estimate", money(plan.upper_estimate)],
      ["Recorded expenses", money(spent)],
      ["Remaining budget", money(remaining)],
    ],
    theme: "striped",
    headStyles: {
      fillColor: [15, 118, 110],
    },
  });

  // Cost breakdown

  const breakdown = Object.entries(
    plan.cost_breakdown ?? {}
  ).map(([name, value]) => [
    label(name),
    money(value),
  ]);

  if (breakdown.length > 0) {

    doc.addPage();

    doc.setFontSize(16);
    doc.text("Itemized Cost Breakdown", 14, 20);

    autoTable(doc, {
      startY: 27,
      head: [["Expense category", "Estimated amount"]],
      body: breakdown,
      theme: "striped",
      headStyles: {
        fillColor: [15, 118, 110],
      },
    });

  }

  // Recorded expenses

  if (expenses.length > 0) {

    doc.addPage();

    doc.setFontSize(16);
    doc.text("Recorded Expense History", 14, 20);

    autoTable(doc, {
      startY: 27,
      head: [["Expense", "Amount"]],
      body: expenses.map((expense) => [
        label(expense.name),
        money(expense.amount),
      ]),
      theme: "striped",
      headStyles: {
        fillColor: [15, 118, 110],
      },
    });

  }

  // Footer and disclaimer

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {

    doc.setPage(page);

    doc.setDrawColor(200, 210, 220);
    doc.line(14, 270, 196, 270);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    const disclaimer = doc.splitTextToSize(
      "Demonstration only. Facility and pricing data are synthetic. " +
      "ML estimates are indicative, not guaranteed. " +
      "This report is not medical advice or a verified hospital quotation.",
      182
    );

    doc.text(disclaimer, 14, 276);

    doc.text(
      `AarogyaPath AI | Page ${page} of ${pageCount}`,
      14,
      291
    );

  }

  doc.save("AarogyaPath-Healthcare-Plan.pdf");

}
