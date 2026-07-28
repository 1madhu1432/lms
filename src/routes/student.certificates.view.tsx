import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Printer, Download, ArrowLeft, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CertificateTemplate, CertificatePrintStyles, type CertificateData } from "@/components/certificate-template";
import { courses } from "@/data/mock";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { downloadCertificatePdf } from "@/lib/certificate-download";


export const Route = createFileRoute("/student/certificates/view")({
  validateSearch: (search: Record<string, unknown>) => ({
    student: (search.student as string) ?? "",
    course: (search.course as string) ?? "",
    issued: (search.issued as string) ?? "",
    serial: (search.serial as string) ?? "",
  }),
  head: () => ({
    meta: [
      { title: "Certificate — View" },
      { name: "description", content: "View and print your course completion certificate." },
      { property: "og:title", content: "Certificate of Completion" },
      { property: "og:description", content: "View and print your course completion certificate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ViewCertificate,
});

function ViewCertificate() {
  const search = Route.useSearch();
  const printRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);


  const course = courses.find((c) => c.id === search.course) ?? courses[0];
  const data: CertificateData = {
    student: search.student ?? "Student Name",
    course: course?.title ?? "Course Title",
    trainer: course?.trainer,
    issued: search.issued ?? new Date().toISOString().slice(0, 10),
    serial: search.serial ?? "LMS-XXXX-XXXXX",
    duration: "8 Weeks",
  };

  const handlePrint = () => window.print();

  const handleDownloadHtml = () => {
    if (!printRef.current) return;
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Certificate ${data.serial}</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>@page { size: landscape; margin: 0; } body { margin: 0; display: grid; place-items: center; min-height: 100vh; background: #f8fafc; } </style>
</head>
<body>
${printRef.current.innerHTML}
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificate-${data.serial}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      await downloadCertificatePdf(data);
      toast.success("Certificate downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Download failed");
    } finally {
      setDownloading(false);
    }
  };


  return (
    <div className="min-h-screen bg-muted/30 p-4 md:p-8">
      <CertificatePrintStyles />
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <Button variant="outline" size="sm" asChild>
            <Link to="/student/certificates">
              <ArrowLeft className="mr-1 h-4 w-4" /> Back
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={handleDownloadPdf} disabled={downloading}>
              <FileDown className="mr-1 h-4 w-4" /> {downloading ? "Preparing…" : "Download PDF"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadHtml}>
              <Download className="mr-1 h-4 w-4" /> HTML
            </Button>
            <Button size="sm" onClick={handlePrint}>
              <Printer className="mr-1 h-4 w-4" /> Print
            </Button>
          </div>

        </div>

        <div ref={printRef} className="certificate-print-root">
          <CertificateTemplate data={data} className="mx-auto" />
        </div>
      </div>
    </div>
  );
}
