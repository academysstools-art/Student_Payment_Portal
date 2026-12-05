import BrandLogo from "./BrandLogo";

export default function PortalLoading({ label = "Loading your payment details..." }) {
  return (
    <div
      className="min-h-screen bg-nw-surface flex items-center justify-center px-4 anim-fade-in"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6 justify-center">
          <div className="rounded-xl bg-white border border-slate-200 p-2 shadow-sm anim-pulse-soft">
            <BrandLogo
              variant="full"
              className="h-10 w-auto object-contain"
              decorative
            />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Payment Portal
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[20px] border border-slate-200 p-5 shadow-sm flex flex-col gap-4">
          <div className="skeleton h-24 w-full rounded-[16px]" />
          <div className="grid grid-cols-2 gap-3">
            <div className="skeleton h-16" />
            <div className="skeleton h-16" />
          </div>
          <div className="skeleton h-10 w-full" />
          <p className="text-center text-sm font-semibold text-slate-500 pt-1">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
