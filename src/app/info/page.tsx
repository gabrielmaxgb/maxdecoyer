import { About } from "@/components/about";
import { PageShell } from "@/components/page-shell";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/info",
  title: "Info",
  description:
    "urban silence. Fotografia em preto e branco por maxdecoyer, em Brasília.",
});

export default function Page() {
  return (
    <PageShell>
      <About />
    </PageShell>
  );
}
