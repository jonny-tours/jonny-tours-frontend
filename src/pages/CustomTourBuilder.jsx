import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Compass, MapPin, Search, X,
} from "lucide-react";
import { loadDestinations, loadHomeContent, saveCustomTourRequest } from "../content";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "./CustomTourBuilder.css";

const isPublished = (destination) => {
  const status = String(destination.status || destination.publicationStatus || "").toLowerCase();
  const visibility = String(destination.visibility || "").toLowerCase();
  const isExplicitlyUnpublished = [destination.isPublished, destination.published]
    .some((value) => value === false || value === 0 || ["false", "0", "no"].includes(String(value).toLowerCase()));
  return !isExplicitlyUnpublished
    && !["draft", "unpublished", "private", "archived"].includes(status)
    && !["draft", "unpublished", "private", "hidden"].includes(visibility);
};

const destinationKey = (destination) => String(
  destination.id || destination._id || destination.slug || destination.name,
);

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatStartDate(value) {
  if (!value) return "Not selected";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function CustomTourBuilder() {
  const [settings, setSettings] = useState(null);
  const [heroImage, setHeroImage] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [step, setStep] = useState("destinations");
  const [form, setForm] = useState({
    durationDays: "",
    travelers: "2",
    startDate: "",
    fullName: "",
    email: "",
    phone: "",
    requirements: "",
  });
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  useEffect(() => {
    Promise.all([loadHomeContent(), loadDestinations()])
      .then(([home, results]) => {
        if (!Array.isArray(results)) throw new Error("Published destinations were returned in an invalid format.");
        setSettings(home.settings);
        setHeroImage(home.hero?.image || null);
        const publishedDestinations = results.filter(isPublished);
        setDestinations(publishedDestinations);
        const requestedSlug = new URLSearchParams(window.location.search).get("destination");
        const requestedDestination = publishedDestinations.find((destination) => destination.slug === requestedSlug);
        if (requestedDestination) setSelectedKeys([destinationKey(requestedDestination)]);
      })
      .catch(() => setLoadError("We couldn't load published destinations right now."));
  }, []);

  const categories = useMemo(
    () => ["All categories", ...new Set(destinations.map((destination) => destination.category).filter(Boolean).sort())],
    [destinations],
  );
  const selectedDestinations = useMemo(
    () => selectedKeys
      .map((key) => destinations.find((destination) => destinationKey(destination) === key))
      .filter(Boolean),
    [destinations, selectedKeys],
  );
  const fallbackHeroImage = destinations
    .map((destination) => destination.coverImage || destination.image)
    .find((image) => image?.src?.startsWith("/"));
  const filteredDestinations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return destinations.filter((destination) => {
      const matchesSearch = `${destination.name} ${destination.shortDescription || destination.description || ""}`
        .toLowerCase()
        .includes(query);
      const matchesCategory = category === "All categories" || destination.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [destinations, search, category]);
  const heroHighlights = useMemo(() => {
    const selected = selectedDestinations.slice(0, 1);
    const additional = destinations.filter(
      (destination) => !selected.some((item) => destinationKey(item) === destinationKey(destination)),
    );
    return [...selected, ...additional].slice(0, 3);
  }, [destinations, selectedDestinations]);

  if (loadError) return <main className="load-error"><Compass /><h1>Jonny Tours</h1><p>{loadError}</p><a className="button" href="/destinations">Browse destinations</a></main>;
  if (!settings) return <main className="loading-page"><Compass /><span>Loading your tour builder...</span></main>;

  const selectedWhatsApp = String(
    settings.whatsapp || import.meta.env.VITE_BUSINESS_WHATSAPP || "",
  ).replace(/\D/g, "");
  const scrollToDestinations = () => document.getElementById("builder-destinations")?.scrollIntoView({ behavior: "smooth" });
  const toggleDestination = (destination) => {
    const key = destinationKey(destination);
    setSelectedKeys((current) => current.includes(key)
      ? current.filter((selected) => selected !== key)
      : [...current, key]);
    setFormError("");
  };
  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };
  const reviewDetails = (event) => {
    event.preventDefault();
    if (!selectedDestinations.length) {
      setFormError("Select at least one destination before continuing.");
      return;
    }
    setFormError("");
    setStep("review");
  };

  const submitRequest = async () => {
    if (!selectedWhatsApp) {
      setFormError("Jonny Tours WhatsApp number is not configured in Website Settings or VITE_BUSINESS_WHATSAPP.");
      return;
    }
    setSubmitting(true);
    setFormError("");

    const message = [
      `Hello ${settings.businessName}!`,
      "",
      "I would like to create a customized Sri Lanka tour.",
      "",
      `Selected Destinations: ${selectedDestinations.map((destination) => destination.name).join(", ")}.`,
      `Duration: ${form.durationDays} Days.`,
      `Travellers: ${form.travelers}.`,
      `Preferred Start Date: ${formatStartDate(form.startDate)}.`,
      `Full Name: ${form.fullName}.`,
      `Email: ${form.email}.`,
      `WhatsApp/Contact Number: ${form.phone}.`,
      `Additional Requirements: ${form.requirements.trim() || "None"}.`,
      "",
      "Please prepare a suitable itinerary and send me a quotation.",
      "",
      "Thank you!",
    ].join("\n");
    const nextWhatsAppUrl = `https://wa.me/${selectedWhatsApp}?text=${encodeURIComponent(message)}`;
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;

    try {
      await saveCustomTourRequest({
        destinationIds: selectedDestinations.map((destination) => destination.id || destination._id || destination.slug || destination.name),
        destinationNames: selectedDestinations.map((destination) => destination.name),
        durationDays: Number(form.durationDays),
        travelers: Number(form.travelers),
        preferredStartDate: form.startDate,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        additionalRequirements: form.requirements.trim(),
      });
      setWhatsappUrl(nextWhatsAppUrl);
      setStep("success");
      if (popup) popup.location.href = nextWhatsAppUrl;
    } catch (error) {
      if (popup && !popup.closed) popup.close();
      setFormError(error.message || "Your tour request could not be saved. Please try again.");
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
  };

  return (
    <div className="custom-tour-page">
      <Header settings={settings} onInquiry={scrollToDestinations} />
      <main>
        <section className="custom-tour-hero">
          {heroImage?.src && (
            <img
              src={heroImage.src}
              alt={heroImage.alt || "Sri Lankan landscape"}
              onError={() => {
                if (fallbackHeroImage && heroImage.src !== fallbackHeroImage.src) setHeroImage(fallbackHeroImage);
              }}
            />
          )}
          <div className="custom-tour-hero-shade" />
          <div className="custom-tour-hero-content">
            <div className="eyebrow light"><span /> YOUR ISLAND. YOUR WAY.</div>
            <h1 aria-label="Build Your Own Sri Lankan Tour">
              <span>Build Your</span>
              <span>Own</span>
              <span>Sri Lankan Tour</span>
            </h1>
            <p>Choose the places you love. We'll help shape them into a journey that's truly yours.</p>
            <a className="button gold" href="#builder-destinations">Start planning <ArrowDown size={17} /></a>
          </div>
          {heroHighlights.length > 0 && (
            <aside className="builder-hero-route" aria-label="Choose a destination to add to your tour">
              <div className="builder-hero-route-heading">
                <span>YOUR ISLAND ROUTE</span>
                <strong>{selectedDestinations.length} selected</strong>
              </div>
              <div className="builder-hero-route-cards">
                {heroHighlights.map((destination, index) => {
                  const image = destination.coverImage || destination.image;
                  const selected = selectedKeys.includes(destinationKey(destination));
                  return (
                    <button
                      type="button"
                      className="builder-hero-place"
                      data-place={index}
                      key={destinationKey(destination)}
                      aria-pressed={selected}
                      onClick={() => toggleDestination(destination)}
                    >
                      <span className="builder-hero-place-image">
                        <img src={image?.src} alt={image?.alt || destination.name} />
                        <span className="builder-hero-place-number">0{index + 1}</span>
                      </span>
                      <span className="builder-hero-place-copy">
                        <small>{destination.category || "SRI LANKA"}</small>
                        <strong>{destination.name}</strong>
                        <span>{selected ? "Added to your route" : "Add to your route"}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="builder-hero-route-note"><Compass size={14} /> A journey that starts with you</span>
            </aside>
          )}
        </section>

        <section className="custom-tour-builder">
          <div className="custom-tour-step-indicator" aria-label="Tour planning steps">
            <span className={step === "destinations" ? "active" : step !== "destinations" ? "complete" : ""}><b>1</b> Destinations</span>
            <span className={step === "details" ? "active" : step === "review" || step === "success" ? "complete" : ""}><b>2</b> Tour details</span>
            <span className={step === "review" || step === "success" ? "active" : ""}><b>3</b> Review request</span>
          </div>

          {step === "destinations" && (
            <section className="builder-destination-step" id="builder-destinations">
              <div className="builder-section-heading">
                <div><div className="eyebrow">01 / CHOOSE YOUR PLACES</div><h2>Where would you like <em>to go?</em></h2></div>
                <p>Select as many destinations as you'd like. You can change your choices before sending the request.</p>
              </div>
              {selectedDestinations.length > 0 && (
                <div className="selected-destination-summary">
                  <div><strong>Your selected places</strong><span>{selectedDestinations.length} destination{selectedDestinations.length === 1 ? "" : "s"}</span></div>
                  <div className="selected-destination-chips">
                    {selectedDestinations.map((destination) => (
                      <button type="button" key={destinationKey(destination)} onClick={() => toggleDestination(destination)} aria-label={`Remove ${destination.name}`}>
                        {destination.name}<X size={14} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="builder-destination-toolbar">
                <label className="builder-search">
                  <span>Search destinations</span>
                  <div><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search places around Sri Lanka" /></div>
                </label>
                <label className="builder-category">
                  <span>Filter by category</span>
                  <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    {categories.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
              </div>
              {filteredDestinations.length > 0 ? (
                <div className="builder-destination-grid">
                  {filteredDestinations.map((destination) => {
                    const selected = selectedKeys.includes(destinationKey(destination));
                    const image = destination.coverImage || destination.image;
                    return (
                      <button
                        type="button"
                        key={destinationKey(destination)}
                        className={`builder-destination-card ${selected ? "selected" : ""}`}
                        aria-pressed={selected}
                        onClick={() => toggleDestination(destination)}
                      >
                        <span className="builder-destination-image">
                          <img src={image?.src} alt={image?.alt || destination.name} loading="lazy" />
                          <span className="builder-selection-indicator">{selected ? <Check size={17} /> : <span />}</span>
                        </span>
                        <span className="builder-destination-copy">
                          <small>{destination.category || "Sri Lanka"}</small>
                          <strong>{destination.name}</strong>
                          <span>{destination.shortDescription || destination.description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="builder-empty"><Compass size={32} /><h3>No destinations found</h3><p>Try a different search or category.</p></div>
              )}
              {formError && <p className="builder-form-error" role="alert">{formError}</p>}
              <div className="builder-step-actions">
                <span>{selectedDestinations.length} selected</span>
                <button className="button" type="button" onClick={() => {
                  if (!selectedDestinations.length) {
                    setFormError("Select at least one destination before continuing.");
                    return;
                  }
                  setFormError("");
                  setStep("details");
                }}>
                  Continue to tour details <ArrowRight size={17} />
                </button>
              </div>
            </section>
          )}

          {step === "details" && (
            <form className="builder-details-step" onSubmit={(event) => {
              if (!selectedDestinations.length) {
                event.preventDefault();
                setStep("destinations");
                setFormError("Select at least one destination before continuing.");
                return;
              }
              reviewDetails(event);
            }}>
              <div className="builder-section-heading">
                <div><div className="eyebrow">02 / TELL US WHAT YOU NEED</div><h2>Your travel <em>details.</em></h2></div>
                <p>Share a few details so our team can start shaping your trip.</p>
              </div>
              <div className="builder-selected-preview">
                <strong>Selected destinations</strong>
                <span>{selectedDestinations.map((destination) => destination.name).join(" · ")}</span>
                <button type="button" className="text-link" onClick={() => setStep("destinations")}>Edit destinations <ArrowUpRight size={15} /></button>
              </div>
              <div className="builder-form-grid">
                <label>Travel duration (days)<input name="durationDays" type="number" min="1" max="90" value={form.durationDays} onChange={updateForm} required /></label>
                <label>Number of travellers<input name="travelers" type="number" min="1" max="100" value={form.travelers} onChange={updateForm} required /></label>
                <label>Preferred start date<input name="startDate" type="date" min={localDateString(new Date())} value={form.startDate} onChange={updateForm} required /></label>
                <label>Full name<input name="fullName" autoComplete="name" value={form.fullName} onChange={updateForm} required /></label>
                <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={updateForm} required /></label>
                <label>WhatsApp / contact number<input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateForm} required /></label>
                <label className="builder-requirements">Additional requirements<textarea name="requirements" rows="4" value={form.requirements} onChange={updateForm} placeholder="Hotel preferences, activities, accessibility needs..." /></label>
              </div>
              {formError && <p className="builder-form-error" role="alert">{formError}</p>}
              <div className="builder-step-actions">
                <button className="builder-back-button" type="button" onClick={() => setStep("destinations")}><ArrowLeft size={16} /> Back to destinations</button>
                <button className="button" type="submit">Review your request <ArrowRight size={17} /></button>
              </div>
            </form>
          )}

          {step === "review" && (
            <section className="builder-review-step">
              <div className="builder-section-heading">
                <div><div className="eyebrow">03 / REVIEW BEFORE SENDING</div><h2>Your custom <em>journey.</em></h2></div>
                <p>Check your selections and contact details. You can still go back and make changes.</p>
              </div>
              <div className="builder-review-card">
                <div className="builder-review-destinations">
                  <div><small>SELECTED DESTINATIONS</small><strong>{selectedDestinations.length} place{selectedDestinations.length === 1 ? "" : "s"}</strong></div>
                  <div className="builder-review-chips">
                    {selectedDestinations.map((destination) => <span key={destinationKey(destination)}><MapPin size={14} />{destination.name}</span>)}
                  </div>
                  <button type="button" className="text-link" onClick={() => setStep("destinations")}>Edit destinations <ArrowUpRight size={15} /></button>
                </div>
                <dl className="builder-review-grid">
                  <div><dt>Duration</dt><dd>{form.durationDays} days</dd></div>
                  <div><dt>Travellers</dt><dd>{form.travelers}</dd></div>
                  <div><dt>Preferred start date</dt><dd>{formatStartDate(form.startDate)}</dd></div>
                  <div><dt>Full name</dt><dd>{form.fullName}</dd></div>
                  <div><dt>Email</dt><dd>{form.email}</dd></div>
                  <div><dt>WhatsApp / contact</dt><dd>{form.phone}</dd></div>
                  <div className="builder-review-requirements"><dt>Additional requirements</dt><dd>{form.requirements.trim() || "None provided"}</dd></div>
                </dl>
                <button type="button" className="text-link" onClick={() => setStep("details")}>Edit travel details <ArrowUpRight size={15} /></button>
              </div>
              {formError && <p className="builder-form-error" role="alert">{formError}</p>}
              <p className="builder-save-note">When submitted, your request will be saved before WhatsApp opens. No tour is booked until arrangements are confirmed with Jonny Tours.</p>
              <div className="builder-step-actions">
                <button className="builder-back-button" type="button" onClick={() => setStep("details")}><ArrowLeft size={16} /> Edit details</button>
                <button className="button" type="button" disabled={submitting} onClick={submitRequest}>
                  {submitting ? "Saving request..." : "Save request & continue to WhatsApp"} <WhatsAppIcon />
                </button>
              </div>
            </section>
          )}

          {step === "success" && (
            <section className="builder-success" role="status">
              <span><Check size={30} /></span>
              <div className="eyebrow">REQUEST SAVED</div>
              <h2>Thank you, {form.fullName.split(" ")[0]}.</h2>
              <p>Your tour request has been saved. Continue to WhatsApp to send the prepared message to Jonny Tours.</p>
              {whatsappUrl && <a className="button gold" href={whatsappUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /> Open WhatsApp <ArrowUpRight size={17} /></a>}
              <a className="text-link" href="/">Return to home <ArrowRight size={15} /></a>
            </section>
          )}
        </section>
      </main>
      <Footer settings={settings} onInquiry={scrollToDestinations} />
    </div>
  );
}
