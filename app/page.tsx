import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Services from "./components/Services";
import Process from "./components/Process";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <>
      <Navigation />
      <main id="top" className="wrap">
        <Hero />
        <Work />
        <section className="py-7">
          <div className="grid items-stretch gap-4.5 xl:grid-cols-[1.05fr_0.95fr]">
            <Services />
            <Process />
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
