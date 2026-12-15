import Hero from "@/components/Hero";
import ServicesSection from "@/components/ServicesSection";
import About from "@/components/About";
import PartnerSection from "@/components/home/PartnerSection";
import HomeProducts from "@/components/home/HomeProducts";
import HomeBlog from "@/components/home/HomeBlog";
import HomeFaqs from "@/components/home/HomeFaqs";
import CtaBand from "@/components/services/CtaBand";

export default function Home() {
  return (
    <main>
      <Hero />
      <PartnerSection />
      <ServicesSection />
      <About />
      <HomeProducts />
      <HomeBlog />
      <HomeFaqs />
      {/* Final message (ITS Company Profile 2026) */}
      <div className="pb-4 pt-4">
        <CtaBand title="Have a project in mind?" text="Tell us what you need." secondary={null} />
      </div>
    </main>
  );
}
