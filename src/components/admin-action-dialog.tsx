import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "time" | "textarea" | "select";
  placeholder?: string;
  options?: { label: string; value: string }[];
};

type AdminActionDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  submitLabel?: string;
  fields: Field[];
  values: Record<string, string | number>;
  onOpenChange: (open: boolean) => void;
  onValueChange: (name: string, value: string) => void;
  onSubmit: () => void;
  extraContent?: React.ReactNode;
};

export function AdminActionDialog({
  open,
  title,
  description,
  submitLabel = "Save",
  fields,
  values,
  onOpenChange,
  onValueChange,
  onSubmit,
  extraContent,
}: AdminActionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="grid gap-4 py-2">
          {fields.map((field) => (
            <div key={field.name} className="grid gap-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              {field.type === "select" ? (
                <Select value={String(values[field.name] ?? "")} onValueChange={(value) => onValueChange(field.name, value)}>
                  <SelectTrigger id={field.name}>
                    <SelectValue placeholder={field.placeholder ?? field.label} />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options ?? []).map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === "textarea" ? (
                <Textarea
                  id={field.name}
                  rows={4}
                  placeholder={field.placeholder}
                  value={String(values[field.name] ?? "")}
                  onChange={(event) => onValueChange(field.name, event.target.value)}
                />
              ) : (
                <Input
                  id={field.name}
                  type={field.type ?? "text"}
                  placeholder={field.placeholder}
                  value={String(values[field.name] ?? "")}
                  onChange={(event) => onValueChange(field.name, event.target.value)}
                />
              )}
            </div>
          ))}
        </div>
        {extraContent}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit}>{submitLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}