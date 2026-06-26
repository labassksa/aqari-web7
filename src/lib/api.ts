import type { Listing, SearchResponse } from '@/types/listing';

const BASE_URL = 'https://api.aqora.sa/api/v1';

function getToken(): string | null {
  try {
    const raw = localStorage.getItem('aqar-auth');
    if (!raw) return null;
    return JSON.parse(raw)?.state?.token ?? null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  auth = false
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const json = await res.json();

  if (!res.ok || json.success === false) {
    throw new Error(json.message || 'Something went wrong');
  }

  return json.data as T;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapHit(hit: any): Listing {
  return {
    id: hit.objectID ?? hit.id ?? '',
    title: hit.title ?? '',
    description: hit.description,
    price: String(hit.totalPrice ?? hit.price ?? 0),
    area: hit.area ? parseFloat(hit.area) : undefined,
    bedrooms: hit.bedrooms,
    bathrooms: hit.bathrooms,
    livingRooms: hit.livingRooms,
    city: hit.city ?? '',
    district: hit.district !== 'string' ? hit.district : undefined,
    category: hit.categoryName ?? hit.category ?? '',
    listingType: hit.listingType ?? '',
    propertyType: hit.propertyType,
    coverPhoto: hit.coverPhoto,
    photos: hit.photos,
    isGolden: hit.isGolden ?? false,
    isPromoted: hit.isPromoted ?? false,
    adNumber: hit.adNumber,
    pricePerMeter: hit.pricePerMeter ? String(hit.pricePerMeter) : undefined,
    createdAt: hit.createdAt ? new Date(hit.createdAt * 1000).toISOString() : undefined,
    lat: hit._geoloc?.lat,
    lng: hit._geoloc?.lng,
    owner: {
      id: hit.ownerId ?? '',
      name: hit.ownerName,
      photo: hit.ownerPhoto,
      phone: hit.ownerPhone,
      rating: hit.ownerRating,
      reviewCount: hit.ownerReviewCount,
    },
    features: {
      furnished: hit.isFurnished,
      elevator: hit.hasElevator,
      water: hit.hasWater,
      electricity: hit.hasElectricity,
      parking: hit.hasParking,
      pool: hit.hasPool,
      gym: hit.hasGym,
      ac: hit.hasAC,
      kitchen: hit.hasKitchen,
    },
  };
}

export async function searchListings(
  params: Record<string, string | number | undefined>
): Promise<SearchResponse> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') query.set(k, String(v));
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await apiRequest<any>(`/search?${query}`);

  const hits = data.hits ?? data.listings ?? data.results ?? data.data ?? [];
  const total = data.nbHits ?? data.total ?? hits.length;
  const pages = data.nbPages ?? data.totalPages ?? data.pages ?? Math.ceil(total / (Number(params.limit) || 12));
  const page = data.page ?? (Number(params.page) || 1);

  return {
    listings: hits.map(mapHit),
    total,
    page,
    totalPages: pages,
  };
}

export async function getListing(id: string): Promise<Listing> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await apiRequest<any>(`/listings/${id}`);
  if (data.objectID || data.totalPrice !== undefined) return mapHit(data);
  return {
    ...data,
    price: String(data.price ?? data.totalPrice ?? 0),
  } as Listing;
}
