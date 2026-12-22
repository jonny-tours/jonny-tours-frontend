import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, Compass, MapPin, Search } from "lucide-react";
import { loadHomeContent, loadTourPackages, slugifyTourPackage } from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import InquiryModal from "../components/InquiryModal";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "./TourPackages.css";

const categories = ["All Packages", "One-Day Tours", "Multi-Day Tours", "Adventure Tours", "Cultural Tours", "Wildlife Tours"];

function getDurationDays(tourPackage) {
  if (tourPackage.durationDays !== undefined && tourPackage.durationDays !== null && Number.isFinite(Number(tourPackage.durationDays))) {
    return Number(tourPackage.durationDays);
  }
  const match = String(tourPackage.duration || "").match(/\d+/);
  return match ? Number(match[0]) : null;
}

function matchesCategory(tourPackage, category) {
  if (category === "All Packages") return true;
  const value = String(tourPackage.category || "").toLowerCase();
  if (category === "One-Day Tours") return value.includes("one-day") || value.includes("one day") || value.includes("day tour");
  if (category === "Wildlife Tours") return value.includes("wildlife") || value.includes("safari");
  if (category === "Cultural Tours") return value.includes("cultural") || value.includes("heritage");
  if (category === "Adventure Tours") return value.includes("adventure");
  if (category === "Multi-Day Tours") {
    return value.includes("multi-day") || value.includes("multi day") || value.includes("beach")
      || (!value.includes("one-day") && !value.includes("one day") && getDurationDays(tourPackage) > 1);
  }
  return value === category.toLowerCase();
}

