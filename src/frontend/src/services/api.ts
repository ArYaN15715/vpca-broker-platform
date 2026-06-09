/**
 * 🔌 BACKEND HOOKS — All data functions live here.
 * Replace mock implementations with actual API calls.
 * Find all integration points with: Ctrl+F "BACKEND HOOK"
 */

import type {
  ActivityFeedItem,
  AdminKPIs,
  AnalyticsData,
  Broker,
  BuyerRequirement,
  Client,
  Conversation,
  DashboardKPIs,
  Deal,
  DealStage,
  Document,
  Event,
  Lead,
  Member,
  Message,
  Profile,
  Property,
  Visit,
} from "@/types";

import activityData from "@/data/mock/activity.json";
import brokersData from "@/data/mock/brokers.json";
import clientsData from "@/data/mock/clients.json";
import conversationsData from "@/data/mock/conversations.json";
import dealsData from "@/data/mock/deals.json";
import documentsData from "@/data/mock/documents.json";
import eventsData from "@/data/mock/events.json";
import leadsData from "@/data/mock/leads.json";
import membersData from "@/data/mock/members.json";
import propertiesData from "@/data/mock/properties.json";
import requirementsData from "@/data/mock/requirements.json";
import visitsData from "@/data/mock/visits.json";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const delay = (ms = 600) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// ─── Public Site ────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/inquiries */
export async function submitInquiry(data: {
  name: string;
  phone: string;
  email: string;
  message: string;
}) {
  await delay();
  console.log("Inquiry submitted:", data);
  return { success: true, id: `inq-${Date.now()}` };
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/contact */
export async function submitContact(data: {
  name: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
}) {
  await delay();
  console.log("Contact submitted:", data);
  return { success: true };
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/events */
export async function getEvents(
  filter?: "Upcoming" | "Past",
): Promise<Event[]> {
  await delay();
  const all = eventsData as Event[];
  if (!filter) return all;
  return all.filter((e) => e.status === filter);
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/members */
export async function getMembers(filters?: {
  memberType?: string;
  search?: string;
}): Promise<Member[]> {
  await delay();
  let results = membersData as Member[];
  if (filters?.memberType) {
    results = results.filter((m) => m.memberType === filters.memberType);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.company.toLowerCase().includes(q),
    );
  }
  return results;
}

// ─── Auth ──────────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/auth/login */
export async function loginBroker(credentials: {
  identifier: string;
  password: string;
}) {
  await delay();
  console.log("Login attempt:", credentials.identifier);
  return {
    success: true,
    token: "mock-jwt-token",
    broker: brokersData[0] as Broker,
  };
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/auth/register */
export async function registerBroker(data: Record<string, unknown>) {
  await delay(900);
  console.log("Registration data:", data);
  return { success: true, id: `broker-${Date.now()}` };
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/auth/send-otp */
export async function sendOTP(phone: string) {
  await delay(400);
  console.log("OTP sent to:", phone);
  return { success: true, expiresIn: 120 };
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/auth/verify-otp */
export async function verifyOTP(phone: string, otp: string) {
  await delay(400);
  console.log("OTP verified for:", phone, otp);
  return { success: true, verified: true };
}

// ─── Dashboard ──────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/dashboard/kpis */
export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  await delay();
  return {
    newLeads: {
      id: "new-leads",
      label: "New Leads",
      value: 27,
      trend: 12,
      trendDirection: "up",
      accentColor: "#00875A",
      sparkline: [10, 14, 9, 17, 22, 19, 27].map((v) => ({ value: v })),
    },
    activeListings: {
      id: "active-listings",
      label: "Active Listings",
      value: 53,
      trend: 5,
      trendDirection: "up",
      accentColor: "#0A1F44",
      sparkline: [44, 46, 49, 51, 50, 52, 53].map((v) => ({ value: v })),
    },
    siteVisitsToday: {
      id: "site-visits",
      label: "Site Visits Today",
      value: 4,
      trend: -25,
      trendDirection: "down",
      accentColor: "#C9A961",
      sparkline: [3, 6, 5, 8, 4, 7, 4].map((v) => ({ value: v })),
    },
    dealsInProgress: {
      id: "deals-in-progress",
      label: "Deals in Progress",
      value: 8,
      trend: 14,
      trendDirection: "up",
      accentColor: "#7C3AED",
      sparkline: [5, 5, 6, 7, 7, 8, 8].map((v) => ({ value: v })),
    },
    revenuePotential: {
      id: "revenue-potential",
      label: "Revenue Potential",
      value: "3.2",
      trend: 22,
      trendDirection: "up",
      accentColor: "#0A1F44",
      prefix: "₹",
      suffix: "Cr",
      sparkline: [1.8, 2.0, 2.2, 2.5, 2.8, 3.0, 3.2].map((v) => ({ value: v })),
    },
  };
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/leads?status=Hot,Warm */
export async function getHotLeads(): Promise<Lead[]> {
  await delay();
  const leads = leadsData as Lead[];
  return leads.filter(
    (l) =>
      l.status === "Hot" || l.status === "Warm" || l.status === "Follow Up",
  );
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/properties?top=true */
export async function getTopProperties(): Promise<Property[]> {
  await delay();
  return (propertiesData as Property[]).slice(0, 4);
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/visits?upcoming=true */
export async function getUpcomingVisits(): Promise<Visit[]> {
  await delay();
  return (visitsData as Visit[]).filter(
    (v) => v.status === "Scheduled" || v.status === "Confirmed",
  );
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/requirements */
export async function getBuyerRequirements(): Promise<BuyerRequirement[]> {
  await delay();
  return requirementsData as BuyerRequirement[];
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/activity */
export async function getActivityFeed(page = 1): Promise<ActivityFeedItem[]> {
  await delay();
  const pageSize = 5;
  const start = (page - 1) * pageSize;
  return (activityData as ActivityFeedItem[]).slice(start, start + pageSize);
}

// ─── Properties ────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/properties */
export async function getProperties(filters?: {
  type?: string;
  transaction?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
}): Promise<Property[]> {
  await delay();
  let results = propertiesData as Property[];
  if (filters?.type) results = results.filter((p) => p.type === filters.type);
  if (filters?.transaction)
    results = results.filter((p) => p.transaction === filters.transaction);
  if (filters?.status)
    results = results.filter((p) => p.status === filters.status);
  if (filters?.location) {
    const q = filters.location.toLowerCase();
    results = results.filter((p) => p.location.area.toLowerCase().includes(q));
  }
  return results;
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/properties */
export async function createProperty(
  data: Partial<Property>,
): Promise<Property> {
  await delay();
  return {
    ...data,
    id: `prop-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as Property;
}

/** 🔌 BACKEND HOOK: Replace with actual API — PATCH /api/properties/:id */
export async function updateProperty(
  id: string,
  data: Partial<Property>,
): Promise<Property> {
  await delay();
  const found = (propertiesData as Property[]).find((p) => p.id === id);
  return { ...found, ...data, updatedAt: new Date().toISOString() } as Property;
}

/** 🔌 BACKEND HOOK: Replace with actual API — DELETE /api/properties/:id */
export async function deleteProperty(
  id: string,
): Promise<{ success: boolean }> {
  await delay();
  console.log("Deleted property:", id);
  return { success: true };
}

// ─── Leads ─────────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/leads */
export async function getLeads(filters?: {
  status?: string;
  source?: string;
  search?: string;
}): Promise<Lead[]> {
  await delay();
  let results = leadsData as Lead[];
  if (filters?.status)
    results = results.filter((l) => l.status === filters.status);
  if (filters?.source)
    results = results.filter((l) => l.source === filters.source);
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (l) => l.name.toLowerCase().includes(q) || l.phone.includes(q),
    );
  }
  return results;
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/leads/:id/convert */
export async function convertLeadToDeal(leadId: string): Promise<Deal> {
  await delay();
  console.log("Converting lead to deal:", leadId);
  const lead = (leadsData as Lead[]).find((l) => l.id === leadId);
  return {
    id: `deal-${Date.now()}`,
    clientId: leadId,
    clientName: lead?.name ?? "Unknown",
    propertyId: "prop-001",
    propertyName: lead?.propertyInterest ?? "TBD",
    propertyPrice: lead?.budget ?? 0,
    stage: "Lead",
    daysInStage: 0,
    tags: ["Converted"],
    assignedTo: lead?.assignedTo ?? "broker-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ─── Clients ───────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/clients */
export async function getClients(filters?: {
  status?: string;
  search?: string;
}): Promise<Client[]> {
  await delay();
  let results = clientsData as Client[];
  if (filters?.status)
    results = results.filter((c) => c.status === filters.status);
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q),
    );
  }
  return results;
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/clients/:id */
export async function getClientDetail(id: string): Promise<Client | null> {
  await delay();
  return (clientsData as Client[]).find((c) => c.id === id) ?? null;
}

// ─── Deals ─────────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/deals */
export async function getDeals(): Promise<Deal[]> {
  await delay();
  return dealsData as Deal[];
}

/** 🔌 BACKEND HOOK: Replace with actual API — PATCH /api/deals/:id/stage */
export async function updateDealStage(
  dealId: string,
  newStage: DealStage,
): Promise<Deal> {
  await delay(300);
  const deal = (dealsData as Deal[]).find((d) => d.id === dealId);
  return { ...deal!, stage: newStage, updatedAt: new Date().toISOString() };
}

// ─── Visits ───────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/visits */
export async function getVisits(filters?: { status?: string }): Promise<
  Visit[]
> {
  await delay();
  let results = visitsData as Visit[];
  if (filters?.status)
    results = results.filter((v) => v.status === filters.status);
  return results;
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/visits */
export async function scheduleVisit(data: Partial<Visit>): Promise<Visit> {
  await delay();
  return {
    ...data,
    id: `visit-${Date.now()}`,
    status: "Scheduled",
    createdAt: new Date().toISOString(),
  } as Visit;
}

// ─── Messages ──────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/conversations */
export async function getConversations(): Promise<Conversation[]> {
  await delay();
  return conversationsData as Conversation[];
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/conversations/:id/messages */
export async function sendMessage(
  _conversationId: string,
  content: string,
): Promise<Message> {
  await delay(300);
  return {
    id: `msg-${Date.now()}`,
    senderId: "broker-001",
    senderName: "You",
    content,
    timestamp: new Date().toISOString(),
    isOwn: true,
  };
}

// ─── Documents ─────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/documents */
export async function getDocuments(folder?: string): Promise<Document[]> {
  await delay();
  let results = documentsData as Document[];
  if (folder) results = results.filter((d) => d.folder === folder);
  return results;
}

/** 🔌 BACKEND HOOK: Replace with actual API — POST /api/documents */
export async function uploadDocument(
  file: File,
  folder: string,
  propertyId?: string,
): Promise<Document> {
  await delay(1200);
  return {
    id: `doc-${Date.now()}`,
    name: file.name,
    type:
      (file.name.split(".").pop()?.toUpperCase() as Document["type"]) ?? "PDF",
    folder: folder as Document["folder"],
    size: file.size,
    url: URL.createObjectURL(file),
    uploadedBy: "broker-001",
    relatedProperty: propertyId,
    createdAt: new Date().toISOString(),
  };
}

// ─── Analytics ────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/analytics */
export async function getAnalytics(dateRange?: {
  from: string;
  to: string;
}): Promise<AnalyticsData> {
  await delay();
  console.log("Analytics range:", dateRange);
  return {
    period: dateRange ? `${dateRange.from} – ${dateRange.to}` : "Last 7 Months",
    kpis: {
      totalListings: 53,
      totalLeads: 127,
      conversionRate: 18.5,
      avgDealValue: 8200000,
    },
    listingsOverTime: [
      {
        month: "Dec",
        listings: 38,
        leads: 82,
        conversions: 14,
        revenue: 42000000,
      },
      {
        month: "Jan",
        listings: 41,
        leads: 91,
        conversions: 16,
        revenue: 48000000,
      },
      {
        month: "Feb",
        listings: 44,
        leads: 98,
        conversions: 15,
        revenue: 52000000,
      },
      {
        month: "Mar",
        listings: 47,
        leads: 108,
        conversions: 19,
        revenue: 61000000,
      },
      {
        month: "Apr",
        listings: 49,
        leads: 112,
        conversions: 21,
        revenue: 68000000,
      },
      {
        month: "May",
        listings: 51,
        leads: 119,
        conversions: 23,
        revenue: 74000000,
      },
      {
        month: "Jun",
        listings: 53,
        leads: 127,
        conversions: 18,
        revenue: 80000000,
      },
    ],
    topProperties: [
      { name: "Manjalpur Shop", inquiries: 28, views: 310 },
      { name: "Alkapuri Apt", inquiries: 18, views: 245 },
      { name: "Race Course Office", inquiries: 14, views: 89 },
      { name: "Gotri Villa", inquiries: 9, views: 132 },
    ],
    topLocations: [
      { location: "Alkapuri", count: 21 },
      { location: "Gotri", count: 18 },
      { location: "Manjalpur", count: 14 },
      { location: "Race Course", count: 9 },
      { location: "Vasna", count: 7 },
    ],
    conversionFunnel: [
      { stage: "Leads", count: 127 },
      { stage: "Interested", count: 84 },
      { stage: "Site Visit", count: 51 },
      { stage: "Negotiation", count: 31 },
      { stage: "Closed", count: 23 },
    ],
  };
}

// ─── Profile ───────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/profile */
export async function getProfile(): Promise<Profile> {
  await delay();
  return {
    id: "broker-001",
    name: "Deepak Sharma",
    email: "deepak.sharma@vpcabrokers.in",
    phone: "9824400001",
    designation: "Senior Broker",
    company: "Sharma Properties",
    bio: "15+ years of experience in Vadodara real estate. Specializing in residential and commercial properties across Alkapuri, Gotri, and Race Course areas.",
    specializations: ["Residential", "Commercial", "Luxury"],
    yearsExperience: 15,
    location: "Alkapuri, Vadodara",
    memberSince: "2015-04-10T00:00:00Z",
    subscriptionPlan: "Pro",
    subscriptionRenewal: "2027-04-10T00:00:00Z",
    socialLinks: { linkedin: "https://linkedin.com" },
    notificationPreferences: {
      newLeads: true,
      dealUpdates: true,
      visitReminders: true,
      messages: true,
    },
  };
}

/** 🔌 BACKEND HOOK: Replace with actual API — PATCH /api/profile */
export async function updateProfile(data: Partial<Profile>): Promise<Profile> {
  await delay();
  const current = await getProfile();
  return { ...current, ...data };
}

// ─── Admin ────────────────────────────────────────────────────────────────────

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/admin/kpis */
export async function getAdminKPIs(): Promise<AdminKPIs> {
  await delay();
  return {
    totalBrokers: 127,
    totalListings: 534,
    totalLeads: 2841,
    totalVisits: 389,
    activeDeals: 76,
    pendingApprovals: 12,
    memberGrowth: [
      { month: "Jan", count: 98 },
      { month: "Feb", count: 103 },
      { month: "Mar", count: 109 },
      { month: "Apr", count: 116 },
      { month: "May", count: 121 },
      { month: "Jun", count: 127 },
    ],
  };
}

/** 🔌 BACKEND HOOK: Replace with actual API — GET /api/admin/brokers */
export async function getBrokers(filters?: { status?: string }): Promise<
  Broker[]
> {
  await delay();
  let results = brokersData as Broker[];
  if (filters?.status)
    results = results.filter((b) => b.status === filters.status);
  return results;
}
