import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import useEmblaCarousel from "embla-carousel-react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  ZoomInIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

// ─── Types ───────────────────────────────────────────────────────────────────

type GalleryCategory =
  | "All"
  | "Meetings"
  | "Celebrations"
  | "Social Work"
  | "Business Events";

interface GalleryPhoto {
  id: string;
  category: Exclude<GalleryCategory, "All">;
  gradient: string;
  aspectClass: string;
  alt: string;
}

interface VideoItem {
  id: string;
  title: string;
  gradient: string;
  duration: string;
}

interface HighlightSlide {
  id: string;
  title: string;
  subtitle: string;
  gradient: string;
}

// ─── Static data ─────────────────────────────────────────────────────────────

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "g1",
    category: "Meetings",
    gradient: "from-[#0A1F44] to-[#142C5C]",
    aspectClass: "aspect-[4/5]",
    alt: "VPCA General Body Meeting 2026",
  },
  {
    id: "g2",
    category: "Celebrations",
    gradient: "from-[#C9A961] to-[#8a6e2f]",
    aspectClass: "aspect-[4/3]",
    alt: "Navratri Gala 2025",
  },
  {
    id: "g3",
    category: "Social Work",
    gradient: "from-[#00875A] to-[#006644]",
    aspectClass: "aspect-square",
    alt: "Blood Donation Drive 2025",
  },
  {
    id: "g4",
    category: "Business Events",
    gradient: "from-[#7C3AED] to-[#5b21b6]",
    aspectClass: "aspect-[3/4]",
    alt: "PropTech Summit 2025",
  },
  {
    id: "g5",
    category: "Meetings",
    gradient: "from-[#0A1F44] via-[#00875A] to-[#0A1F44]",
    aspectClass: "aspect-[16/9]",
    alt: "Executive Committee Meeting",
  },
  {
    id: "g6",
    category: "Celebrations",
    gradient: "from-[#C9A961] via-[#0A1F44] to-[#C9A961]",
    aspectClass: "aspect-[4/3]",
    alt: "Diwali Celebration 2025",
  },
  {
    id: "g7",
    category: "Social Work",
    gradient: "from-[#00875A] via-[#0A1F44] to-[#00875A]",
    aspectClass: "aspect-square",
    alt: "Tree Plantation Drive",
  },
  {
    id: "g8",
    category: "Business Events",
    gradient: "from-[#DC2626] to-[#991b1b]",
    aspectClass: "aspect-[4/5]",
    alt: "Real Estate Investment Workshop",
  },
  {
    id: "g9",
    category: "Meetings",
    gradient: "from-[#1a3a6e] to-[#0A1F44]",
    aspectClass: "aspect-[3/4]",
    alt: "Annual Strategy Planning Meet",
  },
  {
    id: "g10",
    category: "Celebrations",
    gradient: "from-[#F59E0B] to-[#d97706]",
    aspectClass: "aspect-[16/9]",
    alt: "Founder's Day Celebration",
  },
  {
    id: "g11",
    category: "Social Work",
    gradient: "from-[#0f766e] to-[#0A1F44]",
    aspectClass: "aspect-[4/3]",
    alt: "Educational Support Drive",
  },
  {
    id: "g12",
    category: "Business Events",
    gradient: "from-[#0A1F44] to-[#7C3AED]",
    aspectClass: "aspect-[4/5]",
    alt: "Broker Awards Night 2025",
  },
];

const VIDEO_ITEMS: VideoItem[] = [
  {
    id: "v1",
    title: "VPCA Annual Day Highlights 2025",
    gradient: "from-[#0A1F44] to-[#142C5C]",
    duration: "4:32",
  },
  {
    id: "v2",
    title: "Broker Technology Summit Recap",
    gradient: "from-[#00875A] to-[#006644]",
    duration: "6:15",
  },
  {
    id: "v3",
    title: "Blood Donation Drive 2025 — VPCA Cares",
    gradient: "from-[#C9A961] to-[#8a6e2f]",
    duration: "2:48",
  },
];

