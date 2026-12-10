"use client";

import { useEffect, useState } from "react";
import { useContentSettings } from "@/lib/useContentSettings";
import { galleryApi, type GalleryItem } from "@/lib/galleryApi";
import Link from "next/link";
import {
  Archive,
  CircleGauge,
  FileImage,
  FileText,
  Folder,
  FolderCog,
  HardDrive,
  Image as ImageIcon,
  Info,
  Link2,
  ListFilter,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";

type ToggleProps = {
  checked: boolean;
  onChange: () => void;
};

function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={`relative h-[24px] w-[40px] shrink-0 rounded-full transition ${checked ? "bg-[#0a6a3b]" : "bg-[#d7dde5]"
        }`}
    >
      <span
        className={`absolute top-[2px] h-[20px] w-[20px] rounded-full bg-white shadow transition ${checked ? "left-[18px]" : "left-[2px]"
          }`}
      />
    </button>
  );
}

function Panel({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-h-0 overflow-visible rounded-[8px] border border-[#e7e9e8] bg-white px-[16px] py-[14px] shadow-[0_1px_3px_rgba(15,23,42,0.025)] ${className}`}
    >
      <h2 className="text-[14px] font-semibold leading-tight tracking-[-0.01em] text-[#17234a]">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-[4px] text-[10.5px] font-semibold text-[#66738b]">
          {subtitle}
        </p>
      ) : null}

      <div className="mt-[12px]">{children}</div>
    </section>
  );
}

function SettingRow({
  icon,
  title,
  description,
  right,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[30px_minmax(0,1fr)_auto] items-center gap-[10px] py-[6px]">
      <div className="grid h-[28px] w-[28px] place-items-center rounded-[7px] bg-[#edf7f0] text-[#28764b]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold leading-[1.25] text-[#213050]">
          {title}
        </p>
        <p className="mt-[2px] text-[9px] font-semibold leading-[1.35] text-[#6d7890]">
          {description}
        </p>
      </div>

      {right}
    </div>
  );
}

