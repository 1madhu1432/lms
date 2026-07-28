import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Pencil, Trash2, ExternalLink, Video, MapPin, Users, CalendarClock, RefreshCw } from "lucide-react";
import type { CalendarEvent, CurrentUser } from "../calendar.types";
import { EVENT_TYPE_META, canEdit, fmtDate, fmtTime } from "../calendar.utils";
import { courses, batches } from "@/data/mock";

type Props = {
  event: CalendarEvent | null;
  user: CurrentUser;
  onClose: () => void;
  onEdit: (e: CalendarEvent) => void;
  onDelete: (e: CalendarEvent) => void;
  onCancel: (e: CalendarEvent) => void;
  onReschedule: (e: CalendarEvent) => void;
};

export function EventDetailsDrawer({ event, user, onClose, onEdit, onDelete, onCancel, onReschedule }: Props) {
  const open = !!event;
  const editable = event ? canEdit(event, user) : false;
  const meta = event ? EVENT_TYPE_META[event.eventType] : null;
  const course = event?.courseId ? courses.find((c) => c.id === event.courseId) : null;
  const batch = event?.batchId ? batches.find((b) => b.id === event.batchId) : null;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-md">
        {event && meta && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${meta.color}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </span>
                <Badge variant="outline" className="capitalize">{event.status}</Badge>
              </div>
              <SheetTitle className="text-left">{event.title}</SheetTitle>
              <SheetDescription className="text-left">
                {fmtDate(event.startDateTime)} · {fmtTime(event.startDateTime)} – {fmtTime(event.endDateTime)}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 space-y-4 text-sm">
              {event.description && <p className="text-muted-foreground">{event.description}</p>}
              <Separator />
              <div className="grid gap-2">
                {course && <Row icon={<Users className="h-4 w-4" />} label="Course" value={course.title} />}
                {batch && <Row icon={<Users className="h-4 w-4" />} label="Batch" value={batch.name} />}
                {event.trainerId && <Row icon={<Users className="h-4 w-4" />} label="Trainer" value={event.trainerId} />}
                {event.meetingPlatform && <Row icon={<Video className="h-4 w-4" />} label="Platform" value={event.meetingPlatform.replace("_", " ")} />}
                {event.location && <Row icon={<MapPin className="h-4 w-4" />} label="Location" value={event.location} />}
                {event.recurrence && (
                  <Row icon={<RefreshCw className="h-4 w-4" />} label="Repeats"
                    value={`Every ${event.recurrence.interval} ${event.recurrence.frequency}${event.recurrence.endDate ? ` until ${event.recurrence.endDate}` : ""}`} />
                )}
                <Row icon={<CalendarClock className="h-4 w-4" />} label="Visibility" value={event.visibility.replace("_", " ")} />
              </div>

              {event.meetingLink && event.status !== "cancelled" && (
                <Button asChild className="w-full">
                  <a href={event.meetingLink} target="_blank" rel="noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" /> Join meeting
                  </a>
                </Button>
              )}

              {editable && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(event)}>
                    <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => onReschedule(event)}>
                    <CalendarClock className="mr-1 h-3.5 w-3.5" /> Reschedule
                  </Button>
                  {event.status !== "cancelled" && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">Cancel event</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Cancel this event?</AlertDialogTitle>
                          <AlertDialogDescription>Attendees will be notified.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep event</AlertDialogCancel>
                          <AlertDialogAction onClick={() => onCancel(event)}>Cancel event</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this event?</AlertDialogTitle>
                        <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(event)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="flex-1">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-sm capitalize">{value}</div>
      </div>
    </div>
  );
}