const HIGHLIGHT_SLIDES: HighlightSlide[] = [
  {
    id: "h1",
    title: "500+ Brokers United",
    subtitle: "A decade of building Vadodara's real estate future together",
    gradient: "from-[#0A1F44] via-[#142C5C] to-[#00875A]",
  },
  {
    id: "h2",
    title: "Navratri Gala 2025",
    subtitle: "300+ members and families celebrated with joy and music",
    gradient: "from-[#C9A961] via-[#8a6e2f] to-[#0A1F44]",
  },
  {
    id: "h3",
    title: "PropTech Summit 2025",
    subtitle: "112 brokers embraced the future of real estate technology",
    gradient: "from-[#7C3AED] via-[#0A1F44] to-[#00875A]",
  },
  {
    id: "h4",
    title: "Seva 2025 — Giving Back",
    subtitle: "280 units of blood donated — our biggest drive yet",
    gradient: "from-[#00875A] via-[#006644] to-[#0A1F44]",
  },
];

// ─── Carousel ────────────────────────────────────────────────────────────────

function HighlightsCarousel() {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => embla?.scrollPrev(), [embla]);
  const scrollNext = useCallback(() => embla?.scrollNext(), [embla]);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelectedIndex(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  // Auto-play
  useEffect(() => {
    if (!embla) return;
    const id = setInterval(() => embla.scrollNext(), 5000);
    return () => clearInterval(id);
  }, [embla]);

  return (
    <section
      className="py-16 bg-[#0A1F44]"
      data-ocid="gallery.highlights_section"
    >
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-[#C9A961] text-xs font-bold uppercase tracking-[0.2em] mb-2">
            MEMORIES
          </p>
          <h2 className="font-display font-extrabold text-white text-3xl md:text-4xl">
            Our Best Moments
          </h2>
        </div>
        <div className="relative overflow-hidden rounded-2xl" ref={emblaRef}>
          <div className="flex">
            {HIGHLIGHT_SLIDES.map((slide) => (
              <div
                key={slide.id}
                className={`flex-none w-full h-64 md:h-80 bg-gradient-to-br ${slide.gradient} relative flex items-end`}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="relative p-8">
                  <h3 className="font-display font-bold text-white text-2xl md:text-3xl mb-2">
                    {slide.title}
                  </h3>
                  <p className="text-white/80 text-sm">{slide.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            type="button"
            onClick={scrollPrev}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Previous slide"
            data-ocid="gallery.carousel_prev"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            {HIGHLIGHT_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => embla?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  selectedIndex === i ? "bg-[#C9A961] w-6" : "bg-white/30",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={scrollNext}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Next slide"
            data-ocid="gallery.carousel_next"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── Video Modal ──────────────────────────────────────────────────────────────

function VideoModal({
  video,
  open,
  onClose,
}: { video: VideoItem | null; open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <div className="aspect-video w-full bg-black flex items-center justify-center">
          {video && (
            <div
              className={`w-full h-full bg-gradient-to-br ${video.gradient} flex flex-col items-center justify-center gap-4`}
            >
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                <PlayIcon className="w-8 h-8 text-white fill-white" />
              </div>
              <p className="text-white/80 text-sm text-center px-8">
                {video.title} · {video.duration}
              </p>
              <p className="text-white/50 text-xs">
                Video player would embed here
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const CATEGORY_FILTERS: GalleryCategory[] = [
  "All",
  "Meetings",
  "Celebrations",
  "Social Work",
  "Business Events",
];

export function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  const filteredPhotos =
    activeCategory === "All"
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === activeCategory);

  const lightboxSlides = filteredPhotos.map((p) => ({
    src: `https://placehold.co/1200x900/0A1F44/C9A961?text=${encodeURIComponent(p.alt)}`,
    alt: p.alt,
  }));

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0A1F44] to-[#142C5C] py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[#C9A961] text-xs font-bold uppercase tracking-[0.2em] mb-3">
              VISUAL STORIES
            </p>
            <h1 className="font-display font-extrabold text-white text-4xl md:text-5xl mb-4">
              Gallery
            </h1>
            <p className="text-white/70 text-lg max-w-xl">
              A window into VPCA's vibrant community — events, milestones, and
              the people who make it happen.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Photo Gallery Section */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="font-display font-bold text-[#0F172A] text-2xl mb-6">
              Photo Gallery
            </h2>

            {/* Filter pills — sticky */}
            <div
              className="sticky top-20 z-20 bg-white/80 backdrop-blur-xl py-3 -mx-4 px-4 flex gap-2 overflow-x-auto scrollbar-hide"
              data-ocid="gallery.filter_bar"
            >
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                    activeCategory === cat
                      ? "bg-[#0A1F44] text-white"
                      : "border border-[#E2E8F0] text-[#64748B] hover:border-[#0A1F44] hover:text-[#0A1F44]",
                  )}
                  data-ocid={`gallery.filter.${cat.toLowerCase().replace(" ", "_")}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Masonry grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="columns-2 md:columns-3 lg:columns-4 gap-4"
              data-ocid="gallery.photo_grid"
            >
              {filteredPhotos.map((photo, i) => (
                <motion.div
                  key={photo.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.3,
                    delay: i * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="break-inside-avoid mb-4 overflow-hidden rounded-xl cursor-pointer group"
                  onClick={() => setLightboxIndex(i)}
                  data-ocid={`gallery.photo.${i + 1}`}
                >
                  <div
                    className={cn(
                      "w-full bg-gradient-to-br relative overflow-hidden",
                      photo.aspectClass,
                      photo.gradient,
                    )}
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full flex items-center justify-center relative"
                    >
                      <span className="text-white/20 text-xs font-bold text-center px-3 leading-snug">
                        {photo.alt}
                      </span>
                    </motion.div>
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <motion.div
                        initial={{ scale: 0.7, opacity: 0 }}
                        whileHover={{ scale: 1, opacity: 1 }}
                        className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center"
                      >
                        <ZoomInIcon className="w-5 h-5 text-[#0A1F44]" />
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {filteredPhotos.length === 0 && (
            <div
              className="py-20 text-center text-[#64748B]"
              data-ocid="gallery.empty_state"
            >
              No photos in this category yet.
            </div>
          )}
        </div>
      </section>

      {/* Video Section */}
      <section className="py-12 bg-[#F8FAFC] border-t border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="font-display font-bold text-[#0F172A] text-2xl mb-1">
              Video Gallery
            </h2>
            <p className="text-[#64748B] text-sm">
              Relive our key moments through video highlights
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VIDEO_ITEMS.map((video, i) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.4,
                  delay: i * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{
                  y: -4,
                  transition: { type: "spring", stiffness: 260, damping: 20 },
                }}
                className="bg-white rounded-2xl overflow-hidden border border-[#E2E8F0] cursor-pointer group"
                style={{ boxShadow: "0 1px 3px rgba(10,31,68,0.06)" }}
                onClick={() => setSelectedVideo(video)}
                data-ocid={`gallery.video.${i + 1}`}
              >
                <div
                  className={`aspect-video bg-gradient-to-br ${video.gradient} relative flex items-center justify-center overflow-hidden`}
                >
                  <motion.div
                    whileHover={{ scale: 1.15 }}
                    className="w-14 h-14 rounded-full bg-white/20 group-hover:bg-white/30 flex items-center justify-center transition-colors"
                  >
                    <PlayIcon className="w-7 h-7 text-white fill-white" />
                  </motion.div>
                  <div className="absolute bottom-2 right-3 bg-black/60 text-white text-xs px-2 py-0.5 rounded font-mono">
                    {video.duration}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-display font-semibold text-[#0F172A] text-sm leading-snug group-hover:text-[#0A1F44] transition-colors">
                    {video.title}
                  </h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-2 text-[#0A1F44] text-xs p-0 h-auto hover:bg-transparent font-semibold"
                    data-ocid={`gallery.video_play.${i + 1}`}
                  >
                    ▶ Play Video
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights Carousel */}
      <HighlightsCarousel />

      {/* Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        slides={lightboxSlides}
        index={lightboxIndex}
      />

      {/* Video modal */}
      <VideoModal
        video={selectedVideo}
        open={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </PublicLayout>
  );
}
