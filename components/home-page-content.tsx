"use client";

import type { Article } from "@/lib/articles";
import { ArticlesSection } from "@/components/home/articles-section";
import { ContinueStrip } from "@/components/home/continue-strip";
import { FindsSection } from "@/components/home/finds-section";
import { PlaygamaSlot } from "@/components/playgama-slot";
import { GamesSection } from "@/components/home/games-section";
import { HomeHero } from "@/components/home/hero";
import { InstallCard } from "@/components/install-app";

export function HomePageContent({ articles }: { articles: Article[] }) {
  return (
    <div className="flex w-full flex-col font-sans text-ink">
      <HomeHero />
      <InstallCard />
      <ContinueStrip />
      <GamesSection />
      <ArticlesSection articles={articles} />
      <PlaygamaSlot placement="content" className="pt-12 md:pt-16" />
      <FindsSection />
    </div>
  );
}
