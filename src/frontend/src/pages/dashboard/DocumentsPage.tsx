import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getDocuments, uploadDocument } from "@/services/api";
import type { Document, DocumentFolder } from "@/types";
import { format, parseISO } from "date-fns";
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  File,
  FileImage,
  FileText,
  FolderOpen,
  Image,
  Link2,
  Share2,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const FOLDERS: ("All" | DocumentFolder)[] = [
  "All",
  "Agreements",
  "Brochures",
  "Property Images",
  "Ownership Docs",
];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getDocIconBg(type: string) {
  switch (type) {
    case "PDF":
      return "bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/30 dark:to-orange-950/20";
    case "JPG":
    case "PNG":
      return "bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/20";
    case "DOCX":
      return "bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/20";
    default:
      return "bg-gradient-to-br from-[#0A1F44]/5 to-[#C9A961]/5";
  }
}

function getDocIconColor(type: string) {
  switch (type) {
    case "PDF":
      return "text-red-500";
    case "JPG":
    case "PNG":
      return "text-purple-500";
    case "DOCX":
      return "text-blue-500";
    default:
      return "text-[#0A1F44]";
  }
}

function DocIcon({ type }: { type: string }) {
  const iconClass = `w-7 h-7 ${getDocIconColor(type)}`;
  if (type === "JPG" || type === "PNG")
    return <FileImage className={iconClass} />;
  if (type === "PDF") return <FileText className={iconClass} />;
  return <File className={iconClass} />;
}

// ─── Skeleton Card ─────────────────────────────────────────────────────────

function DocumentSkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 skeleton-shimmer">
      <div className="flex items-start justify-between mb-4">
        <div className="w-14 h-14 rounded-xl bg-muted" />
        <div className="w-10 h-5 rounded-md bg-muted" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2 mt-1" />
      </div>
      <div className="flex gap-2 pt-3 border-t border-border/40">
        <div className="h-9 bg-muted rounded-lg flex-1" />
        <div className="h-9 w-9 bg-muted rounded-lg" />
        <div className="h-9 w-9 bg-muted rounded-lg" />
      </div>
    </div>
  );
}

// ─── Upload Progress Card ──────────────────────────────────────────────────

