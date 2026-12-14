import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider, type Lang } from "@/i18n";

/** Render a page the way the app does: router, query client, i18n and helmet. */
export const renderPage = (ui: ReactElement, { lang = "en", route = "/" }: { lang?: Lang; route?: string } = {}) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={client}>
        <I18nProvider initialLang={lang}>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </I18nProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
};
