export { MembersPage } from "./public/MembersPage";
export { MemberProfilesPage } from "./public/MemberProfilesPage";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
// Stub page components — real implementations come in later tasks
import { PublicLayout } from "@/components/public/PublicLayout";

export function HomePage() {
  return (
    <PublicLayout>
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1
            className="text-4xl font-display font-extrabold"
            style={{ color: "#0A1F44" }}
          >
            VPCA
          </h1>
          <p className="text-muted-foreground text-lg">
            Vadodara Property Brokers Association
          </p>
          <p className="text-sm text-muted-foreground">
            Public Home Page — full implementation coming
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

const StubPublicPage = ({ name }: { name: string }) => (
  <PublicLayout>
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        <h2
          className="text-2xl font-display font-bold"
          style={{ color: "#0A1F44" }}
        >
          {name}
        </h2>
        <p className="text-muted-foreground mt-2">
          Full implementation coming in next tasks
        </p>
      </div>
    </div>
  </PublicLayout>
);

const StubDashPage = ({ name }: { name: string }) => (
  <DashboardLayout>
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        <h2
          className="text-2xl font-display font-bold"
          style={{ color: "#0A1F44" }}
        >
          {name}
        </h2>
        <p className="text-muted-foreground mt-2">
          Dashboard — full implementation coming
        </p>
      </div>
    </div>
  </DashboardLayout>
);

const StubAdminPage = ({ name }: { name: string }) => (
  <DashboardLayout>
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        <span className="inline-block px-2 py-1 text-xs font-bold rounded-full text-white bg-red-500 mb-3">
          ADMIN
        </span>
        <h2
          className="text-2xl font-display font-bold"
          style={{ color: "#0A1F44" }}
        >
          {name}
        </h2>
        <p className="text-muted-foreground mt-2">
          Admin area — full implementation coming
        </p>
      </div>
    </div>
  </DashboardLayout>
);

const StubAuthPage = ({ name }: { name: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center">
      <h2
        className="text-2xl font-display font-bold"
        style={{ color: "#0A1F44" }}
      >
        {name}
      </h2>
      <p className="text-muted-foreground mt-2">
        Auth page — full implementation coming
      </p>
    </div>
  </div>
);

export const AboutPage = () => <StubPublicPage name="About VPCA" />;
// MembersPage and MemberProfilesPage are re-exported above from real implementations
// EventsPage and GalleryPage are implemented in pages/public/
export const ContactPage = () => <StubPublicPage name="Contact" />;
export const LoginPage = () => <StubAuthPage name="Broker Login" />;
export const RegisterPage = () => <StubAuthPage name="Register" />;
export const DashboardPage = () => <StubDashPage name="Dashboard" />;
export const PropertiesPage = () => <StubDashPage name="Properties" />;
export const ClientsPage = () => <StubDashPage name="Clients" />;
export const DealsPage = () => <StubDashPage name="Deals Pipeline" />;
export const LeadsPage = () => <StubDashPage name="Leads" />;
export const AnalyticsPage = () => <StubDashPage name="Analytics" />;
export const VisitsPage = () => <StubDashPage name="Visits" />;
export const MessagesPage = () => <StubDashPage name="Messages" />;
export const DocumentsPage = () => <StubDashPage name="Documents" />;
export const ProfilePage = () => <StubDashPage name="My Profile" />;
export const RequirementsPage = () => <StubDashPage name="Requirements" />;
export const AdminPage = () => <StubAdminPage name="Admin Dashboard" />;
export const AdminBrokersPage = () => (
  <StubAdminPage name="Broker Management" />
);
