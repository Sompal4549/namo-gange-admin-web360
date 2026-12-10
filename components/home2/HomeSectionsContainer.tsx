"use client";

import { useEffect, useState } from "react";
import { SectionTitle } from "@/components/pages-cms/section-editor";
import {
  HeroSectionEditor,
  ServiceAreasSectionEditor,
  ServicesSectionEditor,
  SpecialisedSectionEditor,
  PreBookingSectionEditor,
  WhyChooseSectionEditor,
  HowItWorksSectionEditor,
  FamilySupportSectionEditor,
  TestimonialsSectionEditor,
  BlogSectionEditor,
  FaqSectionEditor,
} from "./sections";
import type { Home2Sections } from "@/lib/home2Api";

interface HomeSectionsContainerProps {
  sections: Home2Sections;
  onChange: (updater: (prev: Home2Sections) => Home2Sections) => void;
  onResetToDefaults: () => Promise<void>;
}

export function HomeSectionsContainer({
  sections,
  onChange,
  onResetToDefaults,
}: HomeSectionsContainerProps) {
  // All 11 section indices: 0 to 10
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set([0]));

  useEffect(() => {
    if (window.location.hash !== "#testimonials") return;
    setOpenIndices((current) => new Set([...current, 8]));
    document.getElementById("testimonials")?.scrollIntoView();
  }, []);

  const toggleAccordion = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const expandAll = () => setOpenIndices(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
  const collapseAll = () => setOpenIndices(new Set());

  // Helpers to update individual sections
  const updateHero = (heroData: any) =>
    onChange((prev) => ({ ...prev, hero: { ...prev.hero, ...heroData } }));

  const updateServiceAreas = (serviceAreasData: any) =>
    onChange((prev) => ({ ...prev, serviceAreas: { ...prev.serviceAreas, ...serviceAreasData } }));

  const updateServices = (servicesData: any) =>
    onChange((prev) => ({ ...prev, services: { ...prev.services, ...servicesData } }));

  const updateSpecialisedServices = (specialisedData: any) =>
    onChange((prev) => ({
      ...prev,
      specialisedServices: { ...prev.specialisedServices, ...specialisedData },
    }));

  const updatePreBooking = (preBookingData: any) =>
    onChange((prev) => ({ ...prev, preBooking: { ...prev.preBooking, ...preBookingData } }));

  // WhyChoose & HowItWorks share backend section "whyChoose"
  const updateWhyChoose = (whyData: any) =>
    onChange((prev) => ({
      ...prev,
      whyChoose: { ...prev.whyChoose, ...whyData },
    }));

  const updateHowItWorks = (howData: any) =>
    onChange((prev) => ({
      ...prev,
      whyChoose: { ...prev.whyChoose, ...howData },
    }));

  const updateFamilySupport = (familyData: any) =>
    onChange((prev) => ({ ...prev, familySupport: { ...prev.familySupport, ...familyData } }));

  const updateTestimonials = (testimonialsData: any) =>
    onChange((prev) => ({ ...prev, testimonials: { ...prev.testimonials, ...testimonialsData } }));

  const updateBlog = (blogData: any) =>
    onChange((prev) => ({ ...prev, blog: { ...prev.blog, ...blogData } }));

  const updateFaq = (faqData: any) =>
    onChange((prev) => ({ ...prev, faq: { ...prev.faq, ...faqData } }));

  const hero = sections.hero || {};
  const serviceAreas = sections.serviceAreas || {};
  const services = sections.services || {};
  const specialisedServices = sections.specialisedServices || {};
  const preBooking = sections.preBooking || {};
  const whyChoose = sections.whyChoose || {};
  const familySupport = sections.familySupport || {};
  const testimonials = sections.testimonials || {};
  const blog = sections.blog || {};
  const faq = sections.faq || {};

  return (
    <section className="flex shrink-0 flex-col shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_0_0_1px_rgba(27,31,35,0.15)] bg-white px-[16px] py-[9px]">
      <div className="flex shrink-0 items-start justify-between">
        <SectionTitle number={2} title="Page Sections" />
        <span className="text-[9.5px] font-semibold text-[#0b2a6b]">11 sections</span>
      </div>

      {/* Expand / Collapse Header */}
      <div className="mt-[10px] flex items-center justify-between border-b border-[#f1f5f9] pb-[8px] mb-[12px]">
        <span className="text-[10.5px] font-bold text-[#1e293b]">Page Landing Sections (11)</span>
        <div className="flex items-center gap-[6px]">
          <button
            type="button"
            onClick={expandAll}
            className="text-[9.5px] font-semibold text-[#0b2a6b] hover:underline"
          >
            Expand All
          </button>
          <span className="text-[#cbd5e1]">|</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-[9.5px] font-semibold text-[#64748b] hover:underline"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* 11 Modular Section Editors in strict website order */}
      <div className="flex flex-col gap-[10px]">
        {/* 1. Hero */}
        <HeroSectionEditor
          data={hero as any}
          onChange={updateHero}
          isOpen={openIndices.has(0)}
          onToggle={() => toggleAccordion(0)}
        />

        {/* 2. Service Areas */}
        <ServiceAreasSectionEditor
          data={serviceAreas as any}
          onChange={updateServiceAreas}
          isOpen={openIndices.has(1)}
          onToggle={() => toggleAccordion(1)}
        />

        {/* 3. Services */}
        <ServicesSectionEditor
          data={services as any}
          onChange={updateServices}
          isOpen={openIndices.has(2)}
          onToggle={() => toggleAccordion(2)}
        />

        {/* 4. Specialised Services */}
        <SpecialisedSectionEditor
          data={specialisedServices as any}
          onChange={updateSpecialisedServices}
          isOpen={openIndices.has(3)}
          onToggle={() => toggleAccordion(3)}
        />

        {/* 5. Pre-Booking */}
        <PreBookingSectionEditor
          data={preBooking as any}
          onChange={updatePreBooking}
          isOpen={openIndices.has(4)}
          onToggle={() => toggleAccordion(4)}
        />

        {/* 6. Why Choose Namo Gange Trust */}
        <WhyChooseSectionEditor
          data={whyChoose as any}
          onChange={updateWhyChoose}
          isOpen={openIndices.has(5)}
          onToggle={() => toggleAccordion(5)}
        />

        {/* 7. How It Works */}
        <HowItWorksSectionEditor
          data={whyChoose as any}
          onChange={updateHowItWorks}
          isOpen={openIndices.has(6)}
          onToggle={() => toggleAccordion(6)}
        />

        {/* 8. Family Support */}
        <FamilySupportSectionEditor
          data={familySupport as any}
          onChange={updateFamilySupport}
          isOpen={openIndices.has(7)}
          onToggle={() => toggleAccordion(7)}
        />

        {/* 9. Testimonials */}
        <div id="testimonials">
          <TestimonialsSectionEditor
            data={testimonials as any}
            onChange={updateTestimonials}
            isOpen={openIndices.has(8)}
            onToggle={() => toggleAccordion(8)}
          />
        </div>

        {/* 10. Blog */}
        <BlogSectionEditor
          data={blog as any}
          onChange={updateBlog}
          isOpen={openIndices.has(9)}
          onToggle={() => toggleAccordion(9)}
        />

        {/* 11. FAQs */}
        <FaqSectionEditor
          data={faq as any}
          onChange={updateFaq}
          isOpen={openIndices.has(10)}
          onToggle={() => toggleAccordion(10)}
        />
      </div>
    </section>
  );
}

