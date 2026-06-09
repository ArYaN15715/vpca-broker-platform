// ─── Shared / Primitives ────────────────────────────────────────────────────

export type PropertyType =
  | "Apartment"
  | "Villa"
  | "Office"
  | "Shop"
  | "Plot"
  | "Bungalow";
export type TransactionType = "Buy" | "Rent";
export type PropertyStatus =
  | "Active"
  | "Pending"
  | "Sold"
  | "Draft"
  | "Archived";
export type LeadStatus = "Hot" | "Warm" | "Cold" | "Follow Up" | "Closed";
export type LeadSource =
  | "Website"
  | "Referral"
  | "Walk-in"
  | "Social Media"
  | "OLX"
  | "99acres";
export type DealStage =
  | "Lead"
  | "Interested"
  | "Site Visit"
  | "Negotiation"
  | "Token Paid"
  | "Closed";
export type VisitStatus = "Scheduled" | "Confirmed" | "Completed" | "Cancelled";
export type DocumentType = "PDF" | "JPG" | "PNG" | "DOCX" | "XLSX";
export type DocumentFolder =
  | "Agreements"
  | "Brochures"
  | "Property Images"
  | "Ownership Docs";
export type MemberType = "Founding" | "Executive Committee" | "General";
export type BrokerStatus = "Active" | "Suspended" | "Pending";
export type ActivityType =
  | "inquiry"
  | "property_approved"
  | "visit_scheduled"
  | "requirement_posted"
  | "deal_updated"
  | "lead_added"
  | "client_added"
  | "message_received";

// ─── Property ───────────────────────────────────────────────────────────────

export interface PropertyLocation {
  area: string;
  city: string;
  pincode: string;
  lat?: number;
  lng?: number;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  transaction: TransactionType;
  status: PropertyStatus;
  price: number;
  area: number; // sq ft
  bedrooms?: number;
  bathrooms?: number;
  location: PropertyLocation;
  images: string[];
  views: number;
  inquiries: number;
  favorites: number;
  lastActivity: string; // ISO date
  postedBy: string; // broker id
  createdAt: string;
  updatedAt: string;
}

// ─── Lead ────────────────────────────────────────────────────────────────────

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  propertyInterest: string;
  propertyType: PropertyType;
  status: LeadStatus;
  source: LeadSource;
  budget: number;
  location: string;
  lastContact: string; // ISO date
  assignedTo?: string; // broker id
  notes?: string;
  createdAt: string;
}

// ─── Client ──────────────────────────────────────────────────────────────────

export interface ClientPreferences {
  propertyTypes: PropertyType[];
  locations: string[];
  budget: { min: number; max: number };
  bedrooms?: number;
  transaction: TransactionType;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar?: string;
  status: "Active" | "Inactive" | "Converted";
  preferences: ClientPreferences;
  propertiesShown: string[]; // property ids
  lastContact: string; // ISO date
  notes: string;
  assignedTo: string; // broker id
  createdAt: string;
}

// ─── Deal ────────────────────────────────────────────────────────────────────

export interface Deal {
  id: string;
  clientId: string;
  clientName: string;
  clientAvatar?: string;
  propertyId: string;
  propertyName: string;
  propertyPrice: number;
  stage: DealStage;
  daysInStage: number;
  tags: string[];
  assignedTo: string; // broker id
  createdAt: string;
  updatedAt: string;
}

// ─── Visit ───────────────────────────────────────────────────────────────────

export interface Visit {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  scheduledAt: string; // ISO datetime
  status: VisitStatus;
  notes?: string;
  assignedBroker: string;
  createdAt: string;
}

// ─── Conversation / Message ──────────────────────────────────────────────────

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string; // ISO
  isOwn: boolean;
  attachmentUrl?: string;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  lastMessage: string;
  lastMessageTime: string; // ISO
  unreadCount: number;
  messages: Message[];
}

// ─── Document ────────────────────────────────────────────────────────────────

