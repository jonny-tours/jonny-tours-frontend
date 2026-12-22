import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Compass, Search } from "lucide-react";
import { loadDestinations, loadHomeContent } from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import DestinationCard from "../components/DestinationCard";
import InquiryModal from "../components/InquiryModal";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "./Destinations.css";

export default function Destinations() {
  const [settings, setSettings] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    Promise.all([loadHomeContent(), loadDestinations()])
      .then(([home, places]) => {
        setSettings(home.settings);
        setDestinations(places);
      })
      .catch(() => setError("We couldn't load destinations right now."));
  }, []);

  useEffect(() => {
    if (destinations.length < 2) return undefined;
    const intervalId = window.setInterval(() => {
      setFeaturedIndex((index) => (index + 1) % destinations.length);
    }, 4200);
    return () => window.clearInterval(intervalId);
  }, [destinations.length]);

  const categories = ["All", "Cultural", "Beach", "Wildlife", "Nature", "Hill Country"];
  const filtered = useMemo(() => destinations.filter((destination) => {
    const matchesSearch = destination.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = category === "All" || destination.category === category;
    return matchesSearch && matchesCategory;
  }), [destinations, search, category]);
  const featuredCards = destinations.length
    ? Array.from({ length: Math.min(4, destinations.length) }, (_, slot) => ({
      destination: destinations[(featuredIndex + slot) % destinations.length],
      slot,
    }))
    : [];
  const heroDestination = destinations.length
    ? destinations[featuredIndex % destinations.length]
    : null;

  if (error) return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{error}</p></main>;
  if (!settings) return <main className="loading-page"><Compass /><span>Loading destinations...</span></main>;

  const whatsappLink = (message) => {
    if (!settings.whatsapp) return "";
    return `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  };
  const generalInquiry = whatsappLink(`Hello ${settings.businessName}, I would like to plan a Sri Lanka tour.`);
  return (
    <div className="destinations-page">
      <Header settings={settings} onInquiry={() => setInquiryOpen(true)} />
      <main>
        <section className="destinations-hero">
          <img
            key={heroDestination?.slug || "destination-hero"}
            src={heroDestination?.coverImage?.src || heroDestination?.image?.src}
            alt={heroDestination?.coverImage?.alt || heroDestination?.image?.alt || "Sri Lanka travel landscape"}
          />
          <div className="destinations-hero-shade" />
          <div className="destinations-hero-content">
            <div className="eyebrow light"><span /> ATTRACTIONS</div>
            <h1><span>WHERE</span><span>YOU WANT TO</span><span>EXPLORE</span></h1>
          </div>
          <p className="destinations-hero-description">From a quiet beach near Galle to forest trails in the highlands, find a place you would like to spend a little longer.</p>
          <div className="destinations-hero-feature-stack" aria-label="Featured destinations">
            {featuredCards.map(({ destination, slot }) => (
              <a
                className="destinations-hero-feature"
                data-slot={slot}
                href={`/destinations/${destination.slug}`}
                key={destination.slug}
                aria-label={`Explore ${destination.name}`}
              >
                <img src={destination.coverImage?.src || destination.image?.src} alt={destination.coverImage?.alt || destination.image?.alt || destination.name} />
                <span className="destinations-hero-feature-info">
                  <small>{destination.category}</small>
                  <strong>{destination.name}</strong>
                  <ArrowUpRight size={17} />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="destination-browser">
          <div className="destination-browser-panel">
            <div className="destination-browser-heading">
              <div>
                <div className="eyebrow">YOUR ISLAND, YOUR WAY</div>
                <h2>Find your perfect <em>island escape.</em></h2>
              </div>
              <p>A quiet shore. An ancient city. A little adventure.<br />Follow what moves you.</p>
            </div>
            <div className="destination-toolbar">
              <label className="destination-search">
                <span>Search Destinations</span>
                <div><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Where would you like to go?" /></div>
              </label>
              <label className="destination-filter">
                <span>Filter by Category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>
            {filtered.length > 0 ? (
              <div className="destination-pages-grid">
                {filtered.map((destination) => <DestinationCard key={destination.slug} destination={destination} />)}
              </div>
            ) : (
              <div className="no-destinations"><Compass size={36} /><h2>No destinations found</h2><p>Try another name or category.</p></div>
            )}
          </div>
        </section>

        <section className="destination-page-cta">
          <div>
            <div className="eyebrow light">YOUR JOURNEY, YOUR WAY</div>
            <h2>Ready to Explore <em>Sri Lanka?</em></h2>
            <p>Turn your favourite places into a personal island journey, thoughtfully planned around you.</p>
          </div>
          <div className="destination-page-cta-actions">
            <a className="button gold" href="/tour-packages">Explore Tour Packages <ArrowRight size={17} /></a>
            {generalInquiry ? (
              <a className="button outline-light" href={generalInquiry} target="_blank" rel="noreferrer"><WhatsAppIcon /> WhatsApp Inquiry</a>
            ) : (
              <button className="button outline-light" onClick={() => setInquiryOpen(true)}><WhatsAppIcon /> WhatsApp Inquiry</button>
            )}
          </div>
        </section>
      </main>
      <Footer settings={settings} onInquiry={() => setInquiryOpen(true)} />
      {inquiryOpen && <InquiryModal name={settings.businessName} whatsappLink={whatsappLink} generalLink={generalInquiry} onClose={() => setInquiryOpen(false)} />}
    </div>
  );
}
