"use client";

/** Small building blocks shared by the blog form (app/(dashboard)/blogs/new) and its SEO / URL panels. */

export const blogInput =
  "h-[36px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] text-[10.5px] font-semibold text-[#2d3b58] outline-none placeholder:text-[#8d97aa] focus:border-emerald-600 transition";

export const blogTextarea =
  "w-full resize-y rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] py-[9px] text-[10.5px] font-semibold leading-[1.5] text-[#2d3b58] outline-none placeholder:text-[#8d97aa] focus:border-emerald-600 transition";

export function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition ${checked ? "bg-[#0b6a3b]" : "bg-[#d7dde6]"}`}
    >
      <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow transition ${checked ? "left-[18px]" : "left-[2px]"}`} />
    </button>
  );
}

export function FieldLabel({ children, required, hint }: { children: React.ReactNode; required?: boolean; hint?: React.ReactNode }) {
  return (
    <label className="mb-[6px] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#24345e]">
      <span>
        {children}
        {required ? <span className="ml-[2px] text-[#dc3c3c]">*</span> : null}
      </span>
      {hint}
    </label>
  );
}

export function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[9px] border border-[#e7e9ec] bg-white px-[16px] py-[14px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
      <h2 className="text-[14px] font-semibold text-[#17234a]">{title}</h2>
      {subtitle ? <p className="mt-[3px] text-[9.5px] font-semibold text-[#6d7890]">{subtitle}</p> : null}
      <div className="mt-[12px]">{children}</div>
    </section>
  );
}

/** "42/60" counter: grey while within the recommended length, amber past it. */
export function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span
      title="Recommended length"
      className={`text-[8.5px] font-semibold ${value.length > max ? "text-amber-600" : "text-[#6d7890]"}`}
    >
      {value.length}/{max}
    </span>
  );
}

export function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-[4px] text-[8.5px] font-medium leading-[1.45] text-[#718096]">{children}</p>;
}
