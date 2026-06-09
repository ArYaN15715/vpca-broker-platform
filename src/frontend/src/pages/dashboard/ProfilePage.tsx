import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { getProfile, updateProfile } from "@/services/api";
import type { Profile } from "@/types";
import { format, parseISO } from "date-fns";
import {
  Camera,
  Check,
  CheckCircle2,
  Globe,
  Lock,
  Mail,
  MapPin,
  Phone,
  Shield,
  Smartphone,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/* ─── Premium Input Components ─── */

function PremiumInput({
  label,
  icon: Icon,
  value,
  onChange,
  type = "text",
  placeholder,
  dataOcid,
}: {
  label: string;
  icon?: React.ElementType;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  placeholder?: string;
  dataOcid?: string;
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value.length > 0;

  return (
    <div className="relative" data-ocid={dataOcid}>
      <Label
        className={`absolute left-11 transition-all duration-200 pointer-events-none ${
          focused || hasValue
            ? "-top-2 text-[10px] font-semibold text-[#C9A961] bg-card px-1 z-10"
            : "top-3 text-sm text-muted-foreground"
        }`}
      >
        {label}
      </Label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/60" />
        )}
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={focused ? placeholder : ""}
          className={`h-11 pl-10 pr-4 bg-muted/30 border-border/60 rounded-xl text-sm transition-all duration-200 ${
            focused
              ? "border-[#C9A961]/60 ring-2 ring-[#C9A961]/10 shadow-sm"
              : "hover:border-border"
          }`}
        />
      </div>
    </div>
  );
}

function PremiumTextarea({
  label,
  value,
  onChange,
  rows = 4,
  dataOcid,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  dataOcid?: string;
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value.length > 0;

  return (
    <div className="relative" data-ocid={dataOcid}>
      <Label
        className={`absolute left-4 transition-all duration-200 pointer-events-none ${
          focused || hasValue
            ? "-top-2 text-[10px] font-semibold text-[#C9A961] bg-card px-1 z-10"
            : "top-3 text-sm text-muted-foreground"
        }`}
      >
        {label}
      </Label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        rows={rows}
        className={`pt-3 px-4 bg-muted/30 border-border/60 rounded-xl text-sm transition-all duration-200 resize-none ${
          focused
            ? "border-[#C9A961]/60 ring-2 ring-[#C9A961]/10 shadow-sm"
            : "hover:border-border"
        }`}
      />
    </div>
  );
}

function PremiumToggle({
  label,
  description,
  checked,
  onChange,
  dataOcid,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  dataOcid?: string;
}) {
  return (
    <div
      className="flex items-center justify-between py-4 px-4 rounded-xl hover:bg-muted/30 transition-colors duration-200"
      data-ocid={dataOcid}
    >
      <div className="pr-4">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onChange}
        className="data-[state=checked]:bg-[#0A1F44]"
      />
    </div>
  );
}

/* ─── Save Indicator ─── */

function SaveIndicator({
  saving,
  saved,
}: {
  saving: boolean;
  saved: boolean;
}) {
  if (saving) {
    return (
      <span className="text-xs text-muted-foreground flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 border-2 border-[#C9A961]/30 border-t-[#C9A961] rounded-full animate-spin" />
        Saving…
      </span>
    );
  }
  if (saved) {
    return (
      <span className="text-xs text-emerald-600 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Saved
      </span>
    );
  }
  return null;
}

/* ─── Skeleton Loader ─── */

