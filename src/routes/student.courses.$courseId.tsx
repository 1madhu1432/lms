import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clock, Users, Star, PlayCircle, ArrowLeft, CreditCard, Lock, CheckCircle2, Tag, MessageSquare, CheckCircle, Globe, BarChart3, Award, Infinity as InfinityIcon, Smartphone, FileText, Code2, Video, BookOpen, Calendar, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toast } from "sonner";
import { courses, type Course } from "@/data/mock";

const COUPONS: Record<string, number> = { WELCOME10: 10, LUMEN20: 20, NPTECKZ50: 50 };

export const Route = createFileRoute("/student/courses/$courseId")({
  loader: ({ params }) => {
    const course = courses.find((c) => c.id === params.courseId);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.course.title ?? "Course"} — Lumen LMS` },
      { name: "description", content: loaderData?.course.overview ?? "Course details" },
      { property: "og:title", content: loaderData?.course.title ?? "Course" },
      { property: "og:description", content: loaderData?.course.overview ?? "Course details" },
      ...(loaderData?.course.image
        ? [
            { property: "og:image", content: loaderData.course.image },
            { name: "twitter:image", content: loaderData.course.image },
          ]
        : []),
    ],
  }),
  component: CourseDetails,
});

function CourseDetails() {
  const { course } = Route.useLoaderData() as { course: Course };
  const navigate = useNavigate();
  const [payOpen, setPayOpen] = useState(false);
  const [step, setStep] = useState<"details" | "pay" | "success">("details");
  const [method, setMethod] = useState("card");
  const [processing, setProcessing] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [discountPct, setDiscountPct] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const originalPrice = useMemo(() => Math.round(course.price * 1.6), [course.price]);
  const savings = originalPrice - course.price;
  const offPct = Math.round((savings / originalPrice) * 100);

  const learnOutcomes = useMemo(() => {
    const items: string[] = [];
    course.syllabus.forEach((m) => m.chapters.forEach((ch) => items.push(ch.title)));
    return items.slice(0, 8);
  }, [course]);
  const totalLessons = course.syllabus.reduce(
    (a, m) => a + m.chapters.reduce((b, ch) => b + ch.lessons.length, 0),
    0,
  );
  const totalChapters = course.syllabus.reduce((a, m) => a + m.chapters.length, 0);

  const highlights = [
    { icon: Video, label: `${totalLessons}+ on-demand video lessons` },
    { icon: Calendar, label: "Weekly live doubt-clearing sessions" },
    { icon: Code2, label: "Hands-on coding assignments & projects" },
    { icon: FileText, label: "Downloadable notes & cheat-sheets" },
    { icon: Award, label: "Verifiable certificate on completion" },
    { icon: InfinityIcon, label: "Lifetime access with future updates" },
    { icon: Smartphone, label: "Learn on mobile, tablet & desktop" },
    { icon: MessageSquare, label: "Community & trainer Q&A support" },
  ];
  const requirements = [
    "Basic computer literacy and comfort using the internet",
    "A laptop/desktop with a stable internet connection",
    "Curiosity and 4–6 hours per week to practice",
    "No prior experience required — we start from fundamentals",
  ];
  const audience = [
    "Beginners who want a structured path into " + course.category,
    "College students preparing for placements & internships",
    "Working professionals switching to " + course.category,
    "Freelancers and self-taught developers filling gaps",
  ];
  const faqs = [
    { q: "Do I get lifetime access?", a: "Yes. Once enrolled you keep access to all videos, materials and future updates forever." },
    { q: "Will I get a certificate?", a: "Yes — a shareable certificate is issued when you complete all modules and pass the final assessment." },
    { q: "Are the live classes recorded?", a: "Every live class is recorded and added to your dashboard within 24 hours." },
    { q: "What if I don't like the course?", a: "You can request a full refund within 7 days of enrollment, no questions asked." },
    { q: "Is there any support?", a: "Yes — daily Q&A from trainers plus a private community of peers and mentors." },
  ];

  const discount = +(course.price * (discountPct / 100)).toFixed(2);
  const subtotal = +(course.price - discount).toFixed(2);
  const tax = +(subtotal * 0.05).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);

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

  const openEnroll = () => {
    setStep("details");
    setPayOpen(true);
  };

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setStep("success");
    }, 1200);
  };

  return (
    <div>
      <Button variant="ghost" size="sm" asChild className="mb-4 -ml-3">
        <Link to="/student/courses"><ArrowLeft className="mr-1 h-4 w-4" /> Back to courses</Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative aspect-[16/8] overflow-hidden rounded-xl bg-muted">
            <img src={course.image} alt={course.title} className="h-full w-full object-cover" />
            <button className="absolute inset-0 grid place-items-center bg-black/30 text-white transition hover:bg-black/40">
              <PlayCircle className="h-14 w-14" />
              <span className="sr-only">Play demo</span>
            </button>
          </div>
          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{course.category}</Badge>
              <Badge variant="outline" className="gap-1"><BarChart3 className="h-3 w-3" />All Levels</Badge>
              <Badge variant="outline" className="gap-1"><Globe className="h-3 w-3" />English + Hindi</Badge>
              <Badge className="bg-success/15 text-success hover:bg-success/15">Bestseller</Badge>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">{course.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground md:text-base">{course.overview}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-warning text-warning" /> <strong className="text-foreground">{course.rating}</strong> ({Math.round(course.students * 0.3)} reviews)</span>
              <span className="inline-flex items-center gap-1"><Users className="h-4 w-4" /> {course.students.toLocaleString()} learners</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" /> {course.duration}</span>
              <span className="inline-flex items-center gap-1"><BookOpen className="h-4 w-4" /> {course.syllabus.length} modules · {totalChapters} chapters · {totalLessons} lessons</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Avatar className="h-6 w-6"><AvatarFallback className="bg-primary/20 text-primary text-[10px]">{course.trainer.split(" ").map((n) => n[0]).join("")}</AvatarFallback></Avatar>
              Created by <span className="font-medium text-foreground">{course.trainer}</span> · Last updated Jul 2026
            </div>
          </div>

          <Card className="mt-6">
            <CardHeader><CardTitle>What you'll learn</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2">
                {learnOutcomes.map((o) => (
                  <div key={o} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader><CardTitle>This course includes</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {highlights.map((h) => (
                  <div key={h.label} className="flex items-start gap-2 text-sm">
                    <h.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{h.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader><CardTitle>Requirements</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1.5 pl-5 text-sm text-muted-foreground">
                {requirements.map((r) => <li key={r} className="list-disc">{r}</li>)}
              </ul>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader><CardTitle>Who this course is for</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1.5 pl-5 text-sm text-muted-foreground">
                {audience.map((a) => <li key={a} className="list-disc">{a}</li>)}
              </ul>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Syllabus</CardTitle>
              <div className="text-xs text-muted-foreground">{course.syllabus.length} modules · {totalChapters} chapters · {totalLessons} lessons</div>
            </CardHeader>
            <CardContent className="space-y-4">
              {course.syllabus.map((m) => (
                <div key={m.module} className="rounded-lg border p-4">
                  <div className="font-medium">{m.module}</div>
                  <div className="mt-3 space-y-3">
                    {m.chapters.map((ch) => (
                      <div key={ch.title}>
                        <div className="text-sm font-medium text-foreground">{ch.title}</div>
                        <ul className="mt-1 space-y-1 pl-4">
                          {ch.lessons.map((l) => (
                            <li key={l} className="list-disc text-sm text-muted-foreground">{l}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader><CardTitle>Frequently asked questions</CardTitle></CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((f, i) => (
                  <AccordionItem key={f.q} value={`faq-${i}`}>
                    <AccordionTrigger className="text-left text-sm">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="lg:sticky lg:top-4">
            <div className="relative aspect-[16/9] overflow-hidden rounded-t-xl bg-muted">
              <img src={course.image} alt="" className="h-full w-full object-cover" />
              <button className="absolute inset-0 grid place-items-center bg-black/40 text-white transition hover:bg-black/50">
                <PlayCircle className="h-12 w-12" />
                <span className="sr-only">Preview this course</span>
              </button>
            </div>
            <CardContent className="p-6">
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold">${course.price}</div>
                <div className="text-sm text-muted-foreground line-through">${originalPrice}</div>
                <Badge className="bg-destructive/15 text-destructive hover:bg-destructive/15">{offPct}% off</Badge>
              </div>
              <div className="mt-1 text-xs text-warning">⏰ Limited-time offer · You save ${savings}</div>
              <Button className="mt-4 w-full" size="lg" onClick={openEnroll}>
                Enroll Now
              </Button>
              <Button variant="outline" className="mt-2 w-full" asChild>
                <Link to="/student/learn/$courseId" params={{ courseId: course.id }}>
                  <PlayCircle className="mr-1.5 h-4 w-4" /> Watch free preview
                </Link>
              </Button>
              <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-success" /> 7-day money-back guarantee
              </div>
              <Separator className="my-4" />
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /> {course.duration} of content</div>
                <div className="flex items-center gap-2"><Video className="h-4 w-4 text-muted-foreground" /> {totalLessons} on-demand lessons</div>
                <div className="flex items-center gap-2"><Code2 className="h-4 w-4 text-muted-foreground" /> Coding assignments & projects</div>
                <div className="flex items-center gap-2"><Award className="h-4 w-4 text-muted-foreground" /> Certificate of completion</div>
                <div className="flex items-center gap-2"><InfinityIcon className="h-4 w-4 text-muted-foreground" /> Lifetime access</div>
                <div className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-muted-foreground" /> Mobile & TV access</div>
              </div>
            </CardContent>
          </Card>


          <Card>
            <CardHeader><CardTitle className="text-base">About the Trainer</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/20 text-primary">
                    {course.trainer.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="font-medium">{course.trainer}</div>
                  <div className="text-xs text-muted-foreground">Senior Trainer · 8+ yrs</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Reviews & Ratings</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setReviewOpen(true)}><MessageSquare className="mr-1 h-3.5 w-3.5" />Write</Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold">{course.rating}</span>
                <span className="text-xs text-muted-foreground">/ 5 · {course.students} learners</span>
              </div>
              {[
                { name: "Rahul K.", stars: 5, text: "Excellent structure and hands-on projects." },
                { name: "Sneha M.", stars: 4, text: "Trainer explains concepts clearly. Loved the code reviews." },
              ].map((r) => (
                <div key={r.name} className="rounded-md border p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < r.stars ? "fill-warning text-warning" : "text-muted-foreground/30"}`} />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{r.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Write a review</DialogTitle>
            <DialogDescription>Share your feedback about {course.title}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Rating</Label>
              <div className="mt-1 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)}>
                    <Star className={`h-6 w-6 ${n <= rating ? "fill-warning text-warning" : "text-muted-foreground/40"}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="rev" className="text-xs">Your review</Label>
              <Textarea id="rev" rows={4} value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="What did you like?" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button>
            <Button onClick={() => { setReviewOpen(false); setReviewText(""); toast.success("Review submitted for moderation"); }}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="sm:max-w-lg">
          {step === "details" && (
            <>
              <DialogHeader>
                <DialogTitle>Confirm enrollment</DialogTitle>
                <DialogDescription>Review your course before proceeding to payment.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <img src={course.image} alt="" className="h-20 w-28 rounded-md object-cover" />
                  <div className="min-w-0">
                    <div className="font-semibold line-clamp-2">{course.title}</div>
                    <div className="text-xs text-muted-foreground">By {course.trainer}</div>
                    <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{course.duration}</span>
                      <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" />{course.rating}</span>
                    </div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="coupon" className="text-xs">Have a coupon?</Label>
                  <div className="flex gap-2">
                    <Input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="WELCOME10" className="h-9" />
                    <Button type="button" variant="outline" size="sm" onClick={applyCoupon}><Tag className="mr-1 h-3.5 w-3.5" />Apply</Button>
                  </div>
                  {discountPct > 0 && <div className="text-xs text-success">{discountPct}% discount applied</div>}
                </div>
                <Separator />
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Course price</span><span>${course.price}</span></div>
                  {discount > 0 && <div className="flex justify-between text-success"><span>Discount ({discountPct}%)</span><span>-${discount}</span></div>}
                  <div className="flex justify-between"><span className="text-muted-foreground">Tax (5%)</span><span>${tax}</span></div>
                  <Separator className="my-2" />
                  <div className="flex justify-between text-base font-semibold"><span>Total</span><span>${total}</span></div>
                </div>
                <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
                  Includes lifetime access, certificate, live classes, assignments & code playground.
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPayOpen(false)}>Cancel</Button>
                <Button onClick={() => setStep("pay")}>Proceed to payment</Button>
              </DialogFooter>
            </>
          )}

          {step === "pay" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Payment <Badge variant="secondary" className="bg-[#072654] text-white hover:bg-[#072654]">Razorpay</Badge>
                </DialogTitle>
                <DialogDescription>Secure checkout powered by Razorpay. This is a demo — no real charge.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <RadioGroup value={method} onValueChange={setMethod} className="grid grid-cols-3 gap-2">
                  {[
                    { id: "card", label: "Card" },
                    { id: "upi", label: "UPI" },
                    { id: "netbank", label: "Netbank" },
                  ].map((m) => (
                    <Label key={m.id} htmlFor={m.id} className={`cursor-pointer rounded-md border p-3 text-center text-sm ${method === m.id ? "border-primary bg-primary/5" : ""}`}>
                      <RadioGroupItem id={m.id} value={m.id} className="sr-only" />
                      {m.label}
                    </Label>
                  ))}
                </RadioGroup>

                {method === "card" && (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="cnum">Card number</Label>
                      <Input id="cnum" placeholder="4242 4242 4242 4242" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label htmlFor="exp">Expiry</Label><Input id="exp" placeholder="MM/YY" /></div>
                      <div><Label htmlFor="cvv">CVV</Label><Input id="cvv" placeholder="123" /></div>
                    </div>
                    <div><Label htmlFor="name">Name on card</Label><Input id="name" placeholder="Jane Doe" /></div>
                  </div>
                )}
                {method === "upi" && (
                  <div><Label htmlFor="upi">UPI ID</Label><Input id="upi" placeholder="name@bank" /></div>
                )}
                {method === "netbank" && (
                  <div className="rounded-md border p-3 text-sm text-muted-foreground">You'll be redirected to your bank to complete payment.</div>
                )}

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

          {step === "success" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-success" /> Payment successful</DialogTitle>
                <DialogDescription>You're enrolled in <strong>{course.title}</strong>. Start learning right away.</DialogDescription>
              </DialogHeader>
              <div className="rounded-md border p-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Razorpay Payment ID</span><span className="font-mono">pay_{Math.random().toString(36).slice(2, 12).toUpperCase()}</span></div>
                <div className="mt-1 flex justify-between"><span className="text-muted-foreground">Order ID</span><span className="font-mono">ORD-{course.id.toUpperCase()}-{Math.floor(Math.random() * 9000 + 1000)}</span></div>
                <div className="mt-1 flex justify-between"><span className="text-muted-foreground">Amount</span><span>${total}</span></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPayOpen(false)}>Close</Button>
                <Button onClick={() => navigate({ to: "/student/learn/$courseId", params: { courseId: course.id } })}>
                  Start learning
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
