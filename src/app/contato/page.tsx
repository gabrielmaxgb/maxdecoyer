import { Contact } from "@/components/contact";
import { PageShell } from "@/components/page-shell";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/contato",
  title: "Contato",
  description:
    "Fotografia em preto e branco sob encomenda, por maxdecoyer. Brasília ou qualquer lugar.",
});

export default function Page() {
  return (
    <PageShell>
      <Contact />
    </PageShell>
  );
}
