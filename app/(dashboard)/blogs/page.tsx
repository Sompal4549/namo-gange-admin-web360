"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ManageBlogCategoriesView from "@/components/blogs/ManageBlogCategoriesView";
import { blogsApi, BlogPost } from "@/lib/blogsApi";
import { blogCategoriesApi } from "@/lib/blogCategoriesApi";
import { PUBLIC_SITE_URL } from "@/lib/cmsPages";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderClosed,
  Info,
  Loader2,
  Megaphone,
  MessageCircleMore,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Tag,
  Trash2,
  X,
} from "lucide-react";

const categoryTone: Record<string, string> = {
  "Namo Gange Trust": "bg-emerald-50 text-emerald-700 border-emerald-200",
  Stories: "bg-amber-50 text-amber-700 border-amber-200",
  Awareness: "bg-blue-50 text-blue-700 border-blue-200",
  Guidance: "bg-violet-50 text-violet-700 border-violet-200",
  Campaigns: "bg-rose-50 text-rose-700 border-rose-200",
};

function MetricCard({
  icon,
  iconClass,
  label,
  value,
  lines,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  value: string;
  lines: React.ReactNode;
}) {
  return (
    <article className="flex min-h-[56px] items-center gap-[10px] rounded-[7px] border border-[#e7e9ec] bg-white px-[12px] py-[7px] shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
      <div className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full ${iconClass}`}>
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9.5px] font-semibold text-[#34435e]">{label}</p>
        <div className="mt-[2px] flex items-baseline gap-[6px]">
          <span className="text-[17px] font-semibold leading-none tracking-[-0.03em] text-[#10204a]">
            {value}
          </span>
          <div className="truncate text-[8.5px] font-semibold text-[#66738b]">{lines}</div>
        </div>
      </div>
    </article>
  );
}

export default function BlogAwarenessPage() {
  const router = useRouter();
  const [showCategories, setShowCategories] = useState(false);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [savedCategories, setSavedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Published" | "Draft">("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Interactive row states
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Dismiss notification after 4s
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Fetch blogs from API
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, cats] = await Promise.all([
        blogsApi.getAll(),
        blogCategoriesApi.list().catch(() => []),
      ]);
      setPosts(Array.isArray(data) ? data : []);
      setSavedCategories(
        Array.isArray(cats)
          ? cats.filter((c) => c.visibility !== "Hidden" && c.name).map((c) => c.name)
          : []
      );
    } catch (err: any) {
      setError(err?.message || "Failed to load blog posts from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Toggle publish status
  const handleToggleStatus = async (post: BlogPost) => {
    try {
      setActionLoadingId(post._id);
      const newStatus = !post.isPublished;
      await blogsApi.togglePublish(post._id, newStatus);
      setPosts((prev) =>
        prev.map((p) => (p._id === post._id ? { ...p, isPublished: newStatus } : p))
      );
      setNotification({
        type: "success",
        message: `Post marked as ${newStatus ? "Published" : "Draft"}`,
      });
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "Failed to update status" });
    } finally {
      setActionLoadingId(null);
      setActiveDropdownId(null);
    }
  };

  // Delete post
  const handleDeletePost = async (id: string) => {
    try {
      setActionLoadingId(id);
      await blogsApi.delete(id);
      setPosts((prev) => prev.filter((p) => p._id !== id));
      setNotification({ type: "success", message: "Post deleted successfully" });
      setDeleteConfirmId(null);
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "Failed to delete post" });
    } finally {
      setActionLoadingId(null);
      setActiveDropdownId(null);
    }
  };

  // Metrics calculation
  const metrics = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((p) => p.isPublished).length;
    const draft = total - published;
    const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);
    const campaignsCount = posts.filter(
      (p) => p.isAwareness || p.category === "Awareness" || p.category === "Campaigns"
    ).length;

    const latestPost = [...posts].sort(
      (a, b) =>
        new Date(b.publishedAt || b.createdAt).getTime() -
        new Date(a.publishedAt || a.createdAt).getTime()
    )[0];

    const latestDate = latestPost
      ? new Date(latestPost.publishedAt || latestPost.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
        })
      : "—";

    return { total, published, draft, totalViews, campaignsCount, latestDate };
  }, [posts]);

  // Categories list
  const availableCategories = useMemo(() => {
    const set = new Set<string>(["Namo Gange Trust", "Stories", "Awareness", "Guidance", "Campaigns"]);
    savedCategories.forEach((name) => set.add(name));
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts, savedCategories]);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        (post.category && post.category.toLowerCase().includes(q)) ||
        (post.tags && post.tags.some((t) => t.toLowerCase().includes(q))) ||
        (post.author && post.author.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Published" ? post.isPublished : !post.isPublished);

      const matchesCategory = categoryFilter === "All" || post.category === categoryFilter;

      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [posts, searchQuery, statusFilter, categoryFilter]);

  // Awareness campaigns list
  const awarenessCampaigns = useMemo(() => {
    const list = posts.filter(
      (p) => p.isAwareness || p.category === "Awareness" || p.category === "Campaigns"
    );
    return list.slice(0, 5);
  }, [posts]);

  if (showCategories) {
    return <ManageBlogCategoriesView onBack={() => setShowCategories(false)} />;
  }

  return (
    <main
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className="h-full min-h-0 w-full overflow-y-auto overflow-x-hidden bg-[#fffefb] px-[18px] py-[14px] text-[#142347] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300"
    >
      <div className="min-h-full w-full">
        {/* Toast Notification */}
        {notification && (
          <div
            className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
              notification.type === "success"
                ? "border border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border border-rose-300 bg-rose-50 text-rose-900"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <Info className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="ml-2 hover:opacity-75 text-slate-500"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-2xl animate-in zoom-in-95 duration-150">
              <h3 className="text-sm font-bold text-slate-900">Delete Blog Post?</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete this blog post? This action cannot be undone.
              </p>
              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="rounded-md border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionLoadingId === deleteConfirmId}
                  onClick={() => handleDeletePost(deleteConfirmId)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition disabled:opacity-50"
                >
                  {actionLoadingId === deleteConfirmId ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HEADER */}
        <header className="flex items-start justify-between gap-[16px]">
          <div>
            <h1 className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#075b33]">
              Blog &amp; Awareness
            </h1>

            <nav className="mt-[10px] flex items-center gap-[8px] text-[11px] font-semibold text-[#1d2b58]">
              <span
                onClick={() => router.push("/")}
                className="cursor-pointer transition hover:text-[#075b33]"
              >
                Dashboard
              </span>
              <span className="text-[#7b8597]">›</span>
              <span className="text-[#075b33]">Blog &amp; Awareness</span>
            </nav>
          </div>

          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              onClick={fetchPosts}
              title="Refresh blog posts"
              disabled={loading}
              className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[7px] border border-[#dfe3e7] bg-white text-[#273655] hover:bg-slate-50 transition disabled:opacity-50"
            >
              <RefreshCw className={`h-[15px] w-[15px] ${loading ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowCategories(true)}
              className="inline-flex h-[42px] items-center gap-[9px] rounded-[7px] border border-[#dfe3e7] bg-white px-[20px] text-[10.5px] font-semibold text-[#273655] hover:bg-slate-50 transition"
            >
              <FolderClosed className="h-[15px] w-[15px]" />
              Manage Categories
            </button>

            <button
              type="button"
              onClick={() => router.push("/blogs/new")}
              className="inline-flex h-[42px] items-center gap-[9px] rounded-[7px] bg-[linear-gradient(180deg,#076636_0%,#03542c_100%)] px-[20px] text-[10.5px] font-semibold text-white shadow-[0_7px_16px_rgba(5,94,49,.12)] transition hover:opacity-95"
            >
              <Plus className="h-[15px] w-[15px]" />
              Add New Post
            </button>
          </div>
        </header>

        {/* METRICS ROW */}
        <section className="mt-[10px] grid grid-cols-4 gap-[10px]">
          <MetricCard
            icon={<FileText className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-emerald-50 text-emerald-700"
            label="Total Posts"
            value={loading ? "..." : String(metrics.total)}
            lines={
              <div className="flex items-center gap-[6px]">
                <span>Pub: {metrics.published}</span>
                <span className="text-[#9aa4b5]">|</span>
                <span>Draft: {metrics.draft}</span>
              </div>
            }
          />

          <MetricCard
            icon={<Eye className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-blue-50 text-blue-700"
            label="Total Views"
            value={loading ? "..." : metrics.totalViews.toLocaleString()}
            lines={<span className="font-semibold text-emerald-700">Live API</span>}
          />

          <MetricCard
            icon={<Megaphone className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-violet-50 text-violet-700"
            label="Campaigns"
            value={loading ? "..." : String(metrics.campaignsCount)}
            lines={
              <div className="flex items-center gap-[6px]">
                <span>Active: {metrics.campaignsCount}</span>
                <span className="text-[#9aa4b5]">|</span>
                <span>Initiatives</span>
              </div>
            }
          />

          <MetricCard
            icon={<CalendarDays className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-amber-50 text-amber-700"
            label="Latest Published"
            value={loading ? "..." : metrics.latestDate}
            lines={<span>Recent Update</span>}
          />
        </section>

        {/* MAIN SECTION */}
        <section className="mt-[20px] grid items-start gap-[20px] xl:grid-cols-[minmax(0,1.48fr)_minmax(360px,0.98fr)]">
          {/* LEFT: POSTS TABLE */}
          <section className="overflow-hidden rounded-[10px] border border-[#e6e9ec] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0f2] px-[20px] py-[12px]">
              <div>
                <h2 className="text-[14px] font-semibold text-[#17234a]">Recent Blog Posts</h2>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Showing {filteredPosts.length} of {posts.length} posts
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search posts..."
                    className="h-8 w-40 rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 text-[10.5px] font-medium text-slate-700 outline-none focus:border-emerald-600 focus:bg-white transition"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="h-8 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-[10.5px] font-medium text-slate-700 outline-none focus:border-emerald-600"
                >
                  <option value="All">All Status</option>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>

                {/* Category Filter */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-8 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-[10.5px] font-medium text-slate-700 outline-none focus:border-emerald-600"
                >
                  <option value="All">All Categories</option>
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Error banner */}
            {error && (
              <div className="m-4 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <span>{error}</span>
                <button
                  onClick={fetchPosts}
                  className="font-bold underline hover:text-rose-950 ml-2"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Table or Empty State */}
            <div className="overflow-x-auto min-h-[220px]">
              {loading ? (
                <div className="flex h-56 flex-col items-center justify-center gap-2 text-slate-400">
                  <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                  <span className="text-xs font-medium">Loading blog posts from database...</span>
                </div>
              ) : posts.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center p-6 text-center">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700 mb-3">
                    <FileText className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-800">No blog posts found</h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                    Posts created here will appear in this list. Existing website articles are editable in Pages &amp; CMS.
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <Link href="/pages/blogDetailPage" className="rounded-md border border-emerald-600 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                      Edit website articles
                    </Link>
                    <button
                      type="button"
                      onClick={() => router.push("/blogs/new")}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#076636] px-3.5 py-2 text-xs font-semibold text-white shadow hover:opacity-95 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create First Post
                    </button>
                  </div>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center p-6 text-center text-slate-500">
                  <Search className="h-6 w-6 text-slate-300 mb-2" />
                  <p className="text-xs font-medium">No posts match the current search or filters.</p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("All");
                      setCategoryFilter("All");
                    }}
                    className="mt-2 text-xs text-emerald-700 font-semibold hover:underline"
                  >
                    Reset all filters
                  </button>
                </div>
              ) : (
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="h-[42px] border-b border-[#edf0f2] text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#4a566d]">
                      <th className="px-[20px]">Title</th>
                      <th className="px-[10px] whitespace-nowrap">Category</th>
                      <th className="px-[10px]">Status</th>
                      <th className="px-[10px]">Views</th>
                      <th className="px-[10px] whitespace-nowrap">Date</th>
                      <th className="px-[10px] text-right pr-6">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPosts.map((post) => {
                      const postDate = post.publishedAt || post.createdAt;
                      const formattedDate = postDate
                        ? new Date(postDate).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—";

                      const categoryBadge =
                        categoryTone[post.category || "Namo Gange Trust"] ||
                        "bg-slate-50 text-slate-700 border-slate-200";

                      return (
                        <tr
                          key={post._id}
                          className="h-[64px] border-b border-[#eef0f2] last:border-b-0 hover:bg-[#fcfdfd] transition"
                        >
                          <td className="px-[20px]">
                            <div className="flex min-w-[285px] items-center gap-[12px]">
                              {post.coverImage ? (
                                <img
                                  src={post.coverImage}
                                  alt=""
                                  className="h-[42px] w-[66px] shrink-0 rounded-[6px] border border-[#e5e8eb] object-cover"
                                />
                              ) : (
                                <div className="grid h-[42px] w-[66px] shrink-0 place-items-center rounded-[6px] border border-[#e5e8eb] bg-slate-100 text-slate-400">
                                  <FileText className="h-4 w-4" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="max-w-[270px] truncate text-[10.5px] font-semibold leading-[1.45] text-[#19274a]">
                                  {post.title}
                                </p>
                                <p className="truncate max-w-[270px] text-[9px] text-slate-500">
                                  {post.excerpt || post.slug}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-[10px] whitespace-nowrap">
                            <span
                              className={`inline-flex whitespace-nowrap rounded-[5px] border px-[9px] py-[4px] text-[8px] font-semibold ${categoryBadge}`}
                            >
                              {post.category || "Namo Gange Trust"}
                            </span>
                          </td>

                          <td className="px-[10px]">
                            <span
                              className={`inline-flex items-center gap-1 rounded-[5px] border px-[9px] py-[4px] text-[8px] font-semibold ${
                                post.isPublished
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-amber-200 bg-amber-50 text-amber-700"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  post.isPublished ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                              />
                              {post.isPublished ? "Published" : "Draft"}
                            </span>
                          </td>

                          <td className="px-[10px] text-[9.5px] font-semibold text-[#34425e]">
                            {post.views ? post.views.toLocaleString() : "0"}
                          </td>

                          <td className="px-[10px] whitespace-nowrap text-[9.5px] font-semibold text-[#34425e]">
                            {formattedDate}
                          </td>

                          <td className="px-[10px] text-right pr-4">
                            <div className="flex items-center justify-end gap-1 relative">
                              {/* Quick Edit button */}
                              <button
                                type="button"
                                title="Edit post"
                                onClick={() => router.push(`/blogs/new?id=${post._id}`)}
                                className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-emerald-700 transition"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              {/* Quick toggle publish */}
                              <button
                                type="button"
                                title={post.isPublished ? "Unpublish (Move to Draft)" : "Publish Post"}
                                disabled={actionLoadingId === post._id}
                                onClick={() => handleToggleStatus(post)}
                                className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition disabled:opacity-50"
                              >
                                {actionLoadingId === post._id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                                ) : post.isPublished ? (
                                  <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                                )}
                              </button>

                              {/* Quick delete */}
                              <button
                                type="button"
                                title="Delete post"
                                onClick={() => setDeleteConfirmId(post._id)}
                                className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>

                              {/* Dropdown Menu Trigger */}
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveDropdownId(
                                      activeDropdownId === post._id ? null : post._id
                                    )
                                  }
                                  className="grid h-7 w-7 place-items-center rounded-md text-[#44516a] hover:bg-slate-100 transition"
                                >
                                  <MoreVertical className="h-[15px] w-[15px]" />
                                </button>

                                {/* Dropdown popover */}
                                {activeDropdownId === post._id && (
                                  <div
                                    onMouseLeave={() => setActiveDropdownId(null)}
                                    className="absolute right-0 top-full z-30 mt-1 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg text-left animate-in fade-in zoom-in-95 duration-100"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveDropdownId(null);
                                        router.push(`/blogs/new?id=${post._id}`);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                                    >
                                      <Pencil className="h-3.5 w-3.5 text-slate-500" />
                                      Edit Post
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleToggleStatus(post)}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                                    >
                                      {post.isPublished ? (
                                        <>
                                          <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                                          Move to Draft
                                        </>
                                      ) : (
                                        <>
                                          <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                          Publish Now
                                        </>
                                      )}
                                    </button>

                                    <a
                                      href={`${PUBLIC_SITE_URL}/blog/${post.slug}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={() => setActiveDropdownId(null)}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                                      View on Website
                                    </a>

                                    <div className="my-1 border-t border-slate-100" />

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveDropdownId(null);
                                        setDeleteConfirmId(post._id);
                                      }}
                                      className="flex w-full items-center gap-2 px-3 py-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition"
                                    >
                                      <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                                      Delete Post
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {posts.length > 0 && (
              <div className="flex h-[46px] w-full items-center justify-between border-t border-[#edf0f2] px-5 text-[10px] font-semibold text-[#14683d]">
                <span>Total {posts.length} entries registered in database</span>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("All");
                    setCategoryFilter("All");
                  }}
                  className="hover:underline flex items-center gap-1"
                >
                  Clear filters
                  <ArrowRight className="h-[12px] w-[12px]" />
                </button>
              </div>
            )}
          </section>

          {/* RIGHT: AWARENESS CAMPAIGNS */}
          <section className="overflow-hidden rounded-[10px] border border-[#e6e9ec] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
            <div className="flex h-[54px] items-center justify-between border-b border-[#edf0f2] px-[20px]">
              <h2 className="text-[14px] font-semibold text-[#17234a]">Awareness Campaigns</h2>
              <button
                type="button"
                onClick={() => router.push("/blogs/new?category=Awareness")}
                className="inline-flex items-center gap-[6px] text-[10px] font-semibold text-[#14683d] hover:underline"
              >
                + New Campaign
              </button>
            </div>

            <div className="px-[18px] py-1 divide-y divide-[#eef0f2]">
              {awarenessCampaigns.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-xs">
                  <Megaphone className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-700">No awareness campaigns active</p>
                  <p className="text-[10px] mt-1 text-slate-500">
                    Create a blog post categorized as &quot;Awareness&quot; or check &quot;Mark as Awareness Campaign&quot;.
                  </p>
                </div>
              ) : (
                awarenessCampaigns.map((campaign) => (
                  <div
                    key={campaign._id}
                    onClick={() => router.push(`/blogs/new?id=${campaign._id}`)}
                    className="grid min-h-[64px] grid-cols-[38px_minmax(0,1fr)_auto_20px] items-center gap-[12px] py-2 cursor-pointer hover:bg-slate-50/70 -mx-3 px-3 rounded-lg transition"
                  >
                    <div className="grid h-[38px] w-[38px] place-items-center rounded-[7px] bg-emerald-50 text-emerald-700 shrink-0">
                      <Megaphone className="h-[17px] w-[17px]" strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[10.5px] font-semibold text-[#19274a]">
                        {campaign.title}
                      </p>
                      <p className="mt-[2px] whitespace-nowrap text-[9px] font-semibold text-[#68758d]">
                        {campaign.publishedAt
                          ? new Date(campaign.publishedAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "Draft Campaign"}
                      </p>
                    </div>

                    <span
                      className={`rounded-[5px] border px-[10px] py-[3px] text-[8px] font-semibold ${
                        campaign.isPublished
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {campaign.isPublished ? "Active" : "Draft"}
                    </span>

                    <ChevronRight className="h-[14px] w-[14px] text-[#526078]" />
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => router.push("/blogs/new?category=Awareness")}
              className="flex h-[50px] w-full items-center justify-center gap-[8px] border-t border-[#edf0f2] text-[10px] font-semibold text-[#14683d] hover:bg-emerald-50/50 transition"
            >
              Create New Campaign Post
              <ArrowRight className="h-[13px] w-[13px]" />
            </button>
          </section>
        </section>

        {/* QUICK ACTIONS & CONTENT INSIGHTS */}
        <section className="mt-[20px] grid items-stretch gap-[20px] xl:grid-cols-[minmax(380px,0.76fr)_minmax(0,1fr)]">
          {/* Quick Actions */}
          <section className="rounded-[10px] border border-[#e6e9ec] bg-white px-[20px] py-[16px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
            <h2 className="text-[14px] font-semibold text-[#17234a]">Quick Actions</h2>

            <div className="mt-[18px] grid grid-cols-5 gap-[18px]">
              {[
                {
                  icon: Pencil,
                  label: "Add New Post",
                  action: () => router.push("/blogs/new"),
                },
                {
                  icon: Megaphone,
                  label: "Add Campaign",
                  action: () => router.push("/blogs/new?category=Awareness"),
                },
                {
                  icon: FolderClosed,
                  label: "Categories",
                  action: () => setShowCategories(true),
                },
                {
                  icon: FileText,
                  label: "Website Articles",
                  action: () => router.push("/pages/blogDetailPage"),
                },
                {
                  icon: MessageCircleMore,
                  label: "Public Blog",
                  action: () => window.open(`${PUBLIC_SITE_URL}/resources#articles`, "_blank"),
                },
              ].map(({ icon: Icon, label, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="min-w-0 text-center hover:opacity-80 transition group"
                >
                  <div className="mx-auto grid h-[64px] w-[64px] place-items-center rounded-[10px] bg-[linear-gradient(180deg,#eef7f1_0%,#f7faf8_100%)] text-[#14683d] group-hover:scale-105 transition-transform">
                    <Icon className="h-[26px] w-[26px]" strokeWidth={1.8} />
                  </div>
                  <span className="mt-[9px] block text-[8.5px] font-semibold leading-[1.35] text-[#293854]">
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Content Insights */}
          <section className="rounded-[10px] border border-[#e6e9ec] bg-white px-[20px] py-[16px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
            <h2 className="text-[14px] font-semibold text-[#17234a]">Content Insights (Live)</h2>

            <div className="mt-[18px] grid grid-cols-4 gap-[20px]">
              {[
                {
                  icon: <FileText className="h-[24px] w-[24px]" />,
                  iconClass: "bg-emerald-50 text-emerald-700",
                  value: String(metrics.published),
                  label: "Published Posts",
                  note: `${metrics.draft} draft remaining`,
                },
                {
                  icon: <Eye className="h-[24px] w-[24px]" />,
                  iconClass: "bg-blue-50 text-blue-700",
                  value: metrics.totalViews.toLocaleString(),
                  label: "Total Post Views",
                  note: "Direct visitor traffic",
                },
                {
                  icon: <Megaphone className="h-[24px] w-[24px]" />,
                  iconClass: "bg-violet-50 text-violet-700",
                  value: String(metrics.campaignsCount),
                  label: "Awareness Drives",
                  note: "Spreading dignity",
                },
                {
                  icon: <Share2 className="h-[24px] w-[24px]" />,
                  iconClass: "bg-amber-50 text-amber-700",
                  value: String(availableCategories.length),
                  label: "Categories",
                  note: "Organized content",
                },
              ].map((item) => (
                <div key={item.label} className="flex min-w-0 items-start gap-[12px]">
                  <div
                    className={`grid h-[48px] w-[48px] shrink-0 place-items-center rounded-full ${item.iconClass}`}
                  >
                    {item.icon}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[22px] font-semibold leading-none text-[#10204a]">
                      {item.value}
                    </p>
                    <p className="mt-[4px] text-[8.8px] font-semibold leading-[1.3] text-[#34425e]">
                      {item.label}
                    </p>
                    <p className="mt-[8px] text-[8px] font-semibold text-emerald-700">
                      {item.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </section>

        {/* TIP BANNER */}
        <section className="mt-[20px] flex min-h-[58px] items-center rounded-[8px] border border-[#dce8df] bg-[linear-gradient(90deg,#eef7f1,#f7fbf8)] px-[18px]">
          <div className="mr-[12px] grid h-[26px] w-[26px] place-items-center rounded-full border border-[#cfe1d4] bg-white text-[#0d6b3e]">
            <Info className="h-[15px] w-[15px]" />
          </div>

          <p className="text-[10px] font-semibold text-[#38654b]">
            <span className="font-semibold">Tip:</span> Consistent blogging and awareness
            campaigns help increase trust, engagement and support for our mission. All published posts
            instantly appear on the public portal at{" "}
            <a
              href={`${PUBLIC_SITE_URL}/resources#articles`}
              target="_blank"
              rel="noreferrer"
              className="underline font-bold text-emerald-800"
            >
              /resources
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}