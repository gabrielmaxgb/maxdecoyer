import { Archive } from "@/components/archive";
import { PageShell } from "@/components/page-shell";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/arquivo",
  title: "Arquivo",
  description:
    "Arquivo de fotografias em preto e branco de maxdecoyer, cada uma com um haiku.",
});

export default function Page() {
  return (
    <PageShell>
      <Archive />
    </PageShell>
  );
}
