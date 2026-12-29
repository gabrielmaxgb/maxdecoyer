import type { Metadata } from "next";

import { Missing } from "@/components/missing";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <PageShell>
      <Missing />
    </PageShell>
  );
}
