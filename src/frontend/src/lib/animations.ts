import type { Transition, Variants } from "motion/react";

// ═══════════════════════════════════════════════════════════════════════════════
//  PREMIUM ANIMATION SYSTEM — VPCA Broker Platform
//  Professional, fast, purposeful. Never flashy.
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Easing Curves ────────────────────────────────────────────────────────────

export const easeExpoOut = [0.16, 1, 0.3, 1] as const;
export const easeExpoIn = [0.7, 0, 0.84, 0] as const;
export const easeSmooth = [0.4, 0, 0.2, 1] as const;
export const easeSpring = [0.34, 1.56, 0.64, 1] as const;
export const easePremium = [0.22, 1, 0.36, 1] as const;

// ─── Spring Physics ───────────────────────────────────────────────────────────

export const spring: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 20,
};

export const springGentle: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 24,
};

export const springBouncy: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 15,
};

export const springStiff: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
};

// ─── Duration Tokens ────────────────────────────────────────────────────────

export const duration = {
  instant: 0.1,
  fast: 0.2,
  normal: 0.3,
  smooth: 0.4,
  premium: 0.5,
  slow: 0.6,
  dramatic: 0.8,
  page: 0.4,
} as const;

// ─── Page Transitions ────────────────────────────────────────────────────────

export const pageTransition: Variants = {
  initial: { opacity: 0, scale: 0.98 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.page, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: { duration: duration.fast, ease: easeExpoIn },
  },
};

export const pageTransitionSlide: Variants = {
  initial: { opacity: 0, x: 20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: duration.fast, ease: easeExpoIn },
  },
};

// ─── Fade Variants ────────────────────────────────────────────────────────────

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
  exit: { opacity: 0, y: 20, transition: { duration: duration.fast } },
};

export const fadeUpLarge: Variants = {
  initial: { opacity: 0, y: 40 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: easeExpoOut },
  },
  exit: { opacity: 0, y: 40, transition: { duration: duration.fast } },
};

export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: duration.smooth, ease: "easeOut" },
  },
  exit: { opacity: 0, transition: { duration: duration.fast } },
};

export const fadeDown: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
  exit: { opacity: 0, y: -20, transition: { duration: duration.fast } },
};

export const fadeLeft: Variants = {
  initial: { opacity: 0, x: -20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
  exit: { opacity: 0, x: -20, transition: { duration: duration.fast } },
};

export const fadeRight: Variants = {
  initial: { opacity: 0, x: 20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
  exit: { opacity: 0, x: 20, transition: { duration: duration.fast } },
};

// ─── Scale Variants ───────────────────────────────────────────────────────────

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.92 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    transition: { duration: duration.fast },
  },
};

export const scaleInSmall: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: duration.fast },
  },
};

export const scaleUp: Variants = {
  initial: { opacity: 0, scale: 0.85, y: 10 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.85,
    y: 10,
    transition: { duration: duration.fast },
  },
};

// ─── Slide Variants ───────────────────────────────────────────────────────────

export const slideInLeft: Variants = {
  initial: { x: "-100%", opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    x: "-100%",
    opacity: 0,
    transition: { duration: duration.fast, ease: easeExpoIn },
  },
};

export const slideInRight: Variants = {
  initial: { x: "100%", opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    x: "100%",
    opacity: 0,
    transition: { duration: duration.fast, ease: easeExpoIn },
  },
};

export const slideInUp: Variants = {
  initial: { y: "100%", opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    y: "100%",
    opacity: 0,
    transition: { duration: duration.fast, ease: easeExpoIn },
  },
};

export const slideInDown: Variants = {
  initial: { y: "-100%", opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    y: "-100%",
    opacity: 0,
    transition: { duration: duration.fast, ease: easeExpoIn },
  },
};

// ─── Stagger Containers ──────────────────────────────────────────────────────

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const staggerContainerFast: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
};

export const staggerContainerSlow: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.15,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: { opacity: 0, y: 8, transition: { duration: duration.fast } },
};

// ─── Card Interactions ───────────────────────────────────────────────────────

export const cardHover: Variants = {
  initial: {
    y: 0,
    boxShadow: "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
  },
  hover: {
    y: -4,
    boxShadow: "0 10px 40px -10px rgba(10,31,68,0.15)",
    transition: spring,
  },
};

