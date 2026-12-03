import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Experience } from "@/components/sections/Experience";
import { Research } from "@/components/sections/Research";
import { Education } from "@/components/sections/Education";
import { Skills } from "@/components/sections/Skills";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { Background } from "@/components/motion/Background";

export default function Page() {
  return (
    <>
      <Background />
      <Nav />
      <main id="main" className="relative">
        <Hero />
        <Work />
        <Experience />
        <Research />
        <Education />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
