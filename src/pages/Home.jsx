import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Compass, HeartHandshake, Leaf,
  MapPin, MessageCircle, Mountain, Pause, Play, Sparkles, Star,
} from "lucide-react";
import { loadHomeContent, loadReviews, submitReview } from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Modal from "../components/Modal";
import InquiryModal from "../components/InquiryModal";
import ReviewForm from "../components/ReviewForm";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "./Home.css";

function getPackageFallbackImage(tour) {
  const category = String(tour.category || "").toLowerCase();
  const details = `${tour.name} ${(tour.places || []).join(" ")}`.toLowerCase();
  if (category.includes("cultural") || category.includes("heritage")) return "/images/kandy-temple.png";
  if (category.includes("adventure")) return "/images/ella-nine-arch.png";
  if (category.includes("signature") || details.includes("sigiriya")) return "/images/sigiriya-pidurangala.png";
  if (details.includes("kandy")) return "/images/kandy-temple.png";
  if (details.includes("ella")) return "/images/ella-nine-arch.png";
  return "/images/nuwara-eliya.png";
}

export default function Home() {
  const [content, setContent] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [detail, setDetail] = useState(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [activeDestination, setActiveDestination] = useState(0);
  const [activeDestinationCard, setActiveDestinationCard] = useState(0);
  const [activeUpdate, setActiveUpdate] = useState(0);
  const [updatesAutoPlay, setUpdatesAutoPlay] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState("");
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewNotice, setReviewNotice] = useState("");
  const activeCardRef = useRef(null);

  useEffect(() => {
    loadHomeContent()
      .then(async (home) => {
        setContent(home);
        try {
          setReviews(await loadReviews(home.reviews || []));
        } catch (error) {
          setReviewsError(error.message || "Guest reviews could not be loaded.");
        }
      })
      .catch(() => setLoadError("We couldn't load the page content right now."));
  }, []);

  useEffect(() => {
    activeCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeDestination]);

  useEffect(() => {
    const updateCount = content?.updates?.length || 0;
    if (!updatesAutoPlay || updateCount < 2) return undefined;

    const interval = window.setInterval(() => {
      setActiveUpdate((current) => (current + 1) % updateCount);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [content?.updates?.length, updatesAutoPlay]);

  if (loadError) {
    return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{loadError}</p></main>;
  }
  if (!content) {
    return <main className="loading-page"><Compass /><span>Preparing your island journey...</span></main>;
  }

  const openInquiry = () => {
    setDetail(null);
    setInquiryOpen(true);
  };
  const handleReviewSubmit = async (review) => {
    const result = await submitReview(review);
    const savedReview = result.review || result;
    if (!savedReview || !savedReview.comment) {
      throw new Error("The review service returned an invalid response.");
    }
    const reviewStatus = String(savedReview.status || "").toLowerCase();
    const isPublished = reviewStatus === "approved"
      || reviewStatus === "published"
      || savedReview.approved === true
      || savedReview.isPublished === true;
    if (isPublished) {
      setReviews((current) => [savedReview, ...current]);
    }
    setReviewFormOpen(false);
    setReviewNotice(
      isPublished
        ? "Thank you for sharing your travel experience."
        : "Thank you. Your review has been sent for approval.",
    );
  };
  const whatsappLink = (message) => {
    if (!content.settings.whatsapp) return "";
    const number = content.settings.whatsapp.replace(/\D/g, "");
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  };
  const generalInquiry = whatsappLink(`Hello ${content.settings.businessName}, I would like to plan a Sri Lanka tour.`);
  const featuredDestinations = content.destinations;
  const updates = Array.isArray(content.updates) ? content.updates : [];
  const selectedDestination = featuredDestinations[activeDestination] || featuredDestinations[0];
  const moveDestinationCards = (step) => {
    if (!featuredDestinations.length) return;
    setActiveDestinationCard((current) => (
      (current + step + featuredDestinations.length) % featuredDestinations.length
    ));
  };
  const moveUpdate = (step) => {
    if (!updates.length) return;
    setActiveUpdate((current) => (current + step + updates.length) % updates.length);
  };

  const scrollDestinations = (event) => {
    if (!featuredDestinations.length) return;
    event.preventDefault();
    const direction = event.deltaY > 0 || event.deltaX > 0 ? 1 : -1;
    setActiveDestination((current) => (
      (current + direction + featuredDestinations.length) % featuredDestinations.length
    ));
  };

  return (
    <div id="home">
      <Header settings={content.settings} onInquiry={openInquiry} />
      <main>
        <section className="hero">
          <img
            key={selectedDestination?.image.src || content.hero.image.src}
            src={selectedDestination?.image.src || content.hero.image.src}
            alt={selectedDestination?.image.alt || content.hero.image.alt}
            className="hero-image"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <div className="eyebrow light"><span /> {content.hero.eyebrow}</div>
            <h1>{content.hero.heading}<br />A <em>{content.hero.emphasis}</em><br />{content.hero.headingSuffix}</h1>
            {selectedDestination && (
              <p className="hero-selected-description">
                <strong>{selectedDestination.name}</strong>
                <span>{selectedDestination.description}</span>
              </p>
            )}
            <div className="hero-buttons">
              <a href="#packages" className="button gold">{content.hero.primaryLabel} <ArrowUpRight size={18} /></a>
              <a href="#destinations" className="hero-link">{content.hero.secondaryLabel} <ArrowRight size={18} /></a>
            </div>
            <div className="hero-note">
              <span className="tiny-compass"><Compass size={23} /></span>
              <span>Locally guided. Thoughtfully crafted.<br /><strong>Memories that stay with you.</strong></span>
            </div>
          </div>
          <div className="hero-bottom">
            <a href="#destinations"><ArrowDown size={16} /> SCROLL TO EXPLORE</a>
            <span><MapPin size={14} /> {selectedDestination?.name || content.hero.location}</span>
          </div>
          {featuredDestinations.length > 0 && (
            <div className="hero-destination-strip" aria-label="Featured destinations" onWheel={scrollDestinations}>
              {featuredDestinations.map((place, index) => (
                <button
                  key={place.name}
                  ref={activeDestination === index ? activeCardRef : null}
                  type="button"
                  onClick={() => setActiveDestination(index)}
                  onMouseEnter={() => setActiveDestination(index)}
                  className={`hero-destination-card ${activeDestination === index ? "active" : ""}`}
                  aria-label={`Show ${place.name} in the hero`}
                >
                  <img src={place.image.src} alt={place.image.alt} loading="eager" />
                  <span className="hero-destination-shade" />
                  <span className="hero-destination-name">{place.name}</span>
                </button>
              ))}
            </div>
          )}
          {selectedDestination && (
            <div className="hero-place-title" key={selectedDestination.name}>
              {selectedDestination.name}
            </div>
          )}
        </section>

        <div className="promise-strip">
          <span><Compass /> Your local travel companion</span>
          <span><HeartHandshake /> Journeys made for you</span>
          <span><Leaf /> Authentic island experiences</span>
          <span><MessageCircle /> Personal support, always</span>
        </div>

        <section id="destinations" className="section destinations-section">
          <div className="section-heading">
            <div><div className="eyebrow">THE ISLAND IS CALLING</div><h2>Extraordinary places.<br /><em>Endless possibilities.</em></h2></div>
            <div className="heading-aside">
              <p>From misty mountains to sun-kissed coastlines,<br />find the places that speak to your soul.</p>
              <a href="/destinations" className="text-link">Explore destinations <ArrowUpRight size={18} /></a>
            </div>
          </div>
          <div id="destination-cards" className="destination-carousel" aria-roledescription="carousel" aria-label="Explore Sri Lankan destinations">
            <div className="destination-carousel-track">
              {featuredDestinations.map((place, index) => {
                let offset = index - activeDestinationCard;
                const half = Math.floor(featuredDestinations.length / 2);
                if (offset > half) offset -= featuredDestinations.length;
                if (offset < -half) offset += featuredDestinations.length;
                const distance = Math.abs(offset);
                const position = distance === 0
                  ? "center"
                  : distance === 1
                    ? (offset < 0 ? "left-near" : "right-near")
                    : distance === 2
                      ? (offset < 0 ? "left-far" : "right-far")
                      : "hidden";
                return (
                  <a
                    key={place.name}
                    className={`destination-card destination-carousel-card is-${position}`}
                    href={`/destinations/${place.name.toLowerCase().replace(/\s+/g, "-")}`}
                    aria-label={`View ${place.name} destination details`}
                    aria-current={distance === 0 ? "true" : undefined}
                    aria-hidden={distance > 2}
                    tabIndex={distance > 2 ? -1 : undefined}
                  >
                    <img src={place.image.src} alt={place.image.alt} loading="lazy" />
                    <span className="destination-number">0{index + 1}</span>
                    <span className="destination-info"><small>{place.category}</small><span>{place.name}<ArrowUpRight size={24} /></span></span>
                  </a>
                );
              })}
            </div>
            <button className="destination-carousel-arrow previous" type="button" aria-label="Previous destination" onClick={() => moveDestinationCards(-1)}>
              <ArrowLeft size={20} />
            </button>
            <button className="destination-carousel-arrow next" type="button" aria-label="Next destination" onClick={() => moveDestinationCards(1)}>
              <ArrowRight size={20} />
            </button>
            <div className="destination-carousel-dots" role="group" aria-label="Choose a destination">
              {featuredDestinations.map((place, index) => (
                <button
                  key={place.name}
                  type="button"
                  className={index === activeDestinationCard ? "active" : ""}
                  aria-label={`Show ${place.name}`}
                  aria-current={index === activeDestinationCard ? "true" : undefined}
                  onClick={() => setActiveDestinationCard(index)}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="about-section section">
          <div className="about-images">
            {content.intro.videoUrl ? (
              <video
                className="about-photo about-video"
                poster={content.intro.videoPoster || content.destinations[1]?.image.src}
                controls
                preload="metadata"
                playsInline
                loop
              >
                <source src={content.intro.videoUrl} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            ) : (
              <video
                className="about-photo about-video"
                poster={content.intro.videoPoster || content.destinations[1]?.image.src}
                controls
                preload="metadata"
                playsInline
                loop
                aria-label={content.intro.videoPosterAlt || "Sri Lanka travel video"}
              />
            )}
            <div className="image-caption"><Compass size={28} /><span>More than a destination.<br /><em>A feeling.</em></span></div>
            <span className="vertical-label">OUR ISLAND. YOUR STORY.</span>
          </div>
          <div className="about-copy">
            <div className="eyebrow">{content.intro.eyebrow}</div>
            <h2>{content.intro.heading}<br /><em>{content.intro.emphasis}</em></h2>
            {content.intro.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="about-values">
              <span><Check size={17} /> Local knowledge, genuine connections</span>
              <span><Check size={17} /> Flexible journeys at your own pace</span>
              <span><Check size={17} /> A friendly guide, every step of the way</span>
            </div>
            <button onClick={openInquiry} className="text-link">Get to know Jonny Tours <ArrowUpRight size={18} /></button>
          </div>
        </section>

        <section id="packages" className="section packages-section">
          <div className="section-heading">
            <div><div className="eyebrow">THOUGHTFULLY CURATED, NEVER ORDINARY</div><h2>Your next great <em>adventure.</em></h2></div>
            <a href="/tour-packages" className="text-link">Find your journey <ArrowUpRight size={18} /></a>
          </div>
          <div id="tour-cards" className="package-grid">
            {content.packages.map((tour) => (
              <article className="package-card" key={tour.name}>
                <a className="package-card-link" href="/tour-packages" aria-label={`Browse tour packages, including ${tour.name}`}>
                  <div className="package-image">
                    <img
                      src={tour.image.src}
                      alt={tour.image.alt}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = getPackageFallbackImage(tour);
                      }}
                    />
                    <span className="package-image-shade" />
                  </div>
                  <div className="package-body">
                    <div className="package-kicker">
                      <span className="package-icon"><Compass size={15} /></span>
                      <span>{tour.category}</span>
                    </div>
                    <h3>{tour.name}</h3>
                    <p>{tour.description}</p>
                    <div className="package-footer">
                      <span className="package-footer-details">
                        <span className="duration"><Clock3 size={13} />{tour.duration}</span>
                        <span className="package-places">{tour.places.join(" · ")}</span>
                      </span>
                      <span className="package-card-arrow" aria-hidden="true"><ArrowUpRight size={21} /></span>
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
          <p className="section-footnote">Every journey can be tailored to you. <button onClick={openInquiry}>Let's create yours <ArrowRight size={14} /></button></p>
        </section>

        <section className="build-tour-promo">
          <div>
            <div className="eyebrow">YOUR ISLAND. YOUR WAY.</div>
            <h2>Make the journey <em>your own.</em></h2>
            <p>Choose your favourite places and tell us how you like to travel. We'll help shape a tour around you.</p>
          </div>
          <a className="button gold" href="/build-your-own-tour">Build Your Own Tour <ArrowUpRight size={17} /></a>
        </section>

        <section id="experiences" className="experience-section">
          <img src={content.experiences.image.src} alt={content.experiences.image.alt} loading="lazy" />
          <div className="experience-overlay" />
          <div className="experience-copy">
            <div className="eyebrow light">{content.experiences.eyebrow}</div>
            <h2>{content.experiences.heading}<br /><em>{content.experiences.emphasis}</em></h2>
            <p>{content.experiences.subtitle}</p>
            <button className="button gold" onClick={openInquiry}>Find Your Inspiration <ArrowUpRight size={18} /></button>
          </div>
        </section>

        <section className="section why-section">
          <div className="eyebrow">A LITTLE DIFFERENT. A LOT MORE PERSONAL.</div>
          <h2>Good journeys begin with <em>good people.</em></h2>
          <div className="why-grid">
            {content.whyUs.map((item, index) => {
              const icons = [Compass, HeartHandshake, Mountain, Leaf];
              const Icon = icons[index % icons.length];
              return <div key={item.title}><span className="why-icon"><Icon size={27} strokeWidth={1.4} /></span><h3>{item.title}</h3><p>{item.text}</p></div>;
            })}
          </div>
        </section>

        <section className="review-section section">
          <div className="review-intro">
            <div className="eyebrow">STORIES THAT STAY WITH US</div>
            <h2>Beautiful journeys.<br /><em>Happy hearts.</em></h2>
            <p>From the first hello to the last goodbye,<br />it's the people who make every journey special.</p>
            <button className="text-link" onClick={() => { setReviewFormOpen((open) => !open); setReviewNotice(""); }}>
              {reviewFormOpen ? "Close review form" : "Share your experience"} <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="review-quote">
            {reviews[0] ? (
              <>
                <div className="stars" aria-label={`${reviews[0].rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} size={17} fill={i < reviews[0].rating ? "currentColor" : "none"} />)}
                </div>
                <blockquote>“{reviews[0].comment}”</blockquote>
                <div className="review-person">
                  <span>{reviews[0].name.slice(0, 2).toUpperCase()}</span>
                  <div><strong>{reviews[0].name}</strong><small>{reviews[0].country}</small></div>
                </div>
              </>
            ) : (
              <div className="review-empty">
                <div className="stars" aria-label="No guest ratings yet">
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} size={17} />)}
                </div>
                {reviewsError ? (
                  <p className="review-load-error" role="alert">{reviewsError}</p>
                ) : (
                  <>
                    <blockquote>Be the first to share a story from your Sri Lankan journey.</blockquote>
                    <span>Guest stories and ratings will appear here.</span>
                  </>
                )}
              </div>
            )}
            <span className="quote-mark" aria-hidden="true">”</span>
          </div>
          {reviewNotice && <p className="review-notice" role="status">{reviewNotice}</p>}
          {reviewFormOpen && <ReviewForm onSubmit={handleReviewSubmit} onCancel={() => setReviewFormOpen(false)} />}
        </section>

        <section className="section updates-section">
          <div className="updates-heading-row">
            <div className="updates-intro">
              <div className="eyebrow">A LITTLE INSPIRATION FOR THE ROAD</div>
              <h2>Island notes &amp; <em>travel tips.</em></h2>
            </div>
            <a className="text-link" href="#article-cards">Read our island notes <ArrowUpRight size={18} /></a>
          </div>
          <div id="article-cards" className="story-carousel" aria-label="Island stories" aria-roledescription="carousel">
            <div className="story-carousel-track">
              {updates.map((article, index) => {
                let offset = index - activeUpdate;
                if (offset > updates.length / 2) offset -= updates.length;
                if (offset < -updates.length / 2) offset += updates.length;
                const distance = Math.abs(offset);
                const position = distance === 0
                  ? "center"
                  : distance === 1
                    ? (offset < 0 ? "left-near" : "right-near")
                    : distance === 2
                      ? (offset < 0 ? "left-far" : "right-far")
                      : "hidden";

                return (
                  <button
                    type="button"
                    className={`story-carousel-card is-${position}`}
                    key={article.title}
                    aria-label={`Read story: ${article.title}`}
                    aria-current={offset === 0 ? "true" : undefined}
                    onClick={() => setDetail({
                      title: article.title,
                      text: article.text,
                      category: article.category,
                      image: article.image.src,
                    })}
                  >
                    <img src={article.image.src} alt={article.image.alt} loading="lazy" />
                    <span className="story-card-shade" />
                    <span className="story-card-copy">
                      <small>{article.category}</small>
                      <strong>{article.title}</strong>
                    </span>
                  </button>
                );
              })}
              {!updates.length && <p className="story-carousel-empty">New island stories are coming soon.</p>}
            </div>
            <div className="story-carousel-controls" aria-label="Story carousel controls">
              <button type="button" aria-label="Previous story" onClick={() => moveUpdate(-1)} disabled={updates.length < 2}>
                <ArrowLeft size={18} />
              </button>
              <span aria-live="polite">{updates.length ? activeUpdate + 1 : 0} / {updates.length}</span>
              <button type="button" aria-label="Next story" onClick={() => moveUpdate(1)} disabled={updates.length < 2}>
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                aria-label={updatesAutoPlay ? "Pause story carousel" : "Play story carousel"}
                onClick={() => setUpdatesAutoPlay((playing) => !playing)}
                disabled={updates.length < 2}
              >
                {updatesAutoPlay ? <Pause size={15} /> : <Play size={15} />}
              </button>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section">
          <Sparkles size={28} strokeWidth={1.2} />
          <div className="eyebrow light">{content.contact.eyebrow}</div>
          <h2>{content.contact.heading} <em>{content.contact.emphasis}</em></h2>
          <p>{content.contact.subtitle}</p>
          {generalInquiry ? (
            <a className="button gold" href={generalInquiry} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} /> Let's Plan Your Journey <ArrowUpRight size={18} /></a>
          ) : (
            <button className="button gold" onClick={openInquiry}><WhatsAppIcon size={18} /> Let's Plan Your Journey <ArrowUpRight size={18} /></button>
          )}
          <small>No rush. No pressure. Just a friendly conversation.</small>
        </section>
      </main>
      <Footer settings={content.settings} onInquiry={openInquiry} />
      {generalInquiry ? (
        <a className="floating-contact" aria-label="Chat with Jonny Tours on WhatsApp" href={generalInquiry} target="_blank" rel="noreferrer"><WhatsAppIcon size={24} /></a>
      ) : (
        <button className="floating-contact" aria-label="Chat with Jonny Tours" onClick={openInquiry}><WhatsAppIcon size={24} /></button>
      )}

      {detail && (
        <Modal title={detail.title} onClose={() => setDetail(null)} image={detail.image}>
          <span className="eyebrow">{detail.category}</span>
          <p className="detail-description">{detail.text}</p>
          {detail.image && <button className="button" onClick={openInquiry}>Discuss this journey <MessageCircle size={17} /></button>}
        </Modal>
      )}
      {inquiryOpen && <InquiryModal name={content.settings.businessName} whatsappLink={whatsappLink} generalLink={generalInquiry} onClose={() => setInquiryOpen(false)} />}
    </div>
  );
}
