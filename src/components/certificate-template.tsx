import { Award, ShieldCheck, Star, Sparkles } from "lucide-react";

export type CertificateStyle = "classic" | "modern" | "elegant";

export type CertificateData = {
  student: string;
  course: string;
  trainer?: string;
  issued: string;
  serial: string;
  duration?: string;
  organization?: string;
  style?: CertificateStyle;
  accent?: string; // tailwind color name: indigo | emerald | amber | rose | slate
  signatoryLeft?: string;
  signatoryRight?: string;
};

const ACCENT: Record<string, { border: string; ring: string; text: string; textDeep: string; bg: string; bgSoft: string; grad: string; badgeBg: string; badgeBorder: string; }> = {
  indigo:  { border: "border-indigo-50/80",  ring: "border-indigo-200/60",  text: "text-indigo-600",  textDeep: "text-indigo-900",  bg: "bg-indigo-600",  bgSoft: "bg-indigo-100",  grad: "via-indigo-500",  badgeBg: "bg-indigo-50/60",  badgeBorder: "border-indigo-100" },
  emerald: { border: "border-emerald-50/80", ring: "border-emerald-200/60", text: "text-emerald-600", textDeep: "text-emerald-900", bg: "bg-emerald-600", bgSoft: "bg-emerald-100", grad: "via-emerald-500", badgeBg: "bg-emerald-50/60", badgeBorder: "border-emerald-100" },
  amber:   { border: "border-amber-50/80",   ring: "border-amber-200/60",   text: "text-amber-600",   textDeep: "text-amber-900",   bg: "bg-amber-600",   bgSoft: "bg-amber-100",   grad: "via-amber-500",   badgeBg: "bg-amber-50/60",   badgeBorder: "border-amber-100" },
  rose:    { border: "border-rose-50/80",    ring: "border-rose-200/60",    text: "text-rose-600",    textDeep: "text-rose-900",    bg: "bg-rose-600",    bgSoft: "bg-rose-100",    grad: "via-rose-500",    badgeBg: "bg-rose-50/60",    badgeBorder: "border-rose-100" },
  slate:   { border: "border-slate-100",     ring: "border-slate-300/60",   text: "text-slate-600",   textDeep: "text-slate-900",   bg: "bg-slate-800",   bgSoft: "bg-slate-100",   grad: "via-slate-500",   badgeBg: "bg-slate-50",     badgeBorder: "border-slate-200" },
};