export const cardHoverLarge: Variants = {
  initial: {
    y: 0,
    boxShadow: "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
  },
  hover: {
    y: -6,
    boxShadow: "0 20px 60px -15px rgba(10,31,68,0.15)",
    transition: springGentle,
  },
};

export const cardPress: Variants = {
  initial: { scale: 1 },
  tap: {
    scale: 0.98,
    transition: { duration: duration.instant },
  },
};

// ─── Magnetic Hover ──────────────────────────────────────────────────────────

export const magneticHover: Variants = {
  initial: { scale: 1 },
  hover: {
    scale: 1.03,
    transition: spring,
  },
  tap: {
    scale: 0.98,
    transition: { duration: duration.instant },
  },
};

export const magneticHoverLarge: Variants = {
  initial: { scale: 1 },
  hover: {
    scale: 1.05,
    transition: springBouncy,
  },
  tap: {
    scale: 0.97,
    transition: { duration: duration.instant },
  },
};

// ─── Overlay Backdrop ────────────────────────────────────────────────────────

export const overlayBackdrop: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: duration.fast } },
  exit: { opacity: 0, transition: { duration: duration.fast } },
};

export const overlayBackdropBlur: Variants = {
  initial: { opacity: 0, backdropFilter: "blur(0px)" },
  animate: {
    opacity: 1,
    backdropFilter: "blur(8px)",
    transition: { duration: duration.smooth },
  },
  exit: {
    opacity: 0,
    backdropFilter: "blur(0px)",
    transition: { duration: duration.fast },
  },
};

// ─── Nav Item ────────────────────────────────────────────────────────────────

export const navItemStagger: Variants = {
  initial: { opacity: 0, x: -16 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
};

export const navItemActive: Variants = {
  initial: { scaleX: 0 },
  animate: {
    scaleX: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    scaleX: 0,
    transition: { duration: duration.fast },
  },
};

// ─── Counter (for number count-up) ──────────────────────────────────────────

export const counterVariant: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: easeExpoOut },
  },
};

export const counterStagger: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

// ─── Timeline Draw ───────────────────────────────────────────────────────────

export const timelineDraw: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 1.5, ease: "easeInOut" },
  },
};

// ─── List Item Reveal ────────────────────────────────────────────────────────

export const listItemReveal: Variants = {
  initial: { opacity: 0, x: -12 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    x: 12,
    transition: { duration: duration.fast },
  },
};

// ─── Badge / Pill Pop ────────────────────────────────────────────────────────

export const badgePop: Variants = {
  initial: { opacity: 0, scale: 0.5 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 400, damping: 15 },
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    transition: { duration: duration.fast },
  },
};

// ─── Image Reveal ────────────────────────────────────────────────────────────

export const imageReveal: Variants = {
  initial: { opacity: 0, scale: 1.05 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.slow, ease: easeExpoOut },
  },
};

// ─── Skeleton Shimmer ────────────────────────────────────────────────────────

export const skeletonShimmer: Variants = {
  initial: { x: "-100%" },
  animate: {
    x: "100%",
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      duration: 1.5,
      ease: "linear",
    },
  },
};

// ─── Toast / Notification ──────────────────────────────────────────────────

export const toastSlide: Variants = {
  initial: { opacity: 0, y: 50, scale: 0.95 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.95,
    transition: { duration: duration.fast },
  },
};

// ─── Tab Indicator (shared layout) ───────────────────────────────────────────

export const tabIndicator: Variants = {
  initial: { opacity: 0, scaleX: 0 },
  animate: {
    opacity: 1,
    scaleX: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scaleX: 0,
    transition: { duration: duration.fast },
  },
};

// ─── Hero Text Reveal ────────────────────────────────────────────────────────

export const heroTextReveal: Variants = {
  initial: { opacity: 0, y: 30 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.dramatic, ease: easeExpoOut },
  },
};

export const heroStagger: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

// ─── Scroll-triggered Reveal ─────────────────────────────────────────────────

export const scrollReveal: Variants = {
  initial: { opacity: 0, y: 24 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
};

export const scrollRevealLeft: Variants = {
  initial: { opacity: 0, x: -30 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
};

export const scrollRevealRight: Variants = {
  initial: { opacity: 0, x: 30 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
};

export const scrollRevealScale: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.premium, ease: easeExpoOut },
  },
};

