"use client";

import { Plus, Trash2, Award } from "lucide-react";
import { SectionHeader } from "../common/SectionHeader";
import { ImageUploadField } from "../common/ImageUploadField";
import { IconField } from "../common/IconField";

export interface SpecialisedFeature {
  title: string;
  text: string;
  icon: string;
}

export interface SpecialisedCard {
  slug: string;
  title: string;
  tagline?: string;
  text: string;
  href: string;
  photo: string;
  photoAlt: string;
  badge: string;
  badgeAlt: string;
  features: SpecialisedFeature[];
}

export interface SpecialisedServicesData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
  cards?: SpecialisedCard[];
}

interface SpecialisedSectionEditorProps {
  data: SpecialisedServicesData;
  onChange: (data: SpecialisedServicesData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function SpecialisedSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: SpecialisedSectionEditorProps) {
  const cards = Array.isArray(data.cards) ? data.cards : [];

  const updateField = <K extends keyof SpecialisedServicesData>(
    key: K,
    value: SpecialisedServicesData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateCard = (cardIndex: number, updater: (card: SpecialisedCard) => SpecialisedCard) => {
    const nextCards = [...cards];
    nextCards[cardIndex] = updater({ ...nextCards[cardIndex] });
    onChange({ ...data, cards: nextCards });
  };

  const addCard = () => {
    const newCard: SpecialisedCard = {
      slug: `specialised-${cards.length + 1}`,
      title: "New Specialised Service",
      tagline: "Custom Feature",
      text: "",
      href: "/international",
      photo: "",
      photoAlt: "",
      badge: "",
      badgeAlt: "",
      features: [],
    };
    onChange({ ...data, cards: [...cards, newCard] });
  };

  const removeCard = (cardIndex: number) => {
    onChange({ ...data, cards: cards.filter((_, i) => i !== cardIndex) });
  };

  const addFeatureToCard = (cardIndex: number) => {
    updateCard(cardIndex, (c) => ({
      ...c,
      features: [
        ...(Array.isArray(c.features) ? c.features : []),
        { title: "New Feature", text: "Feature description...", icon: "" },
      ],
    }));
  };

  const updateFeatureInCard = (
    cardIndex: number,
    featureIndex: number,
    key: keyof SpecialisedFeature,
    val: string
  ) => {
    updateCard(cardIndex, (c) => {
      const features = [...(Array.isArray(c.features) ? c.features : [])];
      features[featureIndex] = { ...features[featureIndex], [key]: val };
      return { ...c, features };
    });
  };

  const removeFeatureFromCard = (cardIndex: number, featureIndex: number) => {
    updateCard(cardIndex, (c) => ({
      ...c,
      features: (Array.isArray(c.features) ? c.features : []).filter((_, i) => i !== featureIndex),
    }));
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={4}
        title="Specialised Services"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${cards.length} cards`}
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
                placeholder="e.g. Specialised Services"
                className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-[#334155]">Main Title</label>
              <input
                type="text"
                value={data.title || ""}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Specialised Repatriation & Memorial Support"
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
              placeholder="Subtitle describing international and specialised care..."
              className="rounded border border-[#cbd5e1] bg-white p-2.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
            />
          </div>

          {/* Specialised Cards List */}
          <div className="flex flex-col gap-3 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Specialised Service Cards</span>
                <p className="text-[10px] text-[#64748b]">
                  Features cards with photo, round emblem badge, and 3 bullet points each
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
                const features = Array.isArray(card.features) ? card.features : [];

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
                          {card.title.replace(/\\n/g, " ") || `Card ${cIdx + 1}`}
                        </span>
                        <span className="text-[10px] text-[#64748b]">({features.length} points)</span>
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
                        <label className="text-[10px] font-semibold text-[#475569]">Slug</label>
                        <input
                          type="text"
                          value={card.slug || ""}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({ ...c, slug: e.target.value }))
                          }
                          placeholder="e.g. body-repatriation"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Tagline</label>
                        <input
                          type="text"
                          value={card.tagline || ""}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({ ...c, tagline: e.target.value }))
                          }
                          placeholder="e.g. UK to India"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-[#475569]">Target Link (Href)</label>
                        <input
                          type="text"
                          value={card.href || ""}
                          onChange={(e) =>
                            updateCard(cIdx, (c) => ({ ...c, href: e.target.value }))
                          }
                          placeholder="e.g. /international#body-repatriation"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-semibold text-[#475569]">
                        Card Title (use \n for line break)
                      </label>
                      <input
                        type="text"
                        value={card.title || ""}
                        onChange={(e) =>
                          updateCard(cIdx, (c) => ({ ...c, title: e.target.value }))
                        }
                        placeholder="e.g. Body Repatriation\nfrom London to India"
                        className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-semibold text-[#475569]">Body Description</label>
                      <textarea
                        rows={2}
                        value={card.text || ""}
                        onChange={(e) =>
                          updateCard(cIdx, (c) => ({ ...c, text: e.target.value }))
                        }
                        placeholder="Card explanation text..."
                        className="rounded border border-[#cbd5e1] p-2 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <ImageUploadField
                        label="Top Photo"
                        value={card.photo || ""}
                        onChange={(val) => updateCard(cIdx, (c) => ({ ...c, photo: val }))}
                        altValue={card.photoAlt || ""}
                        onAltChange={(alt) => updateCard(cIdx, (c) => ({ ...c, photoAlt: alt }))}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />

                      <IconField
                        label="Emblem Badge Icon"
                        value={card.badge || ""}
                        onChange={(val) => updateCard(cIdx, (c) => ({ ...c, badge: val }))}
                        altValue={card.badgeAlt || ""}
                        onAltChange={(alt) => updateCard(cIdx, (c) => ({ ...c, badgeAlt: alt }))}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />
                    </div>

                    {/* Features list inside card */}
                    <div className="flex flex-col gap-2 rounded bg-[#f8fafc] p-2.5 border border-[#e2e8f0]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#1e293b] flex items-center gap-1.5">
                          <Award className="h-3.5 w-3.5 text-[#0b2a6b]" />
                          Card Features ({features.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => addFeatureToCard(cIdx)}
                          className="flex items-center gap-1 rounded border border-[#0b2a6b] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0b2a6b] hover:bg-[#0b2a6b] hover:text-white transition"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add Feature</span>
                        </button>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {features.map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="rounded border border-[#cbd5e1] bg-white p-2.5 shadow-2xs"
                          >
                            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#f1f5f9]">
                              <span className="text-[10.5px] font-bold text-[#1e293b] flex items-center gap-1.5">
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0b2a6b] text-[9px] font-bold text-white">
                                  {fIdx + 1}
                                </span>
                                Feature #{fIdx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFeatureFromCard(cIdx, fIdx)}
                                title="Remove Feature"
                                className="flex items-center gap-1 text-[10px] text-[#94a3b8] hover:text-rose-600 transition"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Remove</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                              <div className="md:col-span-4 min-w-0">
                                <IconField
                                  label="Icon"
                                  value={feat.icon || ""}
                                  onChange={(val) =>
                                    updateFeatureInCard(cIdx, fIdx, "icon", val)
                                  }
                                  placeholder="https://res.cloudinary.com/... or upload"
                                />
                              </div>

                              <div className="md:col-span-4 min-w-0 flex flex-col gap-1">
                                <label className="text-[10px] font-semibold text-[#475569]">Feature Title</label>
                                <input
                                  type="text"
                                  value={feat.title || ""}
                                  onChange={(e) =>
                                    updateFeatureInCard(cIdx, fIdx, "title", e.target.value)
                                  }
                                  placeholder="e.g. Complete Documentation"
                                  className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                                />
                              </div>

                              <div className="md:col-span-4 min-w-0 flex flex-col gap-1">
                                <label className="text-[10px] font-semibold text-[#475569]">Feature Text</label>
                                <input
                                  type="text"
                                  value={feat.text || ""}
                                  onChange={(e) =>
                                    updateFeatureInCard(cIdx, fIdx, "text", e.target.value)
                                  }
                                  placeholder="e.g. Support with required docs."
                                  className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                                />
                              </div>
                            </div>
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

