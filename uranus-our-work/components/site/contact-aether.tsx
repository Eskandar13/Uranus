"use client";

import dynamic from "next/dynamic";
import { LazyMount } from "@/components/site/lazy-mount";

const AetherFlow = dynamic(() => import("@/components/ui/aether-flow"), { ssr: false });

/** The particle network behind the contact section, loaded only when the section is close. */
export function ContactAether() {
  return (
    <LazyMount className="fade-in absolute inset-0" rootMargin="40% 0px">
      <AetherFlow color="#3DB0AA" hot="#FF5F40" />
    </LazyMount>
  );
}
