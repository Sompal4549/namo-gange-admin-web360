import Link from "next/link";
import { BadgeCheck } from "lucide-react";

export default function AdminFooter() {
  return (
    <footer className="relative h-10 shrink-0 border-t border-[#e2e7ef] bg-white">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#eaf1fb]/70 to-transparent" />

      <div className="relative z-10 flex h-full items-center overflow-x-auto px-3 text-[10px] font-medium text-slate-600">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex items-center gap-2 whitespace-nowrap">
            <BadgeCheck className="h-4 w-4 text-amber-500" />
            Together, we serve people, planet and the sacred Ganga.
          </span>
          <span className="h-5 w-px bg-slate-300" />
          <span className="whitespace-nowrap">© {new Date().getFullYear()} Namo Gange Trust. All rights reserved.</span>
          <span className="h-6 w-px bg-slate-300" />
          <span className="whitespace-nowrap">An Initiative of Namo Gange Trust</span>
          <span className="h-6 w-px bg-slate-300" />
          <Link href="https://namogange.in/privacy-policy" target="_blank" rel="noopener noreferrer" className="whitespace-nowrap hover:text-slate-900">Privacy Policy</Link>
          <span className="h-6 w-px bg-slate-300" />
          <Link href="https://namogange.in/terms" target="_blank" rel="noopener noreferrer" className="whitespace-nowrap hover:text-slate-900">Terms &amp; Conditions</Link>
          <span className="h-6 w-px bg-slate-300" />
          <a href="mailto:info@namogange.in" className="whitespace-nowrap hover:text-slate-900">Support</a>
        </div>
      </div>
    </footer>
  );
}
