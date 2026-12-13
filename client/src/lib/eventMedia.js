export const EVENT_CATEGORIES = [
  'All',
  'Concert',
  'Sports',
  'Theatre',
  'Conference',
];

export const ADMIN_CATEGORIES = ['Concert', 'Sports', 'Theatre', 'Conference'];

export const INDIAN_CITIES = [
  'Ahmedabad',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'New Delhi',
  'Pune',
  'Chennai',
  'Kolkata',
];

export function resolveVenueTypeForCategory(category) {
  const c = (category || '').trim().toLowerCase();
  return c === 'concert' || c === 'concerts' || c === 'sports'
    ? 'STADIUM'
    : 'AUDITORIUM';
}

export const FALLBACK_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80';

const CATEGORY_IMAGES = {
  concert:
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80',
  concerts:
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80',
  theatre:
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
  sports:
    'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
  conference:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  conferences:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
};

export function getEventImage(category, customImageUrl) {
  if (customImageUrl) return customImageUrl;
  const key = (category || '').trim().toLowerCase();
  return CATEGORY_IMAGES[key] || FALLBACK_EVENT_IMAGE;
}

export function formatEventDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Date TBA';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatEventPrice(price) {
  const num = Number(price);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}
