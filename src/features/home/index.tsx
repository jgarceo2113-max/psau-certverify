import { Footer, Header } from "./layout";
import {
  FAQ,
  Features,
  Hero,
  HowItWorks,
  ResultsDialog,
  Verification,
} from "./sections";

const HomePage = () => {
  return (
    <>
      <div className="bg-background min-h-screen w-full">
        <Header />
        <main role="main">
          <Hero />
          <Verification />
          <HowItWorks />
          <Features />
          <FAQ />
        </main>
        <Footer />
      </div>
      <ResultsDialog />
    </>
  );
};

export { HomePage };
