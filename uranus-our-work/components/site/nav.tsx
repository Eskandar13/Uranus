import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { StartProject } from "@/components/site/start-project";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "#work", label: "Our work" },
  { href: "#what-we-make", label: "What we make" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Main"
        className="glass mx-auto flex h-14 max-w-[1240px] items-center gap-2 rounded-full pl-4 pr-1.5 sm:h-[60px] sm:pl-5 sm:pr-2"
      >
        <a href="#top" className="mr-auto flex items-center rounded-full" aria-label="Uranus, back to the top">
          <Logo className="h-9 w-auto text-paper sm:h-10" />
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-4 py-2 text-[0.95rem] font-medium text-mist transition-colors hover:bg-white/5 hover:text-paper"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li className="hidden lg:block">
            <a
              href={SITE.main}
              className="flex items-center gap-1 rounded-full px-4 py-2 text-[0.95rem] font-medium text-mist transition-colors hover:bg-white/5 hover:text-paper"
            >
              uranus-agency.com
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </li>
        </ul>

        <a href="#work" className="whitespace-nowrap rounded-full px-2.5 py-2 text-[0.95rem] font-medium text-mist max-[359px]:hidden md:hidden">
          Our work
        </a>
        <StartProject className="btn btn-coral h-11 gap-2 px-4 text-[0.92rem] sm:h-12 sm:px-5" />
      </nav>
    </header>
  );
}
