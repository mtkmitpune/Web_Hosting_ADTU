import Biography from "./components/Biography";
import HeroBanner from "./components/HeroBanner";
import KeyAchievements from "./components/KeyAchievements";
import Navbar from "./components/Navbar";
import News from "./components/News";
import ResearchPublications from "./components/ResearchPublications";
import SpeeachesAndAddresses from "./components/SpeeachesAndAddresses";
import Timeline from "./components/Timeline";

export default function App() {
  return (
    <div className="min-h-screen font-body">
      <Navbar />
      <main>
        <HeroBanner />
        <KeyAchievements />
        <SpeeachesAndAddresses />
        <ResearchPublications />
        <Timeline />
        <News />
        <Biography />
      </main>
    </div>
  );
}
