import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { getConversations, sendMessage } from "@/services/api";
import type { Conversation, Message } from "@/types";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import {
  ArrowLeft,
  CheckCheck,
  ChevronDown,
  MessageSquare,
  MoreVertical,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const QUICK_REPLIES = [
  "I'll get back to you shortly.",
  "Let me schedule a visit for you.",
  "Please share your preferred time slot.",
  "The property is still available. Would you like to see it?",
  "Thank you for your interest. I'll share the details.",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatMessageTime(timestamp: string) {
  const date = parseISO(timestamp);
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return `Yesterday, ${format(date, "h:mm a")}`;
  return format(date, "MMM d, h:mm a");
}

function formatConversationTime(timestamp: string) {
  const date = parseISO(timestamp);
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}

/* ─── Skeleton Components ─────────────────────────────────────────────── */

function ConversationSkeleton() {
  return (
    <div className="flex items-start gap-3 px-4 py-3.5">
      <div className="w-11 h-11 rounded-full bg-muted skeleton-shimmer flex-shrink-0" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 bg-muted rounded skeleton-shimmer" />
          <div className="h-3 w-12 bg-muted rounded skeleton-shimmer" />
        </div>
        <div className="flex items-center justify-between">
          <div className="h-3 w-full bg-muted rounded skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

function ChatSkeleton() {
  return (
    <div className="flex-1 flex flex-col p-5 space-y-4">
      <div className="flex justify-start">
        <div className="max-w-[65%] space-y-2">
          <div className="h-12 w-56 bg-muted rounded-2xl rounded-tl-sm skeleton-shimmer" />
          <div className="h-3 w-16 bg-muted rounded skeleton-shimmer ml-1" />
        </div>
      </div>
      <div className="flex justify-end">
        <div className="max-w-[65%] space-y-2">
          <div className="h-10 w-48 bg-muted rounded-2xl rounded-tr-sm skeleton-shimmer" />
          <div className="h-3 w-16 bg-muted rounded skeleton-shimmer ml-auto mr-1" />
        </div>
      </div>
      <div className="flex justify-start">
        <div className="max-w-[65%] space-y-2">
          <div className="h-14 w-64 bg-muted rounded-2xl rounded-tl-sm skeleton-shimmer" />
          <div className="h-3 w-16 bg-muted rounded skeleton-shimmer ml-1" />
        </div>
      </div>
    </div>
  );
}

/* ─── Typing Indicator ────────────────────────────────────────────────── */

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-start"
    >
      <div className="bg-muted/80 dark:bg-muted/60 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
        <motion.span
          className="w-2 h-2 rounded-full bg-muted-foreground/50"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.6,
            repeat: Number.POSITIVE_INFINITY,
            delay: 0,
          }}
        />
        <motion.span
          className="w-2 h-2 rounded-full bg-muted-foreground/50"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.6,
            repeat: Number.POSITIVE_INFINITY,
            delay: 0.15,
          }}
        />
        <motion.span
          className="w-2 h-2 rounded-full bg-muted-foreground/50"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.6,
            repeat: Number.POSITIVE_INFINITY,
            delay: 0.3,
          }}
        />
      </div>
    </motion.div>
  );
}

/* ─── Property Attachment Card ────────────────────────────────────────── */

function _PropertyAttachmentCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-2 bg-white/50 dark:bg-white/5 rounded-xl border border-border/50 overflow-hidden max-w-[240px]"
    >
      <div className="h-24 bg-gradient-to-br from-[#0A1F44]/10 to-[#C9A961]/10 flex items-center justify-center">
        <div className="w-10 h-10 rounded-lg bg-[#0A1F44]/10 flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-[#0A1F44]/40" />
        </div>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-foreground truncate">
          3BHK Alkapuri Apartment
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">₹1.85 Cr</p>
        <button
          type="button"
          className="mt-2 text-xs font-medium text-[#0A1F44] dark:text-[#C9A961] hover:underline"
        >
          View Property →
        </button>
      </div>
    </motion.div>
  );
}

