import {useEffect, useState} from 'react';
import {PORTFOLIO_DATA, type ArtistPortfolioData} from './data/portfolioData';
import {Navbar} from './components/Navbar';
import {HeroSection} from './components/HeroSection';
import {SocialStrip} from './components/SocialStrip';
import {BioSection} from './components/BioSection';
import {YouTubeShowcase} from './components/YouTubeShowcase';
import {DevelopedAppsSection} from './components/DevelopedAppsSection';
import {ContactSection} from './components/ContactSection';
import {Footer} from './components/Footer';
import {SplashScreen} from './components/SplashScreen';

export default function App() {
  const [portfolio, setPortfolio] = useState<ArtistPortfolioData>(PORTFOLIO_DATA);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ArtistPortfolioData | null) => {
        if (isMounted && data) {
          setPortfolio(data);
        }
      })
      .catch(() => {
        // Hydrated initial data remains active seamlessly
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0c141d] text-[#f2f8fd] selection:bg-[#d8e6f3] selection:text-[#0c141d]">
      <SplashScreen />
      <Navbar brandName={portfolio.name} />

      <main>
        <HeroSection profile={portfolio} />
        <SocialStrip socialLinks={portfolio.socialLinks} />
        <BioSection profile={portfolio} />
        <DevelopedAppsSection
          apps={portfolio.developedApps}
          onAppsUpdated={(apps) =>
            setPortfolio((current) => ({...current, developedApps: apps}))
          }
        />
        <YouTubeShowcase youtubeChannel={portfolio.youtubeChannel} />
        <ContactSection emailAddress="videshkarmakar@gmail.com" />
      </main>

      <Footer name={portfolio.name} socialLinks={portfolio.socialLinks} />
    </div>
  );
}
