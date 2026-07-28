import type { CertificateData } from "@/components/certificate-template";

const pageWidth = 842;
const pageHeight = 595;

function safeFilePart(value: string) {
  return value.replace(/[^a-z0-9-]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export async function downloadCertificatePdf(data: CertificateData) {
  const { default: jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const org = data.organization ?? "NPTECKZ LMS";
  const issued = data.issued || new Date().toISOString().slice(0, 10);
  const serial = data.serial || "LMS-CERTIFICATE";

  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, pageWidth, pageHeight, "F");

  pdf.setDrawColor(59, 130, 246);
  pdf.setLineWidth(14);
  pdf.rect(28, 28, pageWidth - 56, pageHeight - 56);
  pdf.setDrawColor(147, 197, 253);
  pdf.setLineWidth(2);
  pdf.rect(48, 48, pageWidth - 96, pageHeight - 96);

  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(30, 64, 175);
  pdf.setFontSize(17);
  pdf.text(org, pageWidth / 2, 92, { align: "center" });

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(34);
  pdf.text("Certificate of Completion", pageWidth / 2, 142, { align: "center" });

  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(13);
  pdf.text("This certifies that", pageWidth / 2, 194, { align: "center" });

  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(30, 64, 175);
  pdf.setFontSize(31);
  pdf.text(data.student || "Student Name", pageWidth / 2, 242, { align: "center" });

  pdf.setDrawColor(59, 130, 246);
  pdf.setLineWidth(2);
  pdf.line(pageWidth / 2 - 110, 262, pageWidth / 2 + 110, 262);

  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(71, 85, 105);
  pdf.setFontSize(14);
  pdf.text("has successfully completed the course", pageWidth / 2, 305, { align: "center" });

  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(23);
  const courseLines = pdf.splitTextToSize(data.course || "Course Title", 610) as string[];
  pdf.text(courseLines, pageWidth / 2, 342, { align: "center" });

  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(11);
  const detail = [
    data.trainer ? `Instructor: ${data.trainer}` : "",
    data.duration ? `Duration: ${data.duration}` : "",
  ].filter(Boolean).join("  •  ");
  if (detail) pdf.text(detail, pageWidth / 2, 398, { align: "center" });

  pdf.setDrawColor(148, 163, 184);
  pdf.setLineWidth(1);
  pdf.line(110, 480, 290, 480);
  pdf.line(pageWidth - 290, 480, pageWidth - 110, 480);

  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(11);
  pdf.text(data.signatoryLeft ?? "Director, Academics", 200, 500, { align: "center" });
  pdf.text(data.signatoryRight ?? "Head of Training", pageWidth - 200, 500, { align: "center" });

  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(10);
  pdf.text(`Issued: ${issued}`, 82, 548);
  pdf.text(`Certificate ID: ${serial}`, pageWidth - 82, 548, { align: "right" });

  pdf.save(`certificate-${safeFilePart(serial)}.pdf`);
}