import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Copy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/lms-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/coupons")({
  head: () => ({ meta: [
    { title: "Coupons — Admin" },
    { name: "description", content: "Create and manage discount coupons." },
    { property: "og:title", content: "Coupons" },
    { property: "og:description", content: "Admin coupon management." },
  ]}),
  component: Co,
});

type Coupon = { id: string; code: string; discount: number; type: "%" | "$"; used: number; limit: number; expires: string; status: "Active" | "Expired" };

function Co() {
  const [rows, setRows] = useState<Coupon[]>([
    { id: "c1", code: "WELCOME20", discount: 20, type: "%", used: 342, limit: 1000, expires: "2026-12-31", status: "Active" },
    { id: "c2", code: "SUMMER50", discount: 50, type: "$", used: 128, limit: 500, expires: "2026-09-30", status: "Active" },
    { id: "c3", code: "LAUNCH10", discount: 10, type: "%", used: 800, limit: 800, expires: "2026-05-01", status: "Expired" },
  ]);
  const [code, setCode] = useState("");
  const [disc, setDisc] = useState(10);

  const add = () => {
    if (!code.trim()) return;
    setRows([{ id: `c-${Date.now()}`, code: code.toUpperCase(), discount: disc, type: "%", used: 0, limit: 100, expires: "2026-12-31", status: "Active" }, ...rows]);
    setCode(""); toast.success("Coupon created");
  };

  return (
    <div>
      <PageHeader title="Coupon Management" description="Discount codes and promotions." />
      <Card className="mb-4">
        <CardContent className="p-4 flex flex-wrap gap-2">
          <Input placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} className="w-48" />
          <Input type="number" value={disc} onChange={(e) => setDisc(Number(e.target.value))} className="w-24" />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" /> Create</Button>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Used</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono font-semibold">{r.code}</TableCell>
                  <TableCell>{r.type === "%" ? `${r.discount}%` : `$${r.discount}`}</TableCell>
                  <TableCell>{r.used} / {r.limit}</TableCell>
                  <TableCell>{r.expires}</TableCell>
                  <TableCell><Badge variant={r.status === "Active" ? "default" : "outline"}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(r.code); toast.success("Copied"); }}><Copy className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => setRows(rows.filter((x) => x.id !== r.id))}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
