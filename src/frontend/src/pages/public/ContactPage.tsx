import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/services/api";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormData = z.infer<typeof contactSchema>;

const INFO_CARDS = [
  {
    icon: Phone,
    label: "PHONE",
    line1: "+91 265 234 5678",
    line2: "Mon–Sat · 10am–7pm",
    href: "tel:+912652345678",
  },
  {
    icon: Mail,
    label: "EMAIL",
    line1: "connect@vpca.org.in",
    line2: "press@vpca.org.in",
    href: "mailto:connect@vpca.org.in",
  },
  {
    icon: MapPin,
    label: "VPCA HOUSE",
    line1: "Alkapuri, Vadodara",
    line2: "Gujarat 390007",
    href: "https://maps.google.com/?q=Alkapuri,Vadodara",
  },
];

const SOCIAL = [
  {
    icon: Instagram,
    href: "https://instagram.com",
    label: "Instagram",
    color: "#E1306C",
  },
  {
    icon: Linkedin,
    href: "https://linkedin.com",
    label: "LinkedIn",
    color: "#0A66C2",
  },
  {
    icon: Facebook,
    href: "https://facebook.com",
    label: "Facebook",
    color: "#1877F2",
  },
  {
    icon: Youtube,
    href: "https://youtube.com",
    label: "YouTube",
    color: "#FF0000",
  },
  {
    icon: MessageCircle,
    href: "https://wa.me/912652234567",
    label: "WhatsApp",
    color: "#25D366",
  },
];

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (data: ContactFormData) => {
    // 🔌 BACKEND HOOK: submitContact(data)
    await submitContact(data);
    setSubmitted(true);
    reset();
    toast.success("Message sent!", {
      description: "We'll get back to you within 24 hours.",
    });
  };

  return (
    <PublicLayout>
      {/* ─── HERO STRIP ─── */}
      <section
        className="relative px-4 pt-20 pb-32"
        style={{ backgroundColor: "#0A1F44" }}
      >
        <div className="max-w-7xl mx-auto text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs font-semibold tracking-[0.2em] uppercase mb-4"
            style={{ color: "#C9A961" }}
          >
            CONTACT
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-tight"
          >
            <span className="text-white">Let's </span>
            <span style={{ color: "#C9A961" }}>build</span>
            <span className="text-white"> something together.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 text-white/70 text-lg max-w-2xl mx-auto"
          >
            Whether you're a broker, developer, journalist or homebuyer — we
            typically respond within one business day.
          </motion.p>
        </div>
      </section>

      {/* ─── INFO CARDS (overlap hero) ─── */}
      <section className="px-4 -mt-16 relative z-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {INFO_CARDS.map((card, i) => (
            <motion.a
              key={card.label}
              href={card.href}
              target={card.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.5,
                delay: i * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{
                y: -6,
                boxShadow: "0 20px 40px -10px rgba(10,31,68,0.15)",
              }}
              className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center transition-shadow"
              data-ocid={`contact.info_card.${i + 1}`}
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mb-5"
                style={{ backgroundColor: "#0A1F44" }}
              >
                <card.icon size={22} className="text-white" />
              </div>
              <p
                className="text-[11px] font-bold tracking-[0.15em] uppercase mb-2"
                style={{ color: "#00875A" }}
              >
                {card.label}
              </p>
              <p className="font-display font-bold text-foreground text-base mb-1">
                {card.line1}
              </p>
              <p className="text-sm text-muted-foreground">{card.line2}</p>
            </motion.a>
          ))}
        </div>
      </section>

      {/* ─── FORM SECTION ─── */}
      <section
        className="py-20 px-4 mt-8"
        style={{ backgroundColor: "#F8FAFC" }}
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase mb-3"
              style={{ color: "#C9A961" }}
            >
              SEND A MESSAGE
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-foreground mb-4">
              We're listening.
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed max-w-md">
              Have a question about membership, want to partner with VPCA, or
              just want to say hello? Drop us a line and our team will get back
              to you within one business day.
            </p>
          </motion.div>

          {/* Right: form card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl shadow-lg p-8 lg:p-10"
          >
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
                data-ocid="contact.success_state"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                  style={{ backgroundColor: "#00875A20" }}
                >
                  <Mail size={28} style={{ color: "#00875A" }} />
                </div>
                <h3 className="font-display font-bold text-xl mb-2">
                  Message Received!
                </h3>
                <p className="text-muted-foreground text-sm mb-6">
                  We'll respond within 24 hours.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                  data-ocid="contact.send_another_button"
                >
                  Send Another
                </Button>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                data-ocid="contact.form"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="contact-name"
                      className="text-sm font-medium"
                    >
                      Full name
                    </Label>
                    <Input
                      id="contact-name"
                      placeholder="Rajesh Patel"
                      {...register("name")}
                      className="rounded-xl h-12"
                      data-ocid="contact.name_input"
                    />
                    {errors.name && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="contact.name_field_error"
                      >
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="contact-phone"
                      className="text-sm font-medium"
                    >
                      Phone
                    </Label>
                    <Input
                      id="contact-phone"
                      placeholder="+91 98765 43210"
                      {...register("phone")}
                      className="rounded-xl h-12"
                      data-ocid="contact.phone_input"
                    />
                    {errors.phone && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="contact.phone_field_error"
                      >
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="contact-email"
                    className="text-sm font-medium"
                  >
                    Email
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="rajesh@example.com"
                    {...register("email")}
                    className="rounded-xl h-12"
                    data-ocid="contact.email_input"
                  />
                  {errors.email && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="contact.email_field_error"
                    >
                      {errors.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="contact-message"
                    className="text-sm font-medium"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tell us how we can help…"
                    {...register("message")}
                    className="rounded-xl resize-none"
                    data-ocid="contact.message_textarea"
                  />
                  {errors.message && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="contact.message_field_error"
                    >
                      {errors.message.message}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 text-white font-semibold text-base rounded-xl flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#0A1F44" }}
                  data-ocid="contact.submit_button"
                >
                  {isSubmitting ? "Sending…" : "Send Inquiry"}
                  {!isSubmitting && <ArrowRight size={18} />}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* ─── SOCIAL STRIP ─── */}
      <section className="bg-white border-t border-border py-14 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="font-display font-bold text-xl text-foreground mb-2">
            Follow Us
          </h2>
          <p className="text-muted-foreground text-sm mb-8">
            Stay connected with VPCA on social media
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            {SOCIAL.map(({ icon: Icon, href, label, color }) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                whileHover={{ scale: 1.12, y: -2 }}
                className="w-12 h-12 rounded-2xl flex items-center justify-center border border-border bg-card transition-shadow hover:shadow-md"
                data-ocid={`contact.social.${label.toLowerCase()}`}
              >
                <Icon size={20} style={{ color }} />
              </motion.a>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
