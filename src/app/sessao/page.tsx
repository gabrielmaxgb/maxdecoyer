import { PageShell } from "@/components/page-shell";
import { Screening } from "@/components/screening";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/sessao",
  title: "Sessão",
  description: "As fotografias de maxdecoyer, uma a uma, no escuro.",
});

export default function Page() {
  return (
    <PageShell footer={false}>
      <Screening />
    </PageShell>
  );
}
