import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerBroker } from "@/services/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// ─── Schemas per step ───────────────────────────────────────────────────────

const step1Schema = z
  .object({
    firstName: z.string().min(2, "First name required"),
    lastName: z.string().min(2, "Last name required"),
    phone: z.string().min(10, "Valid phone required"),
    email: z.string().email("Valid email required"),
    password: z.string().min(8, "Minimum 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const step2Schema = z.object({
  brokerageName: z.string().min(2, "Brokerage name required"),
  reraNumber: z.string().min(5, "Valid RERA number required"),
  yearsExperience: z.string().min(1, "Please select experience"),
  specializations: z.array(z.string()).min(1, "Select at least one"),
});

const step3Schema = z.object({
  otp: z.string().length(6, "Enter the 6-digit OTP"),
  terms: z.literal(true, { message: "You must accept the terms" }),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;
type Step3Data = z.infer<typeof step3Schema>;

const SPEC_OPTIONS = [
  "Residential",
  "Commercial",
  "Luxury",
  "Plots & Land",
  "Industrial",
];
const EXP_OPTIONS = [
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5–10 years",
  "10+ years",
];
const STEPS = ["Personal Info", "Business Info", "Verification"];

const slideVariants = {
  enterRight: { opacity: 0, x: 40 },
  enterLeft: { opacity: 0, x: -40 },
  center: { opacity: 1, x: 0 },
  exitLeft: { opacity: 0, x: -40 },
  exitRight: { opacity: 0, x: 40 },
};

export function RegisterPage() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [formData, setFormData] = useState<
    Partial<Step1Data & Step2Data & Step3Data>
  >({});
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  // Step forms
  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { specializations: [] },
  });
  const form3 = useForm<Step3Data>({ resolver: zodResolver(step3Schema) });

  const goNext = (data: Partial<Step1Data & Step2Data & Step3Data>) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setDirection(1);
    setStep((s) => s + 1);
  };

  const goBack = () => {
    setDirection(-1);
    setStep((s) => s - 1);
  };

  const onStep1 = (data: Step1Data) => goNext(data);
  const onStep2 = (data: Step2Data) =>
    goNext({ ...data, specializations: selectedSpecs });
  const onStep3 = async (data: Step3Data) => {
    const payload = { ...formData, ...data };
    // 🔌 BACKEND HOOK: registerBroker(payload)
    await registerBroker(payload);
    setDone(true);
    toast.success("Application submitted!", {
      description: "We'll review and approve your account within 24 hours.",
    });
  };

  const toggleSpec = (spec: string) => {
    const updated = selectedSpecs.includes(spec)
      ? selectedSpecs.filter((s) => s !== spec)
      : [...selectedSpecs, spec];
    setSelectedSpecs(updated);
    form2.setValue("specializations", updated);
  };

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="register.page"
    >
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <Logo size="md" />
        <p className="text-sm text-muted-foreground">
          Already a member?{" "}
          <Link
            to="/login"
            className="text-primary font-medium hover:underline"
            data-ocid="register.login_link"
          >
            Sign in
          </Link>
        </p>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              {STEPS.map((label, i) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                    style={{
                      background: i + 1 <= step ? "#0A1F44" : "transparent",
                      border: `2px solid ${i + 1 <= step ? "#0A1F44" : "#E2E8F0"}`,
                      color: i + 1 <= step ? "white" : "#64748B",
                    }}
                    data-ocid={`register.step_indicator.${i + 1}`}
                  >
                    {i + 1}
                  </div>
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {label}
                  </span>
                </div>
              ))}
            </div>
            <div
              className="h-1.5 bg-muted rounded-full overflow-hidden"
              data-ocid="register.progress_bar"
            >
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: "linear-gradient(90deg, #0A1F44, #00875A)",
                }}
                animate={{
                  width: `${((step - 1) / (STEPS.length - 1)) * 100}%`,
                }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>

          {/* Steps */}
          <div className="bg-card rounded-2xl border border-border p-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {done ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                  data-ocid="register.success_state"
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ backgroundColor: "#00875A20" }}
                  >
                    <span className="text-3xl">🎉</span>
                  </div>
                  <h2 className="font-display font-bold text-2xl mb-2">
                    Application Submitted!
                  </h2>
                  <p className="text-muted-foreground text-sm mb-6">
                    We'll review your details and activate your account within
                    24 hours.
                  </p>
                  <Link to="/login">
                    <Button
                      type="button"
                      data-ocid="register.goto_login_button"
                    >
                      Go to Login
                    </Button>
                  </Link>
                </motion.div>
              ) : step === 1 ? (
                <motion.div
                  key="step1"
                  custom={direction}
                  initial={
                    direction === 1
                      ? slideVariants.enterRight
                      : slideVariants.enterLeft
                  }
                  animate={slideVariants.center}
                  exit={
                    direction === 1
                      ? slideVariants.exitLeft
                      : slideVariants.exitRight
                  }
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 className="font-display font-bold text-xl mb-6">
                    Personal Information
                  </h2>
                  <form
                    onSubmit={form1.handleSubmit(onStep1)}
                    className="space-y-4"
                    data-ocid="register.step1_form"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="reg-first">First Name</Label>
                        <Input
                          id="reg-first"
                          placeholder="Rajesh"
                          {...form1.register("firstName")}
                          data-ocid="register.first_name_input"
                        />
                        {form1.formState.errors.firstName && (
                          <p
                            className="text-xs text-destructive"
                            data-ocid="register.first_name_field_error"
                          >
                            {form1.formState.errors.firstName.message}
                          </p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="reg-last">Last Name</Label>
                        <Input
                          id="reg-last"
                          placeholder="Patel"
                          {...form1.register("lastName")}
                          data-ocid="register.last_name_input"
                        />
                        {form1.formState.errors.lastName && (
                          <p
                            className="text-xs text-destructive"
                            data-ocid="register.last_name_field_error"
                          >
                            {form1.formState.errors.lastName.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-phone">Phone</Label>
                      <Input
                        id="reg-phone"
                        placeholder="+91 98765 43210"
                        {...form1.register("phone")}
                        data-ocid="register.phone_input"
                      />
                      {form1.formState.errors.phone && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.phone_field_error"
                        >
                          {form1.formState.errors.phone.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-email">Email</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="rajesh@example.com"
                        {...form1.register("email")}
                        data-ocid="register.email_input"
                      />
                      {form1.formState.errors.email && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.email_field_error"
                        >
                          {form1.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-password">Password</Label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="Min. 8 characters"
                        {...form1.register("password")}
                        data-ocid="register.password_input"
                      />
                      {form1.formState.errors.password && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.password_field_error"
                        >
                          {form1.formState.errors.password.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-confirm">Confirm Password</Label>
                      <Input
                        id="reg-confirm"
                        type="password"
                        placeholder="Repeat password"
                        {...form1.register("confirmPassword")}
                        data-ocid="register.confirm_password_input"
                      />
                      {form1.formState.errors.confirmPassword && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.confirm_password_field_error"
                        >
                          {form1.formState.errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="w-full text-white"
                      style={{
                        background:
                          "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
                      }}
                      data-ocid="register.step1_next_button"
                    >
                      Continue →
                    </Button>
                  </form>
                </motion.div>
              ) : step === 2 ? (
                <motion.div
                  key="step2"
                  custom={direction}
                  initial={
                    direction === 1
                      ? slideVariants.enterRight
                      : slideVariants.enterLeft
                  }
                  animate={slideVariants.center}
                  exit={
                    direction === 1
                      ? slideVariants.exitLeft
                      : slideVariants.exitRight
                  }
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 className="font-display font-bold text-xl mb-6">
                    Business Information
                  </h2>
                  <form
                    onSubmit={form2.handleSubmit(onStep2)}
                    className="space-y-4"
                    data-ocid="register.step2_form"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-brokerage">Brokerage Name</Label>
                      <Input
                        id="reg-brokerage"
                        placeholder="Patel Realty"
                        {...form2.register("brokerageName")}
                        data-ocid="register.brokerage_name_input"
                      />
                      {form2.formState.errors.brokerageName && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.brokerage_field_error"
                        >
                          {form2.formState.errors.brokerageName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-rera">RERA Registration Number</Label>
                      <Input
                        id="reg-rera"
                        placeholder="GJ/RERA/12345"
                        {...form2.register("reraNumber")}
                        data-ocid="register.rera_input"
                      />
                      {form2.formState.errors.reraNumber && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.rera_field_error"
                        >
                          {form2.formState.errors.reraNumber.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-exp">Years of Experience</Label>
                      <select
                        id="reg-exp"
                        {...form2.register("yearsExperience")}
                        className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        data-ocid="register.experience_select"
                      >
                        <option value="">Select…</option>
                        {EXP_OPTIONS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                      {form2.formState.errors.yearsExperience && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.experience_field_error"
                        >
                          {form2.formState.errors.yearsExperience.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>Specializations</Label>
                      <div className="flex flex-wrap gap-2">
                        {SPEC_OPTIONS.map((spec) => (
                          <button
                            key={spec}
                            type="button"
                            onClick={() => toggleSpec(spec)}
                            className="px-3 py-1.5 rounded-lg text-sm font-medium border transition-all"
                            style={{
                              background: selectedSpecs.includes(spec)
                                ? "#0A1F44"
                                : "transparent",
                              borderColor: selectedSpecs.includes(spec)
                                ? "#0A1F44"
                                : "#E2E8F0",
                              color: selectedSpecs.includes(spec)
                                ? "white"
                                : "#64748B",
                            }}
                            data-ocid={`register.spec_${spec.toLowerCase().replace(/ /g, "_")}`}
                          >
                            {spec}
                          </button>
                        ))}
                      </div>
                      {form2.formState.errors.specializations && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.spec_field_error"
                        >
                          {form2.formState.errors.specializations.message}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={goBack}
                        className="flex-1"
                        data-ocid="register.step2_back_button"
                      >
                        ← Back
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1 text-white"
                        style={{
                          background:
                            "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
                        }}
                        data-ocid="register.step2_next_button"
                      >
                        Continue →
                      </Button>
                    </div>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="step3"
                  custom={direction}
                  initial={
                    direction === 1
                      ? slideVariants.enterRight
                      : slideVariants.enterLeft
                  }
                  animate={slideVariants.center}
                  exit={
                    direction === 1
                      ? slideVariants.exitLeft
                      : slideVariants.exitRight
                  }
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 className="font-display font-bold text-xl mb-2">
                    Verify &amp; Submit
                  </h2>
                  <p className="text-muted-foreground text-sm mb-6">
                    Enter the 6-digit OTP sent to your registered phone number.
                  </p>
                  <form
                    onSubmit={form3.handleSubmit(onStep3)}
                    className="space-y-5"
                    data-ocid="register.step3_form"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-otp">6-Digit OTP</Label>
                      <Input
                        id="reg-otp"
                        placeholder="• • • • • •"
                        maxLength={6}
                        className="text-center text-xl tracking-widest font-mono"
                        {...form3.register("otp")}
                        data-ocid="register.otp_input"
                      />
                      {form3.formState.errors.otp && (
                        <p
                          className="text-xs text-destructive"
                          data-ocid="register.otp_field_error"
                        >
                          {form3.formState.errors.otp.message}
                        </p>
                      )}
                    </div>
                    <div className="flex items-start gap-2">
                      <input
                        id="reg-terms"
                        type="checkbox"
                        {...form3.register("terms")}
                        className="mt-0.5 h-4 w-4 rounded border-border"
                        data-ocid="register.terms_checkbox"
                      />
                      <Label
                        htmlFor="reg-terms"
                        className="text-sm font-normal cursor-pointer leading-relaxed"
                      >
                        I agree to the{" "}
                        <a
                          href="/terms"
                          className="text-primary hover:underline"
                        >
                          Terms &amp; Conditions
                        </a>{" "}
                        and{" "}
                        <a
                          href="/privacy"
                          className="text-primary hover:underline"
                        >
                          Privacy Policy
                        </a>{" "}
                        of VPCA.
                      </Label>
                    </div>
                    {form3.formState.errors.terms && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="register.terms_field_error"
                      >
                        {form3.formState.errors.terms.message}
                      </p>
                    )}
                    <div className="flex gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={goBack}
                        className="flex-1"
                        data-ocid="register.step3_back_button"
                      >
                        ← Back
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1 text-white"
                        disabled={form3.formState.isSubmitting}
                        style={{
                          background:
                            "linear-gradient(135deg, #00875A 0%, #006B47 100%)",
                        }}
                        data-ocid="register.submit_button"
                      >
                        {form3.formState.isSubmitting ? (
                          <>
                            <Loader2 size={16} className="animate-spin mr-2" />
                            Submitting…
                          </>
                        ) : (
                          "Submit Application"
                        )}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