export function CertificateTemplate({
  data,
  className = "",
}: {
  data: CertificateData;
  className?: string;
}) {
  const org = data.organization ?? "NPTECKZ LMS";
  const style: CertificateStyle = data.style ?? "classic";
  const a = ACCENT[data.accent ?? "indigo"] ?? ACCENT.indigo;
  const sigL = data.signatoryLeft ?? "Director, Academics";
  const sigR = data.signatoryRight ?? "Head of Training";

  if (style === "modern") {
    return (
      <div className={`certificate-a4 relative overflow-hidden bg-white text-slate-900 shadow-xl ${className}`} style={{ width: "1056px", height: "748px" }}>
        <div className={`absolute inset-0 ${a.bg} opacity-[0.04]`} />
        <div className={`absolute left-0 top-0 h-full w-3 ${a.bg}`} />
        <div className="relative z-10 flex h-full flex-col justify-between px-24 py-16">
          <div className="flex items-center justify-between">
            <div>
              <div className={`text-xs font-bold uppercase tracking-[0.4em] ${a.text}`}>{org}</div>
              <div className="mt-2 text-3xl font-black tracking-tight text-slate-900">Certificate</div>
              <div className="text-sm text-slate-500">of Completion</div>
            </div>
            <div className={`flex items-center gap-2 rounded-full border ${a.badgeBorder} ${a.badgeBg} px-4 py-1.5 text-xs font-semibold ${a.text}`}>
              <Sparkles className="h-3.5 w-3.5" /> Verified credential
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">Awarded to</div>
            <div className="mt-3 text-6xl font-black tracking-tight text-slate-900">{data.student}</div>
            <div className="mt-6 max-w-2xl text-base text-slate-600">
              for successfully completing <span className={`font-semibold ${a.textDeep}`}>{data.course}</span>
              {data.trainer && <> under the instruction of <span className="font-semibold text-slate-800">{data.trainer}</span></>}
              {data.duration && <> over a duration of <span className="font-semibold text-slate-800">{data.duration}</span></>}.
            </div>
          </div>
          <div className="grid grid-cols-3 items-end gap-8 border-t border-slate-200 pt-6">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Issued</div>
              <div className="mt-1 text-sm font-semibold text-slate-800">{data.issued}</div>
              <div className="mt-4 h-px w-40 bg-slate-400" />
              <div className="mt-2 text-xs font-semibold text-slate-700">{sigL}</div>
            </div>
            <div className="text-center">
              <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${a.bgSoft} ${a.text}`}>
                <Award className="h-8 w-8" />
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Serial</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-800">{data.serial}</div>
              <div className="ml-auto mt-4 h-px w-40 bg-slate-400" />
              <div className="mt-2 text-xs font-semibold text-slate-700">{sigR}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (style === "elegant") {
    return (
      <div className={`certificate-a4 relative overflow-hidden bg-gradient-to-br from-slate-50 to-white text-slate-900 shadow-xl ${className}`} style={{ width: "1056px", height: "748px" }}>
        <div className="pointer-events-none absolute inset-0">
          <div className={`absolute inset-8 border ${a.ring}`} />
          <div className={`absolute inset-10 border ${a.ring}`} />
        </div>
        <div className="relative z-10 flex h-full flex-col items-center justify-between px-24 py-16 text-center">
          <div>
            <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${a.bg} text-white shadow-lg`}>
              <Star className="h-8 w-8" />
            </div>
            <div className={`mt-4 text-xs font-bold uppercase tracking-[0.5em] ${a.text}`}>{org}</div>
            <div className="mt-2 font-serif text-2xl italic text-slate-500">Certificate of Excellence</div>
          </div>
          <div className="w-full max-w-3xl">
            <div className="text-sm text-slate-500">Presented to</div>
            <div className={`mt-4 font-serif text-6xl italic ${a.textDeep}`}>{data.student}</div>
            <div className={`mx-auto mt-4 h-px w-64 bg-gradient-to-r from-transparent ${a.grad} to-transparent`} />
            <div className="mt-5 text-base leading-relaxed text-slate-600">
              in recognition of the successful completion of
            </div>
            <div className="mt-2 font-serif text-3xl font-semibold text-slate-800">{data.course}</div>
            {data.trainer && <div className="mt-2 text-sm text-slate-500">instructed by {data.trainer}</div>}
          </div>
          <div className="grid w-full grid-cols-3 items-end gap-8">
            <div className="text-left">
              <div className="h-px w-40 bg-slate-400" />
              <div className="mt-2 text-xs font-semibold text-slate-700">{sigL}</div>
              <div className="text-[10px] text-slate-500">{data.issued}</div>
            </div>
            <div className="text-center text-[10px] font-mono uppercase tracking-widest text-slate-500">
              {data.serial}
            </div>
            <div className="text-right">
              <div className="ml-auto h-px w-40 bg-slate-400" />
              <div className="mt-2 text-xs font-semibold text-slate-700">{sigR}</div>
              <div className="text-[10px] text-slate-500">{org}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // classic (default)
  return (
    <div
      className={`certificate-a4 relative overflow-hidden bg-white text-slate-900 shadow-xl ${className}`}
      style={{ width: "1056px", height: "748px" }}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className={`absolute inset-0 border-[24px] ${a.border}`} />
        <div className={`absolute inset-6 border-2 ${a.ring}`} />
        <div className={`absolute left-0 top-0 h-40 w-40 ${a.bg} opacity-10`} style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
        <div className={`absolute bottom-0 right-0 h-40 w-40 ${a.bg} opacity-10`} style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }} />
      </div>
      <div className="relative z-10 flex h-full flex-col items-center justify-between px-20 py-14 text-center">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`grid h-14 w-14 place-items-center rounded-xl ${a.bg} text-white shadow-lg`}>
              <Award className="h-7 w-7" />
            </div>
            <div className="text-left">
              <div className={`text-lg font-bold tracking-tight ${a.textDeep}`}>{org}</div>
              <div className={`text-xs font-medium uppercase tracking-widest ${a.text}`}>Certificate of Completion</div>
            </div>
          </div>
          <div className={`flex items-center gap-2 rounded-full border ${a.badgeBorder} ${a.badgeBg} px-4 py-1.5 text-xs font-semibold ${a.text}`}>
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified credential
          </div>
        </div>
        <div className="w-full max-w-3xl">
          <div className={`text-sm font-semibold uppercase tracking-[0.25em] ${a.text}`}>This certifies that</div>
          <div className={`mt-4 text-5xl font-bold tracking-tight ${a.textDeep}`}>{data.student}</div>
          <div className={`mx-auto mt-5 h-1 w-40 bg-gradient-to-r from-transparent ${a.grad} to-transparent`} />
          <div className="mt-6 text-lg leading-relaxed text-slate-700">has successfully completed the course</div>
          <div className={`mt-3 text-3xl font-bold ${a.textDeep}`}>{data.course}</div>
          {data.trainer && (<div className="mt-2 text-sm text-slate-500">instructed by <span className="font-semibold text-slate-700">{data.trainer}</span></div>)}
          {data.duration && (<div className="mt-2 text-sm text-slate-500">Duration: {data.duration}</div>)}
        </div>
        <div className="w-full">
          <div className="grid grid-cols-3 items-end gap-8">
            <div className="text-left">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Date of issue</div>
              <div className="mt-1 text-base font-semibold text-slate-800">{data.issued}</div>
            </div>
            <div className="text-center">
              <div className={`mx-auto h-16 w-16 rounded-full ${a.bgSoft} ${a.text} p-3`}>
                <Award className="h-full w-full" />
              </div>
              <div className={`mt-2 text-xs font-semibold ${a.text}`}>Official Seal</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Certificate serial</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-800">{data.serial}</div>
            </div>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-16 border-t border-slate-200 pt-6">
            <div className="text-left">
              <div className="h-px w-48 bg-slate-400" />
              <div className="mt-2 text-sm font-semibold text-slate-700">{sigL}</div>
              <div className="text-xs text-slate-500">{org}</div>
            </div>
            <div className="text-right">
              <div className="ml-auto h-px w-48 bg-slate-400" />
              <div className="mt-2 text-sm font-semibold text-slate-700">{sigR}</div>
              <div className="text-xs text-slate-500">{org}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CertificatePrintStyles() {
  return (
    <style>{`
      @media print {
        @page { size: landscape; margin: 0; }
        body * { visibility: hidden !important; }
        .certificate-print-root, .certificate-print-root * { visibility: visible !important; }
        .certificate-print-root { position: fixed; inset: 0; display: grid; place-items: center; background: white; z-index: 9999; }
        .certificate-a4 { box-shadow: none !important; transform: none !important; }
        .no-print { display: none !important; }
      }
    `}</style>
  );
}
