import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight, Clock3, Compass, MapPin, MessageCircle, Share2, Ticket } from "lucide-react";
import { loadDestinations, loadHomeContent } from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Modal from "../components/Modal";
import InquiryModal from "../components/InquiryModal";
import "./DestinationDetails.css";

export default function DestinationDetails({ slug }) {
  const [destination, setDestination] = useState(null);
  const [settings, setSettings] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState("");
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [selectedAdvice, setSelectedAdvice] = useState(null);
  const [shareFeedback, setShareFeedback] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    Promise.all([loadDestinations(slug), loadDestinations(), loadHomeContent()])
      .then(([place, places, home]) => {
        setDestination(place);
        setSettings(home.settings);
        setRelated(places.filter((item) => item.slug !== slug).slice(0, 3));
      })
      .catch(() => setError("We couldn't load this destination."));
  }, [slug]);

  if (error) return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{error}</p></main>;
  if (!destination || !settings) return <main className="loading-page"><Compass /><span>Loading destination...</span></main>;

  const cover = destination.coverImage || destination.image;
  const gallery = destination.gallery?.length ? destination.gallery : cover?.src ? [cover] : [];
  const whatsappLink = (message) => {
    if (!settings.whatsapp) return "";
    return `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  };
  const inquiryMessage = `Hello ${settings.businessName}, I would like to visit ${destination.name}.`;
  const generalInquiry = whatsappLink(inquiryMessage);
  const customTourUrl = `/build-your-own-tour?destination=${encodeURIComponent(destination.slug || "")}`;
  const location = destination.location || "Sri Lanka";
  const travelTips = destination.travelTips || "Contact our team for advice tailored to your visit.";
  const thingsToDo = Array.isArray(destination.thingsToDo)
    ? destination.thingsToDo.join(", ")
    : destination.thingsToDo;

  const handleShare = async () => {
    const shareData = {
      title: destination.name,
      text: `Discover ${destination.name} with Jonny Tours.`,
      url: window.location.href,
    };

    if (typeof window.navigator.share === "function") {
      try {
        await window.navigator.share(shareData);
        setShareFeedback("Thanks for sharing.");
      } catch (shareError) {
        if (shareError.name !== "AbortError") setShareFeedback("This place could not be shared right now.");
      }
      return;
    }

    if (window.navigator.clipboard?.writeText) {
      try {
        await window.navigator.clipboard.writeText(shareData.url);
        setShareFeedback("Link copied to clipboard.");
      } catch {
        setShareFeedback("The destination link could not be copied.");
      }
      return;
    }

    setShareFeedback("Sharing is not available in this browser.");
  };

  return (
    <div className="destination-details-page">
      <Header settings={settings} onInquiry={() => setInquiryOpen(true)} />
      <main>
        <section className="destination-detail-hero">
          <nav className="destination-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a><ChevronRight size={13} />
            <a href="/destinations">Attractions</a><ChevronRight size={13} />
            <span aria-current="page">{destination.name}</span>
          </nav>

          <header className="destination-detail-heading">
            <div className="eyebrow"><span /> {destination.category || "DESTINATION"} · SRI LANKA</div>
            <h1>{destination.name}</h1>
            <div className="destination-detail-meta">
              <span><MapPin size={15} /> {location}</span>
              <span><Compass size={15} /> {destination.category || "Island escape"}</span>
            </div>
          </header>

          <div className="destination-detail-layout">
            <figure className="destination-cover">
              {cover?.src && <img src={cover.src} alt={cover.alt || destination.name} />}
              <figcaption><span>EXPLORE SRI LANKA</span><span>{location}</span></figcaption>
            </figure>

            <aside className="destination-visit-card">
              <div className="eyebrow">MAKE IT PART OF YOUR JOURNEY</div>
              <h2>Plan your visit.</h2>
              <div className="visit-card-detail">
                <MapPin size={16} />
                <div>
                  <small>Location</small>
                  <strong>{location}</strong>
                  {destination.mapUrl && <a className="visit-card-map-link" href={destination.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={13} /></a>}
                </div>
              </div>
              <div className="visit-card-detail">
                <Compass size={16} />
                <div><small>Travel theme</small><strong>{destination.category || "Island escape"}</strong></div>
              </div>
              <div className="visit-card-detail">
                <Ticket size={16} />
                <div><small>Entrance fee</small><strong>{destination.entranceFee || "Ask our team"}</strong></div>
              </div>
              <div className="visit-card-detail">
                <Clock3 size={16} />
                <div><small>Best time to visit</small><strong>{destination.bestTime || "Ask our team"}</strong></div>
              </div>
              <button className="destination-share-button" type="button" onClick={handleShare}>
                <Share2 size={15} /> Share this place
              </button>
              {shareFeedback && <p className="destination-share-feedback" role="status">{shareFeedback}</p>}
              <a className="destination-plan-button" href={customTourUrl}>
                Plan this visit <ArrowUpRight size={15} />
              </a>
            </aside>
          </div>
        </section>

        <section className="destination-detail-introduction">
          <header>
            <div className="eyebrow">THE DESTINATION</div>
            <h2>A closer <em>look.</em></h2>
          </header>
          <div className="destination-description">
            {destination.shortDescription && <p className="destination-standfirst">{destination.shortDescription}</p>}
            <p>{destination.description || destination.shortDescription}</p>
            {thingsToDo && <p className="destination-things-to-do"><strong>Things to do</strong> — {thingsToDo}</p>}
          </div>
        </section>

        <section className="destination-gallery-section">
          <div className="destination-gallery-heading">
            <div><div className="eyebrow">A SENSE OF PLACE</div><h2>In <em>pictures.</em></h2></div>
            <span>{gallery.length} {gallery.length === 1 ? "photograph" : "photographs"}</span>
          </div>
          {gallery.length ? (
            <div className="destination-gallery">
              {gallery.map((image, index) => (
                <figure key={`${image.src}-${index}`} className={gallery.length > 2 && index === 0 ? "gallery-feature" : ""}>
                  <img src={image.src} alt={image.alt || `${destination.name} gallery ${index + 1}`} loading="lazy" />
                  <figcaption><span>{String(index + 1).padStart(2, "0")}</span>{image.alt || destination.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : <p className="destination-gallery-empty">More photographs of this destination are coming soon.</p>}
        </section>

        <section className="destination-information">
          <div className="destination-advice">
            <div>
              <div className="eyebrow">BEFORE YOU GO</div>
              <button
                type="button"
                className="destination-advice-tip"
                onClick={() => setSelectedAdvice({
                  title: "Travel Tips",
                  category: "Before you go",
                  text: travelTips,
                  image: cover?.src,
                })}
              >
                <h2>Travel <em>Tips</em></h2>
                <p>{travelTips}</p>
              </button>
            </div>
            <div>
              <div className="eyebrow">NEARBY ATTRACTIONS</div>
              <ul>{destination.nearbyAttractions?.map((item, index) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => setSelectedAdvice({
                      title: item,
                      category: `Near ${destination.name}`,
                      text: `${item} is one of the nearby attractions you can include in a visit to ${destination.name}. Ask your guide about the best way to visit during your stay.`,
                      image: gallery[index % gallery.length]?.src || cover?.src,
                    })}
                  >
                    <ArrowRight size={14} /> <span>{item}</span><ArrowUpRight size={16} />
                  </button>
                </li>
              ))}</ul>
            </div>
          </div>
        </section>

        <section className="destination-detail-cta">
          <div><div className="eyebrow light">DISCOVER IT YOUR WAY</div><h2>Make {destination.name} part of <em>your journey.</em></h2></div>
          <a className="button gold" href={customTourUrl}><MessageCircle size={17} /> Plan This Destination</a>
        </section>

        {related.length > 0 && (
          <section className="related-destinations">
            <div className="related-heading"><div><div className="eyebrow">KEEP EXPLORING</div><h2>More places <em>to discover</em></h2></div><a className="text-link" href="/destinations">View all destinations <ArrowRight size={16} /></a></div>
            <div className="related-grid">
              {related.map((item) => (
                <a href={`/destinations/${item.slug}`} key={item.slug}>
                  <img src={item.coverImage?.src || item.image?.src} alt={item.name} loading="lazy" />
                  <span><small>{item.category}</small><strong>{item.name}<ArrowUpRight size={18} /></strong></span>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer settings={settings} onInquiry={() => setInquiryOpen(true)} />
      {selectedAdvice && (
        <Modal title={selectedAdvice.title} image={selectedAdvice.image} onClose={() => setSelectedAdvice(null)}>
          <span className="eyebrow">{selectedAdvice.category}</span>
          <p className="detail-description">{selectedAdvice.text}</p>
        </Modal>
      )}
      {inquiryOpen && <InquiryModal name={settings.businessName} whatsappLink={whatsappLink} generalLink={generalInquiry} onClose={() => setInquiryOpen(false)} />}
    </div>
  );
}
