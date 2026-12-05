import BrandLogo from "./BrandLogo";

export default function AuthShell({
  children,
  subtitle = "Student Payment Portal",
  compact = false,
}) {
  return (
    <div className="auth-scene min-h-screen flex items-center justify-center px-4 py-8 anim-fade-in">
      <div
        className={`glass-card rounded-[24px] w-full max-w-md anim-scale-in ${
          compact ? "p-6" : "p-8 sm:p-10"
        }`}
      >
        <div className="text-center mb-6 flex flex-col items-center gap-3">
          <div className="rounded-2xl bg-white p-3 shadow-lg shadow-teal-950/20">
            <BrandLogo
              variant="full"
              className="h-14 w-auto object-contain"
            />
          </div>
          <p className="text-white/85 font-semibold text-[11px] uppercase tracking-[0.18em]">
            {subtitle}
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
