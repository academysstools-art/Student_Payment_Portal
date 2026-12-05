import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { paymentAPI } from "../services/api";
import StudentPortalPreview from "../components/StudentPortalPreview";
import PortalLoading from "../components/PortalLoading";
import {
  Loader2,
  AlertTriangle,
  MessageCircle,
  X,
  Star,
} from "lucide-react";

export default function Payments() {
  const { student, logout } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [nbfc, setNbfc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [companyLogsModal, setCompanyLogsModal] = useState(false);
  const [flexLogsModal, setFlexLogsModal] = useState(false);
  const [companyLogs, setCompanyLogs] = useState(null);
  const [flexLogs, setFlexLogs] = useState(null);
  const [companyLogsLoading, setCompanyLogsLoading] = useState(false);
  const [flexLogsLoading, setFlexLogsLoading] = useState(false);
  const [nbfcContacts, setNbfcContacts] = useState([]);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackOptions, setFeedbackOptions] = useState([]);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  const startTimeRef = useRef(0);
  const maxScrollRef = useRef(0);
  const viewedSectionsRef = useRef(new Set());
  const feedbackWasOpenedRef = useRef(false);
  const feedbackCloseTimerRef = useRef(null);
  const paymentSummaryRef = useRef(null);
  const coveredAmountRef = useRef(null);
  const emiDetailsRef = useRef(null);
  const sendExitEventsRef = useRef(() => {});

  const track = useCallback((eventName, eventData) => {
    paymentAPI.trackEvent(eventName, eventData);
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const [summaryRes, nbfcRes, contactsRes] = await Promise.all([
          paymentAPI.getSummary(),
          paymentAPI.getNBFCDetails(),
          paymentAPI.getNBFCContacts(),
        ]);
        setSummary(summaryRes.data);
        setNbfc(nbfcRes.data);
        setNbfcContacts(contactsRes.data.contacts || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load payment data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    startTimeRef.current = Date.now();
    track("fee_page_viewed");

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const pct = Math.round((scrollTop / docHeight) * 100);
        if (pct > maxScrollRef.current) maxScrollRef.current = pct;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    let exitSent = false;
    const handleUnload = () => {
      if (exitSent) return;
      exitSent = true;
      const seconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (seconds > 0) paymentAPI.trackEventOnExit("time_spent", { seconds });
      if (maxScrollRef.current > 0) {
        paymentAPI.trackEventOnExit("scroll_depth", {
          maxPercent: maxScrollRef.current,
        });
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    sendExitEventsRef.current = handleUnload;

    return () => {
      handleUnload();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [track]);

  useEffect(() => {
    const sectionMap = {
      payment_summary_viewed: paymentSummaryRef,
      covered_amount_viewed: coveredAmountRef,
      emi_details_viewed: emiDetailsRef,
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const eventName = entry.target.dataset.trackSection;
            if (eventName && !viewedSectionsRef.current.has(eventName)) {
              viewedSectionsRef.current.add(eventName);
              track(eventName);
            }
          }
        });
      },
      { threshold: 0.3 }
    );

    Object.entries(sectionMap).forEach(([eventName, ref]) => {
      if (ref.current) {
        ref.current.dataset.trackSection = eventName;
        observer.observe(ref.current);
      }
    });

    return () => observer.disconnect();
  }, [loading, track]);

  function handleLogout() {
    sendExitEventsRef.current();
    logout();
    navigate("/");
  }

  async function openCompanyLogsModal() {
    track("clicked_payment_history", { type: "company" });
    setCompanyLogsModal(true);
    if (companyLogs === null) {
      setCompanyLogsLoading(true);
      try {
        const res = await paymentAPI.getCompanyLogs();
        setCompanyLogs(res.data.logs);
      } catch {
        setCompanyLogs([]);
      }
      setCompanyLogsLoading(false);
    }
  }

  async function openFlexLogsModal() {
    track("clicked_payment_history", { type: "flex" });
    setFlexLogsModal(true);
    if (flexLogs === null) {
      setFlexLogsLoading(true);
      try {
        const res = await paymentAPI.getFlexLogs();
        setFlexLogs(res.data.logs);
      } catch {
        setFlexLogs([]);
      }
      setFlexLogsLoading(false);
    }
  }

  const positiveOptions = [
    "Easy to understand the complete fee details",
    "Clear remaining amount",
    "Helpful payment/loan details",
    "Easy to navigate",
    "Everything was clear",
  ];
  const negativeOptions = [
    "Fee details are confusing",
    "Remaining amount is not clear",
    "EMI/loan details are hard to understand",
    "Information seems missing",
    "Page is hard to navigate",
  ];

  function toggleFeedbackOption(opt) {
    setFeedbackOptions((prev) =>
      prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]
    );
  }

  function resetFeedback() {
    setFeedbackError("");
    setFeedbackRating(0);
    setFeedbackOptions([]);
    setFeedbackComment("");
  }

  async function submitFeedback() {
    if (feedbackRating === 0) return;
    setFeedbackSending(true);
    setFeedbackError("");
    try {
      await paymentAPI.submitFeedback({
        rating: feedbackRating,
        selectedOptions: feedbackOptions,
        comments: feedbackComment.trim(),
      });
      track("feedback_submitted", { rating: feedbackRating });
      setFeedbackSent(true);
      resetFeedback();
      if (feedbackCloseTimerRef.current) clearTimeout(feedbackCloseTimerRef.current);
      feedbackCloseTimerRef.current = setTimeout(() => {
        setFeedbackOpen(false);
        setFeedbackSent(false);
        feedbackCloseTimerRef.current = null;
      }, 2000);
    } catch {
      setFeedbackError("Couldn't send your feedback. Please try again.");
    }
    setFeedbackSending(false);
  }

  function closeFeedback() {
    if (!feedbackSent) track("feedback_abandoned");
    if (feedbackCloseTimerRef.current) {
      clearTimeout(feedbackCloseTimerRef.current);
      feedbackCloseTimerRef.current = null;
    }
    setFeedbackOpen(false);
    resetFeedback();
  }

  useEffect(() => {
    if (!feedbackOpen) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (!feedbackSent) track("feedback_abandoned");
      if (feedbackCloseTimerRef.current) {
        clearTimeout(feedbackCloseTimerRef.current);
        feedbackCloseTimerRef.current = null;
      }
      setFeedbackOpen(false);
      setFeedbackError("");
      setFeedbackRating(0);
      setFeedbackOptions([]);
      setFeedbackComment("");
      setFeedbackSent(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [feedbackOpen, feedbackSent, track]);

  useEffect(() => {
    return () => {
      if (feedbackCloseTimerRef.current) clearTimeout(feedbackCloseTimerRef.current);
    };
  }, []);

  if (loading) {
    return <PortalLoading />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-nw-surface flex items-center justify-center px-4 anim-fade-in">
        <div className="anim-scale-in bg-white rounded-[20px] border border-slate-200 p-6 max-w-md w-full text-center">
          <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="text-rose-500" size={24} />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-2">
            Something went wrong
          </h2>
          <p className="text-slate-500 text-sm mb-4">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="anim-press px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-semibold hover:bg-teal-600 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <StudentPortalPreview
        interactive
        portal={{
          student,
          summary,
          nbfcGroups: nbfc?.nbfcGroups || [],
          contacts: nbfcContacts,
          companyLogs: companyLogs || [],
          flexLogs: flexLogs || [],
        }}
        onLogout={handleLogout}
        onFeedback={() => {
          setFeedbackOpen(true);
          feedbackWasOpenedRef.current = true;
          track("feedback_opened");
        }}
        onSupport={() => {
          track("clicked_chat_support");
          window.open("mailto:support@nxtwave.in");
        }}
        onOpenCompanyLogs={openCompanyLogsModal}
        onOpenFlexLogs={openFlexLogsModal}
        onContactJodo={() => track("clicked_contact_jodo")}
        onContactNbfc={(data) => track("clicked_contact_nbfc", data)}
        companyLogsModal={companyLogsModal}
        setCompanyLogsModal={setCompanyLogsModal}
        flexLogsModal={flexLogsModal}
        setFlexLogsModal={setFlexLogsModal}
        companyLogsLoading={companyLogsLoading}
        flexLogsLoading={flexLogsLoading}
        paymentSummaryRef={paymentSummaryRef}
        coveredAmountRef={coveredAmountRef}
        emiDetailsRef={emiDetailsRef}
      />

      {/* Desktop support FAB — sits above content; mobile uses bottom-nav Support */}
      <button
        type="button"
        onClick={() => {
          track("clicked_chat_support");
          window.open("mailto:support@nxtwave.in");
        }}
        className="fab-bounce hidden lg:flex fixed bottom-6 right-6 w-14 h-14 bg-teal-700 hover:bg-teal-600 text-white rounded-full shadow-lg shadow-teal-200 items-center justify-center cursor-pointer z-50"
        title="Contact Support"
        aria-label="Contact support"
      >
        <MessageCircle size={22} />
      </button>

      {feedbackOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 p-4 anim-fade-in"
          onClick={closeFeedback}
          role="presentation"
        >
          <div
            className="relative w-full max-w-md anim-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeFeedback}
              aria-label="Close feedback"
              className="absolute left-[calc(100%+16px)] top-0 hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[999px] bg-white text-slate-600 shadow-sm hover:bg-slate-50 cursor-pointer"
            >
              <X size={16} />
            </button>

            <div
              role="dialog"
              aria-modal="true"
              aria-label="Share Feedback"
              className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full p-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Share Feedback
                </h3>
                <button
                  type="button"
                  onClick={closeFeedback}
                  className="sm:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X size={18} className="text-slate-400" />
                </button>
              </div>

              {feedbackSent ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-emerald-600 text-xl">&#10003;</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    Thank you for your feedback!
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    How would you rate this Fee Details page?
                  </p>
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setFeedbackRating(star);
                          setFeedbackOptions([]);
                        }}
                        aria-label={`Rate ${star} out of 5`}
                        aria-pressed={star <= feedbackRating}
                        className="cursor-pointer p-0.5 transition-transform hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100"
                      >
                        <Star
                          size={28}
                          className={
                            star <= feedbackRating
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-300"
                          }
                        />
                      </button>
                    ))}
                    {feedbackRating > 0 && (
                      <span className="ml-2 text-xs font-semibold text-slate-500">
                        {feedbackRating}/5
                      </span>
                    )}
                  </div>

                  {feedbackRating > 0 && (
                    <>
                      <p className="text-xs font-semibold text-slate-700 mb-2">
                        {feedbackRating >= 4
                          ? "What did you find most helpful on this page?"
                          : "What difficulties did you face on this page?"}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {(feedbackRating >= 4
                          ? positiveOptions
                          : negativeOptions
                        ).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleFeedbackOption(opt)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              feedbackOptions.includes(opt)
                                ? "bg-teal-700 text-white border-teal-700"
                                : "bg-white text-gray-600 border-gray-200 hover:border-teal-400 hover:text-teal-800"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      <p className="text-xs font-semibold text-slate-700 mb-2">
                        {feedbackRating >= 4
                          ? "Anything else you liked or wanted to share?"
                          : "What should we improve to make this page better for you?"}
                      </p>
                      <textarea
                        value={feedbackComment}
                        onChange={(e) => setFeedbackComment(e.target.value)}
                        placeholder="Type your thoughts here... (optional)"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm text-teal-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        rows={3}
                      />
                    </>
                  )}

                  {feedbackError && (
                    <p className="mt-3 text-xs font-semibold text-rose-600">
                      {feedbackError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={submitFeedback}
                    disabled={feedbackSending || feedbackRating === 0}
                    className="w-full mt-4 py-2.5 bg-teal-700 hover:bg-teal-600 disabled:bg-slate-300 text-white rounded-lg text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    {feedbackSending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <MessageCircle size={16} />
                    )}
                    {feedbackSending ? "Sending..." : "Submit Feedback"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
