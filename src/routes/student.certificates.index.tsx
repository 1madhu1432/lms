import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Eye, FileDown, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/lms-ui";
import { courses } from "@/data/mock";
import { Reveal } from "@/components/reveal";
import { useCurrentUser } from "@/features/auth/store";
import { downloadCertificatePdf } from "@/lib/certificate-download";
import { toast } from "sonner";

export const Route = createFileRoute("/student/certificates/")({
  head: () => ({
    meta: [
      { title: "Certificates — Student Portal" },
      { name: "description", content: "Download certificates for courses you have completed." },
      { property: "og:title", content: "Certificates" },
      { property: "og:description", content: "Your earned certificates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Certs,
});

function Certs() {
  const user = useCurrentUser();

  const download = async (course: (typeof courses)[number]) => {
    try {
      await downloadCertificatePdf({
        student: user?.name ?? "You",
        course: course.title,
        trainer: course.trainer,
        issued: "2026-07-22",
        serial: `LMS-2026-${course.id.toUpperCase()}`,
        duration: course.duration,
      });
      toast.success("Certificate downloaded");
    } catch (error) {
      console.error(error);
      toast.error("Download failed");
    }
  };

  return (
    <div>
      <PageHeader title="Certificates" description="Certificates unlock once you complete 100% of a course." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.filter((c) => c.progress > 0).map((c, i) => {
          const done = c.progress === 100;
          return (
            <Reveal key={c.id} delay={i * 70}>
              <Card className="transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40 h-full">
              <CardContent className="p-5">
                <div className={`grid h-11 w-11 place-items-center rounded-lg transition-transform duration-300 hover:scale-110 ${done ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>
                  {done ? <Award className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                </div>
                <div className="mt-3 font-medium">{c.title}</div>
                <div className="text-xs text-muted-foreground">{c.trainer}</div>
                <div className="mt-4">
                  {done ? (
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" asChild>
                        <Link
                          to="/student/certificates/view"
                          search={{ student: user?.name ?? "You", course: c.id, issued: "2026-07-22", serial: `LMS-2026-${c.id.toUpperCase()}` }}
                        >
                          <Eye className="mr-1 h-4 w-4" /> View
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => download(c)}>
                        <FileDown className="mr-1 h-4 w-4" /> Download
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" disabled>
                      {c.progress}% complete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
