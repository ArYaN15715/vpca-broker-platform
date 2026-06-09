import { Toaster } from "@/components/ui/sonner";
import AdminBrokersPage from "@/pages/admin/AdminBrokersPage";
import AdminPage from "@/pages/admin/AdminPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import AnalyticsPage from "@/pages/dashboard/AnalyticsPage";
import ClientsPage from "@/pages/dashboard/ClientsPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { DealsPage } from "@/pages/dashboard/DealsPage";
import DocumentsPage from "@/pages/dashboard/DocumentsPage";
import LeadsPage from "@/pages/dashboard/LeadsPage";
import MessagesPage from "@/pages/dashboard/MessagesPage";
import ProfilePage from "@/pages/dashboard/ProfilePage";
import { PropertiesPage } from "@/pages/dashboard/PropertiesPage";
import RequirementsPage from "@/pages/dashboard/RequirementsPage";
import VisitsPage from "@/pages/dashboard/VisitsPage";
import { AboutPage } from "@/pages/public/AboutPage";
import { ContactPage } from "@/pages/public/ContactPage";
import { EventsPage } from "@/pages/public/EventsPage";
import { GalleryPage } from "@/pages/public/GalleryPage";
import { HomePage } from "@/pages/public/HomePage";
import { MemberProfilesPage } from "@/pages/public/MemberProfilesPage";
import { MembersPage } from "@/pages/public/MembersPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";

// ─── Router ────────────────────────────────────────────────────────────────

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage,
});
const membersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/members",
  component: MembersPage,
});
const memberProfilesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/member-profiles",
  component: MemberProfilesPage,
});
const eventsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/events",
  component: EventsPage,
});
const galleryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/gallery",
  component: GalleryPage,
});
const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/contact",
  component: ContactPage,
});
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});
const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  component: RegisterPage,
});

// Dashboard
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});
const propertiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/properties",
  component: PropertiesPage,
});
const clientsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/clients",
  component: ClientsPage,
});
const dealsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/deals",
  component: DealsPage,
});
const leadsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/leads",
  component: LeadsPage,
});
const analyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/analytics",
  component: AnalyticsPage,
});
const visitsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/visits",
  component: VisitsPage,
});
const messagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/messages",
  component: MessagesPage,
});
const documentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/documents",
  component: DocumentsPage,
});
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/profile",
  component: ProfilePage,
});
const requirementsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/requirements",
  component: RequirementsPage,
});

// Admin
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});
const adminBrokersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/brokers",
  component: AdminBrokersPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  aboutRoute,
  membersRoute,
  memberProfilesRoute,
  eventsRoute,
  galleryRoute,
  contactRoute,
  loginRoute,
  registerRoute,
  dashboardRoute,
  propertiesRoute,
  clientsRoute,
  dealsRoute,
  leadsRoute,
  analyticsRoute,
  visitsRoute,
  messagesRoute,
  documentsRoute,
  profileRoute,
  requirementsRoute,
  adminRoute,
  adminBrokersRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── Query Client ────────────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// ─── App ───────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      storageKey="vpca-theme"
    >
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster position="bottom-right" richColors />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
