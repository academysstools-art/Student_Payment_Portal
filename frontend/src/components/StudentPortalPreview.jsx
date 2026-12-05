import { useEffect, useState } from "react";
import PaymentHistoryModal from "./PaymentHistoryModal";
import BrandLogo from "./BrandLogo";
import {
  CreditCard,
  Wallet,
  Landmark,
  AlertTriangle,
  MessageCircle,
  HelpCircle,
  MapPin,
  Info,
  LogOut,
  Menu,
  X,
  UserRound,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const SIDEBAR_KEY = "payment-portal-sidebar-collapsed";

const fmt = (value) => {
  const num = parseFloat(value);
  if (isNaN(num)) return value || "--";
  return `\u20B9${num.toLocaleString("en-IN")}`;
};

const statusColor = (status) => {
  if (!status) return "bg-slate-100 text-slate-600";
  const s = status.toLowerCase();
  if (
    s.includes("paid") ||
    s.includes("settled") ||
    s.includes("closed") ||
    s.includes("completed")
  )
    return "bg-teal-50 text-teal-800 border border-teal-100";
  if (s.includes("active") || s.includes("ongoing"))
    return "bg-amber-50 text-amber-700 border border-amber-100";
  if (s.includes("paused"))
    return "bg-rose-50 text-rose-700 border border-rose-100";
  return "bg-slate-100 text-slate-600 border border-slate-200";
};

function FeeRow({ label, value, tip, strong, accent }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:gap-4">
      <span
        className={`text-[11px] sm:text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2 min-w-0 ${
          strong ? "font-bold text-white" : "font-semibold"
        }`}
      >
        <span className="truncate">{label}</span>
        {tip ? <Info size={12} className="text-slate-400 shrink-0" /> : null}
      </span>
      <span
        className={`text-right tabular-nums font-extrabold whitespace-nowrap ${
          accent ? "text-lg sm:text-xl text-orange-300" : "text-lg sm:text-xl text-white"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function CoverCard({
  icon: Icon,
  iconClass,
  title,
  badge,
  badgeClass,
  description,
  amountLabel,
  amount,
  actionLabel,
  actionIcon: ActionIcon,
  onAction,
  children,
  cardRef,
}) {
  return (
    <div
      ref={cardRef}
      className="anim-card bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col gap-4 h-full min-h-0 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${iconClass}`}
          >
            <Icon size={16} />
          </div>
          <div className="min-w-0 flex flex-col gap-1">
            <h4 className="font-bold text-slate-900 text-sm leading-snug">
              {title}
            </h4>
            {description ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {badge ? (
          <span
            className={`shrink-0 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${badgeClass}`}
          >
            {badge}
          </span>
        ) : null}
      </div>

      {children ? (
        <div className="flex-1 min-h-0">{children}</div>
      ) : (
        <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 flex-1">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1">
            {amountLabel}
          </p>
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {amount}
          </p>
        </div>
      )}

      {onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="anim-press w-full py-2.5 bg-teal-700 hover:bg-teal-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 mt-auto"
        >
          {ActionIcon ? <ActionIcon size={14} /> : null}
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

function BreakdownRow({ label, badge, amount }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
      <div className="min-w-0 flex flex-col gap-1">
        <span className="text-sm text-slate-200">{label}</span>
        <span className="text-[10px] font-bold uppercase bg-teal-500/20 text-teal-200 px-2 py-1 rounded-md w-fit">
          {badge}
        </span>
      </div>
      <span className="text-base font-bold tabular-nums text-white whitespace-nowrap pt-0.5">
        {amount}
      </span>
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
  collapsed,
  onClick,
  interactive = true,
}) {
  const classes = `anim-nav w-full flex items-center gap-3 rounded-lg text-sm font-semibold ${
    collapsed ? "justify-center px-2 py-3" : "px-3 py-3"
  } ${
    active
      ? "portal-sidebar-item-active"
      : interactive
        ? "portal-sidebar-item cursor-pointer"
        : "portal-sidebar-item opacity-50"
  }`;

  if (!interactive) {
    return (
      <div className={classes} title={label}>
        <Icon size={18} className="shrink-0" />
        {!collapsed && <span>{label}</span>}
      </div>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes} title={label}>
      <Icon size={18} className="shrink-0" />
      {!collapsed && <span>{label}</span>}
    </button>
  );
}

function SidebarBody({
  mode,
  student,
  summary,
  initials,
  interactive,
  onFeedback,
  onLogout,
  onCollapse,
  onExpand,
  onCloseMobile,
}) {
  const isCollapsed = mode === "collapsed";
  return (
    <>
      <div
        className={`border-b border-white/10 ${
          isCollapsed ? "px-2 py-4" : "px-4 py-5"
        }`}
      >
        <div
          className={`flex items-center ${
            isCollapsed ? "justify-center" : "justify-between gap-2"
          }`}
        >
          <div
            className={`flex items-center min-w-0 ${
              isCollapsed ? "justify-center" : "gap-3"
            }`}
          >
            {isCollapsed ? (
              <button
                type="button"
                onClick={onExpand}
                className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <BrandLogo
                  variant="full"
                  className="h-8 w-8 object-contain"
                  decorative
                />
              </button>
            ) : (
              <div className="min-w-0 flex items-center gap-3">
                <div className="rounded-xl bg-white px-2.5 py-1.5 shrink-0">
                  <BrandLogo
                    variant="full"
                    className="h-9 w-auto object-contain"
                  />
                </div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-tight">
                  Payment
                  <br />
                  Portal
                </p>
              </div>
            )}
          </div>
          {mode !== "mobile" && !isCollapsed && (
            <button
              type="button"
              onClick={onCollapse}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose size={16} />
            </button>
          )}
        </div>
        {isCollapsed && (
          <button
            type="button"
            onClick={onExpand}
            className="mt-3 w-full p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer flex items-center justify-center"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen size={16} />
          </button>
        )}
      </div>

      <nav
        className={`flex-1 ${isCollapsed ? "p-2" : "p-4"} flex flex-col gap-2`}
      >
        <NavItem
          icon={CreditCard}
          label="Payment Details"
          active
          collapsed={isCollapsed}
          interactive={false}
        />
        <NavItem
          icon={MessageCircle}
          label="Feedback"
          collapsed={isCollapsed}
          interactive={interactive}
          onClick={() => {
            onFeedback?.();
            onCloseMobile?.();
          }}
        />
      </nav>

      <div
        className={`border-t border-white/10 ${
          isCollapsed ? "p-2" : "p-4"
        } flex flex-col gap-3`}
      >
        <div
          className={`flex items-center ${
            isCollapsed ? "justify-center" : "gap-3"
          }`}
          title={student?.name || "Student"}
        >
          <div className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center text-xs font-bold shrink-0">
            {initials}
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {student?.name}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {summary?.programme || "Student"}
              </p>
            </div>
          )}
        </div>
        {interactive ? (
          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            className={`w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isCollapsed ? "px-2 py-2.5" : "px-4 py-2.5"
            }`}
          >
            <LogOut size={14} />
            {!isCollapsed && "Sign Out"}
          </button>
        ) : (
          <div
            className={`w-full flex items-center justify-center gap-2 bg-white/5 text-slate-500 rounded-lg text-xs font-semibold ${
              isCollapsed ? "px-2 py-2.5" : "px-4 py-2.5"
            }`}
            title="Sign Out"
          >
            <LogOut size={14} />
            {!isCollapsed && "Sign Out"}
          </div>
        )}
      </div>
    </>
  );
}

/**
 * Professional payment portal shell with collapsible sidebar.
 * Desktop: 280px ↔ 64px. Mobile: drawer + 56px bottom nav.
 */
export default function StudentPortalPreview({
  portal,
  interactive = false,
  onLogout,
  onFeedback,
  onSupport,
  onOpenCompanyLogs,
  onOpenFlexLogs,
  onContactJodo,
  onContactNbfc,
  companyLogsModal: companyLogsModalProp,
  setCompanyLogsModal: setCompanyLogsModalProp,
  flexLogsModal: flexLogsModalProp,
  setFlexLogsModal: setFlexLogsModalProp,
  companyLogsLoading = false,
  flexLogsLoading = false,
  paymentSummaryRef,
  coveredAmountRef,
  emiDetailsRef,
}) {
  const student = portal?.student || {};
  const summary = portal?.summary || {};
  const nbfcGroups = portal?.nbfcGroups || [];
  const nbfcContacts = portal?.contacts || [];
  const companyLogs = portal?.companyLogs || [];
  const flexLogs = portal?.flexLogs || [];

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [localCompanyOpen, setLocalCompanyOpen] = useState(false);
  const [localFlexOpen, setLocalFlexOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  const companyLogsModal =
    companyLogsModalProp !== undefined ? companyLogsModalProp : localCompanyOpen;
  const setCompanyLogsModal = setCompanyLogsModalProp || setLocalCompanyOpen;
  const flexLogsModal =
    flexLogsModalProp !== undefined ? flexLogsModalProp : localFlexOpen;
  const setFlexLogsModal = setFlexLogsModalProp || setLocalFlexOpen;

  const totalFee = parseFloat(summary?.totalProgrammeFee) || 0;
  const discount = parseFloat(summary?.discountApplied) || 0;
  const payable = parseFloat(summary?.totalFeePayable) || 0;
  const totalCovered = parseFloat(summary?.totalAmountCovered) || 0;
  const remaining = parseFloat(summary?.remainingAmountToPay) || 0;
  const paidNxtWave = parseFloat(summary?.amountPaidToNxtWave) || 0;
  const jodoFlex = parseFloat(summary?.amountPaidInFlex) || 0;
  const emiLoan = parseFloat(summary?.nbfcLoanAmountCovered) || 0;

  const hasAnyNBFC = nbfcGroups.length > 0;
  const emiGroups = nbfcGroups.filter(
    (g) => !g.nbfcName.toLowerCase().includes("jodo")
  );
  const hasEMINBFC = emiGroups.length > 0;
  const showJodoCard = jodoFlex > 0;
  const emiRows = emiGroups.flatMap((group) =>
    group.rows.map((row, idx) => ({
      ...row,
      nbfcName: group.nbfcName,
      key: `${group.nbfcName}-${idx}`,
    }))
  );

  const latestDueDate = (() => {
    const allDueDates = nbfcGroups
      .flatMap((g) => g.rows)
      .map((r) => r.dueDate)
      .filter(Boolean)
      .map((d) => new Date(d))
      .filter((d) => !isNaN(d.getTime()));
    if (allDueDates.length === 0) return null;
    return allDueDates.reduce((latest, d) => (d > latest ? d : latest));
  })();

  const initials = student?.name
    ? student.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  function openCompanyHistory() {
    if (onOpenCompanyLogs) onOpenCompanyLogs();
    else setCompanyLogsModal(true);
  }

  function openFlexHistory() {
    if (onOpenFlexLogs) onOpenFlexLogs();
    else setFlexLogsModal(true);
  }

  const jodoEmail =
    nbfcContacts.find((c) => c.nbfcName.toLowerCase().includes("jodo"))
      ?.email || "";

  const sidebarWidth = collapsed ? "w-16" : "w-[280px]";
  const sidebarBodyProps = {
    student,
    summary,
    initials,
    interactive,
    onFeedback,
    onLogout,
    onCollapse: () => setCollapsed(true),
    onExpand: () => setCollapsed(false),
    onCloseMobile: () => setMobileOpen(false),
  };

  return (
    <div className="bg-nw-surface min-h-full lg:min-h-[calc(100vh-56px)] font-sans text-slate-900">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-[280px] z-50 portal-sidebar flex flex-col transition-transform duration-300 motion-reduce:transition-none lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!mobileOpen}
        {...(!mobileOpen ? { inert: true } : {})}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close menu"
          tabIndex={mobileOpen ? 0 : -1}
        >
          <X size={18} />
        </button>
        <SidebarBody mode="mobile" {...sidebarBodyProps} />
      </aside>

      <div className="lg:flex lg:min-h-[calc(100vh-56px)]">
        {/* Desktop collapsible sidebar */}
        <aside
          className={`hidden lg:flex ${sidebarWidth} shrink-0 portal-sidebar flex-col sticky top-0 h-screen transition-[width] duration-300 ease-out motion-reduce:transition-none`}
        >
          <SidebarBody
            mode={collapsed ? "collapsed" : "desktop"}
            {...sidebarBodyProps}
          />
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
            <div className="h-14 lg:h-auto lg:py-4 px-4 lg:px-6 flex items-center justify-between gap-3 w-full max-w-[1328px]">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="lg:hidden p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
                  aria-label="Open menu"
                >
                  <Menu size={20} className="text-slate-600" />
                </button>
                <div className="min-w-0 flex flex-col gap-0.5 lg:gap-1">
                  <h2 className="font-display text-base sm:text-xl lg:text-2xl font-semibold text-slate-900 truncate leading-tight">
                    <span className="lg:hidden">Payments</span>
                    <span className="hidden lg:inline">
                      Welcome back, {student?.name}
                    </span>
                  </h2>
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin size={12} className="text-slate-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-500 truncate">
                      {summary?.programme || "Programme"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-medium text-slate-500 hidden sm:block max-w-[160px] truncate">
                  {student?.name}
                </span>
                <div className="w-8 h-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-bold">
                  {initials}
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-4 pb-24 lg:px-6 lg:py-6 lg:pb-6">
            <div className="w-full max-w-[1328px] mx-auto flex flex-col gap-4 lg:gap-6 anim-stagger">
              {hasAnyNBFC && (
                <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle
                    size={16}
                    className="text-slate-500 mt-0.5 shrink-0"
                  />
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    EMI loan details displayed here are indicative and based on
                    information provided by the respective NBFC partners. For
                    the most accurate and up-to-date details regarding
                    installment status, prepayment options, or NOC requests,
                    please contact your NBFC partner directly.
                  </p>
                </div>
              )}

              <div
                ref={paymentSummaryRef}
                className="portal-hero rounded-[20px] p-4 sm:p-5 text-white relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 pointer-events-none" />

                <div className="relative z-10 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_328px] gap-4 lg:gap-6 items-start">
                  <div className="min-w-0 flex flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                        <CreditCard size={18} />
                      </div>
                      <div className="min-w-0 flex flex-col gap-1 pt-0.5">
                        <h3 className="font-display text-lg sm:text-xl font-semibold leading-tight">
                          Payment Summary
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          Your complete fee breakdown at a glance
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <FeeRow label="Total Programme Fee" value={fmt(totalFee)} />
                      {discount > 0 && (
                        <FeeRow
                          label="Discount Applied"
                          value={`-${fmt(discount)}`}
                        />
                      )}
                      <div className="border-t border-white/10 pt-3">
                        <FeeRow label="Total Fee Payable" value={fmt(payable)} />
                      </div>
                      <FeeRow
                        label="Total Amount Covered"
                        value={fmt(totalCovered)}
                        tip
                      />
                      <div className="border-t border-white/10 pt-3">
                        <FeeRow
                          label="Remaining Amount to Pay"
                          value={fmt(remaining)}
                          tip
                          strong
                          accent
                        />
                      </div>
                    </div>
                  </div>

                  <div className="w-full xl:max-w-[328px] bg-white/5 rounded-xl p-4 border border-white/10 flex flex-col gap-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Total Amount Covered — Breakdown
                    </h4>
                    <div className="flex flex-col gap-4">
                      {paidNxtWave > 0 && (
                        <BreakdownRow
                          label="Amount Paid to NxtWave"
                          badge="Paid"
                          amount={fmt(paidNxtWave)}
                        />
                      )}
                      {jodoFlex > 0 && (
                        <BreakdownRow
                          label="Jodo Flex Payments"
                          badge="Paid"
                          amount={fmt(jodoFlex)}
                        />
                      )}
                      {emiLoan > 0 && (
                        <BreakdownRow
                          label="NBFC Loan Amount Covered"
                          badge="Covered"
                          amount={fmt(emiLoan)}
                        />
                      )}
                      <div className="border-t border-white/10 pt-4 flex flex-col gap-2">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Remaining Amount to Pay
                          </span>
                          {latestDueDate ? (
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-right">
                              Due starts from
                            </span>
                          ) : null}
                        </div>
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-baseline">
                          <span className="text-xl font-extrabold text-orange-300 tabular-nums">
                            {fmt(remaining)}
                          </span>
                          {latestDueDate ? (
                            <span className="text-sm font-bold text-slate-300 tabular-nums">
                              {latestDueDate.toLocaleDateString("en-IN", {
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="bg-black/20 rounded-lg px-4 py-3 border border-white/5">
                      <p className="text-xs text-slate-300 leading-relaxed">
                        We will remind you in advance about your remaining due
                        amount, and our team will guide you further.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div ref={coveredAmountRef} className="flex flex-col gap-4">
                <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 leading-tight">
                  Covered Amount Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 items-stretch anim-stagger">
                  {paidNxtWave > 0 && (
                    <CoverCard
                      icon={Landmark}
                      iconClass="bg-slate-100 text-slate-700"
                      title="Amount Paid to NxtWave"
                      badge="Paid"
                      badgeClass="bg-teal-50 text-teal-800 border border-teal-100"
                      description="Direct amount paid to NxtWave"
                      amountLabel="Total Amount Paid"
                      amount={fmt(paidNxtWave)}
                      actionLabel="View Payment History"
                      actionIcon={CreditCard}
                      onAction={openCompanyHistory}
                    />
                  )}

                  {showJodoCard && (
                    <CoverCard
                      icon={Wallet}
                      iconClass="bg-slate-100 text-slate-700"
                      title="Jodo Flex Payments"
                      badge="Paid"
                      badgeClass="bg-teal-50 text-teal-800 border border-teal-100"
                      description="Payments made through Jodo Flex"
                      amountLabel="Total Amount Paid"
                      amount={fmt(jodoFlex)}
                      actionLabel="View Payment History"
                      actionIcon={Wallet}
                      onAction={openFlexHistory}
                    />
                  )}

                  {hasEMINBFC && (
                    <CoverCard
                      cardRef={emiDetailsRef}
                      icon={CreditCard}
                      iconClass="bg-slate-100 text-slate-700"
                      title="EMI Loan Details"
                      badge={
                        emiGroups.some((g) =>
                          g.rows.some(
                            (r) => r.status?.toLowerCase() === "active"
                          )
                        )
                          ? "Repaying"
                          : null
                      }
                      badgeClass="bg-amber-50 text-amber-700 border border-amber-100"
                    >
                      <div className="flex flex-col gap-4 h-full">
                        <div className="md:hidden flex flex-col gap-3">
                          {emiRows.map((row) => (
                            <div
                              key={row.key}
                              className="bg-slate-50 rounded-xl border border-slate-100 p-4 flex flex-col gap-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-sm font-bold text-slate-800">
                                  {row.nbfcName}
                                </p>
                                <span
                                  className={`shrink-0 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColor(row.status)}`}
                                >
                                  {row.status || "--"}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                    Loan
                                  </p>
                                  <p className="text-sm font-bold tabular-nums text-slate-900">
                                    {fmt(row.loanAmount)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                                    EMI
                                  </p>
                                  <p className="text-sm font-bold tabular-nums text-slate-900">
                                    {fmt(row.emiAmount)}
                                  </p>
                                </div>
                              </div>
                              <p className="text-xs text-slate-500">
                                {row.tenure || row.tenureRange || "--"}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="hidden md:block bg-slate-50 rounded-xl border border-slate-100 overflow-x-auto flex-1">
                          <table className="w-full text-sm min-w-[520px]">
                            <thead>
                              <tr className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200">
                                <th className="text-left py-3 px-4">NBFC</th>
                                <th className="text-right py-3 px-4">Loan</th>
                                <th className="text-right py-3 px-4">EMI</th>
                                <th className="text-left py-3 px-4">Tenure</th>
                                <th className="text-right py-3 px-4">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {emiRows.map((row) => (
                                <tr key={row.key}>
                                  <td className="py-3 px-4 font-semibold text-slate-700 whitespace-nowrap align-top">
                                    {row.nbfcName}
                                  </td>
                                  <td className="py-3 px-4 text-slate-900 font-bold tabular-nums text-right align-top whitespace-nowrap">
                                    {fmt(row.loanAmount)}
                                  </td>
                                  <td className="py-3 px-4 text-slate-900 font-bold tabular-nums text-right align-top whitespace-nowrap">
                                    {fmt(row.emiAmount)}
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 align-top whitespace-nowrap">
                                    {row.tenure || row.tenureRange || "--"}
                                  </td>
                                  <td className="py-3 px-4 text-right align-top">
                                    <span
                                      className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColor(row.status)}`}
                                    >
                                      {row.status || "--"}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Note: This loan amount is financed to NxtWave by the
                          respective NBFC, which you would pay back to the NBFC
                          in EMI&apos;s.
                        </p>
                      </div>
                    </CoverCard>
                  )}
                </div>
              </div>

              {(showJodoCard || hasEMINBFC) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                  {showJodoCard && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 min-h-[86px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center shrink-0">
                          <HelpCircle size={16} />
                        </div>
                        <p className="font-semibold text-slate-800 text-sm leading-snug">
                          Questions about JODO Flex?
                        </p>
                      </div>
                      {interactive ? (
                        <a
                          href={`mailto:${jodoEmail}`}
                          onClick={() => onContactJodo?.()}
                          className="px-3 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer no-underline shrink-0 text-center"
                        >
                          Contact JODO
                        </a>
                      ) : (
                        <span className="px-3 py-2 bg-teal-700 text-white rounded-lg text-xs font-bold shrink-0 text-center">
                          Contact JODO
                        </span>
                      )}
                    </div>
                  )}
                  {hasEMINBFC && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 min-h-[86px] flex flex-col gap-4 shadow-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center shrink-0">
                          <HelpCircle size={16} />
                        </div>
                        <p className="font-semibold text-slate-800 text-sm leading-snug">
                          Questions about your EMI Loan?
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {emiGroups.map((group) => {
                          const contact = nbfcContacts.find(
                            (c) =>
                              c.nbfcName.toLowerCase() ===
                              group.nbfcName.toLowerCase()
                          );
                          return interactive ? (
                            <a
                              key={group.nbfcName}
                              href={`mailto:${contact?.email || ""}`}
                              onClick={() =>
                                onContactNbfc?.({ nbfcName: group.nbfcName })
                              }
                              className="px-3 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer no-underline"
                            >
                              {group.nbfcName}
                            </a>
                          ) : (
                            <span
                              key={group.nbfcName}
                              title={contact?.email || ""}
                              className="px-3 py-2 bg-teal-700 text-white rounded-lg text-xs font-bold"
                            >
                              {group.nbfcName}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <footer className="text-center pt-2 pb-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Confidential Financial Record &copy;{" "}
                  {new Date().getFullYear()} NxtWave
                </p>
              </footer>
            </div>
          </main>
        </div>
      </div>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 h-14 bg-white border-t border-slate-200 z-40 grid grid-cols-3">
        <button
          type="button"
          className="anim-nav flex flex-col items-center justify-center gap-1 text-slate-900 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
        >
          <CreditCard size={18} />
          Payments
        </button>
        <button
          type="button"
          onClick={() => {
            if (interactive) onFeedback?.();
          }}
          className={`anim-nav flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
            interactive ? "text-slate-500" : "text-slate-300"
          }`}
        >
          <MessageCircle size={18} />
          Feedback
        </button>
        <button
          type="button"
          onClick={() => {
            if (interactive && onSupport) onSupport();
            else if (interactive) setMobileOpen(true);
          }}
          className={`anim-nav flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
            interactive ? "text-slate-500" : "text-slate-300"
          }`}
        >
          {onSupport ? <HelpCircle size={18} /> : <UserRound size={18} />}
          {onSupport ? "Support" : "Account"}
        </button>
      </nav>

      <PaymentHistoryModal
        isOpen={companyLogsModal}
        onClose={() => setCompanyLogsModal(false)}
        title="NxtWave Payment History"
        loading={companyLogsLoading}
        columns={[
          { key: "paidDate", label: "Date" },
          { key: "paidAmount", label: "Amount", isAmount: true },
          { key: "paymentStatus", label: "Status", isStatus: true },
        ]}
        data={companyLogs}
      />

      <PaymentHistoryModal
        isOpen={flexLogsModal}
        onClose={() => setFlexLogsModal(false)}
        title="Jodo Flex Payment History"
        loading={flexLogsLoading}
        columns={[
          { key: "paidDate", label: "Date" },
          { key: "paidAmount", label: "Amount", isAmount: true },
          { key: "paymentStatus", label: "Status", isStatus: true },
          { key: "paymentMode", label: "Mode" },
        ]}
        data={flexLogs}
      />
    </div>
  );
}
