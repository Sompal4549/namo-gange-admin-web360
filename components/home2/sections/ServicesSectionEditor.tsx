"use client";

import { Plus, Trash2, Layers } from "lucide-react";
import { SectionHeader } from "../common/SectionHeader";
import { ImageUploadField } from "../common/ImageUploadField";
import { IconField } from "../common/IconField";

export interface ServiceCard {
  title: string;
  href: string;
  photo: string;
  photoAlt: string;
}

export interface ServiceRow {
  rowId: string;
  eyebrow: string;
  title: string;
  desc: string;
  icon: string;
  iconAlt: string;
  cards: ServiceCard[];
}

export interface ServicesSectionData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
  rows?: ServiceRow[];
}

interface ServicesSectionEditorProps {
  data: ServicesSectionData;
  onChange: (data: ServicesSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function ServicesSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: ServicesSectionEditorProps) {
  const rows = Array.isArray(data.rows) ? data.rows : [];

  const updateField = <K extends keyof ServicesSectionData>(key: K, value: ServicesSectionData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updateRow = (rowIndex: number, updater: (row: ServiceRow) => ServiceRow) => {
    const nextRows = [...rows];
    nextRows[rowIndex] = updater({ ...nextRows[rowIndex] });
    onChange({ ...data, rows: nextRows });
  };

  const addRow = () => {
    const newRow: ServiceRow = {
      rowId: `service-row-${rows.length + 1}`,
      eyebrow: "Category",
      title: "New Service Group",
      desc: "",
      icon: "",
      iconAlt: "",
      cards: [],
    };
    onChange({ ...data, rows: [...rows, newRow] });
  };

  const removeRow = (rowIndex: number) => {
    onChange({ ...data, rows: rows.filter((_, i) => i !== rowIndex) });
  };

  const addCardToRow = (rowIndex: number) => {
    updateRow(rowIndex, (r) => ({
      ...r,
      cards: [
        ...(Array.isArray(r.cards) ? r.cards : []),
        { title: "New Service Card", href: "/services", photo: "", photoAlt: "" },
      ],
    }));
  };

  const updateCardInRow = (
    rowIndex: number,
    cardIndex: number,
    key: keyof ServiceCard,
    val: string
  ) => {
    updateRow(rowIndex, (r) => {
      const cards = [...(Array.isArray(r.cards) ? r.cards : [])];
      cards[cardIndex] = { ...cards[cardIndex], [key]: val };
      return { ...r, cards };
    });
  };

  const removeCardFromRow = (rowIndex: number, cardIndex: number) => {
    updateRow(rowIndex, (r) => ({
      ...r,
      cards: (Array.isArray(r.cards) ? r.cards : []).filter((_, i) => i !== cardIndex),
    }));
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={3}
        title="Services"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${rows.length} service groups`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Main Titles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#334155]">Eyebrow</label>
              <input
                type="text"
                value={data.eyebrow || ""}
                onChange={(e) => updateField("eyebrow", e.target.value)}
                placeholder="e.g. Our Services"
                className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#334155]">Main Heading</label>
              <input
                type="text"
                value={data.title || ""}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Comprehensive Support for Every Ritual"
                className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[#334155]">Description Text</label>
            <textarea
              rows={2}
              value={data.description || ""}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Introductory text about the service offerings..."
              className="rounded border border-[#cbd5e1] bg-white p-2.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
            />
          </div>

          {/* Service Rows (Groups) */}
          <div className="flex flex-col gap-3 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Service Rows & Cards</span>
                <p className="text-[10px] text-[#64748b]">
                  Each row represents a category (e.g. Transport, Rituals) with its individual service cards
                </p>
              </div>
              <button
                type="button"
                onClick={addRow}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Row</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {rows.map((row, rIdx) => {
                const cards = Array.isArray(row.cards) ? row.cards : [];

                return (
                  <div
                    key={rIdx}
                    className="flex flex-col gap-3 rounded-lg border border-[#cbd5e1] bg-white p-3.5 shadow-xs"
                  >
                    {/* Row Header & Controls */}
                    <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0b2a6b] text-[10px] font-bold text-white">
                          {rIdx + 1}
                        </span>
                        <span className="text-[12px] font-bold text-[#0b2a6b]">
                          {row.title || `Service Row ${rIdx + 1}`}
                        </span>
                        <span className="text-[10px] text-[#64748b]">({cards.length} cards)</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeRow(rIdx)}
                        title="Delete entire row"
                        className="flex items-center gap-1 text-[10.5px] text-[#94a3b8] hover:text-rose-600 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Row</span>
                      </button>
                    </div>

                    {/* Row Info Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Row ID</label>
                        <input
                          type="text"
                          value={row.rowId || ""}
                          onChange={(e) =>
                            updateRow(rIdx, (r) => ({ ...r, rowId: e.target.value }))
                          }
                          placeholder="e.g. transport, rituals"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Row Eyebrow</label>
                        <input
                          type="text"
                          value={row.eyebrow || ""}
                          onChange={(e) =>
                            updateRow(rIdx, (r) => ({ ...r, eyebrow: e.target.value }))
                          }
                          placeholder="e.g. Transportation"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Row Title</label>
                        <input
                          type="text"
                          value={row.title || ""}
                          onChange={(e) =>
                            updateRow(rIdx, (r) => ({ ...r, title: e.target.value }))
                          }
                          placeholder="e.g. Transportation & Repatriation"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Row Description</label>
                        <input
                          type="text"
                          value={row.desc || ""}
                          onChange={(e) =>
                            updateRow(rIdx, (r) => ({ ...r, desc: e.target.value }))
                          }
                          placeholder="Short description for this row..."
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <IconField
                        label="Row Icon Image / Class"
                        value={row.icon || ""}
                        onChange={(val) => updateRow(rIdx, (r) => ({ ...r, icon: val }))}
                        altValue={row.iconAlt || ""}
                        onAltChange={(alt) => updateRow(rIdx, (r) => ({ ...r, iconAlt: alt }))}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />
                    </div>

                    {/* Cards Inside This Row */}
                    <div className="flex flex-col gap-2 rounded bg-[#f8fafc] p-2.5 border border-[#e2e8f0]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#1e293b] flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-[#0b2a6b]" />
                          Cards in this row ({cards.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => addCardToRow(rIdx)}
                          className="flex items-center gap-1 rounded border border-[#0b2a6b] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0b2a6b] hover:bg-[#0b2a6b] hover:text-white transition"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add Card</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {cards.map((card, cIdx) => (
                          <div
                            key={cIdx}
                            className="flex flex-col gap-2 rounded border border-[#cbd5e1] bg-white p-2.5 shadow-2xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-[#475569]">
                                Card #{cIdx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeCardFromRow(rIdx, cIdx)}
                                title="Remove Card"
                                className="text-[#94a3b8] hover:text-rose-600 transition"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-[9.5px] font-semibold text-[#475569]">
                                Card Title (use \n for line break)
                              </label>
                              <input
                                type="text"
                                value={card.title || ""}
                                onChange={(e) =>
                                  updateCardInRow(rIdx, cIdx, "title", e.target.value)
                                }
                                placeholder="e.g. Ambulance\nServices"
                                className="rounded border border-[#cbd5e1] px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                              />
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-[9.5px] font-semibold text-[#475569]">Target Link (Href)</label>
                              <input
                                type="text"
                                value={card.href || ""}
                                onChange={(e) =>
                                  updateCardInRow(rIdx, cIdx, "href", e.target.value)
                                }
                                placeholder="e.g. /services/transportation-repatriation"
                                className="rounded border border-[#cbd5e1] px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                              />
                            </div>

                            <ImageUploadField
                              label="Card Photo"
                              value={card.photo || ""}
                              onChange={(val) => updateCardInRow(rIdx, cIdx, "photo", val)}
                              altValue={card.photoAlt || ""}
                              onAltChange={(alt) => updateCardInRow(rIdx, cIdx, "photoAlt", alt)}
                              placeholder="https://res.cloudinary.com/... or upload"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

