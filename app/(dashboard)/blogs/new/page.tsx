"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FormExportButton from "@/components/common/FormExportButton";
import {
  ArrowLeft,
  CheckCircle2,
  Globe2,
  Image as ImageIcon,
  Loader2,
  Save,
  Send,
  Upload,
  X,
} from "lucide-react";
import { blogsApi, BlogPost } from "@/lib/blogsApi";
import { blogCategoriesApi } from "@/lib/blogCategoriesApi";
import { uploadApi } from "@/lib/uploadApi";
import { getMaxImageUploadKB } from "@/lib/uploadLimit";
import { cleanBlogHtml } from "@/lib/blogHtml";
import BlogRichEditor from "@/components/blogs/BlogRichEditor";
import BlogSlugField, { type SlugStatus } from "@/components/blogs/BlogSlugField";
import BlogSeoPanel, { EMPTY_SEO, useImageSize, type BlogSeoState } from "@/components/blogs/BlogSeoPanel";
import { FieldLabel, Panel, Toggle } from "@/components/blogs/blogFormUi";
import { blogUrl, isAutoCroppedOgImage, OG_IMAGE_SIZE, schemaJsonError, slugify } from "@/lib/blogSeo";

/** Where blog pictures are stored (the backend keeps every upload inside "namo-gange/") */
const BLOG_UPLOAD_FOLDER = "namo-gange/blogs";

/** Categories offered for a post: the website's article tabs first, then the admin's own ones. */
const BLOG_CATEGORIES = [
  "Namo Gange Trust",
  "Advance Planning",
  "Rituals & Traditions",
  "Family Support",
  "International Guidance",
  "Awareness",
  "Stories",
  "Guidance",
  "Campaigns",
];
const DEFAULT_CATEGORY = BLOG_CATEGORIES[0];

