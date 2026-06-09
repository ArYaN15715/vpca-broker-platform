import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginBroker, sendOTP } from "@/services/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().min(1, "Email or phone is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

const TESTIMONIALS = [
  {
    name: "Amit Desai",
    role: "Senior Broker, Alkapuri",
    quote:
      "VPCA transformed how I manage leads. My monthly closings doubled in just 6 months.",
  },
  {
    name: "Priya Shah",
    role: "Property Consultant, Gotri",
    quote:
      "The buyer requirements marketplace is a game-changer. I closed a ₹1.8 Cr deal without any marketing spend.",
  },
  {
    name: "Ravi Mehta",
    role: "Commercial Specialist, Vadodara",
    quote:
      "Best professional network for real estate in Vadodara. Every serious broker should be here.",
  },
];

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [otpLoading, setOtpLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // Rotate testimonials every 5s
  useEffect(() => {
    const id = setInterval(
      () => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length),
      5000,
    );
    return () => clearInterval(id);
  }, []);

  const onSubmit = async (data: LoginFormData) => {
    // 🔌 BACKEND HOOK: loginBroker(credentials)
    await loginBroker({ identifier: data.email, password: data.password });
    toast.success("Welcome back!", {
      description: "Redirecting to your dashboard…",
    });
  };

  const handleOTP = async () => {
    setOtpLoading(true);
    // 🔌 BACKEND HOOK: sendOTP(phone)
    await sendOTP("+91");
    setOtpLoading(false);
    toast.info("OTP sent", {
      description: "Check your registered mobile number.",
    });
  };

  const t = TESTIMONIALS[testimonialIdx];

  return (
    <div className="min-h-screen flex" data-ocid="login.page">
      {/* ─── LEFT PANEL (50%) ─── */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-14 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, #0A1F44 0%, #0F2A5A 40%, #0A1F44 70%, #061536 100%)",
        }}
      >
        {/* Abstract geometric pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Large decorative gold circle */}
        <div
          className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full opacity-[0.08]"
          style={{
            background: "radial-gradient(circle, #C9A961 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full opacity-[0.06]"
          style={{
            background: "radial-gradient(circle, #00875A 0%, transparent 70%)",
          }}
        />

        {/* Top: Logo + tagline */}
        <div className="relative z-10">
          <Logo variant="light" size="lg" />
          <p className="mt-6 text-white/50 text-sm font-body max-w-xs leading-relaxed">
            The most trusted network of verified real estate brokers in
            Vadodara.
          </p>
        </div>

        {/* Center: Rotating testimonial */}
        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={testimonialIdx}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md"
              data-ocid="login.testimonial"
            >
              {/* Large gold quotation mark */}
              <div
                className="text-6xl font-display leading-none mb-5 select-none"
                style={{ color: "#C9A961" }}
              >
                "
              </div>
              <p className="text-white/85 text-lg leading-[1.7] font-medium mb-8">
                {t.quote}
              </p>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                  style={{
                    background: "linear-gradient(135deg, #C9A961, #B8944F)",
                  }}
                >
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{t.name}</p>
                  <p className="text-white/50 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex gap-2 mt-8">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={TESTIMONIALS[i].name}
                type="button"
                onClick={() => setTestimonialIdx(i)}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: i === testimonialIdx ? 28 : 8,
                  background:
                    i === testimonialIdx ? "#C9A961" : "rgba(255,255,255,0.25)",
                }}
                aria-label={`Testimonial ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Bottom: copyright */}
        <p className="relative z-10 text-white/30 text-xs">
          © {new Date().getFullYear()} VPCA — Vadodara Property Brokers
          Association
        </p>
      </div>

      {/* ─── RIGHT PANEL (50%) ─── */}
      <div className="flex-1 lg:w-1/2 flex flex-col justify-center px-6 sm:px-16 py-12 bg-white">
        <div className="w-full max-w-[420px] mx-auto">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10">
            <Logo size="md" />
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="font-display font-extrabold text-[28px] text-[#0A1F44] tracking-tight mb-2">
              Welcome Back, Broker
            </h1>
            <p className="text-[#64748B] text-sm">
              Sign in to your VPCA dashboard
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            data-ocid="login.form"
          >
            {/* Email / Phone */}
            <div className="space-y-1.5">
              <Label
                htmlFor="login-email"
                className="text-[#0F172A] text-sm font-medium"
              >
                Email or Phone
              </Label>
              <Input
                id="login-email"
                placeholder="email@example.com or +91…"
                {...register("email")}
                className="h-12 rounded-xl border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0A1F44] focus:ring-[#0A1F44]/10 transition-colors"
                data-ocid="login.email_input"
              />
              {errors.email && (
                <p
                  className="text-xs text-red-500"
                  data-ocid="login.email_field_error"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="login-password"
                  className="text-[#0F172A] text-sm font-medium"
                >
                  Password
                </Label>
                <button
                  type="button"
                  className="text-xs text-[#0A1F44] font-medium hover:underline"
                  data-ocid="login.forgot_password_link"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password")}
                  className="h-12 rounded-xl border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0A1F44] focus:ring-[#0A1F44]/10 transition-colors pr-10"
                  data-ocid="login.password_input"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  data-ocid="login.toggle_password"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p
                  className="text-xs text-red-500"
                  data-ocid="login.password_field_error"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2.5">
              <input
                id="remember-me"
                type="checkbox"
                {...register("rememberMe")}
                className="h-4 w-4 rounded border-[#E2E8F0] text-[#0A1F44] focus:ring-[#0A1F44]/20 cursor-pointer"
                data-ocid="login.remember_me_checkbox"
              />
              <Label
                htmlFor="remember-me"
                className="text-sm font-normal text-[#64748B] cursor-pointer"
              >
                Remember me
              </Label>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-white font-semibold text-base shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/25 transition-all duration-200"
              disabled={isSubmitting}
              style={{
                background: "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
              }}
              data-ocid="login.submit_button"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Signing in…
                </>
              ) : (
                "Login to Dashboard"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-[#E2E8F0]" />
            <span className="text-xs text-[#94A3B8] font-medium uppercase tracking-wider">
              OR
            </span>
            <div className="flex-1 h-px bg-[#E2E8F0]" />
          </div>

          {/* OTP button */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-12 rounded-xl border-[#E2E8F0] text-[#0A1F44] font-semibold hover:bg-[#F8FAFC] hover:border-[#0A1F44]/30 transition-all duration-200"
            onClick={handleOTP}
            disabled={otpLoading}
            data-ocid="login.otp_button"
          >
            {otpLoading ? (
              <>
                <Loader2 size={18} className="animate-spin mr-2" />
                Sending OTP…
              </>
            ) : (
              "Login with OTP"
            )}
          </Button>

          {/* Register link */}
          <p className="text-center text-sm text-[#64748B] mt-8">
            New broker?{" "}
            <Link
              to="/register"
              className="text-[#0A1F44] font-semibold hover:underline"
              data-ocid="login.register_link"
            >
              Apply for Membership →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
