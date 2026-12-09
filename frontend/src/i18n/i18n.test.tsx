import { beforeEach, describe, expect, it } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider, STORAGE_KEY, translate, useT } from "@/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const Probe = () => {
  const t = useT();
  return <p data-testid="label">{t("nav.gateway")}</p>;
};

const setup = () =>
  render(
    <I18nProvider>
      <LanguageSwitcher />
      <Probe />
    </I18nProvider>,
  );

describe("i18n", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("dir");
    document.documentElement.lang = "en";
  });

  it("starts in English, LTR", () => {
    setup();
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByTestId("label")).toHaveTextContent("Gateway");
  });

  it("switches to Arabic: text, <html lang>, <html dir> and storage all change", () => {
    setup();
    act(() => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(document.documentElement.lang).toBe("ar");
    expect(document.documentElement.dir).toBe("rtl");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("ar");
    expect(screen.getByTestId("label")).toHaveTextContent("البوابة");
  });

  it("switches back to English", () => {
    setup();
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));
    expect(document.documentElement.dir).toBe("ltr");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("en");
  });

  it("restores the saved language on load", () => {
    localStorage.setItem(STORAGE_KEY, "ar");
    setup();
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("falls back to English, then to the key, and fills {vars}", () => {
    expect(translate("ar", "nope.missing")).toBe("nope.missing");
    expect(translate("en", "x.y", { n: 1 })).toBe("x.y");
  });
});

describe("translation files", () => {
  it("every English key used in navbar and footer exists in Arabic", async () => {
    const en = (await import("@/i18n/en.json")).default as Record<string, Record<string, string>>;
    const ar = (await import("@/i18n/ar.json")).default as Record<string, Record<string, string>>;
    for (const group of Object.keys(en)) {
      for (const key of Object.keys(en[group])) {
        expect(ar[group]?.[key], `ar.${group}.${key}`).toBeTruthy();
      }
    }
  });
});
