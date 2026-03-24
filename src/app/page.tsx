import CrystalScene from "@/components/home/CrystalScene";
import HeroText from "@/components/home/HeroText";
import FeaturesSection from "@/components/FeaturesSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <section className="relative h-[calc(100vh-96px)] w-full overflow-hidden">
        <CrystalScene />
        <HeroText />
      </section>
      <FeaturesSection />
    </>
  );
}
