import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Clock, Users, Star, CreditCard, Lock, CheckCircle2, Tag } from "lucide-react";
import { PageHeader } from "@/components/lms-ui";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { z } from "zod";
import { courses, type Course } from "@/data/mock";
import { Reveal } from "@/components/reveal";

const COUPONS: Record<string, number> = { WELCOME10: 10, LUMEN20: 20, NPTECKZ50: 50 };

const detailsSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone").max(20),
});

export const Route = createFileRoute("/student/browse")({
  head: () => ({
    meta: [
      { title: "Browse Courses — Student Portal" },
      { name: "description", content: "Discover new courses across categories and enroll to start learning." },
      { property: "og:title", content: "Browse Courses" },
      { property: "og:description", content: "Explore the full course catalog." },
    ],
  }),
  component: BrowseCourses,
});

function BrowseCourses() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  // Enroll flow state
  const [selected, setSelected] = useState<Course | null>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"details" | "pay" | "success">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState("card");
  const [coupon, setCoupon] = useState("");
  const [discountPct, setDiscountPct] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [txId, setTxId] = useState("");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(courses.map((c) => c.category)))],
    [],
  );

  const filtered = courses.filter((c) => {
    const s = q.toLowerCase();
    const matchQ =
      c.title.toLowerCase().includes(s) ||
      c.category.toLowerCase().includes(s) ||
      c.trainer.toLowerCase().includes(s);
    const matchCat = cat === "all" || c.category === cat;
    return matchQ && matchCat;
  });

  const price = selected?.price ?? 0;
  const discount = +(price * (discountPct / 100)).toFixed(2);
  const subtotal = +(price - discount).toFixed(2);
  const tax = +(subtotal * 0.05).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);

  const openEnroll = (c: Course) => {
    setSelected(c);
    setStep("details");
    setFullName(""); setEmail(""); setPhone("");
    setErrors({}); setCoupon(""); setDiscountPct(0);
    setMethod("card");
    setOpen(true);
  };

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (COUPONS[code]) {
      setDiscountPct(COUPONS[code]);
      toast.success(`Coupon applied — ${COUPONS[code]}% off`);
    } else {
      setDiscountPct(0);
      toast.error("Invalid coupon code");
    }
  };

  const submitDetails = () => {
    const res = detailsSchema.safeParse({ fullName, email, phone });
    if (!res.success) {
      const errs: Record<string, string> = {};
      res.error.issues.forEach((i) => { errs[i.path[0] as string] = i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep("pay");
  };

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setTxId("pay_" + Math.random().toString(36).slice(2, 12).toUpperCase());
      setStep("success");
      toast.success("Payment successful");
    }, 1200);
  };

  return (
    <div>
      <PageHeader
        title="Browse Courses"
        description="Explore the full catalog and enroll in new tracks."
        actions={
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search course, category, trainer…"
              className="w-full pl-9 sm:w-80"
            />
          </div>
        }
      />

      <Tabs value={cat} onValueChange={setCat} className="mb-5">
        <TabsList className="flex flex-wrap">
          {categories.map((c) => (
            <TabsTrigger key={c} value={c} className="capitalize">
              {c === "all" ? "All" : c}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c, i) => {
          const isEnrolled = c.progress > 0;
          return (
            <Reveal key={c.id} delay={i * 60}>
              <Card className="overflow-hidden pt-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl h-full">
                <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                  <img src={c.image} alt={c.title} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy" />
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{c.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="h-3 w-3 fill-warning text-warning" /> {c.rating}
                    </span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-base font-semibold">{c.title}</h3>
                  <div className="mt-1 text-xs text-muted-foreground">By {c.trainer}</div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {c.duration}</span>
                    <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {c.students}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-lg font-semibold">${c.price}</div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/student/courses/$courseId" params={{ courseId: c.id }}>Details</Link>
                      </Button>
                      {isEnrolled ? (
                        <Button size="sm" variant="secondary" asChild>
                          <Link to="/student/learn/$courseId" params={{ courseId: c.id }}>Enrolled</Link>
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => openEnroll(c)}>Enroll</Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-lg border py-16 text-center text-sm text-muted-foreground">
          No courses match your search.
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          {selected && step === "details" && (
            <>
              <DialogHeader>
                <DialogTitle>Enroll in {selected.title}</DialogTitle>
                <DialogDescription>Enter your details to continue to payment.</DialogDescription>
              </DialogHeader>
              <div className="flex gap-3">
                <img src={selected.image} alt="" className="h-20 w-28 rounded-md object-cover" />
                <div className="min-w-0">
                  <div className="font-semibold line-clamp-2">{selected.title}</div>
                  <div className="text-xs text-muted-foreground">By {selected.trainer}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{selected.duration} · {selected.category}</div>
                </div>
              </div>
              <Separator />
              <div className="space-y-3">
                <div>
                  <Label htmlFor="fn">Full name</Label>
                  <Input id="fn" value={fullName} maxLength={80} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" />
                  {errors.fullName && <p className="mt-1 text-xs text-destructive">{errors.fullName}</p>}
                </div>
                <div>
                  <Label htmlFor="em">Email</Label>
                  <Input id="em" type="email" value={email} maxLength={255} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" />
                  {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
                </div>
                <div>
                  <Label htmlFor="ph">Phone</Label>
                  <Input id="ph" value={phone} maxLength={20} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 000 1234" />
                  {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
                </div>
                <div>
                  <Label htmlFor="cp" className="text-xs">Have a coupon?</Label>
                  <div className="flex gap-2">
                    <Input id="cp" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="WELCOME10" className="h-9" />
                    <Button type="button" variant="outline" size="sm" onClick={applyCoupon}><Tag className="mr-1 h-3.5 w-3.5" />Apply</Button>
                  </div>
                  {discountPct > 0 && <div className="text-xs text-success">{discountPct}% discount applied</div>}
                </div>
                <Separator />
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Course price</span><span>${price}</span></div>
                  {discount > 0 && <div className="flex justify-between text-success"><span>Discount ({discountPct}%)</span><span>-${discount}</span></div>}
                  <div className="flex justify-between"><span className="text-muted-foreground">Tax (5%)</span><span>${tax}</span></div>
                  <Separator className="my-2" />
                  <div className="flex justify-between text-base font-semibold"><span>Total</span><span>${total}</span></div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={submitDetails}>Continue to payment</Button>
              </DialogFooter>
            </>
          )}

          {selected && step === "pay" && (
            <>
              <DialogHeader>
                <DialogTitle>Payment</DialogTitle>
                <DialogDescription>Demo checkout — no real charge will be made.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <RadioGroup value={method} onValueChange={setMethod} className="grid grid-cols-3 gap-2">
                  {[{ id: "card", label: "Card" }, { id: "upi", label: "UPI" }, { id: "netbank", label: "Netbank" }].map((m) => (
                    <Label key={m.id} htmlFor={m.id} className={`cursor-pointer rounded-md border p-3 text-center text-sm ${method === m.id ? "border-primary bg-primary/5" : ""}`}>
                      <RadioGroupItem id={m.id} value={m.id} className="sr-only" />
                      {m.label}
                    </Label>
                  ))}
                </RadioGroup>

                {method === "card" && (
                  <div className="space-y-3">
                    <div><Label htmlFor="cnum">Card number</Label><Input id="cnum" placeholder="4242 4242 4242 4242" /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label htmlFor="exp">Expiry</Label><Input id="exp" placeholder="MM/YY" /></div>
                      <div><Label htmlFor="cvv">CVV</Label><Input id="cvv" placeholder="123" /></div>
                    </div>
                  </div>
                )}
                {method === "upi" && (<div><Label htmlFor="upi">UPI ID</Label><Input id="upi" placeholder="name@bank" /></div>)}
                {method === "netbank" && (<div className="rounded-md border p-3 text-sm text-muted-foreground">You'll be redirected to your bank to complete payment.</div>)}

                <div className="flex items-center justify-between rounded-md bg-muted/50 p-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Secure checkout</span>
                  <span className="font-semibold">Total ${total}</span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setStep("details")}>Back</Button>
                <Button onClick={handlePay} disabled={processing}>
                  <CreditCard className="mr-1.5 h-4 w-4" />
                  {processing ? "Processing…" : `Pay $${total}`}
                </Button>
              </DialogFooter>
            </>
          )}

          {selected && step === "success" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-success" /> Payment successful</DialogTitle>
                <DialogDescription>You're enrolled in <strong>{selected.title}</strong>.</DialogDescription>
              </DialogHeader>
              <div className="rounded-md border p-4 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span>{fullName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{email}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Payment ID</span><span className="font-mono">{txId}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span>${total}</span></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
                <Button asChild>
                  <Link to="/student/learn/$courseId" params={{ courseId: selected.id }}>Start learning</Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