function encodeCanvas(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

const withExtension = (name: string, blob: Blob) =>
  new File([blob], name.replace(/\.[^.]+$/, "") + (blob.type === "image/webp" ? ".webp" : ".jpg"), { type: blob.type });

/**
 * Makes a picture small enough for the upload limit (Settings → Media & Uploads, 100 KB unless changed there):
 * resized to fit maxWidth × maxHeight, then saved as WebP (JPEG where the browser cannot) at a lower quality, and
 * smaller again, until it fits. A JPEG / PNG / WebP already under the limit is sent as it is.
 */
async function compressImage(file: File, maxWidth = 1440, maxHeight = 900): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") return file;
  const maxBytes = (await getMaxImageUploadKB()) * 1024;
  if (file.size <= maxBytes && ["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = objectUrl;
    });
    const naturalW = img?.naturalWidth || img?.width || 0;
    const naturalH = img?.naturalHeight || img?.height || 0;
    if (!img || !naturalW || !naturalH) return file;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    let scale = Math.min(1, maxWidth / naturalW, maxHeight / naturalH);
    let best: Blob | null = null;
    for (let round = 0; round < 8; round++) {
      canvas.width = Math.max(1, Math.round(naturalW * scale));
      canvas.height = Math.max(1, Math.round(naturalH * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.86, 0.76, 0.66, 0.56, 0.46]) {
        let blob = await encodeCanvas(canvas, "image/webp", quality);
        if (!blob || blob.type !== "image/webp") blob = await encodeCanvas(canvas, "image/jpeg", quality);
        if (!blob) continue;
        if (!best || blob.size < best.size) best = blob;
        if (blob.size <= maxBytes) return withExtension(file.name, blob);
      }
      scale *= 0.8; // still too big at the lowest quality: a smaller picture
    }
    // The limit could not be reached: send the smallest version (the upload then explains the limit)
    return best && best.size < file.size ? withExtension(file.name, best) : file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function BlogFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const initialCategoryParam = searchParams.get("category");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(initialCategoryParam || DEFAULT_CATEGORY);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [tags, setTags] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [coverImageAlt, setCoverImageAlt] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Detail Page Banner Image (Single Blog Post Top Banner)
  const [uploadedBanner, setUploadedBanner] = useState<string | null>(null);
  const [bannerImageAlt, setBannerImageAlt] = useState("");
  const [selectedBannerFile, setSelectedBannerFile] = useState<File | null>(null);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);

  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [visibility, setVisibility] = useState("Public");
  const [publishMode, setPublishMode] = useState<"now" | "later">("now");
  const [publishDate, setPublishDate] = useState("02 Jun 2026");
  const [publishTime, setPublishTime] = useState("10:00 AM");

  const [comments, setComments] = useState(true);
  const [homepage, setHomepage] = useState(true);
  const [awareness, setAwareness] = useState(initialCategoryParam === "Awareness");

  // Every SEO field of the post (meta, canonical, robots, Open Graph, Twitter / X, schema).
  const [seo, setSeo] = useState<BlogSeoState>(EMPTY_SEO);
  const updateSeo = (patch: Partial<BlogSeoState>) => setSeo((current) => ({ ...current, ...patch }));

  // Public URL: /blog/<slug>
  const [slug, setSlug] = useState("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [originalSlug, setOriginalSlug] = useState("");
  const [wasPublished, setWasPublished] = useState(false);
  // Last server check of the slug (only counts while it is for the slug currently typed).
  const [slugState, setSlugState] = useState<{ slug: string; status: SlugStatus; message?: string } | null>(null);
  const [postDates, setPostDates] = useState<{ publishedAt?: string; updatedAt?: string }>({});

  // Submission & Loading states
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Auto-slug generation from title if not manually touched
  useEffect(() => {
    if (!isSlugManuallyEdited && !editId) {
      setSlug(slugify(title));
    }
  }, [title, isSlugManuallyEdited, editId]);

  // Load saved blog categories so custom categories appear in the dropdown
  useEffect(() => {
    let active = true;
    blogCategoriesApi
      .list()
      .then((list) => {
        if (!active || !Array.isArray(list)) return;
        setCustomCategories(
          list.filter((c) => c.visibility !== "Hidden" && c.name).map((c) => c.name.trim())
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // If editId present, load existing post
  useEffect(() => {
    if (editId) {
      const loadPost = async () => {
        try {
          setLoadingExisting(true);
          const post = await blogsApi.getById(editId);
          if (post) {
            setTitle(post.title || "");
            setCategory(post.category || DEFAULT_CATEGORY);
            setTags(Array.isArray(post.tags) ? post.tags.join(", ") : "");
            setExcerpt(post.excerpt || "");
            setContent(cleanBlogHtml(post.content || ""));
            setUploadedImage(post.coverImage || null);
            setCoverImageAlt(post.coverImageAlt || "");
            setUploadedBanner(post.bannerImage || null);
            setBannerImageAlt(post.bannerImageAlt || "");
            setStatus(post.isPublished ? "Published" : "Draft");
            setVisibility(post.isPublished ? "Public" : "Draft Only");
            setHomepage(Boolean(post.featured));
            setAwareness(Boolean(post.isAwareness));
            setSlug(post.slug || "");
            setOriginalSlug(post.slug || "");
            setWasPublished(Boolean(post.isPublished));
            setIsSlugManuallyEdited(true);
            setPostDates({ publishedAt: post.publishedAt, updatedAt: post.updatedAt });
            if (post.seo) {
              const s = post.seo;
              // Older posts saved the banner / card image as og:image; that is the default, not a custom image.
              const customOgImage = s.ogImage && s.ogImage !== post.bannerImage && s.ogImage !== post.coverImage ? s.ogImage : "";
              setSeo({
                metaTitle: s.metaTitle || "",
                metaDescription: s.metaDescription || "",
                metaKeywords: s.metaKeywords || "",
                canonicalUrl: s.canonicalUrl || "",
                robotsIndex: s.robotsIndex !== false,
                robotsFollow: s.robotsFollow !== false,
                ogTitle: s.ogTitle || "",
                ogDescription: s.ogDescription || "",
                ogImage: customOgImage,
                ogImageAlt: s.ogImageAlt || "",
                twitterCard: s.twitterCard === "summary" ? "summary" : "summary_large_image",
                twitterTitle: s.twitterTitle || "",
                twitterDescription: s.twitterDescription || "",
                twitterImage: s.twitterImage || "",
                twitterImageAlt: s.twitterImageAlt || "",
                schemaMarkup: s.schemaMarkup || "",
              });
            }
          }
        } catch (err: any) {
          setErrorMsg(err.message || "Failed to load existing post");
        } finally {
          setLoadingExisting(false);
        }
      };
      loadPost();
    }
  }, [editId]);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const prevUrl = uploadedImage && !uploadedImage.startsWith("blob:") ? uploadedImage : null;
    const previewUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setUploadedImage(previewUrl);

    try {
      setIsUploadingImage(true);
      setErrorMsg(null);
      const compressed = await compressImage(file);
      const uploadRes = await uploadApi.file(compressed, BLOG_UPLOAD_FOLDER);
      if (!uploadRes?.url) {
        throw new Error("Server did not return an uploaded image URL.");
      }
      setUploadedImage(uploadRes.url);
      setSelectedFile(null);
    } catch (err: any) {
      console.error("Image upload failed:", err);
      setUploadedImage(prevUrl);
      setSelectedFile(null);
      setErrorMsg("Cover image upload failed. Please try a different image: " + (err?.message || ""));
    } finally {
      URL.revokeObjectURL(previewUrl);
      setIsUploadingImage(false);
    }
  };

  const handleBannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const prevUrl = uploadedBanner && !uploadedBanner.startsWith("blob:") ? uploadedBanner : null;
    const previewUrl = URL.createObjectURL(file);
    setSelectedBannerFile(file);
    setUploadedBanner(previewUrl);

    try {
      setIsUploadingBanner(true);
      setErrorMsg(null);
      // the website shows the banner up to 1600px wide (2.2:1)
      const compressed = await compressImage(file, 1600, 1000);
      const uploadRes = await uploadApi.file(compressed, BLOG_UPLOAD_FOLDER);
      if (!uploadRes?.url) {
        throw new Error("Server did not return an uploaded banner URL.");
      }
      setUploadedBanner(uploadRes.url);
      setSelectedBannerFile(null);
    } catch (err: any) {
      console.error("Banner upload failed:", err);
      setUploadedBanner(prevUrl);
      setSelectedBannerFile(null);
      setErrorMsg("Banner image upload failed. Please try a different image: " + (err?.message || ""));
    } finally {
      URL.revokeObjectURL(previewUrl);
      setIsUploadingBanner(false);
    }
  };

  // Custom share (OG / Twitter) image upload from the SEO panel.
  const uploadSeoImage = async (file: File): Promise<string | null> => {
    try {
      setErrorMsg(null);
      const compressed = await compressImage(file, 1600, 1000);
      const res = await uploadApi.file(compressed, BLOG_UPLOAD_FOLDER);
      return res?.url || null;
    } catch (err) {
      setErrorMsg("Share image upload failed: " + (err instanceof Error ? err.message : "please try another image"));
      return null;
    }
  };

  const liveBanner = uploadedBanner && !uploadedBanner.startsWith("blob:") ? uploadedBanner : null;
  const liveCover = uploadedImage && !uploadedImage.startsWith("blob:") ? uploadedImage : null;
  const effectiveOgImage = seo.ogImage || liveBanner || liveCover || "";
  const ogNaturalSize = useImageSize(effectiveOgImage);
  // Size of the image social sites receive: Cloudinary images are cropped to 1200×630 by the website.
  const ogImageDimensions = (url?: string | null) => {
    if (!url) return {};
    if (isAutoCroppedOgImage(url)) return { ogImageWidth: OG_IMAGE_SIZE.width, ogImageHeight: OG_IMAGE_SIZE.height };
    if (url === effectiveOgImage && ogNaturalSize) return { ogImageWidth: ogNaturalSize.width, ogImageHeight: ogNaturalSize.height };
    return {};
  };

  // Submit Handler
  const handleSubmit = async (publishImmediate = false) => {
    try {
      setErrorMsg(null);
      setSuccessMsg(null);

      if (!title.trim()) {
        setErrorMsg("Title is required.");
        return;
      }

      if (!content.replace(/<(?!img|iframe)[^>]*>|&nbsp;|\s/gi, "")) {
        setErrorMsg("Content is required.");
        return;
      }

      const finalSlug = slugify(slug) || slugify(title);
      if (!finalSlug) {
        setErrorMsg("URL slug is required.");
        return;
      }
      if (slugState?.slug === finalSlug && slugState.status === "taken") {
        setErrorMsg(slugState.message || "This URL slug is already used by another post. Please choose a different one.");
        return;
      }
      const schemaError = schemaJsonError(seo.schemaMarkup);
      if (schemaError) {
        setErrorMsg(`Schema (JSON-LD) is not valid JSON: ${schemaError}. Fix it in SEO Settings → Schema, or press "Use auto schema".`);
        return;
      }

      setSaving(true);

      let finalImageUrl = uploadedImage;
      let finalBannerUrl = uploadedBanner;

      // If there's an un-uploaded selectedFile, upload it now
      if (selectedFile) {
        try {
          setIsUploadingImage(true);
          const compressed = await compressImage(selectedFile);
          const uploadRes = await uploadApi.file(compressed, BLOG_UPLOAD_FOLDER);
          if (uploadRes?.url) {
            finalImageUrl = uploadRes.url;
            setUploadedImage(uploadRes.url);
            setSelectedFile(null);
          }
        } catch (uploadErr: any) {
          console.error("Upload error before save:", uploadErr);
          throw new Error("Cover image upload failed: " + (uploadErr?.message || "Please check image size/network"));
        } finally {
          setIsUploadingImage(false);
        }
      }

      // If there's an un-uploaded selectedBannerFile, upload it now
      if (selectedBannerFile) {
        try {
          setIsUploadingBanner(true);
          const compressed = await compressImage(selectedBannerFile, 1600, 1000);
          const uploadRes = await uploadApi.file(compressed, BLOG_UPLOAD_FOLDER);
          if (uploadRes?.url) {
            finalBannerUrl = uploadRes.url;
            setUploadedBanner(uploadRes.url);
            setSelectedBannerFile(null);
          }
        } catch (uploadErr: any) {
          console.error("Banner upload error before save:", uploadErr);
          throw new Error("Banner image upload failed: " + (uploadErr?.message || "Please check image size/network"));
        } finally {
          setIsUploadingBanner(false);
        }
      }

      // Safeguard: Never send browser-local blob URLs to the backend
      if (finalImageUrl && finalImageUrl.startsWith("blob:")) {
        finalImageUrl = null;
      }
      if (finalBannerUrl && finalBannerUrl.startsWith("blob:")) {
        finalBannerUrl = null;
      }

      const isPublished = publishImmediate || status === "Published";

      const tagsArray = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const cleanExcerpt = excerpt.replace(/[ \t]{2,}/g, " ").trim();
      // Same clean-up the website applies: no pasted colours/backgrounds, single spacing.
      const cleanContent = cleanBlogHtml(content);

      const payload: Partial<BlogPost> = {
        title: title.trim(),
        slug: finalSlug,
        category: category || DEFAULT_CATEGORY,
        excerpt: cleanExcerpt || undefined,
        content: cleanContent,
        coverImage: finalImageUrl || "",
        coverImageAlt: coverImageAlt.trim() || title.trim().slice(0, 120) || undefined,
        bannerImage: finalBannerUrl || "",
        bannerImageAlt: bannerImageAlt.trim() || title.trim().slice(0, 120) || undefined,
        author: "Namo Gange Trust",
        tags: tagsArray,
        isPublished,
        featured: homepage,
        isAwareness: awareness,
        seo: {
          metaTitle: seo.metaTitle.trim() || title.trim().slice(0, 60),
          metaDescription: seo.metaDescription.trim() || cleanExcerpt.slice(0, 160),
          metaKeywords: seo.metaKeywords.trim() || tagsArray.join(", ") || undefined,
          canonicalUrl: seo.canonicalUrl.trim() || undefined,
          robotsIndex: seo.robotsIndex,
          robotsFollow: seo.robotsFollow,
          ogTitle: seo.ogTitle.trim() || seo.metaTitle.trim() || title.trim() || undefined,
          ogDescription: seo.ogDescription.trim() || seo.metaDescription.trim() || cleanExcerpt.slice(0, 160) || undefined,
          // Custom share image, else the banner / card image (same fallback the website uses).
          ogImage: seo.ogImage || finalBannerUrl || finalImageUrl || "",
          ogImageAlt: seo.ogImageAlt.trim() || bannerImageAlt.trim() || coverImageAlt.trim() || title.trim().slice(0, 120) || undefined,
          ...(ogImageDimensions(seo.ogImage || finalBannerUrl || finalImageUrl)),
          twitterCard: seo.twitterCard,
          twitterTitle: seo.twitterTitle.trim() || undefined,
          twitterDescription: seo.twitterDescription.trim() || undefined,
          twitterImage: seo.twitterImage || "",
          twitterImageAlt: seo.twitterImageAlt.trim() || undefined,
          schemaMarkup: seo.schemaMarkup.trim() || undefined,
        },
      };

      if (editId) {
        const saved = await blogsApi.update(editId, payload);
        setSuccessMsg(
          isPublished ? `Blog post updated — live at ${blogUrl(saved?.slug || finalSlug)}` : "Blog post updated successfully!"
        );
      } else {
        const saved = await blogsApi.create(payload);
        setSuccessMsg(isPublished ? `Blog post published at ${blogUrl(saved?.slug || finalSlug)}` : "Blog post saved as draft.");
      }

      setTimeout(() => {
        router.push("/blogs");
      }, 1400);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save blog post. Please check fields.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingExisting) {
    return (
      <div className="flex h-96 w-full flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-xs font-semibold">Loading post details...</p>
      </div>
    );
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
        {/* Messages */}
        {errorMsg && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-rose-500 hover:opacity-75">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{successMsg} Redirecting to blog list...</span>
          </div>
        )}

        {/* HEADER */}
        <header className="flex items-start justify-between gap-[16px]">
          <div>
            <h1 className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#075b33]">
              {editId ? "Edit Blog Post" : "Add New Post"}
            </h1>
            <nav className="mt-[10px] flex items-center gap-[8px] text-[11px] font-semibold text-[#1d2b58]">
              <span
                onClick={() => router.push("/")}
                className="cursor-pointer transition hover:text-[#075b33]"
              >
                Dashboard
              </span>
              <span className="text-[#7b8597]">›</span>
              <span
                onClick={() => router.push("/blogs")}
                className="cursor-pointer transition hover:text-[#075b33]"
              >
                Blog &amp; Awareness
              </span>
              <span className="text-[#7b8597]">›</span>
              <span className="text-[#075b33]">
                {editId ? "Edit Post" : "Add New Post"}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              onClick={() => router.push("/blogs")}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] border border-[#dfe3e7] bg-white px-[18px] text-[10.5px] font-semibold text-[#273655] transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-[15px] w-[15px]" />
              Back to Blog &amp; Awareness
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(false)}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] bg-white border border-[#076636] px-[20px] text-[10.5px] font-semibold text-[#076636] shadow-sm transition hover:bg-emerald-50 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-[15px] w-[15px]" />}
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(true)}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] bg-[linear-gradient(180deg,#076636_0%,#03542c_100%)] px-[20px] text-[10.5px] font-semibold text-white shadow-[0_7px_16px_rgba(5,94,49,.12)] transition hover:opacity-95 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-[15px] w-[15px]" />}
              Publish Post
            </button>
          </div>
        </header>

        {/* FORM BODY */}
        <section className="mt-[16px] grid items-start gap-[14px] xl:grid-cols-[minmax(0,1.72fr)_minmax(350px,0.92fr)]">
          {/* LEFT COLUMN: MAIN DETAILS & CONTENT */}
          <div className="space-y-[12px]">
            <Panel title="1. Post Details">
              <div className="space-y-[14px]">
                <div>
                  <FieldLabel required>Title</FieldLabel>
                  <div className="relative">
                    <input
                      value={title}
                      onChange={(event) => setTitle(event.target.value.slice(0, 150))}
                      placeholder="Enter an engaging title"
                      className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[13px] pr-[54px] text-[10.5px] font-semibold text-[#2d3b58] outline-none placeholder:text-[#8d97aa] focus:border-emerald-600 transition"
                    />
                    <span className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[8.5px] font-semibold text-[#6d7890]">
                      {title.length}/150
                    </span>
                  </div>
                </div>

                <BlogSlugField
                  slug={slug}
                  title={title}
                  editId={editId}
                  originalSlug={originalSlug}
                  isPublished={wasPublished}
                  onSlugChange={(next, manual) => {
                    setSlug(next);
                    setIsSlugManuallyEdited(manual);
                  }}
                  onStatusChange={(checkedSlug, status, message) => setSlugState({ slug: checkedSlug, status, message })}
                />

                <div className="grid grid-cols-2 gap-[18px]">
                  <div>
                    <FieldLabel required>Category</FieldLabel>
                    <select
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] text-[10.5px] font-semibold text-[#2f3d58] outline-none focus:border-emerald-600 transition"
                    >
                      {Array.from(new Set([...BLOG_CATEGORIES, ...customCategories, category].filter(Boolean))).map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel>Tags</FieldLabel>
                    <input
                      value={tags}
                      onChange={(event) => setTags(event.target.value)}
                      placeholder="e.g. asthi visarjan, haridwar, rituals"
                      className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[13px] text-[10.5px] font-semibold text-[#2d3b58] outline-none placeholder:text-[#8d97aa] focus:border-emerald-600 transition"
                    />
                    <p className="mt-[5px] text-[8.8px] font-semibold text-[#728096]">
                      Separate tags with commas
                    </p>
                  </div>
                </div>

                <div>
                  <FieldLabel>Excerpt (Short Description)</FieldLabel>
                  <textarea
                    value={excerpt}
                    onChange={(event) => setExcerpt(event.target.value.replace(/[ \t]{2,}/g, " ").slice(0, 250))}
                    placeholder="Write a short summary of the post..."
                    className="h-[72px] w-full resize-none rounded-[6px] border border-[#dfe4e8] bg-white px-[13px] py-[10px] text-[10.5px] font-semibold text-[#2d3b58] outline-none placeholder:text-[#8d97aa] focus:border-emerald-600 transition"
                  />
                  <div className="mt-[5px] flex justify-end">
                    <span className="text-[8.5px] font-semibold text-[#6d7890]">
                      {excerpt.length}/250
                    </span>
                  </div>
                </div>

                <div className="space-y-4 rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] p-3.5">
                  <div>
                    <h3 className="text-[12px] font-bold text-[#1e293b]">Blog Images (Different Sizes for Listing & Detail)</h3>
                    <p className="text-[9px] text-[#64748b]">Upload different images for the blog card on listing page vs the top banner on detail page.</p>
                  </div>

                  {/* 1. Blog Card Image (Listing / Grid) */}
                  <div className="rounded-[7px] border border-[#d6dde2] bg-white p-3 shadow-2xs">
                    <div className="mb-2 flex items-center justify-between">
                      <FieldLabel>1. Blog Card Image (Listing / Thumbnail)</FieldLabel>
                      <span className="text-[8px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Recommended: 1200×630 px (keep the subject in the centre)
                      </span>
                    </div>

                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageFileChange}
                      accept="image/*"
                      className="hidden"
                    />

                    {uploadedImage ? (
                      <div className="relative overflow-hidden rounded-[7px] border border-[#d6dde2] bg-white p-[8px]">
                        <img
                          src={uploadedImage}
                          alt={coverImageAlt || "Card preview"}
                          className="h-[140px] w-full rounded-[5px] object-cover"
                        />
                        <div className="mt-[8px] flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[9px] font-semibold text-[#075b33]">
                            {isUploadingImage ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              <>✓ Card Image Ready</>
                            )}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="rounded-[4px] border border-[#dfe4e8] bg-white px-[10px] py-[4px] text-[8.5px] font-semibold text-[#35445f] hover:bg-slate-50 transition"
                            >
                              Change Image
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUploadedImage(null);
                                setSelectedFile(null);
                              }}
                              className="rounded-[4px] border border-rose-200 bg-rose-50 px-[8px] py-[4px] text-[8.5px] font-semibold text-rose-600 hover:bg-rose-100 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="flex min-h-[120px] w-full cursor-pointer flex-col items-center justify-center rounded-[7px] border border-dashed border-[#d6dde2] bg-[#fffefc] transition hover:bg-slate-50"
                      >
                        <ImageIcon className="h-[28px] w-[28px] text-[#176f45]" strokeWidth={1.7} />
                        <p className="mt-[6px] text-[10px] font-semibold text-[#49566e]">
                          Upload blog card thumbnail
                        </p>
                        <span className="mt-[6px] inline-flex h-[28px] items-center gap-[6px] rounded-[5px] border border-[#cfe0d4] bg-white px-[10px] text-[8.5px] font-semibold text-[#14683d]">
                          <Upload className="h-[11px] w-[11px]" />
                          Browse Files
                        </span>
                      </div>
                    )}

                    <div className="mt-[8px]">
                      <FieldLabel>Card Image Alt Text (SEO)</FieldLabel>
                      <input
                        value={coverImageAlt}
                        onChange={(event) => setCoverImageAlt(event.target.value.slice(0, 150))}
                        placeholder={title ? `e.g. ${title.slice(0, 80)}` : "Alt text for card thumbnail"}
                        className="h-[32px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[9.5px] font-semibold text-[#2f3d58] outline-none placeholder:text-[#8d97aa]"
                      />
                    </div>
                  </div>

                  {/* 2. Blog Detail Banner Image (Single Post Header) */}
                  <div className="rounded-[7px] border border-[#d6dde2] bg-white p-3 shadow-2xs">
                    <div className="mb-2 flex items-center justify-between">
                      <FieldLabel>2. Blog Detail Banner Image (Single Post Top Banner)</FieldLabel>
                      <span className="text-[8px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        Recommended: 1600×730 px (2.2:1, keep the subject in the centre)
                      </span>
                    </div>

                    <input
                      type="file"
                      ref={bannerFileInputRef}
                      onChange={handleBannerFileChange}
                      accept="image/*"
                      className="hidden"
                    />

                    {uploadedBanner ? (
                      <div className="relative overflow-hidden rounded-[7px] border border-[#d6dde2] bg-white p-[8px]">
                        <img
                          src={uploadedBanner}
                          alt={bannerImageAlt || "Banner preview"}
                          className="h-[140px] w-full rounded-[5px] object-cover"
                        />
                        <div className="mt-[8px] flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[9px] font-semibold text-[#075b33]">
                            {isUploadingBanner ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              <>✓ Banner Image Ready</>
                            )}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => bannerFileInputRef.current?.click()}
                              className="rounded-[4px] border border-[#dfe4e8] bg-white px-[10px] py-[4px] text-[8.5px] font-semibold text-[#35445f] hover:bg-slate-50 transition"
                            >
                              Change Banner
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUploadedBanner(null);
                                setSelectedBannerFile(null);
                              }}
                              className="rounded-[4px] border border-rose-200 bg-rose-50 px-[8px] py-[4px] text-[8.5px] font-semibold text-rose-600 hover:bg-rose-100 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => bannerFileInputRef.current?.click()}
                        className="flex min-h-[120px] w-full cursor-pointer flex-col items-center justify-center rounded-[7px] border border-dashed border-[#d6dde2] bg-[#fffefc] transition hover:bg-slate-50"
                      >
                        <ImageIcon className="h-[28px] w-[28px] text-[#2563eb]" strokeWidth={1.7} />
                        <p className="mt-[6px] text-[10px] font-semibold text-[#49566e]">
                          Upload wide banner for post detail page
                        </p>
                        <span className="mt-[6px] inline-flex h-[28px] items-center gap-[6px] rounded-[5px] border border-[#bfdbfe] bg-white px-[10px] text-[8.5px] font-semibold text-[#1d4ed8]">
                          <Upload className="h-[11px] w-[11px]" />
                          Browse Files
                        </span>
                      </div>
                    )}

                    <div className="mt-[8px]">
                      <FieldLabel>Banner Image Alt Text (SEO)</FieldLabel>
                      <input
                        value={bannerImageAlt}
                        onChange={(event) => setBannerImageAlt(event.target.value.slice(0, 150))}
                        placeholder={title ? `e.g. ${title.slice(0, 80)} banner` : "Alt text for detail banner"}
                        className="h-[32px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[9.5px] font-semibold text-[#2f3d58] outline-none placeholder:text-[#8d97aa]"
                      />
                    </div>
                  </div>
                </div>

                <BlogRichEditor
                  value={content}
                  onChange={setContent}
                  label={<FieldLabel required>Content</FieldLabel>}
                />
              </div>
            </Panel>

            {/* SEO: meta, canonical, robots, Open Graph, Twitter / X and schema with live previews */}
            <BlogSeoPanel
              seo={seo}
              onChange={updateSeo}
              onUploadImage={uploadSeoImage}
              context={{
                title,
                excerpt,
                slug: slugify(slug),
                category,
                tags,
                coverImage: liveCover,
                coverImageAlt,
                bannerImage: liveBanner,
                bannerImageAlt,
                publishedAt: postDates.publishedAt,
                updatedAt: postDates.updatedAt,
              }}
            />
          </div>

          {/* RIGHT COLUMN: PUBLISH, OPTIONS & SEO */}
          <div className="space-y-[12px]">
            <Panel title="2. Publish Settings">
              <div className="space-y-[14px]">
                <div>
                  <FieldLabel required>Status</FieldLabel>
                  <div className="relative">
                    <span
                      className={`absolute left-[14px] top-1/2 h-[8px] w-[8px] -translate-y-1/2 rounded-full ${
                        status === "Published" ? "bg-emerald-500" : "bg-amber-400"
                      }`}
                    />
                    <select
                      value={status}
                      onChange={(event) => {
                        const next = event.target.value as "Draft" | "Published";
                        setStatus(next);
                        setVisibility(next === "Published" ? "Public" : "Draft Only");
                      }}
                      className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white pl-[34px] pr-[12px] text-[10.5px] font-semibold text-[#2f3d58] outline-none"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </div>
                </div>

                <div>
                  <FieldLabel required>Visibility</FieldLabel>
                  <div className="relative">
                    <Globe2 className="absolute left-[12px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#59657a]" />
                    <select
                      value={visibility}
                      onChange={(event) => {
                        const next = event.target.value;
                        setVisibility(next);
                        setStatus(next === "Public" ? "Published" : "Draft");
                      }}
                      className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white pl-[36px] pr-[12px] text-[10.5px] font-semibold text-[#2f3d58] outline-none"
                    >
                      <option value="Public">Public</option>
                      <option value="Draft Only">Draft Only</option>
                    </select>
                  </div>
                </div>
              </div>
            </Panel>

            <Panel title="3. Additional Options">
              <div className="space-y-[14px]">
                <div className="flex items-center justify-between gap-[14px]">
                  <div>
                    <p className="text-[10.5px] font-semibold text-[#24345e]">Show in Homepage</p>
                    <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">
                      Display this post in featured highlights
                    </p>
                  </div>
                  <Toggle checked={homepage} onChange={() => setHomepage((v) => !v)} />
                </div>

                <div className="flex items-center justify-between gap-[14px]">
                  <div>
                    <p className="text-[10.5px] font-semibold text-[#24345e]">
                      Mark as Awareness Campaign
                    </p>
                    <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">
                      Highlight this post as part of awareness initiatives
                    </p>
                  </div>
                  <Toggle checked={awareness} onChange={() => setAwareness((v) => !v)} />
                </div>
              </div>
            </Panel>

          </div>
        </section>

        {/* STICKY FOOTER */}
        <footer className="sticky bottom-0 z-20 mt-[12px] flex min-h-[58px] items-center justify-end gap-[10px] border-t border-[#edf0f2] bg-[#fffefb]/95 px-[8px] py-[8px] backdrop-blur-sm">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit(false)}
            className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] border border-[#dfe3e7] bg-white px-[20px] text-[10px] font-semibold text-[#273655] transition hover:bg-slate-50 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-[14px] w-[14px]" />}
            Save Draft
          </button>

          <FormExportButton filename="new-blog-post" sheetName="New Blog Post" />

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit(true)}
            className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] bg-[linear-gradient(180deg,#076636_0%,#03542c_100%)] px-[20px] text-[10.5px] font-semibold text-white shadow-[0_7px_16px_rgba(5,94,49,.12)] transition hover:opacity-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-[14px] w-[14px]" />}
            Publish Post
          </button>
        </footer>
      </div>
    </main>
  );
}

export default function AddNewPostPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600 mr-2" />
          Loading editor...
        </div>
      }
    >
      <BlogFormInner />
    </Suspense>
  );
}
