"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore, type ComponentType } from "react";
import { useRouter, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Menu,
  X,
  LogOut,
  ChevronDown,
  ChevronRight,
  KeyRound,
  UsersRound,
  Bell,
  BellRing,
  HelpCircle,
  Sun,
  Moon,
  Sunrise,
  Mail,
  CalendarDays,
  Check,
  ArrowUpRight,
  Server,
  Globe2,
  LayoutGrid,
  CreditCard,
  ShieldCheck,
  Database,
  Cloud,
  Sparkles,
  BarChart3,
  Network,
  Share2,
  Plug,
  Package,
  Loader2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";

import { authApi } from "@/lib/authApi";
import Swal from "sweetalert2";
import { casesApi, SlaBreach } from "@/lib/casesApi";
import {
  adminNotificationsApi,
  AdminNotificationItem,
} from "@/lib/adminNotificationsApi";
import NotificationsModal, { type NotificationItem } from "./NotificationsModal";
import { Bell as BellIcon, Briefcase as BriefcaseIcon, HandHeart, MessageSquareText, Newspaper as NewspaperIcon, PhoneCall, ReceiptIndianRupee, Star as StarIcon, UserPlus, type LucideIcon } from "lucide-react";

/** How each kind of notification looks in the bell's popup, and what its button says */
const NOTIFICATION_LOOK: Record<AdminNotificationItem["type"], { icon: LucideIcon; tone: NotificationItem["tone"]; action: string; team: string }> = {
  ENQUIRY: { icon: MessageSquareText, tone: "blue", action: "Open Enquiry", team: "Family Support Team" },
  MEDIA_ENQUIRY: { icon: NewspaperIcon, tone: "violet", action: "Open Enquiry", team: "Media Team" },
  SERVICE_ENQUIRY: { icon: MessageSquareText, tone: "blue", action: "Open Request", team: "Family Support Team" },
  PRE_BOOKING: { icon: UserPlus, tone: "green", action: "Open Registration", team: "Pre-Booking Team" },
  DONATION: { icon: HandHeart, tone: "green", action: "View Donation", team: "Accounts" },
  DONATION_CHECK: { icon: ReceiptIndianRupee, tone: "orange", action: "Check Payment", team: "Accounts" },
  CAREER: { icon: BriefcaseIcon, tone: "violet", action: "View Application", team: "HR" },
  VOLUNTEER: { icon: UserPlus, tone: "green", action: "View Volunteer", team: "Volunteer Team" },
  CALLBACK: { icon: PhoneCall, tone: "red", action: "Open Enquiry", team: "Family Support Team" },
  FEEDBACK: { icon: StarIcon, tone: "orange", action: "View Feedback", team: "Team Lead" },
  SYSTEM: { icon: BellIcon, tone: "blue", action: "Open", team: "Admin" },
};

/** "just now", "12 min ago", "3 hr ago", "2 days ago", else the date */
function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return "";
  const min = Math.floor(ms / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const days = Math.floor(hr / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const toNotificationItem = (n: AdminNotificationItem): NotificationItem => {
  const look = NOTIFICATION_LOOK[n.type] ?? NOTIFICATION_LOOK.SYSTEM;
  return {
    id: n._id,
    title: n.title,
    message: n.message,
    team: n.team || look.team,
    time: timeAgo(n.createdAt),
    unread: !n.isRead,
    actionRequired: Boolean(n.actionRequired),
    action: look.action,
    href: n.link || "/",
    icon: look.icon,
    tone: look.tone,
  };
};
import LottieAvatar from "@/components/LottieAvatar";
import { ApiRequestError } from "@/lib/api";
import { externalServiceApi } from "@/lib/externalServiceApi";
import { settingsApi } from "@/lib/settingsApi";
import { ExternalService, Settings } from "@/lib/types";
import {
  daysRemaining,
  isWithinPopupThreshold,
  formatCountdown,
} from "@/lib/systemServiceUtils";
import { NAV_SECTIONS } from "./navigation";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const EXPIRY_POPUP_DISMISS_KEY = "ms_admin_expiry_popup_dismissed_on";

/** A service is "urgent" once it is expired or inside its last two weeks. */
const URGENT_DAYS = 14;

type CategoryIcon = ComponentType<{ className?: string }>;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#25D366" d="M12 2a9.8 9.8 0 0 0-8.4 14.9L2 22l5.2-1.5A10 10 0 1 0 12 2Z" />
      <path fill="#fff" d="M17.4 14.5c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.6c.1-.2 0-.4 0-.6l-1-2.2c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4Z" />
    </svg>
  );
}

const SERVICE_CATEGORY_META: Record<ExternalService["category"], { icon: CategoryIcon; tone: string }> = {
  DOMAIN: { icon: Globe2, tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  HOSTING: { icon: Server, tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  SSL_CERTIFICATE: { icon: ShieldCheck, tone: "bg-cyan-50 text-cyan-700 ring-cyan-200" },
  PAYMENT_GATEWAY: { icon: CreditCard, tone: "bg-violet-50 text-violet-700 ring-violet-200" },
  EMAIL_SMTP: { icon: Mail, tone: "bg-sky-50 text-sky-700 ring-sky-200" },
  SMS_WHATSAPP: { icon: WhatsAppIcon, tone: "bg-green-50 text-green-700 ring-green-200" },
  MEDIA_STORAGE: { icon: Cloud, tone: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  AI_API: { icon: Sparkles, tone: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200" },
  ANALYTICS: { icon: BarChart3, tone: "bg-orange-50 text-orange-700 ring-orange-200" },
  DATABASE: { icon: Database, tone: "bg-teal-50 text-teal-700 ring-teal-200" },
  CDN: { icon: Network, tone: "bg-purple-50 text-purple-700 ring-purple-200" },
  SOFTWARE_LICENSE: { icon: KeyRound, tone: "bg-amber-50 text-amber-700 ring-amber-200" },
  SOCIAL_MEDIA: { icon: Share2, tone: "bg-pink-50 text-pink-700 ring-pink-200" },
  API_SERVICE: { icon: Plug, tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  OTHER: { icon: Package, tone: "bg-slate-100 text-slate-700 ring-slate-200" },
};

const DATE_OPTIONS = [
  "31 May 2026",
  "30 May 2026",
  "29 May 2026",
  "28 May 2026",
  "27 May 2026",
];

const FAR_FUTURE = "2099-01-01T00:00:00.000Z";



/** Pages reached from the profile menu rather than the sidebar */
const MENU_PAGE_TITLES: Record<string, string> = {
  "/notification-settings": "Notification Settings",
};

function currentPageTitle(pathname: string): string {
  if (MENU_PAGE_TITLES[pathname]) return MENU_PAGE_TITLES[pathname];
  for (const section of NAV_SECTIONS) {
    for (const item of section.items.flatMap((i) => [i, ...(i.children ?? [])])) {
      if (
        item.href === "/"
          ? pathname === "/"
          : pathname === item.href || pathname.startsWith(`${item.href}/`)
      ) {
        return item.label;
      }
    }
  }

  return "Namo Gange Trust Admin";
}

/** The nav's own label is one word per module ("Pages & CMS") — too coarse once you're two levels
 * deep in that module (add/edit/view a specific page). Returns the extra trailing segment for
 * those routes so the Topbar heading reads "Pages & CMS > Add New Page" instead of just
 * "Pages & CMS" no matter which page within the module you're on. */
function pagesSubRouteLabel(pathname: string): string | null {
  if (pathname === "/pages/new") return "Add New Page";
  if (/^\/pages\/[^/]+\/edit$/.test(pathname)) return "Edit Page";
  if (/^\/pages\/[^/]+$/.test(pathname)) return "View Page";
  return null;
}

const CAREERS_SECTION_ROUTES = [
  "/career-dashboard",
  "/job-postings",
  "/applications-ai-response",
  "/career-settings",
];

/** Mirrors pagesSubRouteLabel's role, but for the whole "Careers & Applications" nav
 * section — its heading reads "Careers & Applications > Job Postings" etc. */
function careersSectionLabel(pathname: string): string | null {
  const isCareersRoute = CAREERS_SECTION_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  return isCareersRoute ? "Careers & Applications" : null;
}

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  const admin = useAppSelector((state) => state.auth.admin);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [expiringOpen, setExpiringOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0]);

  const [breaches, setBreaches] = useState<SlaBreach[]>([]);

  const [externalServices, setExternalServices] = useState<ExternalService[]>([]);
  const [systemSettings, setSystemSettings] = useState<Settings | null>(null);
  const [expiryPopupOpen, setExpiryPopupOpen] = useState(false);

  // the team's real feed (backend /notifications/admin): new enquiries, donations, applications …
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);

  const [unreadCount, setUnreadCount] = useState(0);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [greeting, setGreeting] = useState<{ text: string; icon: React.ReactNode }>({
    text: "Good Day",
    icon: <Sun size={18} className="text-orange-500" />,
  });

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) {
        setGreeting({
          text: "Good Morning",
          icon: <Sunrise size={18} className="text-amber-500" />,
        });
      } else if (hour >= 12 && hour < 17) {
        setGreeting({
          text: "Good Afternoon",
          icon: <Sun size={18} className="text-orange-500" />,
        });
      } else {
        setGreeting({
          text: "Good Evening",
          icon: <Moon size={18} className="text-indigo-400" />,
        });
      }
    };
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  const isInternal = !admin || admin.userType === "INTERNAL";

  const isDashboard = pathname === "/";

  const toTitleCase = (value: string) => value.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  const fullName = admin?.name?.trim() ? toTitleCase(admin.name.trim().replace(/\s+/g, " ")) : "";
  const firstName = fullName.split(" ")[0] || "Admin";

  const initials = admin?.name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const displayName = firstName;

  // Role slugs arrive as e.g. "SUPER_ADMIN"; EXPO_ADMIN is the generic admin role kept from the original project
  const ROLE_LABELS: Record<string, string> = { SUPER_ADMIN: "Super Admin", SUPERADMIN: "Super Admin", EXPO_ADMIN: "Admin", ADMIN: "Admin" };
  const roleKey = admin?.roleSlug?.trim().toUpperCase().replace(/[\s-]+/g, "_") ?? "";
  const displayRole = ROLE_LABELS[roleKey] ?? (roleKey ? toTitleCase(roleKey.replace(/_/g, " ")) : "Super Admin");

  const loadNotifications = useCallback(() => {
    if (!isInternal) return;

    adminNotificationsApi
      .list()
      .then((result) => {
        // The backend has no /notifications/admin route yet, so a failed
        // request currently resolves to a bare mock `[]` rather than the
        // expected `{ notifications, unreadCount }` shape — destructuring
        // that blindly left both values `undefined` and crashed the whole
        // dashboard (Topbar wraps every page) on `.length`. Guard both
        // regardless of what actually comes back.
        const notifications = Array.isArray(result?.notifications) ? result.notifications : [];
        const unreadCount = typeof result?.unreadCount === "number" ? result.unreadCount : 0;
        setNotifications(notifications);
        setUnreadCount(unreadCount);
      })
      .catch(() => {
        setNotifications([]);
        setUnreadCount(0);
      });
  }, [isInternal]);

  useEffect(() => {
    if (!isInternal) return;

    casesApi
      .slaBreaches()
      .then(setBreaches)
      .catch(() => setBreaches([]));

    loadNotifications();

    externalServiceApi
      .summary()
      .then(setExternalServices)
      .catch(() => setExternalServices([]));

    settingsApi
      .getSystemAlerts()
      .then(setSystemSettings)
      .catch(() => setSystemSettings(null));
  }, [isInternal, loadNotifications]);

  // new enquiries / donations show up without reloading the page: the feed is fetched again every minute
  useEffect(() => {
    if (!isInternal) return;
    const t = window.setInterval(loadNotifications, 60_000);
    return () => window.clearInterval(t);
  }, [isInternal, loadNotifications]);

  const byExpiry = (a: ExternalService, b: ExternalService) =>
    daysRemaining(a.expiryDate) - daysRemaining(b.expiryDate);

  const expiringServices = externalServices
    .filter((service) => isWithinPopupThreshold(service, systemSettings))
    .sort(byExpiry);

  const hostingService = externalServices
    .filter((service) => service.category === "HOSTING")
    .sort(byExpiry)[0];

  const domainService = externalServices
    .filter((service) => service.category === "DOMAIN")
    .sort(byExpiry)[0];

  const otherServices = externalServices
    .filter(
      (service) =>
        service.category !== "HOSTING" && service.category !== "DOMAIN"
    )
    .sort(byExpiry);


  const urgentOtherCount = otherServices.filter(
    (service) => daysRemaining(service.expiryDate) <= URGENT_DAYS
  ).length;
  const expiredOtherCount = otherServices.filter(
    (service) => daysRemaining(service.expiryDate) < 0
  ).length;

  const hasClusterContent =
    Boolean(domainService) || Boolean(hostingService) || otherServices.length > 0;

  useEffect(() => {
    if (!isInternal || expiringServices.length === 0) return;

    const todayKey = new Date().toISOString().slice(0, 10);
    const dismissedOn =
      typeof window !== "undefined"
        ? window.localStorage.getItem(EXPIRY_POPUP_DISMISS_KEY)
        : todayKey;

    if (dismissedOn !== todayKey) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- today's dismissal is in localStorage, readable only after mount
      setExpiryPopupOpen(true);
    }
     
  }, [isInternal, expiringServices.length]);

  const dismissExpiryPopup = () => {
    setExpiryPopupOpen(false);
    window.localStorage.setItem(
      EXPIRY_POPUP_DISMISS_KEY,
      new Date().toISOString().slice(0, 10)
    );
  };

  const handleExpiringClick = () => {
    setExpiringOpen((value) => !value);

    setDateOpen(false);
    setNotifOpen(false);
    setMenuOpen(false);
  };

  const handleDateClick = () => {
    setDateOpen((value) => !value);

    setExpiringOpen(false);
    setNotifOpen(false);
    setMenuOpen(false);
  };

  const handleBellClick = () => {
    setExpiringOpen(false);
    setDateOpen(false);
    setMenuOpen(false);

    setNotifOpen((value) => {
      if (!value) {
        loadNotifications();
      }

      return !value;
    });
  };

  const handleProfileClick = () => {
    setExpiringOpen(false);
    setDateOpen(false);
    setNotifOpen(false);

    setMenuOpen((value) => !value);
  };

  const bellCount = breaches.length + unreadCount;

  // read / unread / all read / dismiss: shown at once, saved on the server, then the count is fetched again
  const markNotification = (id: string, read: boolean) => {
    setNotifications((list) => list.map((n) => (n._id === id ? { ...n, isRead: read } : n)));
    setUnreadCount((c) => Math.max(0, c + (read ? -1 : 1)));
    void adminNotificationsApi.markRead(id, read).catch(() => undefined).finally(loadNotifications);
  };
  const markAllNotificationsRead = () => {
    setNotifications((list) => list.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    void adminNotificationsApi.markAllRead().catch(() => undefined).finally(loadNotifications);
  };
  const dismissNotification = (id: string) => {
    const wasUnread = notifications.some((n) => n._id === id && !n.isRead);
    setNotifications((list) => list.filter((n) => n._id !== id));
    if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    void adminNotificationsApi.remove(id).catch(() => undefined).finally(loadNotifications);
  };
  const closeNotifications = useCallback(() => setNotifOpen(false), []);

  const handleLogout = async () => {
    setMenuOpen(false);

    const result = await Swal.fire({
      title: "Logout?",
      text: "You will be logged out from admin panel",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#475569",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      background: "#1e2433",
      color: "#e2e8f0",
      customClass: {
        popup: "rounded-xl border border-slate-700/60 shadow-2xl",
      },
    });

    if (result.isConfirmed) {
      await Swal.fire({
        title: "Logged Out!",
        text: "You have been successfully logged out",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        background: "#1e2433",
        color: "#e2e8f0",
      });

      // the server ends the session (and its refresh-token cookie) even though the page never saw that token
      await authApi.logout().catch(() => { });

      dispatch(logout());

      if (typeof window !== "undefined") {
        localStorage.removeItem("ng_admin_auth");
        document.cookie = "ng_admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
      }

      router.push("/login");
    }
  };

  const handleChangePassword = async () => {
    setPasswordSaving(true);
    setPasswordError("");

    try {
      await authApi.changePassword(currentPassword, newPassword);

      dispatch(logout());

      router.push("/login?passwordChanged=1");
    } catch (err) {
      setPasswordError(
        err instanceof ApiRequestError
          ? err.message
          : "Could not change password."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <>
      <header className="relative z-30 flex h-[62px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-xl shadow-xs">
        {/* LEFT – MOBILE TOGGLE, CURRENT PAGE TITLE / BREADCRUMB & SEARCH */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onMenuClick}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-900/5 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>

          {/* ACTIVE PAGE TITLE / BREADCRUMB (HIDDEN ON DASHBOARD AS IT IS PLACED IN CONTENT AREA) */}
          {!isDashboard && (
            pagesSubRouteLabel(pathname) ? (
              <h1 className="flex min-w-0 items-center gap-1.5 text-[15px] font-semibold tracking-tight">
                <span
                  className="truncate"
                  style={{ color: "#0b2a6b" }}
                >
                  {currentPageTitle(pathname)}
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                <span className="truncate font-bold" style={{ color: "#0b2a6b" }}>
                  {pagesSubRouteLabel(pathname)}
                </span>
              </h1>
            ) : careersSectionLabel(pathname) ? (
              <h1 className="flex min-w-0 items-center gap-1.5 text-[15px] font-semibold tracking-tight">
                <span
                  className="truncate"
                  style={{ color: "#0b2a6b" }}
                >
                  {careersSectionLabel(pathname)}
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                <span className="truncate font-bold" style={{ color: "#0b2a6b" }}>
                  {currentPageTitle(pathname)}
                </span>
              </h1>
            ) : (
              <h1
                className="truncate text-[15px] font-bold tracking-tight"
                style={{ color: "#0b2a6b" }}
              >
                {currentPageTitle(pathname)}
              </h1>
            )
          )}

          {/* GREETING (DASHBOARD ONLY - NO BORDER, NO SHADOW) */}
          {isDashboard && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex items-center gap-1.5 py-1"
            >
              {/* Icon */}
              <div className="flex items-center justify-center">
                {greeting.icon}
              </div>

              {/* Text Content */}
              <div className="flex items-center">
                <span className="text-[13px] font-semibold text-[#0b2a6b] tracking-tight">
                  {greeting.text}
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {/* RIGHT – ICONS & PROFILE */}
        <div className="flex items-center gap-2 sm:gap-3 relative">
          {/* Help & Support */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveTitle(activeTitle === "help" ? null : "help")}
              className="p-2 rounded-lg hover:bg-[#0b2a6b]/10 transition-all duration-200 hover:scale-105"
              title="Help & Support"
            >
              <HelpCircle size={18} className="text-[#0b2a6b]" />
            </button>
            {activeTitle === "help" && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="whitespace-nowrap absolute top-12 right-0 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg z-50"
              >
                Help &amp; Support
                <div className="absolute -top-1 right-2 w-2 h-2 bg-slate-900 rotate-45" />
              </motion.div>
            )}
          </div>

          {/* Reminder List */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setActiveTitle(activeTitle === "reminder" ? null : "reminder");
                if (hasClusterContent) handleExpiringClick();
              }}
              className="p-2 rounded-lg hover:bg-[#0b2a6b]/10 transition-all duration-200 hover:scale-105"
              title="Reminder List"
            >
              <BellRing size={18} className="text-[#0b2a6b]" />
            </button>
            {activeTitle === "reminder" && !expiringOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="whitespace-nowrap absolute top-12 right-0 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg z-50"
              >
                Reminder List
                <div className="absolute -top-1 right-2 w-2 h-2 bg-slate-900 rotate-45" />
              </motion.div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setActiveTitle(null);
                handleBellClick();
              }}
              className="relative p-2 rounded-lg hover:bg-[#0b2a6b]/10 transition-all duration-200 hover:scale-105"
              title="Notifications"
            >
              <Bell size={18} className="text-[#0b2a6b]" />
              {bellCount > 0 && (
                <motion.span
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-rose-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-semibold shadow-lg"
                >
                  {bellCount > 9 ? "9+" : bellCount}
                </motion.span>
              )}
            </button>

            <NotificationsModal
              open={notifOpen}
              onClose={closeNotifications}
              items={notifications.map(toNotificationItem)}
              onRead={markNotification}
              onReadAll={markAllNotificationsRead}
              onDismiss={dismissNotification}
            />
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(!menuOpen);
                setActiveTitle(null);
              }}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title={fullName || displayName}
              className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-xs transition-colors duration-200 hover:border-[#b9cbe8] hover:bg-[#f5f8fd]"
            >
              {/* Avatar: uploaded photo, or the animated Lottie avatar */}
              <span className="relative shrink-0">
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-slate-200 bg-white">
                  {admin?.avatarUrl && admin.avatarUrl.trim() !== "" && admin.avatarUrl !== "null" ? (
                    <Image width={100} height={100} unoptimized src={admin.avatarUrl} alt={fullName || displayName} className="h-full w-full object-cover" />
                  ) : (
                    <LottieAvatar style={{ width: "100%", height: "100%", transform: "scale(1.2)" }} />
                  )}
                </span>
                {/* Online dot */}
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />
              </span>

              {/* Name | Role on one line */}
              <span className="hidden min-w-0 items-center gap-2 text-[13px] sm:flex">
                <span className="max-w-[130px] truncate font-semibold text-slate-800">{displayName}</span>
                <span aria-hidden className="h-4 w-px bg-slate-300" />
                <span className="whitespace-nowrap font-medium text-[#0b2a6b]">{displayRole}</span>
              </span>
              <ChevronDown
                size={15}
                className={`text-slate-500 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* PROFILE DROPDOWN */}
            {menuOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-10 cursor-default"
                  aria-label="Close profile menu"
                  onClick={() => setMenuOpen(false)}
                />

                <motion.div
                  role="menu"
                  initial={{ opacity: 0, scale: 0.97, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute right-0 top-full z-50 mt-2 w-[240px] origin-top-right overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_44px_-12px_rgba(11,42,107,0.28)]"
                >
                  {/* Header: who is signed in */}
                  <div className="flex items-center gap-2.5 border-b border-slate-100 bg-gradient-to-br from-[#f5f8fd] to-white px-3 py-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#0b2a6b] to-[#1e5bb8] text-[12.5px] font-bold text-white ring-2 ring-white shadow-sm">
                      {initials || displayName.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <p className="truncate text-[13px] font-semibold leading-tight text-slate-900">{fullName || displayName}</p>
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#fdf6e3] px-1.5 py-px text-[9.5px] font-semibold text-[#9a6b0f] ring-1 ring-[#f1dfa8]">
                          <ShieldCheck size={9} strokeWidth={2.6} />
                          {displayRole}
                        </span>
                      </div>
                      {admin?.email && <p className="mt-0.5 truncate text-[11px] text-slate-500">{admin.email}</p>}
                    </div>
                  </div>

                  {/* Account actions */}
                  <div className="p-1">
                    {[
                      {
                        label: "Manage Admin Users",
                        icon: UsersRound,
                        onClick: () => router.push("/staff"),
                      },
                      {
                        label: "Notification Settings",
                        icon: Bell,
                        onClick: () => router.push("/notification-settings"),
                      },
                      {
                        label: "Change Password",
                        icon: KeyRound,
                        onClick: () => {
                          setCurrentPassword("");
                          setNewPassword("");
                          setPasswordError("");
                          setPasswordModalOpen(true);
                        },
                      },
                    ].map(({ label, icon: Icon, onClick }) => (
                      <button
                        key={label}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onClick();
                        }}
                        className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 hover:bg-[#f5f8fd] focus-visible:bg-[#f5f8fd] focus-visible:outline-none"
                      >
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#eaf1fb] text-[#0b2a6b] transition-colors group-hover:bg-[#0b2a6b] group-hover:text-white">
                          <Icon size={14} strokeWidth={2} />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-slate-800">{label}</span>
                        <ChevronRight size={14} className="shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-400" />
                      </button>
                    ))}
                  </div>

                  {/* Sign out */}
                  <div className="border-t border-slate-100 p-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-red-50 text-red-600 transition-colors group-hover:bg-red-600 group-hover:text-white">
                        <LogOut size={14} strokeWidth={2} />
                      </span>
                      <span className="text-[12.5px] font-semibold text-red-600">Logout</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </header>

      <Modal
        isOpen={expiryPopupOpen}
        onClose={dismissExpiryPopup}
        title="Services expiring soon"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={dismissExpiryPopup}>
              Dismiss for today
            </Button>
            <Button
              size="sm"
              onClick={() => {
                dismissExpiryPopup();
                router.push("/system-services");
              }}
            >
              Open System &amp; Security
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          {expiringServices.map((service) => {
            const days = daysRemaining(service.expiryDate);

            return (
              <div
                key={service._id}
                className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {service.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {new Date(service.expiryDate).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold ${days < 0 ? "text-red-600" : "text-amber-700"
                    }`}
                >
                  {days < 0
                    ? `Expired ${Math.abs(days)}d ago`
                    : `${days}d left`}
                </span>
              </div>
            );
          })}
        </div>
      </Modal>

      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change password"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPasswordModalOpen(false)}
              className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95"
              style={{
                background: "#fff1f2",
                borderRadius: "4px",
                boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(220,38,38,0.15) 0px 0px 0px 1px",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={passwordSaving}
              className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 active:scale-95"
              style={{
                background: "#16a34a",
                borderRadius: "4px",
                boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(22,163,74,0.2) 0px 0px 0px 1px",
              }}
            >
              {passwordSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Change password
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Current password"
            type="password"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />

          <Input
            label="New password"
            type="password"
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            hint="At least 8 characters. You'll be signed out of every session after this."
          />

          {passwordError && (
            <p className="text-xs font-medium text-red-600">{passwordError}</p>
          )}
        </div>
      </Modal>
    </>
  );
}
