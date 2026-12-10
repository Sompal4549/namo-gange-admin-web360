import { PUBLIC_SITE_URL, type CmsPage } from "@/lib/cmsPages";
import { getTemplateForPage } from "../utils/templateMapping";
import { FieldLabel, SearchableSelectField, SelectField, TextInput } from "../fields";
import { SectionTitle } from "../section-editor";
import type { FormState } from "../types";

// Namo Gange Trust's own pages only (the list once held another project's expo / Ayurveda templates)
const TEMPLATE_OPTIONS = [
  "Home",
  "Topbar",
  "Navbar",
  "Footer",
  "About Us",
  "Our Services",
  "International",
  "Pre-Booking",
  "Service Areas",
  "Blog",
  "Resources",
  "Contact Us",
  "Career",
  "Privacy Policy",
  "Terms of Use",
  "Refund Policy",
];

const BASE_PARENT_OPTIONS = [
  "— No Parent (Top Level) —",
  "Home",
  "Resources",
  "About Us",
  "Our Services",
  "Contact Us",
];

export function BasicInfoPanel({
  form,
  updateField,
  pages,
  onTemplateChange,
}: {
  form: FormState;
  updateField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  pages: CmsPage[];
  onTemplateChange: (value: string) => void;
}) {
  return (
    <section
      className="
        shrink-0
        border
        border-[#dedfdb]
        shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_0_0_1px_rgba(27,31,35,0.15)]
        bg-white
        px-[16px]
        py-[11px]
      "
    >
      <SectionTitle
        number={1}
        title="Basic Information"
      />

      <div
        className="
          mt-[9px]
          grid
          grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)_minmax(0,.9fr)]
          gap-x-[20px]
          gap-y-[7px]
        "
      >
        {/* minmax(0, …) columns + min-w-0 cells: a long page / template name is cut with "…" instead of
            squeezing the other fields */}
        <div className="min-w-0">
          <FieldLabel required>
            Page Title
          </FieldLabel>

          {/* one counter only (the one below, out of 100) */}
          <TextInput
            value={
              form.pageTitle
            }
            onChange={(
              value,
            ) =>
              updateField(
                "pageTitle",
                value,
              )
            }
            maxLength={100}
            hideLimit
          />

          <p className="mt-[2px] text-right text-[9px] font-medium text-[#218DAE]">
            {
              form
                .pageTitle
                .length
            }{" "}
            / 100
          </p>
        </div>

        <div className="min-w-0">
          <FieldLabel required>
            URL Slug
          </FieldLabel>

          <div
            className="
              flex
              h-[35px]
              overflow-hidden
              rounded-none
              shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_0_0_1px_rgba(27,31,35,0.15)]
              bg-white
            "
          >
            <div
              className="
                flex
                shrink-0
                items-center
                border-r
                border-[#e5e6e2]
                bg-[#fafaf8]
                px-[9px]
                text-[9.5px]
                font-medium
                text-[#5f6a7c]
              "
            >
              {PUBLIC_SITE_URL}/
            </div>

            <input
              value={
                form.slug
              }
              onChange={(
                event,
              ) =>
                updateField(
                  "slug",
                  event
                    .target
                    .value,
                )
              }
              placeholder="enter-page-slug"
              className="
                min-w-0
                flex-1
                cursor-default
                px-[9px]
                text-[10.5px]
                font-medium
                text-[#414b5e]
                outline-none
                placeholder:text-[#9aa0aa]
              "
            />
          </div>

          <p className="mt-[2px] text-right text-[9px] font-medium text-[#218DAE]">
            {
              form.slug
                .length
            }{" "}
            / 80
          </p>
        </div>

        <div className="min-w-0">
          <FieldLabel>
            Select Template
          </FieldLabel>

          <SearchableSelectField
            value={
              form.template
            }
            placeholder="Select Template"
            searchPlaceholder="Search page or template..."
            onChange={onTemplateChange}
            options={[
              ...TEMPLATE_OPTIONS,
              // Pages added to Pages & CMS later are offered too
              ...pages
                .filter((p) => p.configKey !== "supportServicesPage")
                .map(getTemplateForPage)
                .filter((t, i, all) => !TEMPLATE_OPTIONS.includes(t) && all.indexOf(t) === i),
            ]}
          />
        </div>

        <div className="min-w-0">
          <FieldLabel>
            Page Parent
          </FieldLabel>

          <SelectField
            value={
              form.parent
            }
            onChange={(
              value,
            ) => {
              updateField("parent", value);
            }}
            options={[
              ...BASE_PARENT_OPTIONS,
              ...pages.map((p) => p.title).filter((t) => !BASE_PARENT_OPTIONS.includes(t)),
            ]}
          />

          <p className="mt-[2px] text-[9px] font-medium leading-[11px] text-red-500">
            Choose parent page
            (if any)
          </p>
        </div>

      </div>
    </section>
  );
}