// ─── Loading States ──────────────────────────────────────────────────────────

export const loadingPulse: Variants = {
  initial: { opacity: 0.4 },
  animate: {
    opacity: 1,
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      repeatType: "reverse",
      duration: 1.2,
    },
  },
};

export const loadingSpin: Variants = {
  initial: { rotate: 0 },
  animate: {
    rotate: 360,
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      duration: 1,
      ease: "linear",
    },
  },
};

// ─── Hover Lift (for buttons, links) ─────────────────────────────────────────

export const hoverLift: Variants = {
  initial: { y: 0 },
  hover: {
    y: -2,
    transition: spring,
  },
  tap: {
    y: 0,
    transition: { duration: duration.instant },
  },
};

// ─── Icon Rotation ───────────────────────────────────────────────────────────

export const iconRotate: Variants = {
  initial: { rotate: 0 },
  hover: {
    rotate: 15,
    transition: spring,
  },
};

export const iconRotateFull: Variants = {
  initial: { rotate: 0 },
  hover: {
    rotate: 360,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
};

// ─── Dropdown / Menu ─────────────────────────────────────────────────────────

export const dropdownMenu: Variants = {
  initial: { opacity: 0, y: -8, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: duration.fast, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.96,
    transition: { duration: duration.instant },
  },
};

// ─── Modal / Dialog ──────────────────────────────────────────────────────────

export const modalContent: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 20,
    transition: { duration: duration.fast },
  },
};

// ─── KPI Card Specific ───────────────────────────────────────────────────────

export const kpiCard: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.97 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  hover: {
    y: -4,
    boxShadow: "0 12px 40px -10px rgba(10,31,68,0.18)",
    transition: spring,
  },
};

export const kpiNumber: Variants = {
  initial: { opacity: 0, scale: 0.8 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 20, delay: 0.2 },
  },
};

// ─── Table Row ───────────────────────────────────────────────────────────────

export const tableRow: Variants = {
  initial: { opacity: 0, x: -8 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.fast, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    x: 8,
    transition: { duration: duration.instant },
  },
};

// ─── Kanban Card ───────────────────────────────────────────────────────────────

export const kanbanCard: Variants = {
  initial: { opacity: 0, y: 8, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: duration.normal, ease: easeExpoOut },
  },
  hover: {
    y: -2,
    boxShadow: "0 8px 24px rgba(10,31,68,0.12)",
    transition: spring,
  },
  drag: {
    scale: 1.02,
    boxShadow: "0 20px 40px rgba(10,31,68,0.2)",
    transition: springStiff,
  },
};

// ─── Property Card ───────────────────────────────────────────────────────────

export const propertyCard: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  hover: {
    y: -6,
    transition: springGentle,
  },
};

// ─── Requirement Card ────────────────────────────────────────────────────────

export const requirementCard: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  hover: {
    scale: 1.01,
    boxShadow: "0 8px 30px rgba(10,31,68,0.1)",
    transition: spring,
  },
};

// ─── Activity Feed Item ────────────────────────────────────────────────────────

export const activityItem: Variants = {
  initial: { opacity: 0, x: -12 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
};

// ─── Empty State ───────────────────────────────────────────────────────────────

export const emptyState: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
};

// ─── Error State ─────────────────────────────────────────────────────────────

export const errorShake: Variants = {
  initial: { x: 0 },
  animate: {
    x: [0, -8, 8, -8, 8, 0],
    transition: { duration: 0.5 },
  },
};

// ─── Progress Bar ────────────────────────────────────────────────────────────

export const progressFill: Variants = {
  initial: { scaleX: 0 },
  animate: {
    scaleX: 1,
    transition: { duration: duration.dramatic, ease: easeExpoOut },
  },
};

// ─── Search Input Focus ──────────────────────────────────────────────────────

export const searchFocus: Variants = {
  initial: { width: "100%" },
  focus: {
    width: "120%",
    transition: spring,
  },
};

// ─── Sidebar Collapse ────────────────────────────────────────────────────────

