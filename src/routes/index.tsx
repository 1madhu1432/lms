import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap, Users, Shield, ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/brand-logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen LMS — Learn, Teach, Manage" },
      {
        name: "description",
        content:
          "Explore the Lumen LMS prototype: live classes, coding assignments, quizzes, and analytics for students, trainers, and admins.",
      },
      { property: "og:title", content: "Lumen LMS — Learn, Teach, Manage" },
      { property: "og:description", content: "Explore the Lumen LMS prototype: live classes, coding assignments, quizzes, and analytics for students, trainers, and admins." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const portals = [
    { role: "student", label: "Student Portal", icon: GraduationCap, desc: "Take courses, join live classes, submit assignments, and track progress." },
    { role: "trainer", label: "Trainer Portal", icon: Users, desc: "Manage courses, schedule classes, review submissions, and grade quizzes." },
    { role: "admin", label: "Admin Portal", icon: Shield, desc: "Oversee courses, batches, trainers, students, payments, and reports." },
  ] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/30">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <BrandLogo className="h-10 w-10" />
          <span className="text-lg font-semibold tracking-tight">Lumen LMS</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link to="/signup">Get started</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-8 pt-6 text-center md:pb-16 md:pt-14">
        <Badge variant="secondary" className="mb-4">
          <Sparkles className="mr-1 h-3.5 w-3.5" /> Frontend prototype · Dummy data
        </Badge>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
          Learn, teach, and manage — all in one place.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
          A modern LMS with live classes, recorded lessons, coding assignments, quizzes, certificates, and analytics —
          designed for students, trainers, and admins.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link to="/student">
              Explore Student Portal <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">
              <PlayCircle className="mr-1.5 h-4 w-4" /> Watch demo
            </Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-16 md:grid-cols-3">
        {portals.map((p) => (
          <Card key={p.role} className="group border-border/60 transition hover:border-primary/40 hover:shadow-lg">
            <CardContent className="p-6">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                <p.icon className="h-6 w-6" />
              </div>
              <div className="text-lg font-semibold">{p.label}</div>
              <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
              <Button variant="ghost" className="mt-4 -ml-3 text-primary hover:text-primary" asChild>
                <Link to={`/${p.role}`}>
                  Enter portal <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      <footer className="border-t bg-background/50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-xs text-muted-foreground">
          <div>© 2026 Lumen LMS — Frontend prototype</div>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-foreground">Login</Link>
            <Link to="/signup" className="hover:text-foreground">Signup</Link>
            <Link to="/forgot-password" className="hover:text-foreground">Forgot password</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
