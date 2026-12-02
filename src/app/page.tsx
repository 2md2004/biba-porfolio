import type { Metadata } from 'next';
import Hero from '@/components/Home/Hero';
import Counter from '@/components/Home/Counter';
import About from '@/components/Home/About';
import Services from '@/components/Home/Services';
import Projects from '@/components/Home/Projects';
import Journey from '@/components/Home/Journey';
import Vision from '@/components/Home/Vision';
import Contact from '@/components/Home/Contact';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: site.seo.title,
  description: site.seo.description,
};

export default function Home() {
  return (
    <>
      <Hero />
      <Counter />
      <About />
      <Services />
      <Projects />
      <Journey />
      <Vision />
      <Contact />
    </>
  );
}
