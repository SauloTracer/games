"use client";

import { LocalizedLink as Link } from "@/components/localized-link";
import { useLanguage } from "@/components/language-provider";
import { playgamaEnabled } from "@/lib/playgama";

type PrivacySection = {
  title: string;
  body: string;
  items?: string[];
  note?: string;
  links?: { label: string; href: string }[];
  /** Seção que só vale com os anúncios da Playgama ligados. */
  playgama?: boolean;
};

export function PrivacyPageContent() {
  const { messages, t } = useLanguage();
  const sections = (messages.privacy.sections as PrivacySection[]).filter(
    (section) => !section.playgama || playgamaEnabled,
  );

  return (
    <article className="mx-auto max-w-4xl space-y-10 rounded-3xl border border-white/60 bg-white/90 px-6 py-12 shadow-card md:px-10">
      <header className="space-y-5">
        <p className="text-sm font-black uppercase tracking-[0.35em] text-amber-700">Puzzled</p>
        <h1 className="text-4xl font-black leading-tight text-stone-950 md:text-5xl">{t("privacy.title")}</h1>
        <p className="text-lg leading-8 text-stone-700">{t("privacy.description")}</p>
        <p className="text-sm font-semibold text-stone-500">{t("privacy.updated")}</p>
      </header>

      {sections.map((section) => (
        <section key={section.title} className="space-y-4">
          <h2 className="text-2xl font-black text-stone-950">{section.title}</h2>
          <p className="leading-8 text-stone-700">{section.body}</p>
          {section.items?.length ? (
            <ul className="list-disc space-y-2 pl-6 leading-8 text-stone-700">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
          {section.note ? <p className="leading-8 text-stone-700">{section.note}</p> : null}
          {section.links?.length ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              {section.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-800 underline underline-offset-2 hover:text-amber-950"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-6">
        <Link href="/contact" className="inline-flex rounded-lg bg-amber-600 px-6 py-3 font-semibold text-white">
          {t("privacy.contactLink")}
        </Link>
      </section>
    </article>
  );
}
