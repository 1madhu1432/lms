import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/lms-ui";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { payments } from "@/data/mock";
import { FileText } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({
    meta: [
      { title: "Payments — Admin" },
      { name: "description", content: "Review payments and invoices from students." },
      { property: "og:title", content: "Payments" },
      { property: "og:description", content: "Payment history." },
    ],
  }),
  component: P,
});

function P() {
  const total = payments.filter((p) => p.status === "paid").reduce((a, b) => a + b.amount, 0);
  const downloadInvoice = (payment: (typeof payments)[number]) => {
    const invoice = [
      `Invoice: ${payment.invoice}`,
      `Student: ${payment.student}`,
      `Course: ${payment.course}`,
      `Amount: $${payment.amount}`,
      `Date: ${payment.date}`,
      `Status: ${payment.status}`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([invoice], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${payment.invoice}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success(`Invoice ${payment.invoice} downloaded`);
  };
  return (
    <div>
      <PageHeader
        title="Payments"
        description={`Total collected: $${total.toLocaleString()}`}
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono">{p.invoice}</TableCell>
                  <TableCell>{p.student}</TableCell>
                  <TableCell className="text-muted-foreground">{p.course}</TableCell>
                  <TableCell>${p.amount}</TableCell>
                  <TableCell>{p.date}</TableCell>
                  <TableCell><Badge variant={p.status === "paid" ? "default" : "secondary"} className="capitalize">{p.status}</Badge></TableCell>
                  <TableCell className="text-right"><Button size="sm" variant="ghost" onClick={() => downloadInvoice(p)}><FileText className="mr-1 h-3.5 w-3.5" /> Invoice</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
