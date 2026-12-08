export interface SiteSettings {
  company_name: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  maps_url: string;
  maps_embed_url: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_description: string;
  about_title: string;
  about_p1: string;
  about_p2: string;
  about_p3: string;
  show_testimonials: string;
  footer_description: string;
  footer_copyright: string;
  site_logo_url?: string;
  services_cta_image_url?: string;
  about_image_1_url?: string;
  about_image_2_url?: string;
  about_badge_1_url?: string;
  about_badge_2_url?: string;
  about_badge_3_url?: string;
  cta_banner_image_url?: string;
  service_detail_banner_url?: string;
  hero_slides_json?: string;
  why_us_images_json?: string;
  process_images_json?: string;
}

export interface ServiceVariation {
  title: string;
  desc: string;
  icon?: string;
}

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  short_desc: string;
  mega_subtitle: string;
  hero_title: string;
  hero_desc: string;
  icon: string;
  image_url: string;
  variations: ServiceVariation[];
  tags: string[];
  benefits: string[];
  faqs: ServiceFaq[];
  sort_order: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  category_label: string;
  summary: string;
  description: string;
  materials: string;
  lighting: string;
  location: string;
  image_url: string;
  gallery: string[];
  col_span: string;
  is_featured: number;
  is_demo: number;
  sort_order: number;
  created_at: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image_url: string;
  is_published: number;
  created_at: string;
  updated_at: string;
}

export interface QuoteRequest {
  id: number;
  full_name: string;
  company_name: string;
  phone: string;
  email: string;
  service_type: string;
  business_type: string;
  location: string;
  dimensions: string;
  budget: string;
  details: string;
  site_photos: string[];
  design_files: string[];
  source: string;
  status: "new" | "contacted" | "quoted" | "in_progress" | "completed" | "archived";
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  subject?: string;
  preferred_contact?: string;
  district?: string;
  attachment_url?: string;
  message: string;
  status: "unread" | "read" | "replied";
  admin_notes: string;
  created_at: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_active: number;
  created_at: string;
}

export interface TestimonialItem {
  id: number;
  client_name: string;
  business_name: string;
  rating: number;
  content: string;
  source: string;
  is_published: number;
  created_at: string;
}

export interface IndustryItem {
  id: number;
  name: string;
  icon: string;
  image_url: string;
  description: string;
  sort_order: number;
  is_active: number;
}

export interface AdminUser {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: string;
}