function SelectBox({
  value,
  options,
  onChange,
  width = 156,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  width?: number;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-[30px] rounded-[5px] border border-[#dfe4e8] bg-white px-[10px] text-[9px] font-semibold text-[#394760] outline-none"
      style={{ width }}
    >
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}

const defaults = {
  enableMedia: true,
  restrictAccess: true,
  showDetails: true,
  showPreview: true,
  bulkActions: true,
  enableFolders: true,
  allowNewFolder: true,
  allowMoveCopy: true,
  autoFolderThumb: true,
  autoOptimize: true,
  generateWebp: true,
  autoDelete: false,
  cleanTrash: false,
  sortOrder: "Upload Date (Newest First)",
  pageSize: "25",
  folder: "Root (Media Library)",
  recentLimit: "10",
  folderDepth: "5",
  folderLocation: "Root (Media Library)",
  uploadLimit: "10 MB",
  batchLimit: "20",
  allowedFormats: "jpg, jpeg, png, gif, webp, pdf, doc, docx, mp4, mp3",
  ageLimit: "30 Days",
};

export default function MediaSettingsPage() {
  const [activeTab, setActiveTab] = useState("General Settings");

  const { settings, update, save, reset, ready, saving, message } = useContentSettings("/gallery/settings", defaults);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [libraryMessage, setLibraryMessage] = useState("Loading media…");
  const [page, setPage] = useState(1);
  const totalBytes = items.reduce((sum, item) => sum + (item.sizeBytes ?? 0), 0);
  const pageSize = Number(settings.pageSize);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const ordered = [...items].sort((a, b) => {
    const nameA = a.title || a.alt;
    const nameB = b.title || b.alt;
    if (settings.sortOrder === "Name (A-Z)") return nameA.localeCompare(nameB);
    if (settings.sortOrder === "Name (Z-A)") return nameB.localeCompare(nameA);
    const dates = Date.parse(a.createdAt) - Date.parse(b.createdAt);
    return settings.sortOrder === "Upload Date (Oldest First)" ? dates : -dates;
  });

  useEffect(() => {
    let active = true;
    void galleryApi.list().then((records) => {
      if (!active) return;
      setItems(records);
      setLibraryMessage("");
    }).catch((err) => { if (active) setLibraryMessage(err.message); });
    return () => { active = false; };
  }, []);

  async function toggleItem(item: GalleryItem) {
    try {
      const isActive = !item.isActive;
      const saved = await galleryApi.update(item._id, { isActive, status: isActive ? "Published" : "Draft" });
      setItems((current) => current.map((entry) => entry._id === item._id ? saved : entry));
    } catch (err) {
      setLibraryMessage(err instanceof Error ? err.message : "Could not update the media item.");
    }
  }

  const tabs = [
    "General Settings",
    "Upload Settings",
    "Image Settings",
    "Video Settings",
    "File & Type Settings",
    "Storage & Cleanup",
    "Watermark Settings",
    "Access & Permissions",
  ];

  return (
    <main className="h-full min-h-0 w-full overflow-y-auto overflow-x-hidden bg-[#fffefb] px-[18px] py-[12px] text-[#16233f] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300">
      <div className="grid min-h-full grid-rows-[60px_42px_auto_42px] gap-[8px]">
        {/* HEADER */}
        <header className="flex min-h-0 items-start justify-between gap-[16px]">
          <div>
            <h1 className="text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#0b2a6b]">
              Media Settings
            </h1>

            <nav className="mt-[9px] flex items-center gap-[8px] text-[10.5px] font-semibold text-[#1d2b58]">
              <span>Dashboard</span>
              <span className="text-[#7a8497]">›</span>
              <span>Media Library</span>
              <span className="text-[#7a8497]">›</span>
              <span>Media Settings</span>
            </nav>
          </div>

          <div className="flex items-center gap-[12px] pt-[1px]">
            <button
              type="button"
              onClick={reset} disabled={!ready || saving}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] border border-[#dfe3e7] bg-white px-[18px] text-[10.5px] font-bold text-[#273655]"
            >
              <RotateCcw className="h-[15px] w-[15px]" strokeWidth={2} />
              Reset to Default
            </button>

            <button
              type="button"
              onClick={() => void save()} disabled={!ready || saving}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] bg-[linear-gradient(180deg,#076636_0%,#03542c_100%)] px-[20px] text-[10.5px] font-bold text-white shadow-[0_7px_16px_rgba(5,94,49,.12)]"
            >
              <Save className="h-[15px] w-[15px]" strokeWidth={2} />
              Save Changes
            </button>
          </div>
        </header>
        {message && <p role="status" className="mt-2 text-xs">{message}</p>}

        {/* TABS */}
        <div className="flex items-end gap-[8px] border-b border-[#e5e8e6]">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative h-[38px] px-[14px] text-[10px] font-bold transition ${activeTab === tab ? "text-[#0d6037]" : "text-[#29365d]"
                }`}
            >
              {tab}
              {activeTab === tab ? (
                <span className="absolute inset-x-[4px] bottom-0 h-[2px] bg-[#0b6a3b]" />
              ) : null}
            </button>
          ))}
        </div>

        <div id="saved-media" className="rounded-[8px] border border-[#e7e9e8] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Saved Media</h2>
            <Link href="/gallery/created" className="text-xs font-semibold text-[#0b6a3b]">Upload New Media</Link>
          </div>
          <p role="status" className="text-xs text-slate-600">{libraryMessage || (!items.length && "No uploaded media yet.")}</p>
          <ul className="divide-y divide-slate-100">
            {ordered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((item) => (
              <li key={item._id} className="flex items-center justify-between gap-3 py-2 text-[11px]">
                <a href={item.url} className="min-w-0 truncate font-semibold text-[#0b2a6b]" target="_blank" rel="noreferrer">{item.title || item.alt || item.url}</a>
                <button type="button" onClick={() => void toggleItem(item)} className="shrink-0 rounded border border-slate-200 px-2 py-1">
                  {item.isActive ? "Unpublish" : "Publish draft"}
                </button>
              </li>
            ))}
          </ul>
          {pageCount > 1 && <div className="mt-2 flex items-center justify-end gap-3 text-xs">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
            <span>{currentPage} / {pageCount}</span>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
          </div>}
        </div>
        {/* PANELS */}
        <section className="grid min-h-0 grid-cols-3 auto-rows-max items-start gap-[10px]">
          {/* GENERAL SETTINGS */}
          <Panel
            title="General Settings"
            subtitle="Configure general media library behaviour and default preferences."
          >
            <div className="space-y-[1px]">
              <SettingRow
                icon={<ImageIcon className="h-[14px] w-[14px]" />}
                title="Enable Media Library"
                description="Enable or disable the media library module across the website."
                right={<Toggle checked={settings.enableMedia} onChange={() => update("enableMedia", !settings.enableMedia)} />}
              />

              <SettingRow
                icon={<Link2 className="h-[14px] w-[14px]" />}
                title="Restrict Media Access"
                description="Restrict direct access to media files. Only accessible via the website."
                right={<Toggle checked={settings.restrictAccess} onChange={() => update("restrictAccess", !settings.restrictAccess)} />}
              />

              <SettingRow
                icon={<ListFilter className="h-[14px] w-[14px]" />}
                title="Default Sort Order"
                description="Choose the default order for media files in library."
                right={
                  <SelectBox
                    value={settings.sortOrder} onChange={(value) => update("sortOrder", value)}
                    options={[
                      "Upload Date (Newest First)",
                      "Upload Date (Oldest First)",
                      "Name (A-Z)",
                      "Name (Z-A)",
                    ]}
                  />
                }
              />

              <SettingRow
                icon={<Settings2 className="h-[14px] w-[14px]" />}
                title="Items Per Page"
                description="Number of media items to show per page in library."
                right={<SelectBox value={settings.pageSize} onChange={(value) => update("pageSize", value)} options={["10", "25", "50", "100"]} />}
              />

              <SettingRow
                icon={<FileText className="h-[14px] w-[14px]" />}
                title="Show File Details"
                description="Display file size, dimensions and other details in media list."
                right={<Toggle checked={settings.showDetails} onChange={() => update("showDetails", !settings.showDetails)} />}
              />

              <SettingRow
                icon={<FileImage className="h-[14px] w-[14px]" />}
                title="Show Media Preview"
                description="Show thumbnail/preview of media files in list view."
                right={<Toggle checked={settings.showPreview} onChange={() => update("showPreview", !settings.showPreview)} />}
              />

              <SettingRow
                icon={<SlidersHorizontal className="h-[14px] w-[14px]" />}
                title="Enable Bulk Actions"
                description="Allow bulk select and actions (delete, move, download)."
                right={<Toggle checked={settings.bulkActions} onChange={() => update("bulkActions", !settings.bulkActions)} />}
              />

              <SettingRow
                icon={<Folder className="h-[14px] w-[14px]" />}
                title="Default Folder for Upload"
                description="Select the default folder where new media will be uploaded."
                right={
                  <SelectBox
                    value={settings.folder} onChange={(value) => update("folder", value)}
                    options={["Root (Media Library)", "Blog Images", "Gallery", "Events"]}
                  />
                }
              />

              <SettingRow
                icon={<CircleGauge className="h-[14px] w-[14px]" />}
                title="Recently Uploaded Limit"
                description="Number of recent items to show in dashboard widget."
                right={
                  <input
                    value={settings.recentLimit} onChange={(event) => update("recentLimit", event.target.value)}
                    className="h-[30px] w-[126px] rounded-[5px] border border-[#dfe4e8] bg-white px-[10px] text-[9px] font-semibold text-[#394760] outline-none"
                  />
                }
              />
            </div>
          </Panel>

          {/* FOLDERS */}
          <Panel
            title="Folders & Organization"
            subtitle="Manage folder structure and organization preferences."
          >
            <div className="space-y-[4px]">
              <SettingRow
                icon={<Folder className="h-[14px] w-[14px]" />}
                title="Enable Folders"
                description="Organize media into folders."
                right={<Toggle checked={settings.enableFolders} onChange={() => update("enableFolders", !settings.enableFolders)} />}
              />

              <SettingRow
                icon={<FolderCog className="h-[14px] w-[14px]" />}
                title="Allow Create New Folder"
                description="Allow users to create new folders."
                right={<Toggle checked={settings.allowNewFolder} onChange={() => update("allowNewFolder", !settings.allowNewFolder)} />}
              />

              <SettingRow
                icon={<Archive className="h-[14px] w-[14px]" />}
                title="Allow Move / Copy"
                description="Allow moving or copying media between folders."
                right={<Toggle checked={settings.allowMoveCopy} onChange={() => update("allowMoveCopy", !settings.allowMoveCopy)} />}
              />

              <SettingRow
                icon={<Folder className="h-[14px] w-[14px]" />}
                title="Max Folder Depth"
                description="Maximum folder nesting level allowed."
                right={
                  <input
                    value={settings.folderDepth} onChange={(event) => update("folderDepth", event.target.value)}
                    className="h-[30px] w-[136px] rounded-[5px] border border-[#dfe4e8] bg-white px-[10px] text-[9px] font-semibold text-[#394760] outline-none"
                  />
                }
              />

              <SettingRow
                icon={<Folder className="h-[14px] w-[14px]" />}
                title="Default New Folder Location"
                description="Choose where new folders will be created."
                right={
                  <SelectBox
                    value={settings.folderLocation} onChange={(value) => update("folderLocation", value)}
                    options={["Root (Media Library)", "Current Folder"]}
                    width={145}
                  />
                }
              />

              <SettingRow
                icon={<ImageIcon className="h-[14px] w-[14px]" />}
                title="Auto Generate Folder Thumbnails"
                description="Automatically generate thumbnails for folders."
                right={<Toggle checked={settings.autoFolderThumb} onChange={() => update("autoFolderThumb", !settings.autoFolderThumb)} />}
              />

              <div className="mt-[12px] flex min-h-[58px] items-center gap-[12px] rounded-[7px] bg-[linear-gradient(90deg,#eef7f1,#f4faf6)] px-[14px]">
                <Info className="h-[22px] w-[22px] shrink-0 text-[#0d6b3e]" strokeWidth={2} />
                <p className="text-[10px] font-semibold leading-[1.45] text-[#38654b]">
                  Organize your media files in a structured way for better management and faster access.
                </p>
              </div>
            </div>
          </Panel>

          {/* UPLOAD & IMAGE */}
          <Panel
            title="Upload & Image Settings"
            subtitle="Configure upload limits and image handling options."
          >
            <div className="space-y-[12px]">
              <div className="grid grid-cols-[1fr_136px] items-center gap-[14px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Max File Size (Per File)</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Allowed maximum size for each file.</p>
                </div>
                <SelectBox value={settings.uploadLimit} onChange={(value) => update("uploadLimit", value)} options={["5 MB", "10 MB", "20 MB", "50 MB"]} width={136} />
              </div>

              <div className="grid grid-cols-[1fr_136px] items-center gap-[14px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Max Upload Files (Per Request)</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Maximum number of files allowed in one upload.</p>
                </div>
                <SelectBox value={settings.batchLimit} onChange={(value) => update("batchLimit", value)} options={["10", "20", "30", "50"]} width={136} />
              </div>

              <div>
                <p className="text-[10.5px] font-semibold text-[#213050]">Allowed File Extensions</p>
                <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Specify allowed file extensions.</p>
                <input
                  value={settings.allowedFormats} onChange={(event) => update("allowedFormats", event.target.value)}
                  className="mt-[7px] h-[32px] w-full rounded-[5px] border border-[#dfe4e8] bg-white px-[10px] text-[9px] font-semibold text-[#394760] outline-none"
                />
              </div>

              <div className="flex items-start justify-between gap-[12px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Auto Optimize Images</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Automatically compress and optimize images.</p>
                </div>
                <Toggle checked={settings.autoOptimize} onChange={() => update("autoOptimize", !settings.autoOptimize)} />
              </div>

              <div className="flex items-start justify-between gap-[12px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Generate WebP Images</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Generate WebP format for better performance.</p>
                </div>
                <Toggle checked={settings.generateWebp} onChange={() => update("generateWebp", !settings.generateWebp)} />
              </div>
            </div>
          </Panel>

          {/* STORAGE OVERVIEW */}
          <Panel
            title="Storage Overview"
            subtitle="Overview of your media storage and usage."
          >
            <div className="grid grid-cols-[126px_1fr] items-center gap-[14px]">
              <div className="relative mx-auto grid h-[112px] w-[112px] place-items-center rounded-full bg-slate-100">
                <div className="grid h-[78px] w-[78px] place-items-center rounded-full bg-white text-center">
                  <div>
                    <p className="text-[16px] font-semibold leading-none text-[#1c2950]">{(totalBytes / 1024 ** 2).toFixed(2)} MB</p>
                    <p className="mt-[4px] text-[8px] font-bold text-[#53617a]">Used</p>
                  </div>
                </div>
              </div>

              <div className="space-y-[7px]">
                {[
                  ["Saved files", String(items.length), "#6aa5e7"],
                  ["Published", String(items.filter((item) => item.isActive).length), "#0b6a3b"],
                  ["Drafts", String(items.filter((item) => !item.isActive).length), "#f7ad11"],
                ].map(([label, value, color]) => (
                  <div key={label} className="grid grid-cols-[9px_1fr_auto] items-center gap-[8px]">
                    <span className="h-[9px] w-[9px] rounded-full" style={{ backgroundColor: color }} />
                    <span className="text-[9px] font-bold text-[#30405d]">{label}</span>
                    <span className="text-[9px] font-semibold text-[#24345e]">{value}</span>
                  </div>
                ))}

                <a href="#saved-media"
                  className="mt-[4px] inline-flex h-[34px] items-center gap-[8px] rounded-[6px] border border-[#b9d8c6] bg-white px-[14px] text-[9.5px] font-bold text-[#14683d]"
                >
                  <HardDrive className="h-[14px] w-[14px]" />
                  View Storage Details
                </a>
              </div>
            </div>
          </Panel>

          {/* MAINTENANCE */}
          <Panel
            title="Maintenance & Cleanup"
            subtitle="Keep your media library clean and optimized."
          >
            <div className="space-y-[8px]">
              <div className="flex items-start justify-between gap-[10px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Auto Delete Unattached Files</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Delete files not attached to any content.</p>
                </div>
                <Toggle checked={settings.autoDelete} onChange={() => update("autoDelete", !settings.autoDelete)} />
              </div>

              <div className="grid grid-cols-[1fr_110px] items-center gap-[12px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Unattached Files Older Than</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Automatically delete files older than.</p>
                </div>
                <SelectBox value={settings.ageLimit} onChange={(value) => update("ageLimit", value)} options={["7 Days", "30 Days", "60 Days", "90 Days"]} width={110} />
              </div>

              <div className="flex items-start justify-between gap-[10px]">
                <div>
                  <p className="text-[10.5px] font-semibold text-[#213050]">Clean Trash Automatically</p>
                  <p className="mt-[3px] text-[9px] font-semibold text-[#6d7890]">Automatically clear trash after retention period.</p>
                </div>
                <Toggle checked={settings.cleanTrash} onChange={() => update("cleanTrash", !settings.cleanTrash)} />
              </div>
            </div>
          </Panel>

          {/* INFO */}
          <Panel
            title="Information"
            subtitle="Important notes about media settings."
          >
            <div className="rounded-[7px] border border-[#dbe7f3] bg-[#f5f9ff] px-[14px] py-[10px]">
              <div className="flex gap-[10px]">
                <Info className="mt-[1px] h-[18px] w-[18px] shrink-0 text-[#4f96df]" />

                <ul className="space-y-[8px] text-[9.5px] font-semibold leading-[1.4] text-[#52627c]">
                  <li>• Changes will apply to all media library operations.</li>
                  <li>• File size limit applies to each individual file.</li>
                  <li>• Recommended image formats: JPG, PNG, WebP.</li>
                  <li>• Keep your media library clean for better performance.</li>
                  <li>• Regular cleanup helps in saving storage space.</li>
                </ul>
              </div>
            </div>
          </Panel>
        </section>

        {/* NOTE */}
        <section className="flex min-h-0 items-center rounded-[7px] border border-[#dbe7f4] bg-[linear-gradient(90deg,#f1f7ff,#f8fbff)] px-[18px]">
          <ShieldCheck className="mr-[10px] h-[20px] w-[20px] shrink-0 text-[#4c95df]" strokeWidth={2} />
          <p className="text-[9.5px] font-semibold text-[#4d5f79]">
            <strong className="text-[#24345e]">Note:</strong>{" "}
            These settings affect the entire media library. Please review and save your changes carefully.
          </p>
        </section>
      </div>
    </main>
  );
}
