// ============================================================
// CORE TYPES for Garrison Store Ecommerce
// ============================================================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  parent_id?: string;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  original_price?: number;
  category_id?: string;
  category?: Category;
  images: string[];
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_combo: boolean;
  stock_quantity: number;
  is_active: boolean;
  tags: string[];
  weight_grams?: number;
  created_at: string;
  updated_at: string;
  variationId?: string | null;
  variationName?: string;
  product_variations?: any[];
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
}

export interface Profile {
  id: string;
  full_name?: string;
  phone?: string;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  province: string;
  city: string;
  area?: string;
  building?: string;
  colony?: string;
  full_address?: string;
  label: "HOME" | "OFFICE";
  is_default: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string;
  full_name: string;
  phone: string;
  province: string;
  city: string;
  area?: string;
  building?: string;
  colony?: string;
  full_address?: string;
  delivery_label?: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment_method: string;
  payment_status: "pending" | "collected" | "failed";
  order_status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  notes?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

// Checkout form data
export interface CheckoutFormData {
  full_name: string;
  phone: string;
  province: string;
  city: string;
  area?: string;
  building: string;
  colony?: string;
  full_address?: string;
  delivery_label: "HOME" | "OFFICE";
  promo_code?: string;
  notes?: string;
}

// Filter state
export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?:
    | "newest"
    | "price_asc"
    | "price_desc"
    | "best_sellers"
    | "on_sale";
  search?: string;
}

// Utility types
export type OrderStatus = Order["order_status"];
export type PaymentStatus = Order["payment_status"];
