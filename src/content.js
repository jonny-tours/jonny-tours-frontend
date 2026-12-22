export async function loadHomeContent() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/api/public/home`, {
        headers: { Accept: "application/json" },
      });
      if (response.ok) return await response.json();
    } catch {
      // The local content file is the fallback while the backend is unavailable.
    }
  }

  const fallback = await fetch("/content/home.json");
  if (!fallback.ok) throw new Error("Unable to load website content.");
  return await fallback.json();
}

export async function loadDestinations(slug) {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    try {
      const endpoint = slug
        ? `${apiUrl}/api/public/destinations/${encodeURIComponent(slug)}`
        : `${apiUrl}/api/public/destinations`;
      const response = await fetch(endpoint, {
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        if (slug) return data.destination || data;
        return data.destinations || data;
      }
    } catch {
      // The local destination file is the fallback while the backend is unavailable.
    }
  }

  const fallback = await fetch("/content/destinations.json");
  if (!fallback.ok) throw new Error("Unable to load destinations.");
  const destinations = await fallback.json();
  if (slug) return destinations.find((destination) => destination.slug === slug) || null;
  return destinations;
}

export async function loadPreviousExperiences() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/api/public/experiences`, {
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        const experiences = data.experiences || data;
        if (!Array.isArray(experiences)) throw new Error("Previous experiences response has an invalid format.");
        return experiences;
      }
    } catch (error) {
      if (error.message === "Previous experiences response has an invalid format.") throw error;
    }
  }

  const fallback = await fetch("/content/experiences.json");
  if (!fallback.ok) throw new Error("Unable to load previous travel experiences.");
  const experiences = await fallback.json();
  if (!Array.isArray(experiences)) throw new Error("Previous experiences fallback has an invalid format.");
  return experiences;
}

function isAdminPublished(record) {
  if (!record || typeof record !== "object") return false;
  const status = String(record.status || "").toLowerCase();
  return status === "approved"
    || status === "published"
    || record.approved === true
    || record.isPublished === true;
}

export async function loadPublishedMemories() {
  const apiUrl = import.meta.env.VITE_API_URL;
  let memories = [];

  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/api/public/memories`, {
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        memories = data.memories || data;
        if (!Array.isArray(memories)) throw new Error("Customer memories response has an invalid format.");
        return memories.filter((memory) => isAdminPublished(memory) && memory.consentToPublish === true);
      }
    } catch (error) {
      if (error.message === "Customer memories response has an invalid format.") throw error;
    }
  }

  const fallback = await fetch("/content/memories.json");
  if (!fallback.ok) throw new Error("Unable to load customer memories.");
  memories = await fallback.json();
  if (!Array.isArray(memories)) throw new Error("Customer memories fallback has an invalid format.");
  return memories.filter((memory) => isAdminPublished(memory) && memory.consentToPublish === true);
}

export async function submitTravelPhotos({ name, experience, caption, photos, consentToPublish }) {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) {
    throw new Error("Photo sharing is unavailable until the website review backend is connected.");
  }
  if (!name?.trim()) throw new Error("Please enter your name.");
  if (consentToPublish !== true) throw new Error("Permission to display your photos is required.");
  if (!Array.isArray(photos) || photos.length === 0) throw new Error("Please choose at least one photo.");
  if (photos.length > 5) throw new Error("You can upload up to 5 photos at a time.");

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const maxFileSize = 10 * 1024 * 1024;
  for (const photo of photos) {
    if (!allowedTypes.includes(photo.type)) throw new Error("Photos must be JPG, PNG or WebP files.");
    if (photo.size > maxFileSize) throw new Error("Each photo must be 10 MB or smaller.");
  }

  const body = new FormData();
  body.append("name", name.trim());
  body.append("experience", experience || "");
  body.append("caption", caption || "");
  body.append("status", "pending");
  body.append("consentToPublish", "true");
  photos.forEach((photo) => body.append("photos", photo));

  const response = await fetch(`${apiUrl}/api/public/memories`, {
    method: "POST",
    headers: { Accept: "application/json" },
    body,
  });
  if (!response.ok) throw new Error("Your photos could not be submitted. Please try again.");
}

export async function loadPublishedReviews() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) return [];

  return loadReviews();
}

export async function saveCustomTourRequest(request) {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) {
    throw new Error("Custom tour requests need a connected backend before they can be submitted.");
  }

  const response = await fetch(`${apiUrl}/api/public/custom-tour-requests`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    throw new Error("Your tour request could not be saved. Please try again.");
  }
}

export function slugifyTourPackage(tourPackage) {
  return tourPackage.slug || tourPackage.name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function mergeTourPackages(packages, featuredPackages) {
  const merged = [...packages];

  featuredPackages.forEach((featuredPackage) => {
    const featuredSlug = slugifyTourPackage(featuredPackage);
    const featuredName = featuredPackage.name.trim().toLowerCase();
    const existingIndex = merged.findIndex((tourPackage) => (
      slugifyTourPackage(tourPackage) === featuredSlug
      || tourPackage.name.trim().toLowerCase() === featuredName
    ));

    if (existingIndex === -1) {
      merged.push(featuredPackage);
    } else {
      merged[existingIndex] = { ...featuredPackage, ...merged[existingIndex] };
    }
  });

  return merged;
}

export async function loadTourPackages() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/api/public/packages`, {
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        const packages = data.packages || data;
        if (!Array.isArray(packages)) throw new Error("Tour packages response has an invalid format.");
        const home = await loadHomeContent();
        if (!Array.isArray(home.packages)) throw new Error("Featured tour packages are missing from website content.");
        return mergeTourPackages(packages, home.packages);
      }
    } catch (error) {
      if (error.message === "Tour packages response has an invalid format.") throw error;
    }
  }

  const [fallback, home] = await Promise.all([
    fetch("/content/packages.json"),
    loadHomeContent(),
  ]);
  if (!fallback.ok) throw new Error("Unable to load tour packages.");
  const packages = await fallback.json();
  if (!Array.isArray(packages)) throw new Error("Tour packages fallback has an invalid format.");
  if (!Array.isArray(home.packages)) throw new Error("Featured tour packages are missing from website content.");
  return mergeTourPackages(packages, home.packages);
}

const LOCAL_REVIEWS_KEY = "jonny-tours-reviews";

function readLocalReviews() {
  const saved = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
  if (!saved) return [];
  const reviews = JSON.parse(saved);
  if (!Array.isArray(reviews)) throw new Error("Saved reviews have an invalid format.");
  return reviews;
}

export async function loadReviews(initialReviews = []) {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    const response = await fetch(`${apiUrl}/api/public/reviews`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Unable to load guest reviews.");
    const data = await response.json();
    if (!Array.isArray(data.reviews)) throw new Error("Guest reviews response has an invalid format.");
    return data.reviews.filter(isAdminPublished);
  }

  return [...readLocalReviews(), ...initialReviews].filter(isAdminPublished);
}

export async function submitReview(review) {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    const response = await fetch(`${apiUrl}/api/public/reviews`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...review, status: "pending" }),
    });
    if (!response.ok) throw new Error("Your review could not be submitted. Please try again.");
    return await response.json();
  }

  const reviews = readLocalReviews();
  const savedReview = {
    ...review,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    submittedAt: new Date().toISOString(),
    status: "pending",
  };
  window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify([savedReview, ...reviews]));
  return { review: savedReview };
}
