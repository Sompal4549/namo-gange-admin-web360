"use client";

import { Plus, Trash2, HeartHandshake } from "lucide-react";
import { SectionHeader, IconField, SectionTitleFields } from "../common";

export interface FamilySupportCard {
  title: string;
  text: string;
  points: string[];
  href: string;
  icon: string;
  iconAlt: string;
  tone: "cream" | "blue";
}

export interface FamilySupportSectionData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  text?: string;
  cards?: FamilySupportCard[];
}

interface FamilySupportSectionEditorProps {
  data: FamilySupportSectionData;
  onChange: (data: FamilySupportSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function FamilySupportSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: FamilySupportSectionEditorProps) {
  const cards = Array.isArray(data.cards) ? data.cards : [];

  const updateField = <K extends keyof FamilySupportSectionData>(
    key: K,
    value: FamilySupportSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateCard = (cardIndex: number, updater: (card: FamilySupportCard) => FamilySupportCard) => {
    const nextCards = [...cards];
    nextCards[cardIndex] = updater({ ...nextCards[cardIndex] });
    onChange({ ...data, cards: nextCards });
  };

  const addCard = () => {
    const newCard: FamilySupportCard = {
      title: "New Support Option",
      text: "",
      points: ["First support point", "Second support point"],
      href: "/services",
      icon: "",
      iconAlt: "",
      tone: "cream",
    };
    onChange({ ...data, cards: [...cards, newCard] });
  };

  const removeCard = (cardIndex: number) => {
    onChange({ ...data, cards: cards.filter((_, i) => i !== cardIndex) });
  };

  const addPointToCard = (cardIndex: number) => {
    updateCard(cardIndex, (c) => ({
      ...c,
      points: [...(Array.isArray(c.points) ? c.points : []), "New support point"],
    }));
  };

  const updatePointInCard = (cardIndex: number, pointIndex: number, value: string) => {
    updateCard(cardIndex, (c) => {
      const points = [...(Array.isArray(c.points) ? c.points : [])];
      points[pointIndex] = value;
      return { ...c, points };
    });
  };

  const removePointFromCard = (cardIndex: number, pointIndex: number) => {
    updateCard(cardIndex, (c) => ({
      ...c,
      points: (Array.isArray(c.points) ? c.points : []).filter((_, i) => i !== pointIndex),
    }));
  };

  return (
    <div
      className={`rounded-[6px] border transition ${isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
        }`}
    >
      <SectionHeader
        number={8}
        title="Family Support"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${cards.length} cards`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Accent (Line 2) + Paragraph */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Family Guidance"

            titleLine1={data.title}
            onTitleLine1Change={(val) => updateField("title", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. Support at Every Step"

            titleAccent={data.titleAccent}
            onTitleAccentChange={(val) => updateField("titleAccent", val)}
            titleAccentLabel="Title Line 2 (Accent / Subtitle)"
            titleAccentPlaceholder="e.g. for Your Family"

            description={data.text}
            onDescriptionChange={(val) => updateField("text", val)}
            descriptionLabel="Guidance Paragraph"
            descriptionPlaceholder="We stand beside your family through every phase with emotional and practical assistance..."
          />

          {/* Cards List */}
          <div className="flex flex-col gap-3 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Family Support Cards</span>
                <p className="text-[10px] text-[#64748b]">
                  Guidance cards (e.g. Immediate Assistance, Funeral & Cremation, Post-Funeral)
                </p>
              </div>
              <button
                type="button"
                onClick={addCard}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Card</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {cards.map((card, cIdx) => {
                const points = Array.isArray(card.points) ? card.points : [];

                return (
                  <div
                    key={cIdx}
                    className="flex flex-col gap-3 rounded-lg border border-[#cbd5e1] bg-white p-3.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0b2a6b] text-[10px] font-bold text-white">
                          {cIdx + 1}
                        </span>
                        <span className="text-[12px] font-bold text-[#0b2a6b]">
                          {card.title || `Card ${cIdx + 1}`}
                        </span>
                        <span className="text-[10px] text-[#64748b]">({points.length} bullet points)</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCard(cIdx)}
                        title="Delete Card"
                        className="flex items-center gap-1 text-[10.5px] text-[#94a3b8] hover:text-rose-600 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Card</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Card Title</label>
                        <input
                          type="text"
                          value={card.title || ""}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({ ...c, title: e.target.value }))
                          }
                          placeholder="e.g. Immediate Assistance"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Link (Href)</label>
                        <input
                          type="text"
                          value={card.href || ""}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({ ...c, href: e.target.value }))
                          }
                          placeholder="e.g. /services/transportation-repatriation"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Tone</label>
                        <select
                          value={card.tone || "cream"}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({
                              ...c,
                              tone: e.target.value as "cream" | "blue",
                            }))
                          }
                          className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        >
                          <option value="cream">Cream (Warm Ivory)</option>
                          <option value="blue">Blue (Soft Sky)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Description Text</label>
                        <textarea
                          rows={2}
                          value={card.text || ""}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({ ...c, text: e.target.value }))
                          }
                          placeholder="Swift guidance and logistical assistance..."
                          className="rounded border border-[#cbd5e1] p-2 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <IconField
                        label="Card Icon"
                        value={card.icon || ""}
                        onChange={(val) => updateCard(cIdx, (c) => ({ ...c, icon: val }))}
                        altValue={card.iconAlt || ""}
                        onAltChange={(alt) => updateCard(cIdx, (c) => ({ ...c, iconAlt: alt }))}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />
                    </div>

                    {/* Bullet Points List */}
                    <div className="flex flex-col gap-2 rounded bg-[#f8fafc] p-2.5 border border-[#e2e8f0]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#1e293b] flex items-center gap-1.5">
                          <HeartHandshake className="h-3.5 w-3.5 text-[#0b2a6b]" />
                          Bullet Points ({points.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => addPointToCard(cIdx)}
                          className="flex items-center gap-1 rounded border border-[#0b2a6b] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0b2a6b] hover:bg-[#0b2a6b] hover:text-white transition"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add Point</span>
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {points.map((pt, pIdx) => (
                          <div key={pIdx} className="flex items-center gap-2">
                            <span className="text-[12px] text-[#0b2a6b] font-bold">•</span>
                            <input
                              type="text"
                              value={pt}
                              onChange={(e) => updatePointInCard(cIdx, pIdx, e.target.value)}
                              placeholder="e.g. Ambulance & mortuary arrangement"
                              className="flex-1 rounded border border-[#cbd5e1] bg-white px-2.5 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => removePointFromCard(cIdx, pIdx)}
                              title="Delete point"
                              className="p-1 text-[#94a3b8] hover:text-rose-600 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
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
