const PHOTOS_KEY = "estateflow_photos";
const FORM_KEY = "estateflow_form";

export interface ListingForm {
  address: string;
  city: string;
  state: string;
  zip: string;
  price: string;
  sqft: string;
  beds: string;
  baths: string;
  garage: string;
  year: string;
  description: string;
  features: string;
  agentName: string;
  agencyName: string;
  phone: string;
}

export function savePhotos(photos: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
  } catch {
    // localStorage might be full with large base64 images — try saving fewer
    try {
      localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos.slice(0, 4)));
    } catch { /* silent */ }
  }
}

export function loadPhotos(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(PHOTOS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveForm(form: Partial<ListingForm>) {
  if (typeof window === "undefined") return;
  const existing = loadForm();
  localStorage.setItem(FORM_KEY, JSON.stringify({ ...existing, ...form }));
}

export function loadForm(): Partial<ListingForm> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(FORM_KEY) || "{}");
  } catch {
    return {};
  }
}
