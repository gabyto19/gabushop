export type Locale = "ka" | "ru" | "en";
export type Currency = "GEL" | "USD";
export type Localized = Record<Locale, string>;

export type SizeType = "shirt" | "pants" | "shoes" | "kidShoes";
export type PetType = "dog" | "cat";
export type PetSize = "S" | "M" | "L";
export type VehicleType = "car" | "moto";

export interface Fitment {
  make: string;
  model: string;
  from: number;
  to: number;
}

export interface Category {
  id: string;
  color: string;
  name: Localized;
}

export interface Product {
  id: number;
  slug: string;
  category: string;
  brand: string;
  price: number; // GEL
  stock: number;
  rating: number;
  reviews: number;
  name: Localized;
  image?: string; // main photo URL (the first of `images`); a placeholder tile is shown without one
  images?: string[]; // all photos in gallery order; older products may have only `image`
  sizes?: { type: SizeType; options: string[] };
  fitment?: Fitment[];
  universal?: boolean;
  pet?: { type: PetType; sizes?: PetSize[] };
}

export interface Vehicle {
  id: string;
  type: VehicleType;
  make: string;
  model: string;
  year: number;
}

export interface Kid {
  id: string;
  name: string;
  shoeSize: string;
}

export interface Pet {
  id: string;
  name: string;
  type: PetType;
  size: PetSize;
}

export interface Profile {
  sizes: { shirt: string; pants: string; shoes: string };
  vehicles: Vehicle[];
  kids: Kid[];
  pets: Pet[];
}

/** Public part of a shopper account. */
export interface Account {
  id: string;
  email: string;
  name: string;
}

/** A shopper as the admin panel sees them. */
export interface Customer extends Account {
  createdAt: string;
  profile: Profile;
}

export interface CartItem {
  slug: string;
  size?: string;
  qty: number;
}

export const ORDER_STATUSES = ["new", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  /** name is a snapshot of the product title at order time */
  items: (CartItem & { price: number; name: string })[];
  total: number; // GEL
  name: string;
  phone: string;
  address: string;
  /** set when the shopper was signed in at checkout */
  userId?: string;
}

/** fits: matches the profile; no: does not match; unknown: profile data missing */
export type FitStatus = "fits" | "no" | "unknown";