export default function TourPackages() {
  const [settings, setSettings] = useState(null);
  const [heroImage, setHeroImage] = useState(null);
  const [fallbackHeroImage, setFallbackHeroImage] = useState(null);
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Packages");
  const [duration, setDuration] = useState("All durations");
  const [selectedPackage, setSelectedPackage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadHomeContent(), loadTourPackages()])
      .then(([home, tours]) => {
        setSettings(home.settings);
        const localDestinationImage = home.destinations
          ?.map((destination) => destination.coverImage || destination.image)
          .find((image) => image?.src?.startsWith("/"));
        const fallbackImage = localDestinationImage || {
          src: "/images/sigiriya-pidurangala.png",
          alt: "Sigiriya Rock at sunrise",
        };
        setFallbackHeroImage(fallbackImage);
        setHeroImage(home.hero?.image || fallbackImage);
        setPackages(tours);
      })
      .catch(() => setError("We couldn't load tour packages right now."));
  }, []);

  const durations = useMemo(() => {
    const values = [...new Set(packages.map(getDurationDays).filter((value) => value !== null))].sort((a, b) => a - b);
    return values.map((value) => `${value} ${value === 1 ? "day" : "days"}`);
  }, [packages]);

  const filteredPackages = useMemo(() => packages.filter((tourPackage) => {
    const query = search.trim().toLowerCase();
    const searchable = [tourPackage.name, tourPackage.description, ...(tourPackage.places || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const matchesSearch = searchable.includes(query);
    const matchesPackageType = matchesCategory(tourPackage, category);
    const matchesDuration = duration === "All durations"
      || `${getDurationDays(tourPackage)} ${getDurationDays(tourPackage) === 1 ? "day" : "days"}` === duration;
    return matchesSearch && matchesPackageType && matchesDuration;
  }), [packages, search, category, duration]);

  if (error) return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{error}</p></main>;
  if (!settings) return <main className="loading-page"><Compass /><span>Loading tour packages...</span></main>;

  const whatsappLink = (message) => {
    if (!settings.whatsapp) return "";
    return `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  };
  const selectedDetails = packages.find((tourPackage) => slugifyTourPackage(tourPackage) === selectedPackage);

  return (
    <div className="tour-packages-page">
      <Header settings={settings} onInquiry={() => setSelectedPackage("general")} />
      <main>
        <section className="packages-hero">
          {heroImage?.src && (
            <img
              src={heroImage.src}
              alt={heroImage.alt || "Sri Lankan travel landscape"}
              onError={() => {
                if (fallbackHeroImage && heroImage.src !== fallbackHeroImage.src) setHeroImage(fallbackHeroImage);
              }}
            />
          )}
          <div className="packages-hero-shade" />
          <div className="packages-hero-content">
            <div className="eyebrow light"><span /> JOURNEYS MADE FOR YOU</div>
            <h1>Discover Your Perfect<br /><em>Sri Lankan Journey</em></h1>
            <p>Explore our thoughtfully designed tours and experience the beauty, culture and adventure of Sri Lanka.</p>
            <div className="packages-hero-actions">
              <a className="button gold" href="/build-your-own-tour">Build Your Own Tour <ArrowUpRight size={17} /></a>
              <a className="packages-hero-link" href="#package-list">Explore Packages <ArrowDown size={16} /></a>
            </div>
          </div>
          {packages.length > 0 && (
            <div className="packages-hero-showcase" aria-label="Featured tour packages">
              {packages.slice(0, 3).map((tourPackage, index) => {
                const slug = slugifyTourPackage(tourPackage);
                return (
                  <a className="packages-hero-card" href={`/tour-packages/${slug}`} data-card={index} key={slug}>
                    <span className="packages-hero-card-image">
                      <img src={tourPackage.image?.src} alt={tourPackage.image?.alt || tourPackage.name} />
                      <span>{tourPackage.category}</span>
                    </span>
                    <span className="packages-hero-card-copy">
                      <small>{tourPackage.duration}</small>
                      <strong>{tourPackage.name}</strong>
                      <span>Explore journey <ArrowUpRight size={13} /></span>
                    </span>
                  </a>
                );
              })}
            </div>
          )}
        </section>

        <section className="packages-browser" id="package-list">
          <div className="packages-intro">
            <div className="eyebrow">FIND YOUR WAY AROUND THE ISLAND</div>
            <h2>Journeys with <em>meaning.</em></h2>
            <p>Choose a travel style, then find a journey that feels right for you.</p>
          </div>

          <div className="package-category-list" aria-label="Filter by tour category">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "active" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="package-toolbar">
            <label className="package-search">
              <span>Search packages</span>
              <div><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by package or destination" /></div>
            </label>
            <label className="package-duration-filter">
              <span>Duration</span>
              <select value={duration} onChange={(event) => setDuration(event.target.value)}>
                <option>All durations</option>
                {durations.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>

          {filteredPackages.length ? (
            <div className="tour-package-grid">
              {filteredPackages.map((tourPackage) => {
                const slug = slugifyTourPackage(tourPackage);
                const message = `Hello ${settings.businessName}, I would like to know more about the ${tourPackage.name} package, including its price and details.`;
                const inquiryUrl = whatsappLink(message);
                return (
                  <article className="tour-package-card" key={slug}>
                    <a className="tour-package-image" href={`/tour-packages/${slug}`} aria-label={`View ${tourPackage.name} details`}>
                      <img src={tourPackage.image?.src} alt={tourPackage.image?.alt || tourPackage.name} loading="lazy" />
                      <span className="tour-package-category">{tourPackage.category}</span>
                    </a>
                    <div className="tour-package-card-body">
                      <span className="tour-package-duration"><Clock3 size={15} /> {tourPackage.duration}</span>
                      <h3>{tourPackage.name}</h3>
                      <p>{tourPackage.description}</p>
                      <div className="tour-package-places"><MapPin size={15} /><span>{(tourPackage.places || []).join(" · ")}</span></div>
                      <div className="tour-package-actions">
                        <a className="text-link" href={`/tour-packages/${slug}`}>View Details <ArrowUpRight size={17} /></a>
                        {inquiryUrl ? (
                          <a className="button package-whatsapp" href={inquiryUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /> WhatsApp</a>
                        ) : (
                          <button className="button package-whatsapp" onClick={() => setSelectedPackage(slug)}><WhatsAppIcon /> WhatsApp</button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="no-packages"><Compass size={36} /><h2>No Packages Found</h2><p>Try a different search, category or duration.</p></div>
          )}
        </section>
      </main>
      <Footer settings={settings} onInquiry={() => setSelectedPackage("general")} />
      {selectedPackage && (
        <InquiryModal
          name={settings.businessName}
          whatsappLink={whatsappLink}
          generalLink={whatsappLink(`Hello ${settings.businessName}, I would like to plan a Sri Lanka tour.`)}
          packageName={selectedDetails?.name}
          onClose={() => setSelectedPackage("")}
        />
      )}
    </div>
  );
}
