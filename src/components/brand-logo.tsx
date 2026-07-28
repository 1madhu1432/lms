import logoAsset from "@/assets/gurukul-nest-logo.asset.json";
import logoImg from "@/assets/logo.png";

export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <img
      src={logoImg || logoAsset.url}
      alt="Gurukul Nest logo"
      className={`${className} object-contain`}
      loading="eager"
      decoding="async"
      onError={(e) => {
        (e.currentTarget as HTMLImageElement).src = "/logo.png";
      }}
    />
  );
}

