import HomeFilm from '@/components/sections/home-film/HomeFilm';
import ServicesSection from '@/components/sections/ServicesSection';
import CTASection from '@/components/sections/CTASection';
import Footer from '@/components/layout/Footer';
import { getHomeContent } from '@/lib/data/home-content';
import prisma from '@/lib/prisma';

export default async function Home() {
  const [homeContent, frames] = await Promise.all([
    getHomeContent(),
    prisma.sliderMedia.findMany({
      where: { isActive: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      take: 2,
      select: { mediaUrl: true },
    }),
  ]);

  return (
    <>
      <main className="h-full w-full">
        <HomeFilm
          hero={homeContent.hero}
          reel={homeContent.showreel}
          frames={frames}
        />
        <ServicesSection content={homeContent.services} />
      </main>
      <CTASection content={homeContent.cta} />
      <Footer />
    </>
  );
}
