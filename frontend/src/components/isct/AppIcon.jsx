import { fileUrl, initials } from "@/lib/api";

const SIZES = {
  sm: "h-10 w-10 text-[11px] rounded-lg",
  md: "h-16 w-16 text-sm rounded-xl",
  lg: "h-20 w-20 text-base rounded-2xl",
};

export const AppIcon = ({ app, size = "md", className = "" }) => {
  if (app.icon) {
    return <img src={fileUrl(app.icon)} alt="" className={`${SIZES[size]} object-cover ${className}`} />;
  }
  const orange = (app.order ?? 0) % 2 === 1;
  return (
    <div
      aria-hidden="true"
      className={`${SIZES[size]} flex shrink-0 items-center justify-center font-extrabold tracking-tight ${
        orange ? "bg-v-orange text-v-ink" : "border border-v-line bg-v-surface text-v-text"
      } ${className}`}
    >
      {initials(app)}
    </div>
  );
};