/* ─── Main Component ────────────────────────────────────────────────────── */

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/conversations
    getConversations().then((data) => {
      setConversations(data);
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const filtered = conversations.filter((c) =>
    c.participantName.toLowerCase().includes(search.toLowerCase()),
  );

  const active = conversations.find((c) => c.id === activeId);
  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  async function handleSend() {
    if (!messageInput.trim() || !activeId) return;
    setSending(true);
    try {
      // 🔌 BACKEND HOOK: Replace with actual API — POST /api/conversations/:id/messages
      const msg = await sendMessage(activeId, messageInput.trim());
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? {
                ...c,
                messages: [...c.messages, msg],
                lastMessage: msg.content,
                lastMessageTime: msg.timestamp,
                unreadCount: 0,
              }
            : c,
        ),
      );
      setMessageInput("");
      // Simulate typing indicator from other side
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 2000);
    } finally {
      setSending(false);
    }
  }

  function handleQuickReply(text: string) {
    setMessageInput(text);
    setShowQuickReplies(false);
    inputRef.current?.focus();
  }

  function handleConversationClick(convId: string) {
    setActiveId(convId);
    setMobileChatOpen(true);
    // Mark as read
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c)),
    );
  }

  return (
    <DashboardLayout>
      <div
        className="flex h-[calc(100vh-8rem)] bg-card border border-border rounded-2xl overflow-hidden shadow-card"
        data-ocid="messages.page"
      >
        {/* ─── Left Pane: Conversation List ─────────────────────────────── */}
        <div
          className={`${mobileChatOpen ? "hidden md:flex" : "flex"} w-full md:w-[340px] lg:w-[380px] flex-shrink-0 border-r border-border flex-col bg-gradient-to-b from-card to-muted/20`}
        >
          {/* Header */}
          <div className="px-5 pt-5 pb-3">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display font-bold text-xl text-foreground tracking-tight">
                  Messages
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {totalUnread > 0
                    ? `${totalUnread} unread conversation${totalUnread > 1 ? "s" : ""}`
                    : "All caught up"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#142C5C] flex items-center justify-center shadow-lg shadow-[#0A1F44]/20">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
              <input
                type="text"
                placeholder="Search conversations…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 text-sm bg-muted/50 border border-border/60 rounded-xl
                  placeholder:text-muted-foreground/50
                  focus:outline-none focus:ring-2 focus:ring-[#C9A961]/30 focus:border-[#C9A961]/40
                  transition-all duration-200"
                data-ocid="messages.search_input"
              />
            </div>
          </div>

          {/* Conversation List */}
          <div
            className="flex-1 overflow-y-auto scrollbar-hide"
            data-ocid="messages.conversation_list"
          >
            {loading ? (
              <div className="space-y-1">
                <ConversationSkeleton />
                <ConversationSkeleton />
                <ConversationSkeleton />
                <ConversationSkeleton />
                <ConversationSkeleton />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12">
                <EmptyState
                  icon={MessageSquare}
                  title="No conversations"
                  description="Your messages will appear here when you start chatting with clients."
                  variant="compact"
                />
              </div>
            ) : (
              <AnimatePresence>
                {filtered.map((c, i) => (
                  <motion.button
                    key={c.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                    type="button"
                    onClick={() => handleConversationClick(c.id)}
                    className={`w-full flex items-start gap-3.5 px-5 py-3.5 text-left transition-all duration-200 group relative
                      ${
                        activeId === c.id
                          ? "bg-[#0A1F44]/[0.06] dark:bg-[#0A1F44]/20"
                          : "hover:bg-muted/40"
                      }`}
                    data-ocid={`messages.conversation.${i + 1}`}
                  >
                    {/* Active indicator */}
                    {activeId === c.id && (
                      <motion.div
                        layoutId="active-conversation"
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#C9A961] to-[#0A1F44]"
                      />
                    )}

                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold
                        ${
                          activeId === c.id
                            ? "bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white shadow-lg shadow-[#0A1F44]/20"
                            : "bg-gradient-to-br from-[#0A1F44]/10 to-[#C9A961]/10 text-[#0A1F44] dark:text-[#C9A961]"
                        }`}
                      >
                        {getInitials(c.participantName)}
                      </div>
                      {/* Online dot */}
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-card" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-semibold text-sm truncate ${
                            c.unreadCount > 0
                              ? "text-foreground"
                              : "text-foreground/80"
                          }`}
                        >
                          {c.participantName}
                        </span>
                        <span className="text-[11px] text-muted-foreground flex-shrink-0 font-medium">
                          {formatConversationTime(c.lastMessageTime)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-1 gap-2">
                        <p
                          className={`text-[13px] truncate pr-1 leading-relaxed ${
                            c.unreadCount > 0
                              ? "text-foreground/80 font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {c.lastMessage}
                        </p>
                        {c.unreadCount > 0 && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="bg-gradient-to-r from-[#0A1F44] to-[#142C5C] text-white rounded-full text-[11px] 
                              min-w-[20px] h-5 px-1.5 flex items-center justify-center flex-shrink-0 font-bold shadow-sm"
                          >
                            {c.unreadCount}
                          </motion.span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* ─── Right Pane: Chat Area ────────────────────────────────────── */}
        <div
          className={`${mobileChatOpen ? "flex" : "hidden md:flex"} flex-1 flex-col min-w-0 bg-gradient-to-b from-background to-muted/10`}
        >
          {active ? (
            <>
              {/* Chat Header */}
              <div
                className="flex items-center gap-3.5 px-5 py-3.5 border-b border-border bg-card/80 backdrop-blur-sm"
                data-ocid="messages.chat_header"
              >
                {/* Mobile back button */}
                <button
                  type="button"
                  onClick={() => setMobileChatOpen(false)}
                  className="md:hidden p-2 -ml-2 rounded-lg hover:bg-muted transition-colors"
                  aria-label="Back to conversations"
                  data-ocid="messages.back_button"
                >
                  <ArrowLeft className="w-5 h-5 text-foreground" />
                </button>

                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white flex items-center justify-center text-sm font-bold shadow-lg shadow-[#0A1F44]/20">
                    {getInitials(active.participantName)}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-card animate-pulse-dot" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">
                    {active.participantName}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      Online
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="p-2.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
                    aria-label="Call"
                    data-ocid="messages.call_button"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    className="p-2.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
                    aria-label="More options"
                    data-ocid="messages.more_button"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              {loading ? (
                <ChatSkeleton />
              ) : (
                <div
                  className="flex-1 overflow-y-auto p-5 space-y-1 scrollbar-hide"
                  data-ocid="messages.chat_area"
                >
                  {/* Date separator */}
                  <div className="flex items-center justify-center py-3">
                    <div className="h-px bg-border flex-1" />
                    <span className="px-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                      Today
                    </span>
                    <div className="h-px bg-border flex-1" />
                  </div>

                  {active.messages.map((msg: Message, msgIndex: number) => {
                    const showAvatar =
                      msgIndex === 0 ||
                      active.messages[msgIndex - 1].isOwn !== msg.isOwn;
                    const isLastInGroup =
                      msgIndex === active.messages.length - 1 ||
                      active.messages[msgIndex + 1].isOwn !== msg.isOwn;

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className={`flex ${msg.isOwn ? "justify-end" : "justify-start"} group`}
                      >
                        <div
                          className={`flex items-end gap-2 max-w-[75%] ${msg.isOwn ? "flex-row-reverse" : "flex-row"}`}
                        >
                          {/* Avatar for received messages */}
                          {!msg.isOwn && showAvatar && (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#0A1F44]/20 to-[#C9A961]/20 flex items-center justify-center text-[10px] font-bold text-[#0A1F44] dark:text-[#C9A961] flex-shrink-0 mb-1">
                              {getInitials(msg.senderName)}
                            </div>
                          )}
                          {!msg.isOwn && !showAvatar && (
                            <div className="w-7 flex-shrink-0" />
                          )}

                          {/* Bubble */}
                          <div
                            className={`relative px-4 py-2.5 text-[13px] leading-relaxed
                              ${
                                msg.isOwn
                                  ? "bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white rounded-2xl rounded-tr-sm shadow-lg shadow-[#0A1F44]/15"
                                  : "bg-card border border-border/60 text-foreground rounded-2xl rounded-tl-sm shadow-sm"
                              }
                              ${isLastInGroup ? (msg.isOwn ? "rounded-tr-sm" : "rounded-tl-sm") : ""}
                            `}
                          >
                            <p className="whitespace-pre-wrap">{msg.content}</p>

                            {/* Timestamp */}
                            <div
                              className={`flex items-center gap-1 mt-1.5 ${msg.isOwn ? "justify-end" : "justify-start"}`}
                            >
                              <span
                                className={`text-[10px] font-medium ${
                                  msg.isOwn
                                    ? "text-white/50"
                                    : "text-muted-foreground/70"
                                }`}
                              >
                                {formatMessageTime(msg.timestamp)}
                              </span>
                              {msg.isOwn && (
                                <CheckCheck className="w-3 h-3 text-emerald-400/70" />
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Typing indicator */}
                  {isTyping && <TypingIndicator />}

                  <div ref={messagesEndRef} />
                </div>
              )}

              {/* Input Area */}
              <div
                className="px-5 py-4 border-t border-border bg-card/80 backdrop-blur-sm"
                data-ocid="messages.input_area"
              >
                {/* Quick Replies */}
                <AnimatePresence>
                  {showQuickReplies && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: 10, height: 0 }}
                      className="mb-3 overflow-hidden"
                    >
                      <div className="flex flex-wrap gap-2">
                        {QUICK_REPLIES.map((r, i) => (
                          <button
                            key={`qr-${String(i)}`}
                            type="button"
                            onClick={() => handleQuickReply(r)}
                            className="px-3 py-1.5 text-xs font-medium bg-muted/60 hover:bg-muted 
                              border border-border/40 rounded-lg text-foreground/80 hover:text-foreground
                              transition-all duration-200 hover:shadow-sm"
                            data-ocid={`messages.quick_reply.${i + 1}`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-end gap-2">
                  {/* Attachment */}
                  <button
                    type="button"
                    className="p-2.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground 
                      transition-all duration-200 hover:scale-105 flex-shrink-0"
                    aria-label="Attach file"
                    data-ocid="messages.attach_button"
                  >
                    <Paperclip className="w-5 h-5" />
                  </button>

                  {/* Textarea */}
                  <div className="flex-1 relative">
                    <textarea
                      ref={inputRef}
                      rows={1}
                      className="w-full min-h-[44px] max-h-[120px] resize-none border border-border/60 rounded-xl 
                        px-4 py-2.5 text-sm bg-muted/30 text-foreground placeholder:text-muted-foreground/50
                        focus:outline-none focus:ring-2 focus:ring-[#C9A961]/25 focus:border-[#C9A961]/30
                        transition-all duration-200 scrollbar-hide"
                      placeholder="Type a message…"
                      value={messageInput}
                      onChange={(e) => {
                        setMessageInput(e.target.value);
                        e.target.style.height = "auto";
                        e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      data-ocid="messages.message_input"
                    />
                  </div>

                  {/* Emoji */}
                  <button
                    type="button"
                    className="p-2.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground 
                      transition-all duration-200 hover:scale-105 flex-shrink-0"
                    aria-label="Emoji"
                    data-ocid="messages.emoji_button"
                  >
                    <Smile className="w-5 h-5" />
                  </button>

                  {/* Quick Replies Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowQuickReplies((v) => !v)}
                    className={`p-2.5 rounded-xl transition-all duration-200 flex-shrink-0
                      ${showQuickReplies ? "bg-[#0A1F44]/10 text-[#0A1F44] dark:text-[#C9A961]" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
                    aria-label="Quick replies"
                    data-ocid="messages.quick_replies_toggle"
                  >
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${showQuickReplies ? "rotate-180" : ""}`}
                    />
                  </button>

                  {/* Send */}
                  <motion.button
                    type="button"
                    onClick={handleSend}
                    disabled={sending || !messageInput.trim()}
                    whileTap={{ scale: 0.95 }}
                    className={`p-3 rounded-xl flex-shrink-0 transition-all duration-200 shadow-lg
                      ${
                        messageInput.trim()
                          ? "bg-gradient-to-r from-[#0A1F44] to-[#142C5C] text-white hover:shadow-xl hover:shadow-[#0A1F44]/25 hover:-translate-y-0.5"
                          : "bg-muted text-muted-foreground"
                      } disabled:opacity-50 disabled:hover:translate-y-0`}
                    aria-label="Send"
                    data-ocid="messages.send_button"
                  >
                    <Send
                      className={`w-4 h-4 ${sending ? "animate-pulse" : ""}`}
                    />
                  </motion.button>
                </div>
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center bg-gradient-to-b from-background to-muted/10">
              <EmptyState
                icon={MessageSquare}
                title="Select a conversation"
                description="Choose a conversation from the list to start messaging with your clients and leads."
                actionLabel="Start New Chat"
                onAction={() => {
                  /* 🔌 BACKEND HOOK: Implement new conversation flow */
                }}
              />
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