function ProfileSkeleton() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto" data-ocid="profile.loading_state">
        {/* Header skeleton */}
        <div className="bg-card border border-border rounded-2xl p-8 mb-6">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 rounded-full bg-muted animate-pulse" />
            <div className="space-y-2">
              <div className="w-40 h-5 bg-muted rounded animate-pulse" />
              <div className="w-56 h-4 bg-muted rounded animate-pulse" />
              <div className="w-32 h-3 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
        {/* Tabs skeleton */}
        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="w-28 h-9 bg-muted rounded-lg animate-pulse"
            />
          ))}
        </div>
        {/* Content skeleton */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="w-24 h-3 bg-muted rounded animate-pulse" />
              <div className="w-full h-10 bg-muted rounded-xl animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ─── Main Page ─── */

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("personal");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", new: "", confirm: "" });

  // Form states for each tab
  const [personalForm, setPersonalForm] = useState({
    name: "",
    phone: "",
    email: "",
    bio: "",
  });
  const [businessForm, setBusinessForm] = useState({
    company: "",
    rera: "",
    experience: "",
    address: "",
  });

  const tabsRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  const tabs = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "business", label: "Business", icon: Globe },
    { id: "subscription", label: "Subscription", icon: Sparkles },
    { id: "notifications", label: "Notifications", icon: Mail },
    { id: "security", label: "Security", icon: Shield },
  ];

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/profile
    getProfile().then((data) => {
      setProfile(data);
      setPersonalForm({
        name: data.name,
        phone: data.phone,
        email: data.email,
        bio: data.bio,
      });
      setBusinessForm({
        company: data.company,
        rera: "REA/V/001234",
        experience: String(data.yearsExperience),
        address: data.location,
      });
      setLoading(false);
    });
  }, []);

  // Animate tab indicator
  useEffect(() => {
    if (tabsRef.current) {
      const activeBtn = tabsRef.current.querySelector(
        `[data-tab="${activeTab}"]`,
      ) as HTMLElement;
      if (activeBtn) {
        setIndicatorStyle({
          left: activeBtn.offsetLeft,
          width: activeBtn.offsetWidth,
        });
      }
    }
  }, [activeTab]);

  async function handleSavePersonal() {
    if (!profile) return;
    setSaving(true);
    // 🔌 BACKEND HOOK: Replace with actual API — PATCH /api/profile
    const updated = await updateProfile({
      name: personalForm.name,
      phone: personalForm.phone,
      email: personalForm.email,
      bio: personalForm.bio,
    });
    setProfile(updated);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    toast.success("Personal info updated");
  }

  async function handleSaveBusiness() {
    if (!profile) return;
    setSaving(true);
    // 🔌 BACKEND HOOK: Replace with actual API — PATCH /api/profile
    const updated = await updateProfile({
      company: businessForm.company,
      yearsExperience: Number(businessForm.experience),
      location: businessForm.address,
    });
    setProfile(updated);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    toast.success("Business info updated");
  }

  async function handleNotificationToggle(
    key: keyof Profile["notificationPreferences"],
    val: boolean,
  ) {
    if (!profile) return;
    const updated = await updateProfile({
      notificationPreferences: {
        ...profile.notificationPreferences,
        [key]: val,
      },
    });
    setProfile(updated);
  }

  if (loading || !profile) {
    return <ProfileSkeleton />;
  }

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto pb-12" data-ocid="profile.page">
        {/* ─── Premium Avatar Header ─── */}
        <div className="relative bg-card border border-border rounded-2xl p-8 mb-8 overflow-hidden">
          {/* Ambient glow */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#C9A961]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-[#0A1F44]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex items-center gap-6">
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] flex items-center justify-center text-white text-xl font-bold font-display ring-4 ring-[#C9A961]/20">
                {initials}
              </div>
              <button
                type="button"
                className="absolute bottom-0 right-0 w-8 h-8 bg-[#C9A961] rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform duration-200"
                aria-label="Change avatar"
                data-ocid="profile.avatar_upload_button"
                onClick={() => toast.info("Avatar upload coming soon")}
              >
                <Camera className="w-4 h-4 text-white" />
              </button>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-card" />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
                {profile.name}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {profile.designation} · {profile.company}
              </p>
              <div className="flex items-center gap-4 mt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  {profile.location}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Sparkles className="w-3.5 h-3.5 text-[#C9A961]" />
                  Member since{" "}
                  {format(parseISO(profile.memberSince), "MMM yyyy")}
                </span>
              </div>
            </div>

            <div className="hidden sm:block text-right">
              <div className="text-3xl font-mono font-bold text-[#0A1F44]">
                {profile.yearsExperience}+
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">
                Years Exp.
              </div>
            </div>
          </div>
        </div>

        {/* ─── Animated Tab Navigation ─── */}
        <div className="relative mb-8" ref={tabsRef}>
          <div className="flex gap-1 p-1 bg-muted/50 rounded-xl border border-border/50">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  type="button"
                  key={tab.id}
                  data-tab={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${
                    isActive
                      ? "text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid={`profile.${tab.id}_tab`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
          {/* Sliding indicator */}
          <div
            className="absolute top-1 h-[calc(100%-8px)] bg-[#0A1F44] rounded-lg transition-all duration-300 ease-out"
            style={{
              left: indicatorStyle.left,
              width: indicatorStyle.width,
            }}
          />
        </div>

        {/* ─── Tab Content ─── */}
        <div className="relative">
          {/* Personal Info */}
          {activeTab === "personal" && (
            <div
              className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6"
              data-ocid="profile.personal_panel"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-foreground">
                    Personal Information
                  </h2>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Update your profile details
                  </p>
                </div>
                <SaveIndicator saving={saving} saved={saved} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <PremiumInput
                  label="Full Name"
                  icon={User}
                  value={personalForm.name}
                  onChange={(v) => setPersonalForm((f) => ({ ...f, name: v }))}
                  dataOcid="profile.name_input"
                />
                <PremiumInput
                  label="Phone Number"
                  icon={Phone}
                  value={personalForm.phone}
                  onChange={(v) => setPersonalForm((f) => ({ ...f, phone: v }))}
                  dataOcid="profile.phone_input"
                />
                <PremiumInput
                  label="Email Address"
                  icon={Mail}
                  type="email"
                  value={personalForm.email}
                  onChange={(v) => setPersonalForm((f) => ({ ...f, email: v }))}
                  dataOcid="profile.email_input"
                />
                <PremiumInput
                  label="Location"
                  icon={MapPin}
                  value={profile.location}
                  onChange={() => {}}
                  dataOcid="profile.location_input"
                />
              </div>

              <PremiumTextarea
                label="Bio"
                value={personalForm.bio}
                onChange={(v) => setPersonalForm((f) => ({ ...f, bio: v }))}
                rows={4}
                dataOcid="profile.bio_input"
              />

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleSavePersonal}
                  disabled={saving}
                  className="bg-[#0A1F44] hover:bg-[#142C5C] text-white h-11 px-6 rounded-xl font-medium transition-all duration-200 hover:shadow-lg hover:shadow-[#0A1F44]/20 active:scale-[0.98]"
                  data-ocid="profile.personal_save_button"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Save Changes
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Business */}
          {activeTab === "business" && (
            <div
              className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6"
              data-ocid="profile.business_panel"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-semibold text-foreground">
                    Business Details
                  </h2>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Your brokerage and professional info
                  </p>
                </div>
                <SaveIndicator saving={saving} saved={saved} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <PremiumInput
                  label="Brokerage Name"
                  icon={Globe}
                  value={businessForm.company}
                  onChange={(v) =>
                    setBusinessForm((f) => ({ ...f, company: v }))
                  }
                  dataOcid="profile.company_input"
                />
                <PremiumInput
                  label="RERA Number"
                  icon={Shield}
                  value={businessForm.rera}
                  onChange={(v) => setBusinessForm((f) => ({ ...f, rera: v }))}
                  dataOcid="profile.rera_input"
                />
                <PremiumInput
                  label="Years of Experience"
                  icon={Sparkles}
                  type="number"
                  value={businessForm.experience}
                  onChange={(v) =>
                    setBusinessForm((f) => ({ ...f, experience: v }))
                  }
                  dataOcid="profile.experience_input"
                />
                <PremiumInput
                  label="Office Address"
                  icon={MapPin}
                  value={businessForm.address}
                  onChange={(v) =>
                    setBusinessForm((f) => ({ ...f, address: v }))
                  }
                  dataOcid="profile.address_input"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-3 block">
                  Specializations
                </Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Residential",
                    "Commercial",
                    "Luxury",
                    "Industrial",
                    "Plots",
                    "Rental",
                  ].map((s) => (
                    <label
                      key={s}
                      className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border border-border/60 hover:border-[#C9A961]/40 hover:bg-[#C9A961]/5 transition-all duration-200"
                    >
                      <input
                        type="checkbox"
                        defaultChecked={profile.specializations.includes(s)}
                        className="rounded border-border/60 text-[#0A1F44] focus:ring-[#C9A961]/20"
                        data-ocid={`profile.spec_${s.toLowerCase()}_checkbox`}
                      />
                      <span className="text-sm text-foreground">{s}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleSaveBusiness}
                  disabled={saving}
                  className="bg-[#0A1F44] hover:bg-[#142C5C] text-white h-11 px-6 rounded-xl font-medium transition-all duration-200 hover:shadow-lg hover:shadow-[#0A1F44]/20 active:scale-[0.98]"
                  data-ocid="profile.business_save_button"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Save Changes
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Subscription */}
          {activeTab === "subscription" && (
            <div
              className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6"
              data-ocid="profile.subscription_panel"
            >
              <div>
                <h2 className="text-lg font-display font-semibold text-foreground">
                  Subscription
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Manage your plan and billing
                </p>
              </div>

              {/* Current Plan Card */}
              <div className="relative overflow-hidden rounded-2xl border border-[#C9A961]/20 bg-gradient-to-br from-[#0A1F44] to-[#142C5C] p-6 text-white">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#C9A961]/10 rounded-full blur-2xl" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-[#C9A961]" />
                    <span className="text-sm font-medium text-[#C9A961]">
                      Current Plan
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-display font-bold">
                      {profile.subscriptionPlan}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs bg-emerald-500/20 text-emerald-300 rounded-full font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                  </div>
                  <p className="text-sm text-white/60">
                    Renews on{" "}
                    {format(
                      parseISO(profile.subscriptionRenewal),
                      "MMM d, yyyy",
                    )}
                  </p>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-mono font-bold text-[#C9A961]">
                        ₹12,000
                      </span>
                      <span className="text-sm text-white/50">/year</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  "Unlimited property listings",
                  "Priority lead matching",
                  "Advanced analytics",
                  "Document storage",
                  "Team collaboration",
                  "API access",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-muted/30 border border-border/40"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 h-11 rounded-xl border-border/60 hover:bg-muted/50 transition-all duration-200"
                  data-ocid="profile.downgrade_button"
                >
                  Downgrade Plan
                </Button>
                <Button
                  className="flex-1 h-11 rounded-xl bg-[#C9A961] hover:bg-[#b8954d] text-white font-medium transition-all duration-200 hover:shadow-lg hover:shadow-[#C9A961]/20 active:scale-[0.98]"
                  data-ocid="profile.upgrade_button"
                >
                  Upgrade to Premium
                </Button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div
              className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-4"
              data-ocid="profile.notifications_panel"
            >
              <div>
                <h2 className="text-lg font-display font-semibold text-foreground">
                  Notification Preferences
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Choose what you want to be notified about
                </p>
              </div>

              <div className="divide-y divide-border/50">
                <PremiumToggle
                  label="New Leads"
                  description="Get notified when new leads arrive"
                  checked={profile.notificationPreferences.newLeads}
                  onChange={(val) => handleNotificationToggle("newLeads", val)}
                  dataOcid="profile.notif_newLeads_switch"
                />
                <PremiumToggle
                  label="Deal Updates"
                  description="Notifications for deal stage changes"
                  checked={profile.notificationPreferences.dealUpdates}
                  onChange={(val) =>
                    handleNotificationToggle("dealUpdates", val)
                  }
                  dataOcid="profile.notif_dealUpdates_switch"
                />
                <PremiumToggle
                  label="Visit Reminders"
                  description="Reminders before scheduled visits"
                  checked={profile.notificationPreferences.visitReminders}
                  onChange={(val) =>
                    handleNotificationToggle("visitReminders", val)
                  }
                  dataOcid="profile.notif_visitReminders_switch"
                />
                <PremiumToggle
                  label="Messages"
                  description="New message notifications"
                  checked={profile.notificationPreferences.messages}
                  onChange={(val) => handleNotificationToggle("messages", val)}
                  dataOcid="profile.notif_messages_switch"
                />
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <div
              className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6"
              data-ocid="profile.security_panel"
            >
              <div>
                <h2 className="text-lg font-display font-semibold text-foreground">
                  Security Settings
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Manage your password and account security
                </p>
              </div>

              {/* Password Change */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#C9A961]" />
                  Change Password
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <PremiumInput
                    label="Current Password"
                    icon={Lock}
                    type="password"
                    value={pwForm.current}
                    onChange={(v) => setPwForm((f) => ({ ...f, current: v }))}
                    dataOcid="profile.current_password_input"
                  />
                  <PremiumInput
                    label="New Password"
                    icon={Shield}
                    type="password"
                    value={pwForm.new}
                    onChange={(v) => setPwForm((f) => ({ ...f, new: v }))}
                    dataOcid="profile.new_password_input"
                  />
                  <PremiumInput
                    label="Confirm New Password"
                    icon={Check}
                    type="password"
                    value={pwForm.confirm}
                    onChange={(v) => setPwForm((f) => ({ ...f, confirm: v }))}
                    dataOcid="profile.confirm_password_input"
                  />
                </div>
                <Button
                  className="bg-[#0A1F44] hover:bg-[#142C5C] text-white h-11 px-6 rounded-xl font-medium transition-all duration-200 hover:shadow-lg hover:shadow-[#0A1F44]/20 active:scale-[0.98]"
                  onClick={() => {
                    if (pwForm.new !== pwForm.confirm) {
                      toast.error("Passwords don't match");
                      return;
                    }
                    toast.success("Password updated");
                    setPwForm({ current: "", new: "", confirm: "" });
                  }}
                  data-ocid="profile.change_password_button"
                >
                  Update Password
                </Button>
              </div>

              <div className="border-t border-border/50 pt-6">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2 mb-4">
                  <Smartphone className="w-4 h-4 text-[#C9A961]" />
                  Two-Factor Authentication
                </h3>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/40">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      SMS Authentication
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Receive a code via SMS to verify your identity
                    </p>
                  </div>
                  <Switch
                    className="data-[state=checked]:bg-[#0A1F44]"
                    data-ocid="profile.2fa_switch"
                  />
                </div>
              </div>

              <div className="border-t border-border/50 pt-6">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2 mb-4">
                  <Globe className="w-4 h-4 text-[#C9A961]" />
                  Active Sessions
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      device: "Chrome on Windows",
                      location: "Vadodara, India",
                      current: true,
                    },
                    {
                      device: "Safari on iPhone",
                      location: "Vadodara, India",
                      current: false,
                    },
                  ].map((session, i) => (
                    <div
                      key={`sess-${String(i)}`}
                      className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/40"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#0A1F44]/10 flex items-center justify-center">
                          <Smartphone className="w-4 h-4 text-[#0A1F44]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {session.device}
                            {session.current && (
                              <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-medium">
                                Current
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {session.location}
                          </p>
                        </div>
                      </div>
                      {!session.current && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs h-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          data-ocid={`profile.revoke_session_${i}_button`}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
