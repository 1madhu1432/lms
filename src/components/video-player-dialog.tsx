import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, Maximize, Minimize, RotateCcw, RotateCw, Volume2, VolumeX, SkipBack, SkipForward } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  src?: string;
  poster?: string;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
};

const FALLBACK = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

function fmt(t: number) {
  if (!isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function VideoPlayerDialog({ open, onOpenChange, title, src, poster, onPrev, onNext, hasPrev, hasNext }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!open) {
      videoRef.current?.pause();
      setPlaying(false);
    }
  }, [open]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };
  const seek = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(0, v.currentTime + delta), v.duration || 0);
  };
  const toFs = async () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await el.requestFullscreen();
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-2">
          <DialogTitle className="truncate pr-8">{title}</DialogTitle>
        </DialogHeader>
        <div ref={wrapRef} className="relative bg-black">
          <video
            ref={videoRef}
            src={src || FALLBACK}
            poster={poster}
            className="h-full w-full max-h-[70vh] bg-black"
            onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onClick={toggle}
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/80 to-transparent p-3 text-white">
            <Slider
              value={[current]}
              max={duration || 100}
              step={0.1}
              onValueChange={(v) => { if (videoRef.current) videoRef.current.currentTime = v[0]; }}
            />
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white disabled:opacity-40" onClick={onPrev} disabled={!hasPrev} aria-label="Previous video">
                <SkipBack className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white" onClick={() => seek(-10)} aria-label="Back 10s">
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white" onClick={() => seek(10)} aria-label="Forward 10s">
                <RotateCw className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white disabled:opacity-40" onClick={onNext} disabled={!hasNext} aria-label="Next video">
                <SkipForward className="h-4 w-4" />
              </Button>
              <div className="ml-2 text-xs tabular-nums">{fmt(current)} / {fmt(duration)}</div>
              <div className="ml-auto flex items-center gap-1">
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white" onClick={toggleMute} aria-label="Mute">
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 hover:text-white" onClick={toFs} aria-label="Fullscreen">
                  {isFs ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
