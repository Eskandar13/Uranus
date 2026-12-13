import { WhatsAppIcon } from "@/components/brand/whatsapp-icon";
import { SITE, startProjectHref } from "@/lib/site";

/**
 * "Start a project": opens a WhatsApp chat with Uranus (in a new tab) when SITE.whatsapp is set,
 * otherwise the contact page. The WhatsApp icon tells visitors where the button goes.
 */
export function StartProject({ className, iconClassName = "size-[1.2em]" }: { className?: string; iconClassName?: string }) {
  const whatsapp = Boolean(SITE.whatsapp);
  return (
    <a href={startProjectHref} className={className} {...(whatsapp ? { target: "_blank", rel: "noopener" } : {})}>
      {whatsapp ? <WhatsAppIcon className={iconClassName} /> : null}
      Start a project
      {whatsapp ? <span className="sr-only"> on WhatsApp</span> : null}
    </a>
  );
}
