import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Compass, Images, MapPin, MessageCircle } from "lucide-react";
import { loadHomeContent, loadTourPackages, slugifyTourPackage } from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import InquiryModal from "../components/InquiryModal";
import Modal from "../components/Modal";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "./TourPackageDetails.css";

export default function TourPackageDetails({ slug }) {
  const [tourPackage, setTourPackage] = useState(null);
  const [related, setRelated] = useState([]);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState("");
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    Promise.all([loadTourPackages(), loadHomeContent()])
      .then(([packages, home]) => {
        const selected = packages.find((item) => slugifyTourPackage(item) === slug);
        if (!selected) {
          setError("This tour package could not be found.");
          return;
        }
        setTourPackage(selected);
        setSettings(home.settings);
        setRelated(packages.filter((item) => slugifyTourPackage(item) !== slug).slice(0, 3));
      })
      .catch(() => setError("We couldn't load this tour package."));
  }, [slug]);

  if (error) return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{error}</p><a className="button" href="/tour-packages">Browse tour packages</a></main>;
  if (!tourPackage || !settings) return <main className="loading-page"><Compass /><span>Loading tour package...</span></main>;

  const gallery = tourPackage.gallery?.length ? tourPackage.gallery : [tourPackage.image].filter(Boolean);
  const itinerary = tourPackage.itinerary?.length
    ? tourPackage.itinerary
    : (tourPackage.places || []).map((place, index) => ({
      day: `Stop ${index + 1}`,
      title: place,
      description: index === 0
        ? tourPackage.description
        : `Include time to explore ${place} as part of your personalised journey.`,
    }));
  const whatsappLink = (message) => {
    if (!settings.whatsapp) return "";
    return `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  };
  const inquiryMessage = `Hello ${settings.businessName}, I would like to know more about the ${tourPackage.name} package, including its price and details.`;
  const inquiryUrl = whatsappLink(inquiryMessage);
  const shortDescription = tourPackage.description || tourPackage.fullDescription;
  const fullDescription = tourPackage.fullDescription || tourPackage.description;

  return (
    <div className="tour-package-details-page">
      <Header settings={settings} onInquiry={() => setInquiryOpen(true)} />
      <main>
        <section className="tour-package-detail-hero">
          <img src={tourPackage.image?.src} alt={tourPackage.image?.alt || tourPackage.name} />
          <div className="tour-package-detail-shade" />
          <nav className="tour-package-back" aria-label="Breadcrumb">
            <a href="/tour-packages"><ArrowLeft size={15} /> Back to packages</a>
          </nav>
          <div className="tour-package-detail-heading">
            <div className="eyebrow light">{tourPackage.category}</div>
            <h1>{tourPackage.name}</h1>
            <div className="tour-package-detail-meta">
              <span><MapPin size={15} /> {(tourPackage.places || []).join(" · ")}</span>
              <span><Clock3 size={15} /> {tourPackage.duration}</span>
            </div>
          </div>
        </section>

        <div className="tour-package-detail-layout">
          <div className="tour-package-main-content">
            <section className="tour-package-glance">
              <div className="tour-package-section-heading">
                <div className="eyebrow">YOUR JOURNEY AT A GLANCE</div>
                <h2>A journey through <em>Sri Lanka.</em></h2>
              </div>
              {shortDescription && <p className="tour-package-standfirst">{shortDescription}</p>}
              {fullDescription && fullDescription !== shortDescription && <p className="tour-package-full-description">{fullDescription}</p>}
              {gallery.length > 0 && (
                <figure className="tour-package-feature-image">
                  <img src={gallery[0].src} alt={gallery[0].alt || tourPackage.name} />
                  <button type="button" onClick={() => setGalleryIndex(0)}><Images size={15} /> View gallery <ArrowUpRight size={15} /></button>
                </figure>
              )}
            </section>

            <section className="tour-package-itinerary">
              <div className="tour-package-itinerary-heading">
                <div className="eyebrow">THE JOURNEY</div>
                <h2>Your itinerary</h2>
              </div>
              <div className="tour-itinerary-list">
                {itinerary.map((item, index) => (
                  <article key={`${item.day || index}-${item.title}`}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div><h3>{item.title}</h3><p>{item.description}</p></div>
                  </article>
                ))}
              </div>
              <div className="tour-included-services">
                <h3>What’s included</h3>
                {tourPackage.includedServices?.length > 0 ? (
                  <ul>{tourPackage.includedServices.map((service) => <li key={service}><Check size={16} /> {service}</li>)}</ul>
                ) : (
                  <p>Service details are confirmed directly with Jonny Tours when planning your trip.</p>
                )}
              </div>
            </section>
          </div>

          <aside className="tour-package-inquiry-card">
            <div className="eyebrow">LET’S MAKE IT PERSONAL</div>
            <h2>Your next adventure starts with a hello.</h2>
            <p>Tell us your dates, your interests, and what you’re dreaming of. We’ll create something just for you.</p>
            {inquiryUrl ? (
              <a className="tour-inquiry-whatsapp" href={inquiryUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /> Inquire on WhatsApp</a>
            ) : (
              <button className="tour-inquiry-whatsapp" type="button" onClick={() => setInquiryOpen(true)}><MessageCircle size={17} /> Inquire on WhatsApp</button>
            )}
            <small>No account needed. Just a conversation.</small>
          </aside>
        </div>

        <section className="tour-package-detail-cta">
          <div><div className="eyebrow light">LET'S PLAN YOUR JOURNEY</div><h2>Curious about this <em>tour?</em></h2><p>Ask us about pricing, availability and the details that matter to you.</p></div>
          {inquiryUrl ? (
            <a className="button gold" href={inquiryUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /> Ask about this package <ArrowUpRight size={17} /></a>
          ) : (
            <button className="button gold" onClick={() => setInquiryOpen(true)}><WhatsAppIcon /> Ask about this package <ArrowUpRight size={17} /></button>
          )}
        </section>

        {related.length > 0 && (
          <section className="related-tour-packages">
            <div className="related-tour-heading"><div><div className="eyebrow">KEEP EXPLORING</div><h2>More journeys <em>to discover</em></h2></div><a className="text-link" href="/tour-packages">View all packages <ArrowRight size={16} /></a></div>
            <div className="related-tour-grid">
              {related.map((item) => (
                <a href={`/tour-packages/${slugifyTourPackage(item)}`} key={slugifyTourPackage(item)}>
                  <img src={item.image?.src} alt={item.image?.alt || item.name} loading="lazy" />
                  <span><small>{item.category}</small><strong>{item.name}<ArrowUpRight size={18} /></strong></span>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer settings={settings} onInquiry={() => setInquiryOpen(true)} />
      {galleryIndex !== null && gallery[galleryIndex] && (
        <Modal
          title={tourPackage.name}
          image={gallery[galleryIndex].src}
          onClose={() => setGalleryIndex(null)}
        >
          <p className="detail-description">{gallery[galleryIndex].alt || `${tourPackage.name} gallery`}</p>
          <div className="tour-gallery-modal-controls">
            <button type="button" onClick={() => setGalleryIndex((galleryIndex + gallery.length - 1) % gallery.length)} aria-label="Previous photo"><ArrowLeft size={16} /></button>
            <span>{galleryIndex + 1} / {gallery.length}</span>
            <button type="button" onClick={() => setGalleryIndex((galleryIndex + 1) % gallery.length)} aria-label="Next photo"><ArrowRight size={16} /></button>
          </div>
        </Modal>
      )}
      {inquiryOpen && (
        <InquiryModal
          name={settings.businessName}
          whatsappLink={whatsappLink}
          generalLink={inquiryUrl}
          packageName={tourPackage.name}
          onClose={() => setInquiryOpen(false)}
        />
      )}
    </div>
  );
}
