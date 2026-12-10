"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  FileText,
  Filter,
  FolderClosed,
  Heart,
  Image as ImageIcon,
  Megaphone,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { blogCategoriesApi, type BlogCategory } from "@/lib/blogCategoriesApi";

const PAGE_SIZE = 10;

const iconPool = [Heart, Bell, BookOpen, UsersRound, Megaphone, FileText, ImageIcon];

function toast(icon: "success" | "error", title: string) {
  Swal.fire({ toast: true, position: "top-end", icon, title, showConfirmButton: false, timer: 2200 });
}

function MetricCard({
  icon,
  iconClass,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <article className="flex min-h-[56px] items-center gap-[10px] rounded-[7px] border border-[#e7e9ec] bg-white px-[12px] py-[7px] shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
      <div className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full ${iconClass}`}>
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9.5px] font-extrabold text-[#34435e]">{label}</p>
        <div className="mt-[2px] flex items-baseline gap-[6px]">
          <span className="text-[17px] font-extrabold leading-none tracking-[-0.03em] text-[#10204a]">
            {value}
          </span>
          <span className="truncate text-[9px] font-semibold text-[#66738b]">{note}</span>
        </div>
      </div>
    </article>
  );
}

export default function ManageCategoriesPage({ onBack }: { onBack?: () => void } = {}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sort, setSort] = useState("Sort By: Newest");
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await blogCategoriesApi.list();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError(err instanceof ApiRequestError ? err.message : "Could not load blog categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleEdit = (item: BlogCategory) => {
    router.push(`/blogs/categories/new?id=${item._id}`);
  };

  const handleDelete = async (item: BlogCategory) => {
    const confirmed = await Swal.fire({
      title: `Delete "${item.name}"?`,
      text: "This cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    });
    if (!confirmed.isConfirmed) return;

    setActionLoadingId(item._id);
    try {
      await blogCategoriesApi.remove(item._id);
      toast("success", "Category deleted");
      await load();
    } catch (err) {
      toast("error", err instanceof ApiRequestError ? err.message : "Could not delete this category.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const stats = useMemo(() => {
    const published = categories.filter((item) => item.visibility === "Published").length;
    const hidden = categories.length - published;
    const posts = categories.reduce((sum, item) => sum + (item.postCount || 0), 0);
    return { total: categories.length, published, hidden, posts };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    let list = categories.filter((item) => {
      const searchMatch =
        !query ||
        `${item.name} ${item.slug} ${item.shortDescription || ""} ${item.description || ""}`
          .toLowerCase()
          .includes(query.toLowerCase());

      const statusMatch =
        statusFilter === "All Status" || item.visibility === statusFilter;

      return searchMatch && statusMatch;
    });

    if (sort === "Sort By: Name A-Z") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "Sort By: Oldest") {
      list = [...list].sort((a, b) => b.order - a.order);
    }

    return list;
  }, [categories, query, statusFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filteredCategories.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <main
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className="h-full min-h-0 w-full overflow-y-auto overflow-x-hidden bg-[#fffefb] px-[14px] py-[10px] text-[#142347] [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300"
    >
      <div className="min-h-full w-full">
        {/* HEADER */}
        <header className="flex items-center justify-between gap-[12px]">
          <div>
            <h1 className="text-[22px] font-extrabold leading-none tracking-[-0.03em] text-[#075b33]">
              Manage Categories
            </h1>

            <nav className="mt-[4px] flex items-center gap-[6px] text-[10px] font-semibold text-[#1d2b58]">
              <span
                onClick={() => router.push("/")}
                className="cursor-pointer transition hover:text-[#075b33]"
              >
                Dashboard
              </span>
              <span className="text-[#7b8597]">›</span>
              <span
                onClick={() => {
                  if (onBack) onBack();
                  else router.push("/blogs");
                }}
                className="cursor-pointer transition hover:text-[#075b33]"
              >
                Blog &amp; Awareness
              </span>
              <span className="text-[#7b8597]">›</span>
              <span className="text-[#075b33]">Manage Categories</span>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => router.push("/blogs/categories/new")}
            className="inline-flex h-[34px] items-center gap-[6px] rounded-[6px] bg-[linear-gradient(180deg,#076636_0%,#03542c_100%)] px-[16px] text-[10px] font-bold text-white shadow-[0_4px_10px_rgba(5,94,49,.12)] transition hover:opacity-95"
          >
            <Plus className="h-[14px] w-[14px]" />
            Add New Category
          </button>
        </header>

        {/* STATS */}
        <section className="mt-[10px] grid grid-cols-4 gap-[10px]">
          <MetricCard
            icon={<FolderClosed className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-emerald-50 text-emerald-700"
            label="Total Categories"
            value={loading ? "..." : String(stats.total)}
            note="All Blog &amp; Awareness Categories"
          />

          <MetricCard
            icon={<FileText className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-violet-50 text-violet-700"
            label="Published"
            value={loading ? "..." : String(stats.published)}
            note="Visible on website"
          />

          <MetricCard
            icon={<EyeOff className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-amber-50 text-amber-700"
            label="Hidden"
            value={loading ? "..." : String(stats.hidden)}
            note="Not visible on website"
          />

          <MetricCard
            icon={<FileText className="h-[16px] w-[16px]" strokeWidth={1.7} />}
            iconClass="bg-blue-50 text-blue-700"
            label="Total Posts"
            value={loading ? "..." : String(stats.posts)}
            note="Across all categories"
          />
        </section>

        {/* TABLE CARD */}
        <section className="mt-[16px] rounded-[10px] border border-[#e7e9ec] bg-white p-[12px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
          {/* FILTER BAR */}
          <div className="grid grid-cols-[minmax(280px,1fr)_170px_42px_minmax(20px,1fr)_205px] items-center gap-[10px]">
            <label className="relative">
              <Search className="absolute left-[13px] top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#5d6b84]" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search categories..."
                className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white pl-[40px] pr-[12px] text-[10.5px] font-semibold text-[#273655] outline-none placeholder:text-[#8b95a7]"
              />
            </label>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="h-[40px] rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] text-[10px] font-bold text-[#2a3855] outline-none"
            >
              <option>All Status</option>
              <option>Published</option>
              <option>Hidden</option>
            </select>

            <button
              type="button"
              className="grid h-[40px] w-[40px] place-items-center rounded-[6px] border border-[#dfe4e8] bg-white text-[#44516a]"
            >
              <Filter className="h-[14px] w-[14px]" />
            </button>

            <div />

            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="h-[40px] rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] text-[10px] font-bold text-[#35445f] outline-none"
            >
              <option>Sort By: Newest</option>
              <option>Sort By: Oldest</option>
              <option>Sort By: Name A-Z</option>
            </select>
          </div>

          {/* TABLE */}
          <div className="mt-[10px] overflow-hidden rounded-[7px] border border-[#eceff1]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] border-collapse text-left">
                <thead>
                  <tr className="h-[40px] border-b border-[#edf0f2] bg-[#fafbfc] text-[9px] font-extrabold uppercase tracking-[0.04em] text-[#44516a]">
                    <th className="w-[42px] px-[12px]"></th>
                    <th className="px-[12px]">Category</th>
                    <th className="px-[12px]">Description</th>
                    <th className="px-[12px] text-center">Total Posts</th>
                    <th className="px-[12px] text-center">Status</th>
                    <th className="px-[12px] text-center">Order</th>
                    <th className="px-[12px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[10px] font-semibold text-[#66738b]">
                        Loading categories…
                      </td>
                    </tr>
                  ) : loadError ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[10px] font-semibold text-red-600">
                        {loadError}
                      </td>
                    </tr>
                  ) : pageItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[10px] font-semibold text-[#66738b]">
                        {categories.length === 0
                          ? "No categories yet. Add your first category to get started."
                          : "No categories match your filters."}
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((item, index) => {
                    const Icon = iconPool[index % iconPool.length];
                    const busy = actionLoadingId === item._id;

                    return (
                      <tr
                        key={item._id}
                        className="h-[64px] border-b border-[#eef0f2] align-middle last:border-b-0 hover:bg-slate-50/50"
                      >
                        <td className="px-[12px] text-center">
                          <MoreVertical className="mx-auto h-[14px] w-[14px] text-[#8a95a8]" />
                        </td>

                        <td className="px-[12px]">
                          <div className="flex min-w-[250px] items-center gap-[14px]">
                            <div className="grid h-[44px] w-[44px] shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef7f1] text-[#147044]">
                              {item.icon || item.image ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={item.icon || item.image} alt={item.name} className="h-full w-full object-cover" />
                              ) : (
                                <Icon className="h-[21px] w-[21px]" strokeWidth={1.7} />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold text-[#19274a]">
                                {item.name}
                              </p>
                              <p className="mt-[5px] text-[9px] font-semibold text-[#68758d]">
                                {item.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-[12px]">
                          <p className="max-w-[390px] text-[10.5px] font-semibold leading-[1.55] text-[#55627a]">
                            {item.shortDescription || item.description || "—"}
                          </p>
                        </td>

                        <td className="px-[12px] text-center">
                          <span className="text-[10px] font-extrabold text-[#2563eb]">
                            {item.postCount}
                          </span>
                        </td>

                        <td className="px-[12px] text-center">
                          <span
                            className={`inline-flex rounded-[5px] border px-[10px] py-[5px] text-[9px] font-bold ${item.visibility === "Published"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                              }`}
                          >
                            {item.visibility}
                          </span>
                        </td>

                        <td className="px-[12px] text-center">
                          <span className="text-[10px] font-bold text-[#34425e]">
                            {item.order}
                          </span>
                        </td>

                        <td className="px-[12px]">
                          <div className="flex items-center justify-center gap-[18px]">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleEdit(item)}
                              className="text-[#263650] transition hover:text-[#075b33] disabled:opacity-40"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil className="h-[16px] w-[16px]" />
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDelete(item)}
                              className="text-[#d74a40] transition hover:text-red-700 disabled:opacity-40"
                              aria-label={`Delete ${item.name}`}
                            >
                              <Trash2 className="h-[16px] w-[16px]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex min-h-[56px] items-center justify-between gap-[14px] border-t border-[#edf0f2] px-[12px]">
              <p className="text-[9.5px] font-semibold text-[#47546c]">
                Showing {filteredCategories.length === 0 ? 0 : startIndex + 1} to {startIndex + pageItems.length} of {categories.length} categories
              </p>

              <div className="flex items-center gap-[10px]">
                <div className="flex items-center gap-[6px]">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                    className="grid h-[34px] w-[34px] place-items-center rounded-[5px] border border-[#dfe3e7] bg-white disabled:opacity-40"
                  >
                    <ChevronLeft className="h-[13px] w-[13px]" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      className={`grid h-[34px] min-w-[34px] place-items-center rounded-[5px] px-[6px] text-[9px] font-bold ${pageNum === currentPage
                          ? "bg-[#075b33] text-white"
                          : "border border-[#dfe3e7] bg-white text-[#35445f]"
                        }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(currentPage + 1)}
                    className="grid h-[34px] w-[34px] place-items-center rounded-[5px] border border-[#dfe3e7] bg-white disabled:opacity-40"
                  >
                    <ChevronRight className="h-[13px] w-[13px]" />
                  </button>
                </div>

                <select className="h-[34px] rounded-[5px] border border-[#dfe3e7] bg-white px-[10px] text-[9px] font-bold text-[#35445f]">
                  <option>10 / page</option>
                </select>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
