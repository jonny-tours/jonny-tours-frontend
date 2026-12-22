import { useEffect, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Compass, MapPin, MessageCircle, Star,
} from "lucide-react";
import {
  loadHomeContent, loadPreviousExperiences, loadPublishedMemories, loadPublishedReviews, submitTravelPhotos,
} from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import InquiryModal from "../components/InquiryModal";
import Modal from "../components/Modal";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "./PreviousTravelExperiences.css";

const fallbackImage = {
  src: "/images/sigiriya-pidurangala.png",
  alt: "Sigiriya Rock rising above Sri Lanka's green landscape",
};
const basePhotoCategories = [
  "All", "Adventure", "Beaches", "City Life", "Culture", "Food & Tea", "Heritage", "Nature", "Wellness", "Wildlife",
];

function getExperienceName(experience) {
  return experience.name || experience.title || "Sri Lanka travel story";
}

function getExperienceSlug(experience) {
  if (experience.slug) return experience.slug;
  return getExperienceName(experience)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function asImage(image, alt) {
  if (!image) return null;
  if (typeof image === "string") return { src: image, alt };
  return image.src ? { ...image, alt: image.alt || alt } : null;
}

function displayText(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return value.name || value.title || value.label || "";
  return "";
}

function getExperienceCover(experience) {
  return asImage(
    experience.coverImage || experience.image || experience.gallery?.[0],
    getExperienceName(experience),
  );
}

function getExperienceGallery(experience) {
  const gallery = Array.isArray(experience.gallery)
    ? experience.gallery.map((image) => asImage(image, getExperienceName(experience))).filter(Boolean)
    : [];
  const cover = getExperienceCover(experience);
  if (cover && !gallery.some((image) => image.src === cover.src)) gallery.unshift(cover);
  return gallery;
}

function getExperiencePlaces(experience) {
  const places = experience.destinations || experience.places || [];
  if (Array.isArray(places)) return places;
  return places ? [places] : [];
}

function getMemoryImages(memory) {
  const source = memory.photos || memory.images || [memory.image || memory.photo || memory.photoUrl].filter(Boolean);
  const images = Array.isArray(source) ? source : [source];
  return images.map((image) => asImage(image, memory.caption || "Customer travel photo")).filter(Boolean);
}

function getReviewExperienceName(review) {
  return review.tourName || review.packageName || review.experienceName || "";
}

function matchesExperienceReview(review, experience) {
  const experienceSlug = getExperienceSlug(experience);
  const reviewSlug = review.experienceSlug || review.tourSlug || "";
  const experienceNames = [
    getExperienceName(experience),
    experience.tourName,
  ].filter(Boolean).map((name) => name.trim().toLowerCase());
  const reviewName = getReviewExperienceName(review).trim().toLowerCase();
  return reviewSlug === experienceSlug || (reviewName && experienceNames.includes(reviewName));
}

function ReviewCard({ review }) {
  const name = review.name || review.customerName || "Verified traveller";
  const comment = review.comment || review.text;
  const photo = review.customerPhoto || review.photoUrl || review.photo;
  const rating = Number(review.rating);

  return (
    <article className="previous-review-card">
      {Number.isFinite(rating) && rating > 0 && (
        <div className="previous-review-stars" aria-label={`${rating} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} size={15} fill={index < rating ? "currentColor" : "none"} />
          ))}
        </div>
      )}
      <blockquote>“{comment}”</blockquote>
      <div className="previous-review-author">
        {photo ? (
          <img src={photo} alt={`${name}`} loading="lazy" />
        ) : (
          <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
        )}
        <div>
          <strong>{name}</strong>
          <small>{review.country || "Jonny Tours guest"}</small>
        </div>
      </div>
      {getReviewExperienceName(review) && <small className="previous-review-tour">{getReviewExperienceName(review)}</small>}
    </article>
  );
}

export default function PreviousTravelExperiences({ slug }) {
  const [experiences, setExperiences] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [memories, setMemories] = useState([]);
  const [settings, setSettings] = useState(null);
  const [heroImage, setHeroImage] = useState(fallbackImage);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reviewsError, setReviewsError] = useState("");
  const [memoriesError, setMemoriesError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoNotice, setPhotoNotice] = useState("");
  const [photoSubmitting, setPhotoSubmitting] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTravelCategory, setActiveTravelCategory] = useState("All");
  const [activeMemoryCategory, setActiveMemoryCategory] = useState("All");

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    setLoading(true);
    setLoadError("");

    Promise.all([loadPreviousExperiences(), loadHomeContent()])
      .then(([previousExperiences, home]) => {
        if (!active) return;
        setExperiences(previousExperiences);
        setSettings(home.settings);
        setHeroImage(home.experiences?.image || home.hero?.image || fallbackImage);
      })
      .catch(() => {
        if (active) setLoadError("We couldn't load previous travel experiences right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadPublishedMemories()
      .then((publishedMemories) => {
        if (active) setMemories(publishedMemories.filter((memory) => getMemoryImages(memory).length > 0));
      })
      .catch(() => {
        if (active) setMemoriesError("Customer photos could not be loaded.");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadPublishedReviews()
      .then((publishedReviews) => {
        if (active) setReviews(publishedReviews.filter((review) => review.comment || review.text));
      })
      .catch(() => {
        if (active) setReviewsError("Customer reviews could not be loaded.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <main className="loading-page"><Compass /><span>Loading travel memories...</span></main>;
  if (loadError || !settings) {
    return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{loadError || "Website settings could not be loaded."}</p></main>;
  }

  const experience = slug
    ? experiences.find((item) => getExperienceSlug(item) === slug)
    : null;
  if (slug && !experience) {
    return <main className="load-error"><Compass /><h1>Experience not found</h1><p>This travel story is not available.</p><a className="button" href="/previous-experiences">Browse previous experiences</a></main>;
  }

  const whatsappLink = (message) => {
    if (!settings.whatsapp) return "";
    return `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  };
  const inquiryUrl = whatsappLink(`Hello ${settings.businessName}, I would like to plan a Sri Lanka tour.`);
  const publishedExperienceReviews = experience
    ? reviews.filter((review) => matchesExperienceReview(review, experience))
    : reviews;
  const experienceGallery = experience ? getExperienceGallery(experience) : [];
  const travelPhotos = experiences.flatMap((item) => getExperienceGallery(item).map((image, index) => ({
    ...image,
    title: image.title || getExperienceName(item),
    category: displayText(image.category || item.category),
    location: displayText(image.location || image.place || getExperiencePlaces(item)[0]),
    key: `${getExperienceSlug(item)}-${image.src}-${index}`,
    href: `/previous-experiences/${getExperienceSlug(item)}`,
  })));
  const customerPhotos = memories.flatMap((memory) => getMemoryImages(memory).map((image, index) => ({
    ...image,
    title: image.title || memory.caption || "A shared travel memory",
    category: displayText(image.category || memory.category),
    location: displayText(image.location || image.place || memory.location || memory.destination || memory.experience || memory.tourName),
    name: memory.name || memory.customerName || "Jonny Tours guest",
    experience: memory.experience || memory.tourName || "",
    key: `${memory.id || memory.name || "memory"}-${image.src}-${index}`,
  })));
  const photoCategories = (photos) => Array.from(new Set([
    ...basePhotoCategories,
    ...photos.map((photo) => photo.category).filter(Boolean),
  ]));
  const filteredTravelPhotos = activeTravelCategory === "All"
    ? travelPhotos
    : travelPhotos.filter((photo) => photo.category.toLowerCase() === activeTravelCategory.toLowerCase());
  const filteredCustomerPhotos = activeMemoryCategory === "All"
    ? customerPhotos
    : customerPhotos.filter((photo) => photo.category.toLowerCase() === activeMemoryCategory.toLowerCase());
  const photosEnabled = Boolean(import.meta.env.VITE_API_URL);
  const itinerary = experience?.itinerary || experience?.dayByDay || [];
  const rawVideo = experience?.videoUrl || experience?.video;
  const videoUrl = typeof rawVideo === "string" ? rawVideo : rawVideo?.src || "";
  const isDirectVideo = typeof videoUrl === "string" && /\.(mp4|webm|ogg)(?:$|[?#])/i.test(videoUrl);
  const handlePhotoSubmit = async (event) => {
    event.preventDefault();
    setPhotoError("");
    setPhotoNotice("");
    setPhotoSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const photos = formData.getAll("photos").filter((photo) => photo instanceof File && photo.size > 0);
    try {
      await submitTravelPhotos({
        name: formData.get("name"),
        experience: formData.get("experience"),
        caption: formData.get("caption"),
        photos,
        consentToPublish: formData.get("consentToPublish") === "on",
      });
      form.reset();
      setPhotoNotice("Thank you. Your photos are submitted for review and will only appear after approval.");
    } catch (error) {
      setPhotoError(error.message || "Your photos could not be submitted.");
    } finally {
      setPhotoSubmitting(false);
    }
  };

  return (
    <div className="previous-experiences-page">
      <Header settings={settings} onInquiry={() => setInquiryOpen(true)} />
      {experience ? (
        <main>
          <section className="previous-detail-hero">
            <img src={getExperienceCover(experience)?.src || heroImage.src} alt={getExperienceCover(experience)?.alt || getExperienceName(experience)} />
            <div className="previous-experience-hero-shade" />
            <div className="previous-detail-copy">
              <nav className="previous-breadcrumb" aria-label="Breadcrumb">
                <a href="/">Home</a><span>/</span><a href="/previous-experiences">Previous Experiences</a><span>/</span>
                <span aria-current="page">{getExperienceName(experience)}</span>
              </nav>
              <div className="eyebrow light">A JOURNEY TO REMEMBER</div>
              <h1>{getExperienceName(experience)}</h1>
              <p>{experience.shortDescription || experience.description}</p>
              <div className="previous-experience-meta">
                {experience.duration && <span><Clock3 size={15} />{experience.duration}</span>}
                {experience.travelDate && <span><CalendarDays size={15} />{experience.travelDate}</span>}
                {getExperiencePlaces(experience).length > 0 && (
                  <span><MapPin size={15} />{getExperiencePlaces(experience).join(" · ")}</span>
                )}
              </div>
            </div>
          </section>

          <div className="previous-detail-layout">
            <div className="previous-detail-main">
              <section className="previous-detail-overview">
                <div className="eyebrow">THE STORY OF THIS JOURNEY</div>
                <h2>Moments from <em>the road.</em></h2>
                <p>{experience.fullDescription || experience.description || experience.shortDescription}</p>
                {getExperiencePlaces(experience).length > 0 && (
                  <div className="previous-detail-places">
                    {getExperiencePlaces(experience).map((place) => <span key={place}><MapPin size={14} />{place}</span>)}
                  </div>
                )}
              </section>

              {experienceGallery.length > 0 && (
                <section className="previous-detail-gallery">
                  <div className="previous-section-heading"><div className="eyebrow">A LOOK BACK</div><h2>Journey <em>gallery</em></h2></div>
                  <div className="previous-gallery-grid">
                    {experienceGallery.map((image, index) => (
                      <button type="button" key={`${image.src}-${index}`} onClick={() => setSelectedImage(image)}>
                        <img src={image.src} alt={image.alt} loading="lazy" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {Array.isArray(itinerary) && itinerary.length > 0 && (
                <section className="previous-detail-itinerary">
                  <div className="previous-section-heading"><div className="eyebrow">DAY BY DAY</div><h2>The journey <em>unfolds.</em></h2></div>
                  <div className="previous-itinerary-list">
                    {itinerary.map((day, index) => (
                      <article key={`${day.day || index}-${day.title || index}`}>
                        <span>{day.day || `Day ${index + 1}`}</span>
                        <div><h3>{day.title || day.name}</h3>{day.description && <p>{day.description}</p>}</div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {videoUrl && (
                <section className="previous-experience-video">
                  <div className="previous-section-heading"><div className="eyebrow">IN MOTION</div><h2>Relive the <em>journey.</em></h2></div>
                  {isDirectVideo ? (
                    <video controls preload="metadata" src={videoUrl}>Your browser does not support video playback.</video>
                  ) : (
                    <a className="button" href={videoUrl} target="_blank" rel="noreferrer">Watch the travel video <ArrowUpRight size={17} /></a>
                  )}
                </section>
              )}

              <section className="previous-detail-reviews">
                <div className="previous-section-heading"><div className="eyebrow">TRAVELER REFLECTIONS</div><h2>Words from <em>our guests.</em></h2></div>
                {reviewsError ? <p className="previous-reviews-empty" role="alert">{reviewsError}</p> : publishedExperienceReviews.length > 0 ? (
                  <div className="previous-review-grid">{publishedExperienceReviews.map((review) => <ReviewCard key={review.id || review.name} review={review} />)}</div>
                ) : (
                  <p className="previous-reviews-empty">There are no published reviews for this journey yet.</p>
                )}
              </section>
            </div>

            <aside className="previous-detail-aside">
              <div className="eyebrow">YOUR STORY STARTS HERE</div>
              <h2>Ready to make memories of your own?</h2>
              <p>Tell us what you would love to experience and we will help shape your Sri Lankan journey.</p>
              <a className="button gold" href="/build-your-own-tour">Plan Your Visit <ArrowUpRight size={17} /></a>
              <a className="previous-aside-link" href="/tour-packages">Explore Tour Packages <ArrowRight size={16} /></a>
              {inquiryUrl ? (
                <a className="previous-aside-whatsapp" href={inquiryUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /> WhatsApp Inquiry</a>
              ) : (
                <button className="previous-aside-whatsapp" type="button" onClick={() => setInquiryOpen(true)}><MessageCircle size={17} /> WhatsApp Inquiry</button>
              )}
            </aside>
          </div>
          <div className="previous-back-link"><a href="/previous-experiences"><ArrowLeft size={16} /> Back to all experiences</a></div>
        </main>
      ) : (
        <main>
          <section className="previous-experiences-hero">
            <img
              src={heroImage.src}
              alt={heroImage.alt || "Sri Lankan travel landscape"}
              onError={() => setHeroImage(fallbackImage)}
            />
            <div className="previous-experience-hero-shade" />
            <div className="previous-experiences-hero-copy">
              <div className="eyebrow light">JOURNEYS SHARED WITH US</div>
              <h1>Memories Made<br /><em>in Sri Lanka</em></h1>
              <p>Explore photo stories, destinations and travel memories from across our beautiful island.</p>
              <a className="button gold" href="#previous-journeys">Explore the stories <ArrowDown size={17} /></a>
            </div>
          </section>

          <section id="previous-journeys" className="previous-experiences-list section">
            <div className="previous-section-heading">
              <div className="eyebrow">REAL JOURNEYS. LASTING MEMORIES.</div>
              <h2>Stories from <em>the road.</em></h2>
              <p>Browse past journeys, the places visited and moments captured along the way.</p>
            </div>
            {experiences.length > 0 ? (
              <div className="previous-experience-grid">
                {experiences.map((item) => {
                  const cover = getExperienceCover(item) || heroImage;
                  const places = getExperiencePlaces(item);
                  return (
                    <a className="previous-experience-card" href={`/previous-experiences/${getExperienceSlug(item)}`} key={getExperienceSlug(item)}>
                      <div className="previous-experience-card-image">
                        <img src={cover.src} alt={cover.alt || getExperienceName(item)} loading="lazy" />
                        <span>{item.duration || "Travel story"}</span>
                      </div>
                      <div className="previous-experience-card-copy">
                        <div className="eyebrow">{item.tourName || "PREVIOUS JOURNEY"}</div>
                        <h3>{getExperienceName(item)} <ArrowUpRight size={18} /></h3>
                        <p>{item.shortDescription || item.description}</p>
                        {places.length > 0 && <span className="previous-experience-places"><MapPin size={14} />{places.join(" · ")}</span>}
                        <span className="previous-card-link">View experience <ArrowRight size={15} /></span>
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="previous-empty-state">
                <Compass size={32} />
                <h3>Travel stories are on their way</h3>
                <p>Published tour memories will appear here once they are added by the Jonny Tours team.</p>
              </div>
            )}
          </section>

          <section className="previous-travel-gallery section">
            <div className="previous-section-heading">
              <div className="eyebrow">TRAVEL PHOTO GALLERY</div>
              <h2>Scenes from <em>the journey.</em></h2>
              <p>Photos from the published travel experiences shared by our guests.</p>
            </div>
            <nav className="photo-category-filter" aria-label="Filter travel photos by category">
              {photoCategories(travelPhotos).map((category) => (
                <button
                  type="button"
                  key={category}
                  className={activeTravelCategory === category ? "active" : ""}
                  aria-pressed={activeTravelCategory === category}
                  onClick={() => setActiveTravelCategory(category)}
                >
                  {category}
                </button>
              ))}
            </nav>
            {travelPhotos.length > 0 && filteredTravelPhotos.length > 0 ? (
              <div className="previous-photo-grid">
                {filteredTravelPhotos.map((photo) => (
                  <button type="button" key={photo.key} onClick={() => setSelectedImage(photo)} aria-label={`View ${photo.title}${photo.location ? ` in ${photo.location}` : ""}`}>
                    <img src={photo.src} alt={photo.alt} loading="lazy" />
                    <span className="previous-photo-caption">
                      <strong>{photo.title}</strong>
                      {photo.location && <small><MapPin size={12} />{photo.location}</small>}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="previous-reviews-empty">
                {travelPhotos.length > 0 ? "No travel photos found in this category." : "Travel photos will appear here with published experiences."}
              </p>
            )}
          </section>

          <section className="previous-reviews-section section">
            <div className="previous-section-heading">
              <div className="eyebrow">A NOTE FROM OUR TRAVELERS</div>
              <h2>Kind words, <em>real experiences.</em></h2>
              <p>Only reviews approved for publication are shown here.</p>
            </div>
            {reviewsError ? <p className="previous-reviews-empty" role="alert">{reviewsError}</p> : reviews.length > 0 ? (
              <div className="previous-review-grid">{reviews.map((review) => <ReviewCard key={review.id || review.name} review={review} />)}</div>
            ) : (
              <p className="previous-reviews-empty">Published customer reviews will appear here after they have been verified.</p>
            )}
          </section>

          <section className="share-photos-section section">
            <div className="share-photos-copy">
              <div className="eyebrow">SHARE YOUR TRAVEL PHOTOS</div>
              <h2>Your memories could inspire <em>someone’s journey.</em></h2>
              <p>Share a few moments from your trip with Jonny Tours. Our team reviews every submission before anything appears publicly.</p>
              <ul>
                <li><Check size={16} /> Your photos stay private while under review.</li>
                <li><Check size={16} /> We only publish photos with your permission.</li>
              </ul>
            </div>
            <form className="share-photos-form" onSubmit={handlePhotoSubmit}>
              <label>
                Your name
                <input name="name" required maxLength={80} />
              </label>
              <label>
                Related journey
                <select name="experience" defaultValue="">
                  <option value="">A general Sri Lanka memory</option>
                  {experiences.map((item) => (
                    <option key={getExperienceSlug(item)} value={getExperienceSlug(item)}>{getExperienceName(item)}</option>
                  ))}
                </select>
              </label>
              <label>
                Your photos
                <input
                  type="file"
                  name="photos"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  required
                />
                <small>JPG, PNG or WebP · up to 5 photos · maximum 10 MB each</small>
              </label>
              <label>
                Caption <span className="share-photos-optional">(optional)</span>
                <textarea name="caption" rows={3} maxLength={400} />
              </label>
              <label className="share-photos-consent">
                <input type="checkbox" name="consentToPublish" required />
                <span>I confirm I have permission to share these photos and give Jonny Tours permission to display them on its website if approved. I understand they will remain private until approved by the team.</span>
              </label>
              {!photosEnabled && <p className="share-photos-config-note">Photo submissions will be enabled when the website review backend is connected.</p>}
              {photoError && <p className="share-photos-error" role="alert">{photoError}</p>}
              {photoNotice && <p className="share-photos-success" role="status">{photoNotice}</p>}
              <button className="button gold" type="submit" disabled={photoSubmitting || !photosEnabled}>
                {photoSubmitting ? "Submitting photos..." : "Submit photos for approval"} <ArrowUpRight size={17} />
              </button>
            </form>
          </section>

          <section className="customer-memories-section section">
            <div className="previous-section-heading">
              <div className="eyebrow">CUSTOMER MEMORIES GALLERY</div>
              <h2>Shared with <em>permission.</em></h2>
              <p>These customer photos are displayed only after the Jonny Tours team approves them and confirms publication consent.</p>
            </div>
            {memoriesError ? <p className="previous-reviews-empty" role="alert">{memoriesError}</p> : (
              <>
                <nav className="photo-category-filter" aria-label="Filter customer memories by category">
                  {photoCategories(customerPhotos).map((category) => (
                    <button
                      type="button"
                      key={category}
                      className={activeMemoryCategory === category ? "active" : ""}
                      aria-pressed={activeMemoryCategory === category}
                      onClick={() => setActiveMemoryCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </nav>
                {customerPhotos.length > 0 && filteredCustomerPhotos.length > 0 ? (
                  <div className="customer-memory-grid">
                    {filteredCustomerPhotos.map((photo) => (
                      <button type="button" key={photo.key} onClick={() => setSelectedImage(photo)} aria-label={`View ${photo.title}${photo.location ? ` in ${photo.location}` : ""}`}>
                        <img src={photo.src} alt={photo.alt} loading="lazy" />
                        <span className="customer-memory-caption">
                          <strong>{photo.title}</strong>
                          {photo.location && <small><MapPin size={12} />{photo.location}</small>}
                          <small>Shared with permission</small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
              <p className="previous-reviews-empty">Approved customer photos will appear here after the photographer has given permission for website display.</p>
                )}
              </>
            )}
          </section>

          <section className="previous-experience-cta">
            <div className="eyebrow light">YOUR SRI LANKAN STORY STARTS HERE</div>
            <h2>Let’s create a journey <em>of your own.</em></h2>
            <p>Tell us what you would love to see, taste and experience in Sri Lanka.</p>
            <div className="previous-cta-actions">
              <a className="button gold" href="/build-your-own-tour">Plan Your Visit <ArrowUpRight size={17} /></a>
              <a className="button previous-outline-button" href="/tour-packages">Explore Tour Packages <ArrowRight size={17} /></a>
              {inquiryUrl ? (
                <a className="button previous-outline-button" href={inquiryUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /> WhatsApp Inquiry</a>
              ) : (
                <button className="button previous-outline-button" type="button" onClick={() => setInquiryOpen(true)}><MessageCircle size={17} /> WhatsApp Inquiry</button>
              )}
            </div>
          </section>
        </main>
      )}
      <Footer settings={settings} onInquiry={() => setInquiryOpen(true)} />
      {selectedImage && (
        <Modal title={selectedImage.title || (experience ? getExperienceName(experience) : "Travel photo")} image={selectedImage.src} onClose={() => setSelectedImage(null)}>
          <p className="detail-description">{selectedImage.alt}</p>
        </Modal>
      )}
      {inquiryOpen && (
        <InquiryModal
          name={settings.businessName}
          whatsappLink={whatsappLink}
          generalLink={inquiryUrl}
          packageName={experience?.tourName || experience?.name}
          onClose={() => setInquiryOpen(false)}
        />
      )}
    </div>
  );
}
