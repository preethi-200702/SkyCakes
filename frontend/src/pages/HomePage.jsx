import { Layout } from '../components/layout/Layout';
import { HeroSection } from '../components/home/HeroSection';
import { PourScrollDivider } from '../components/home/PourScrollDivider';
import { FeaturedCollection } from '../components/home/FeaturedCollection';
import { FlavourSpinShowcase } from '../components/home/FlavourSpinShowcase';
import { BrandIntro } from '../components/home/BrandIntro';
import { BookFlipStory } from '../components/home/BookFlipStory';
import { ExperienceSection } from '../components/home/ExperienceSection';

export function HomePage() {
  return (
    <Layout>
      <HeroSection />
      <PourScrollDivider variant="cream" />
      <FeaturedCollection />
      <FlavourSpinShowcase />
      <PourScrollDivider variant="chocolate" />
      <BrandIntro />
      <BookFlipStory />
      <ExperienceSection />
    </Layout>
  );
}
