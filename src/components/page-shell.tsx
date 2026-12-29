import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";

/** Every page stands in front of the 3D wall, which the layout keeps alive. */
export function PageShell({
  children,
  footer = true,
}: {
  children: ReactNode;
  footer?: boolean;
}) {
  return (
    <div className="page">
      <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      {footer ? <SiteFooter /> : null}
    </div>
  );
}