export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  folder: DocumentFolder;
  size: number; // bytes
  url: string;
  uploadedBy: string; // broker id
  relatedProperty?: string; // property id
  createdAt: string;
}

// ─── Member ──────────────────────────────────────────────────────────────────

export interface Member {
  id: string;
  name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;
  avatar?: string;
  memberType: MemberType;
  specializations: string[];
  yearsExperience: number;
  location: string;
  joinedAt: string;
  socialLinks?: { instagram?: string; linkedin?: string; facebook?: string };
}

// ─── Event ───────────────────────────────────────────────────────────────────

export interface Event {
  id: string;
  title: string;
  description: string;
  category:
    | "Meeting"
    | "Celebration"
    | "Social Work"
    | "Business Event"
    | "Training";
  status: "Upcoming" | "Past";
  date: string; // ISO date
  time: string;
  venue: string;
  image?: string;
  registrations: number;
  maxCapacity: number;
  organizer: string;
}

// ─── Broker ──────────────────────────────────────────────────────────────────

export interface Broker {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  status: BrokerStatus;
  memberSince: string; // ISO date
  listingsCount: number;
  dealsCount: number;
  specializations: string[];
  location: string;
}

// ─── Buyer Requirement ───────────────────────────────────────────────────────

export interface BuyerRequirement {
  id: string;
  buyerInitials: string;
  budget: { min: number; max: number };
  location: string[];
  propertyType: PropertyType;
  bhk: string;
  transaction: TransactionType;
  notes: string;
  postedBy: string; // broker name
  postedById: string;
  isVerified: boolean;
  createdAt: string;
}

// ─── Activity Feed ───────────────────────────────────────────────────────────

export interface ActivityFeedItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  entityId: string;
  entityName: string;
  actorName: string;
  actorAvatar?: string;
  timestamp: string; // ISO
  metadata?: Record<string, string | number>;
}

// ─── KPI / Dashboard ────────────────────────────────────────────────────────

export interface SparklinePoint {
  value: number;
  label?: string;
}

export interface KPI {
  id: string;
  label: string;
  value: string | number;
  trend: number; // percentage, can be negative
  trendDirection: "up" | "down" | "neutral";
  sparkline: SparklinePoint[];
  accentColor: string;
  prefix?: string;
  suffix?: string;
}

export interface DashboardKPIs {
  newLeads: KPI;
  activeListings: KPI;
  siteVisitsToday: KPI;
  dealsInProgress: KPI;
  revenuePotential: KPI;
}

// ─── Analytics ──────────────────────────────────────────────────────────────

export interface AnalyticsDataPoint {
  month: string;
  listings: number;
  leads: number;
  conversions: number;
  revenue: number;
}

export interface AnalyticsData {
  period: string;
  kpis: {
    totalListings: number;
    totalLeads: number;
    conversionRate: number;
    avgDealValue: number;
  };
  listingsOverTime: AnalyticsDataPoint[];
  topProperties: { name: string; inquiries: number; views: number }[];
  topLocations: { location: string; count: number }[];
  conversionFunnel: { stage: string; count: number }[];
}

// ─── Notification ────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: "lead" | "property" | "deal" | "visit" | "message" | "system";
  title: string;
  description: string;
  isRead: boolean;
  timestamp: string; // ISO
  actionUrl?: string;
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  designation: string;
  company: string;
  bio: string;
  specializations: string[];
  yearsExperience: number;
  location: string;
  memberSince: string;
  subscriptionPlan: "Basic" | "Pro" | "Premium";
  subscriptionRenewal: string; // ISO date
  socialLinks: { instagram?: string; linkedin?: string; facebook?: string };
  notificationPreferences: {
    newLeads: boolean;
    dealUpdates: boolean;
    visitReminders: boolean;
    messages: boolean;
  };
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface AdminKPIs {
  totalBrokers: number;
  totalListings: number;
  totalLeads: number;
  totalVisits: number;
  activeDeals: number;
  pendingApprovals: number;
  memberGrowth: { month: string; count: number }[];
}
