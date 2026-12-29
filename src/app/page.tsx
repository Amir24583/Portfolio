import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { Projects } from "@/components/Projects";
import { Quant } from "@/components/Quant";
import { Statement } from "@/components/Statement";
import { ViewTransition } from "react";

export default function Home() {
  return (
    <>
      <Nav />
      <ViewTransition name="page">
        <main className="flex-1">
          <Hero />
          <Statement />
          <About />
          <Projects />
          <Quant />
          <Contact />
        </main>
      </ViewTransition>
      <Footer />
    </>
  );
}
