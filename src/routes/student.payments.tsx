import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/lms-ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/store";
import {
  useStudentPayments,
  useCourse,
  useInstallmentsForPayment,
} from "@/features/_core/selectors";
import type { Payment } from "@/features/_core/types";

export const Route = createFileRoute("/student/payments")({
  head: () => ({
    meta: [
      { title: "Payments — Student" },
      { name: "description", content: "Your course payments, installments, and receipts." },
      { property: "og:title", content: "Payments" },
      { property: "og:description", content: "Payment history and pending installments." },
    ],
  }),
  component: PaymentsPage,
});

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function PaymentsPage() {
  const user = useCurrentUser()!;
  const payments = useStudentPayments(user.id);

  const totalPaid = payments.reduce((s, p) => s + p.paidAmount, 0);
  const totalPending = payments.reduce((s, p) => s + p.balanceAmount, 0);

  return (
    <div>
      <PageHeader title="Payments" description="Your course purchases, installments and receipts." />

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <StatBox label="Total paid" value={inr(totalPaid)} tone="success" />
        <StatBox label="Pending" value={inr(totalPending)} tone={totalPending > 0 ? "warning" : "muted"} />
        <StatBox label="Orders" value={String(payments.length)} tone="primary" />
      </div>

      {payments.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">No payments yet.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => <PaymentCard key={p.id} payment={p} />)}
        </div>
      )}
    </div>
  );
}

function PaymentCard({ payment }: { payment: Payment }) {
  const course = useCourse(payment.courseId);
  const user = useCurrentUser()!;
  const installments = useInstallmentsForPayment(payment.id);
  const progress = payment.payableAmount > 0
    ? Math.round((payment.paidAmount / payment.payableAmount) * 100)
    : 0;

  const statusTone: Record<Payment["status"], string> = {
    created: "bg-muted text-muted-foreground",
    paid: "bg-success/10 text-success border-success/30",
    partially_paid: "bg-warning/10 text-warning border-warning/30",
    pending: "bg-muted text-muted-foreground",
    failed: "bg-destructive/10 text-destructive border-destructive/30",
    refunded: "bg-muted text-muted-foreground",
    partially_refunded: "bg-muted text-muted-foreground",
  };

  const downloadInvoice = () => {
    const invoiceNo = `INV-${payment.id.slice(0, 8).toUpperCase()}`;
    const lines = [
      "═══════════════════════════════════════════",
      "              TAX INVOICE / RECEIPT",
      "═══════════════════════════════════════════",
      "",
      `Invoice No : ${invoiceNo}`,
      `Order ID   : ${payment.id}`,
      `Date       : ${new Date(payment.createdAt).toLocaleString()}`,
      `Status     : ${payment.status.replace(/_/g, " ").toUpperCase()}`,
      "",
      "-------------------------------------------",
      "BILLED TO",
      "-------------------------------------------",
      `Name    : ${user.name}`,
      `Email   : ${user.email}`,
      user.phone ? `Phone   : ${user.phone}` : "",
      `User ID : ${user.id}`,
      "",
      "-------------------------------------------",
      "COURSE",
      "-------------------------------------------",
      `Title   : ${course?.title ?? "Course"}`,
      payment.batchId ? `Batch   : ${payment.batchId}` : "",
      "",
      "-------------------------------------------",
      "PAYMENT SUMMARY",
      "-------------------------------------------",
      `Course Fee       : ₹${payment.courseFee.toLocaleString("en-IN")}`,
      `Discount         : - ₹${payment.discountAmount.toLocaleString("en-IN")}`,
      `Payable Amount   : ₹${payment.payableAmount.toLocaleString("en-IN")}`,
      `Paid Amount      : ₹${payment.paidAmount.toLocaleString("en-IN")}`,
      `Balance          : ₹${payment.balanceAmount.toLocaleString("en-IN")}`,
      `Payment Method   : ${payment.paymentMethod.replace(/_/g, " ")}`,
      payment.transactionId ? `Transaction ID   : ${payment.transactionId}` : "",
      "",
      installments.length > 0 ? "-------------------------------------------" : "",
      installments.length > 0 ? "INSTALLMENTS" : "",
      installments.length > 0 ? "-------------------------------------------" : "",
      ...installments.map(
        (i) =>
          `#${i.installmentNumber}  ₹${i.amount.toLocaleString("en-IN")}  Due ${new Date(i.dueDate).toLocaleDateString()}  [${i.status}]`,
      ),
      "",
      "═══════════════════════════════════════════",
      "Thank you for your purchase!",
      "This is a system-generated invoice.",
      "═══════════════════════════════════════════",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Invoice ${invoiceNo} downloaded`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base truncate">{course?.title ?? "Course"}</CardTitle>
            <div className="text-xs text-muted-foreground mt-1">
              Order #{payment.id.slice(0, 8)} · {new Date(payment.createdAt).toLocaleDateString()} · {payment.paymentMethod.replace(/_/g, " ")}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="outline" className={statusTone[payment.status]}>{payment.status.replace(/_/g, " ")}</Badge>
            <Button size="sm" variant="outline" onClick={downloadInvoice}>
              <Download className="mr-1 h-3.5 w-3.5" /> Invoice
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <Field label="Fee" value={inr(payment.courseFee)} />
          <Field label="Discount" value={`- ${inr(payment.discountAmount)}`} />
          <Field label="Payable" value={inr(payment.payableAmount)} />
          <Field label="Paid" value={inr(payment.paidAmount)} highlight />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>{progress}% paid</span>
            {payment.balanceAmount > 0 && <span>{inr(payment.balanceAmount)} remaining</span>}
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {installments.length > 0 && (
          <div>
            <div className="text-xs font-medium text-muted-foreground mb-2">Installments</div>
            <div className="divide-y rounded-md border">
              {installments.map((i) => (
                <div key={i.id} className="flex items-center justify-between px-3 py-2 text-sm">
                  <div>
                    <div className="font-medium">Installment #{i.installmentNumber}</div>
                    <div className="text-xs text-muted-foreground">Due {new Date(i.dueDate).toLocaleDateString()}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums">{inr(i.amount)}</span>
                    <Badge variant="outline" className={
                      i.status === "paid" ? "bg-success/10 text-success border-success/30"
                      : i.status === "overdue" ? "bg-destructive/10 text-destructive border-destructive/30"
                      : "text-muted-foreground"
                    }>{i.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Field({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={highlight ? "font-semibold" : ""}>{value}</div>
    </div>
  );
}

function StatBox({ label, value, tone }: { label: string; value: string; tone: "success" | "warning" | "primary" | "muted" }) {
  const toneClass = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : tone === "primary" ? "text-primary" : "text-muted-foreground";
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={`text-2xl font-semibold mt-1 ${toneClass}`}>{value}</div>
      </CardContent>
    </Card>
  );
}