function UploadProgressCard({
  file,
  progress,
  onRemove,
}: {
  file: File;
  progress: number;
  onRemove: () => void;
}) {
  const ext = file.name.split(".").pop()?.toUpperCase() ?? "PDF";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/50"
    >
      <div
        className={`w-10 h-10 rounded-lg ${getDocIconBg(ext)} flex items-center justify-center flex-shrink-0`}
      >
        <DocIcon type={ext} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {file.name}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#0A1F44] to-[#C9A961]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
          <span className="text-xs font-mono text-muted-foreground tabular-nums w-8 text-right">
            {Math.round(progress)}%
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        aria-label="Remove file"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

// ─── Share Link Modal ──────────────────────────────────────────────────────

function ShareLinkModal({
  doc,
  open,
  onClose,
}: {
  doc: Document | null;
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [expiry, setExpiry] = useState("7");

  const handleCopy = useCallback(async () => {
    if (!doc) return;
    try {
      await navigator.clipboard.writeText(doc.url);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  }, [doc]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-w-md rounded-2xl border-border/50"
        data-ocid="documents.share_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-lg flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C9A961]/20 to-[#C9A961]/5 flex items-center justify-center">
              <Link2 className="w-4 h-4 text-[#C9A961]" />
            </div>
            Share Document
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5 pt-2">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border/50">
            <div
              className={`w-10 h-10 rounded-lg ${getDocIconBg(doc?.type ?? "PDF")} flex items-center justify-center flex-shrink-0`}
            >
              <DocIcon type={doc?.type ?? "PDF"} />
            </div>
            <p className="text-sm font-medium text-foreground truncate flex-1">
              {doc?.name}
            </p>
          </div>

          <div>
            <label
              htmlFor="expiry-selector"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block"
            >
              Link expires in
            </label>
            <div className="flex gap-2">
              {["1", "7", "30", "Never"].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setExpiry(days)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    expiry === days
                      ? "bg-[#0A1F44] text-white shadow-md"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {days === "Never" ? days : `${days}d`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="share-link"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block"
            >
              Shareable Link
            </label>
            <div className="flex gap-2">
              <div className="flex-1 p-3 rounded-xl bg-muted/50 border border-border/50 text-xs text-muted-foreground truncate font-mono">
                {doc?.url}
              </div>
              <Button
                onClick={handleCopy}
                className={`h-auto px-4 rounded-xl transition-all duration-200 ${
                  copied
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                    : "bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white"
                }`}
                data-ocid="documents.copy_link_button"
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFolder, setActiveFolder] = useState<"All" | DocumentFolder>(
    "All",
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>(
    {},
  );
  const [uploading, setUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [shareDoc, setShareDoc] = useState<Document | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/documents
    getDocuments().then((data) => {
      setDocs(data);
      setLoading(false);
    });
  }, []);

  const filtered =
    activeFolder === "All"
      ? docs
      : docs.filter((d) => d.folder === activeFolder);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    setPendingFiles((prev) => [...prev, ...files]);
    setUploadProgress((prev) => {
      const next = { ...prev };
      for (const f of files) {
        next[f.name] = 0;
      }
      return next;
    });
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
  }

  async function handleUpload() {
    if (pendingFiles.length === 0) return;
    setUploading(true);
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        const next = { ...prev };
        for (const f of pendingFiles) {
          if ((next[f.name] ?? 0) < 90) {
            next[f.name] = Math.min(
              (next[f.name] ?? 0) + Math.random() * 18,
              90,
            );
          }
        }
        return next;
      });
    }, 300);
    try {
      // 🔌 BACKEND HOOK: Replace with actual API — POST /api/documents
      const uploaded = await Promise.all(
        pendingFiles.map((f) =>
          uploadDocument(
            f,
            activeFolder === "All" ? "Brochures" : activeFolder,
          ),
        ),
      );
      clearInterval(progressInterval);
      setUploadProgress((prev) => {
        const next = { ...prev };
        for (const f of pendingFiles) {
          next[f.name] = 100;
        }
        return next;
      });
      setTimeout(() => {
        setDocs((prev) => [...prev, ...uploaded]);
        setPendingFiles([]);
        setUploadProgress({});
        toast.success(
          `${uploaded.length} file${uploaded.length > 1 ? "s" : ""} uploaded successfully`,
        );
      }, 400);
    } finally {
      clearInterval(progressInterval);
      setUploading(false);
    }
  }

  const folderCounts = FOLDERS.reduce(
    (acc, folder) => {
      acc[folder] =
        folder === "All"
          ? docs.length
          : docs.filter((d) => d.folder === folder).length;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <DashboardLayout>
      <div className="space-y-8" data-ocid="documents.page">
        {/* ─── Page Header ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground tracking-tight">
              Documents
            </h1>
            <p className="text-muted-foreground mt-1.5 text-sm">
              Manage your agreements, brochures, and ownership documents
            </p>
          </div>
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="h-11 px-5 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#C9A961] to-[#D4B978] hover:from-[#b89a52] hover:to-[#c4a96d] text-[#0A1F44] shadow-lg shadow-[#C9A961]/20 hover:shadow-xl hover:shadow-[#C9A961]/30 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
            data-ocid="documents.upload_button"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Document
          </Button>
        </motion.div>

        {/* ─── Folder Tabs ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap gap-2"
          data-ocid="documents.folder_tabs"
        >
          {FOLDERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFolder(f)}
              className={`relative px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                activeFolder === f
                  ? "bg-[#0A1F44] text-white shadow-md shadow-[#0A1F44]/20"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              data-ocid={`documents.folder_tab.${f.replace(/ /g, "_").toLowerCase()}`}
            >
              <span className="flex items-center gap-2">
                {f}
                <span
                  className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                    activeFolder === f
                      ? "bg-white/20 text-white"
                      : "bg-muted-foreground/10 text-muted-foreground"
                  }`}
                >
                  {folderCounts[f] ?? 0}
                </span>
              </span>
            </button>
          ))}
        </motion.div>

        {/* ─── Upload Zone ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          <button
            type="button"
            className={`relative w-full border-2 border-dashed rounded-2xl p-8 sm:p-10 flex flex-col items-center gap-4 cursor-pointer transition-all duration-300 overflow-hidden ${
              isDragOver
                ? "border-[#C9A961] bg-[#C9A961]/5 shadow-lg shadow-[#C9A961]/10"
                : "border-border bg-card/50 hover:border-[#0A1F44]/30 hover:bg-card"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            data-ocid="documents.dropzone"
          >
            {isDragOver && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-br from-[#C9A961]/5 to-transparent pointer-events-none"
              />
            )}
            <motion.div
              animate={isDragOver ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors duration-300 ${
                isDragOver
                  ? "bg-gradient-to-br from-[#C9A961]/20 to-[#C9A961]/5"
                  : "bg-gradient-to-br from-[#0A1F44]/5 to-[#C9A961]/5"
              }`}
            >
              <Upload
                className={`w-7 h-7 transition-colors duration-300 ${isDragOver ? "text-[#C9A961]" : "text-[#0A1F44]/40"}`}
              />
            </motion.div>
            <div className="text-center">
              <p className="text-sm font-semibold text-foreground">
                Drop files here
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                or{" "}
                <span className="text-[#0A1F44] font-medium underline underline-offset-2 decoration-[#C9A961]/50">
                  click to browse
                </span>
              </p>
            </div>
            <p className="text-xs text-muted-foreground/60">
              PDF, JPG, PNG, DOCX up to 50MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.docx"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                setPendingFiles((prev) => [...prev, ...files]);
                setUploadProgress((prev) => {
                  const next = { ...prev };
                  for (const f of files) {
                    next[f.name] = 0;
                  }
                  return next;
                });
              }}
            />
          </button>
        </motion.div>

        {/* ─── Pending Files ───────────────────────────────────────────── */}
        <AnimatePresence>
          {pendingFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-card border border-border/60 rounded-2xl p-5 space-y-3 overflow-hidden"
              data-ocid="documents.pending_files"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">
                  {pendingFiles.length} file{pendingFiles.length > 1 ? "s" : ""}{" "}
                  ready to upload
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setPendingFiles([]);
                    setUploadProgress({});
                  }}
                  className="text-xs text-muted-foreground hover:text-red-500 transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                <AnimatePresence>
                  {pendingFiles.map((f, i) => (
                    <UploadProgressCard
                      key={`${f.name}-${i}`}
                      file={f}
                      progress={uploadProgress[f.name] ?? 0}
                      onRemove={() =>
                        setPendingFiles((prev) =>
                          prev.filter((_, j) => j !== i),
                        )
                      }
                    />
                  ))}
                </AnimatePresence>
              </div>
              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full h-11 rounded-xl font-semibold bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 transition-all duration-300"
                data-ocid="documents.confirm_upload_button"
              >
                {uploading ? (
                  <span className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "linear",
                      }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Uploading…
                  </span>
                ) : (
                  `Upload ${pendingFiles.length} file${pendingFiles.length > 1 ? "s" : ""}`
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Documents Grid ──────────────────────────────────────────── */}
        {loading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            data-ocid="documents.loading_state"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
              <DocumentSkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No documents in this folder"
            description="Upload your first document to get started managing your files."
            actionLabel="Upload First Document"
            onAction={() => fileInputRef.current?.click()}
            data-ocid="documents.empty_state"
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            data-ocid="documents.grid"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.4,
                    delay: i * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group bg-card border border-border/60 rounded-2xl p-5 cursor-pointer hover:border-[#0A1F44]/20 hover:shadow-elevated transition-all duration-300 hover:-translate-y-1"
                  onClick={() => setPreviewDoc(doc)}
                  data-ocid={`documents.item.${i + 1}`}
                >
                  {/* Icon + Type badge */}
                  <div className="flex items-start justify-between mb-4">
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                      }}
                      className={`w-14 h-14 rounded-xl ${getDocIconBg(doc.type)} flex items-center justify-center`}
                    >
                      <DocIcon type={doc.type} />
                    </motion.div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md bg-muted text-muted-foreground">
                      {doc.type}
                    </span>
                  </div>

                  {/* Document info */}
                  <div className="mb-4">
                    <p
                      className="font-semibold text-sm text-foreground line-clamp-2 leading-snug"
                      title={doc.name}
                    >
                      {doc.name}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs font-mono text-muted-foreground tabular-nums">
                        {formatSize(doc.size)}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(parseISO(doc.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                    <span className="inline-block mt-2 text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#0A1F44]/5 text-[#0A1F44]/70 dark:bg-[#C9A961]/10 dark:text-[#C9A961]/70">
                      {doc.folder}
                    </span>
                  </div>

                  {/* Action buttons */}
                  <div
                    className="flex gap-2 pt-3 border-t border-border/40"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-medium text-[#0A1F44] bg-[#0A1F44]/5 hover:bg-[#0A1F44]/10 dark:text-[#C9A961] dark:bg-[#C9A961]/5 dark:hover:bg-[#C9A961]/10 transition-colors"
                      data-ocid={`documents.preview_button.${i + 1}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <a
                      href={doc.url}
                      download
                      className="flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-[#0A1F44] hover:bg-[#0A1F44]/5 transition-colors"
                      data-ocid={`documents.download_button.${i + 1}`}
                      aria-label="Download"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setShareDoc(doc)}
                      className="flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-[#C9A961] hover:bg-[#C9A961]/5 transition-colors"
                      data-ocid={`documents.share_button.${i + 1}`}
                      aria-label="Share"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* ─── Preview Dialog ──────────────────────────────────────────────── */}
      <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
        <DialogContent
          className="max-w-3xl rounded-2xl border-border/50 p-0 overflow-hidden"
          data-ocid="documents.preview_dialog"
        >
          {/* Glass-morphism header */}
          <div className="glass-strong px-6 py-4 border-b border-border/30">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${getDocIconBg(previewDoc?.type ?? "PDF")} flex items-center justify-center flex-shrink-0`}
                >
                  <DocIcon type={previewDoc?.type ?? "PDF"} />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-foreground truncate">
                    {previewDoc?.name}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {previewDoc && formatSize(previewDoc.size)} ·{" "}
                    {previewDoc?.folder}
                  </p>
                </div>
              </DialogTitle>
            </DialogHeader>
          </div>

          {/* Document viewer */}
          <div className="p-6">
            {previewDoc &&
              (previewDoc.type === "JPG" || previewDoc.type === "PNG" ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl overflow-hidden bg-muted/30"
                >
                  <img
                    src={previewDoc.url}
                    alt={previewDoc.name}
                    className="w-full max-h-[60vh] object-contain"
                  />
                </motion.div>
              ) : previewDoc.type === "PDF" ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-16 px-6 rounded-xl bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/10 border border-red-100 dark:border-red-900/20"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-100 to-orange-100 dark:from-red-900/30 dark:to-orange-900/20 flex items-center justify-center mb-4">
                    <FileText className="w-10 h-10 text-red-500" />
                  </div>
                  <p className="text-lg font-semibold text-foreground mb-1">
                    PDF Document
                  </p>
                  <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
                    PDF preview is not available in the browser. Download the
                    file to view it.
                  </p>
                  <a href={previewDoc.url} download>
                    <Button className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20">
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </a>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-16 px-6 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/10 border border-blue-100 dark:border-blue-900/20"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/20 flex items-center justify-center mb-4">
                    <File className="w-10 h-10 text-blue-500" />
                  </div>
                  <p className="text-lg font-semibold text-foreground mb-1">
                    {previewDoc.type} Document
                  </p>
                  <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
                    Preview not available for this file type. Download to open
                    it.
                  </p>
                  <a href={previewDoc.url} download>
                    <Button className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20">
                      <Download className="w-4 h-4 mr-2" />
                      Download File
                    </Button>
                  </a>
                </motion.div>
              ))}
          </div>

          {/* Footer actions */}
          <div className="px-6 py-4 border-t border-border/30 flex items-center justify-between bg-muted/20">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              Uploaded{" "}
              {previewDoc &&
                format(parseISO(previewDoc.createdAt), "MMM d, yyyy · h:mm a")}
            </div>
            <div className="flex gap-2">
              {previewDoc && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg h-9 gap-1.5"
                    onClick={() => {
                      setShareDoc(previewDoc);
                      setPreviewDoc(null);
                    }}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share
                  </Button>
                  <a href={previewDoc.url} download>
                    <Button
                      size="sm"
                      className="rounded-lg h-9 gap-1.5 bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </Button>
                  </a>
                </>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Share Link Modal ────────────────────────────────────────────── */}
      <ShareLinkModal
        doc={shareDoc}
        open={!!shareDoc}
        onClose={() => setShareDoc(null)}
      />
    </DashboardLayout>
  );
}
