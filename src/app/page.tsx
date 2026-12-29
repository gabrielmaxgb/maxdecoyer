import { Home } from "@/components/home";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/page-shell";

export default function Page() {
  return (
    <PageShell footer={false}>
      <JsonLd />
      <Home />
    </PageShell>
  );
}