export const sidebarCollapse: Variants = {
  initial: { width: 256 },
  animate: {
    width: 72,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: {
    width: 256,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
};

// ─── Chart Entry ─────────────────────────────────────────────────────────────

export const chartEntry: Variants = {
  initial: { opacity: 0, scaleY: 0 },
  animate: {
    opacity: 1,
    scaleY: 1,
    transition: { duration: duration.slow, ease: easeExpoOut },
  },
};

// ─── Tooltip ───────────────────────────────────────────────────────────────────

export const tooltip: Variants = {
  initial: { opacity: 0, y: 4, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: duration.fast, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.96,
    transition: { duration: duration.instant },
  },
};

// ─── Command Palette ─────────────────────────────────────────────────────────

export const commandPalette: Variants = {
  initial: { opacity: 0, scale: 0.97, y: -10 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: duration.smooth, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: -10,
    transition: { duration: duration.fast },
  },
};

// ─── Notification Badge ────────────────────────────────────────────────────────

export const notificationBadge: Variants = {
  initial: { scale: 0 },
  animate: {
    scale: 1,
    transition: { type: "spring", stiffness: 500, damping: 15 },
  },
  exit: {
    scale: 0,
    transition: { duration: duration.fast },
  },
};

// ─── Filter Chip ───────────────────────────────────────────────────────────────

export const filterChip: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.fast, ease: easeExpoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: duration.instant },
  },
};

// ─── Status Badge ──────────────────────────────────────────────────────────────

export const statusBadge: Variants = {
  initial: { opacity: 0, scale: 0.8 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 400, damping: 20 },
  },
};

// ─── Avatar Stack ──────────────────────────────────────────────────────────────

export const avatarStack: Variants = {
  initial: { opacity: 0, x: -8 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: duration.fast, ease: easeExpoOut },
  },
};

// ─── Scroll Indicator ──────────────────────────────────────────────────────────

export const scrollIndicator: Variants = {
  initial: { opacity: 0, y: -10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      repeatType: "reverse",
      duration: 1.5,
      ease: "easeInOut",
    },
  },
};

// ─── Parallax Layer ────────────────────────────────────────────────────────────

export const parallaxLayer = (speed = 0.5) => ({
  initial: { y: 0 },
  animate: (scrollY: number) => ({
    y: scrollY * speed,
    transition: { duration: 0, ease: "linear" },
  }),
});

// ─── Ken Burns Effect ────────────────────────────────────────────────────────

export const kenBurns: Variants = {
  initial: { scale: 1 },
  animate: {
    scale: 1.08,
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      repeatType: "reverse",
      duration: 20,
      ease: "easeInOut",
    },
  },
};

// ─── Float Animation ─────────────────────────────────────────────────────────

export const float: Variants = {
  initial: { y: 0 },
  animate: {
    y: [-6, 6, -6],
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      duration: 4,
      ease: "easeInOut",
    },
  },
};

// ─── Glow Pulse ────────────────────────────────────────────────────────────────

export const glowPulse: Variants = {
  initial: {
    boxShadow: "0 0 20px rgba(201,169,97,0.15)",
  },
  animate: {
    boxShadow: [
      "0 0 20px rgba(201,169,97,0.15)",
      "0 0 40px rgba(201,169,97,0.30)",
      "0 0 20px rgba(201,169,97,0.15)",
    ],
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      duration: 2,
      ease: "easeInOut",
    },
  },
};

// ─── Reorder / Layout Animation ────────────────────────────────────────────────

export const layoutReorder: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 350, damping: 25 },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: duration.fast },
  },
};

// ─── Viewport Animation Helper ─────────────────────────────────────────────────

export const viewportOnce = {
  once: true,
  margin: "-80px",
};

export const viewportAlways = {
  margin: "-40px",
};

// ─── Reduced Motion Wrapper ──────────────────────────────────────────────────

export const withReducedMotion = (variants: Variants): Variants => {
  const baseAnimate =
    typeof variants.animate === "object" && variants.animate !== null
      ? (variants.animate as Record<string, unknown>)
      : {};
  const baseTransition =
    typeof baseAnimate.transition === "object" &&
    baseAnimate.transition !== null
      ? (baseAnimate.transition as Record<string, unknown>)
      : {};
  return {
    ...variants,
    animate: {
      ...baseAnimate,
      transition: {
        ...baseTransition,
        duration: 0.01,
      },
    },
  };
};
