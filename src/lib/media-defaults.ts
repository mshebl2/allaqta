import type { SiteSettings } from "./types";

export interface HeroSlideItem {
  src: string;
  alt: string;
  label: string;
}

export interface WhyUsItem {
  title: string;
  desc: string;
  image: string;
}

export interface ProcessStepItem {
  num: string;
  title: string;
  desc: string;
  image: string;
}

export const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  {
    src: "/images/real-work/work-25.jpg",
    alt: "واجهة BACKSTAGE بحروف بارزة بإضاءة خلفية",
    label: "حروف بارزة بإضاءة خلفية",
  },
  {
    src: "/images/real-work/work-20.jpg",
    alt: "واجهات عريكة الطاهي وروز شوكلت وشيرة التين",
    label: "لوحات مطاعم وحلويات",
  },
  {
    src: "/images/real-work/work-11.jpg",
    alt: "واجهة الدكان والنادي الرياضي بالكلادنج",
    label: "واجهات كلادنج تجارية",
  },
  {
    src: "/images/real-work/work-10.jpg",
    alt: "واجهة مركز تنفس الأمل بحروف مضيئة",
    label: "واجهات مراكز وشركات",
  },
  {
    src: "/images/real-work/work-09.jpg",
    alt: "تسوير مشروع منافع الإنشائي",
    label: "تسوير مشاريع وبنرات",
  },
  {
    src: "/images/real-work/work-23.jpg",
    alt: "واجهة مطعم وكافيه بحروف مضيئة",
    label: "لوحات كافيهات ومطاعم",
  },
  {
    src: "/images/real-work/work-15.jpg",
    alt: "واجهة صيدلية ومركز طبي في جدة",
    label: "لوحات صيدليات وعيادات",
  },
  {
    src: "/images/real-work/work-07.jpg",
    alt: "واجهة تجارية متكاملة بالكلادنج والحروف البارزة",
    label: "تجهيز واجهات متكاملة",
  },
];

export const DEFAULT_WHY_US: WhyUsItem[] = [
  {
    image: "/images/real-work/work-25.jpg",
    title: "جودة الخامات",
    desc: "اختيار الخامات المناسبة لطبيعة الاستخدام ومتطلبات المشروع.",
  },
  {
    image: "/images/real-work/work-10.jpg",
    title: "تصاميم تعكس هويتك",
    desc: "تصاميم مخصصة تتناسب مع شخصية علامتك التجارية.",
  },
  {
    image: "/images/real-work/work-23.jpg",
    title: "دقة التنفيذ والتركيب",
    desc: "الاهتمام بأدق التفاصيل في التصنيع والتركيب والتشطيب.",
  },
  {
    image: "/images/real-work/work-11.jpg",
    title: "حلول إعلانية متكاملة",
    desc: "جميع خدمات اللوحات والواجهات والطباعة في مكان واحد.",
  },
  {
    image: "/images/real-work/work-20.jpg",
    title: "خيارات تناسب ميزانيتك",
    desc: "خيارات متعددة من الخامات والتصاميم وفقًا لاحتياجات مشروعك.",
  },
  {
    image: "/images/real-work/work-07.jpg",
    title: "تواصل مباشر",
    desc: "مناقشة تفاصيل المشروع ومساعدتك في اختيار الحل المناسب.",
  },
];

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
  {
    num: "01",
    title: "استلام التفاصيل والمعاينة",
    desc: "مناقشة احتياجات المشروع والمقاسات والخامات المناسبة.",
    image: "/images/process-1.jpg",
  },
  {
    num: "02",
    title: "التصميم والموافقة",
    desc: "إعداد تصور التصميم المناسب لهوية نشاطك التجاري.",
    image: "/images/process-2.jpg",
  },
  {
    num: "03",
    title: "التصنيع والتجهيز",
    desc: "تنفيذ اللوحة أو الواجهة بدقة وجودة في التشطيب.",
    image: "/images/real-work/work-23.jpg",
  },
  {
    num: "04",
    title: "التركيب والتسليم",
    desc: "تركيب احترافي في الموقع وتسليم المشروع بأفضل صورة.",
    image: "/images/real-work/work-07.jpg",
  },
];

export const DEFAULT_MEDIA_SETTINGS: Record<string, string> = {
  site_logo_url: "/images/logo.png",
  services_cta_image_url: "/images/real-work/work-17.jpg",
  about_image_1_url: "/images/real-work/work-24.jpg",
  about_image_2_url: "/images/real-work/work-23.jpg",
  about_badge_1_url: "/images/real-work/work-23.jpg",
  about_badge_2_url: "/images/real-work/work-07.jpg",
  about_badge_3_url: "/images/real-work/work-21.jpg",
  cta_banner_image_url: "/images/real-work/work-25.jpg",
  service_detail_banner_url: "/images/real-work/work-23.jpg",
  hero_slides_json: JSON.stringify(DEFAULT_HERO_SLIDES),
  why_us_images_json: JSON.stringify(DEFAULT_WHY_US),
  process_images_json: JSON.stringify(DEFAULT_PROCESS_STEPS),
};

export function parseHeroSlides(settings: SiteSettings): HeroSlideItem[] {
  try {
    if (settings.hero_slides_json) {
      const parsed = JSON.parse(settings.hero_slides_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((x) => x && typeof x.src === "string" && x.src.trim());
      }
    }
  } catch {
    // ignore malformed json
  }
  return DEFAULT_HERO_SLIDES;
}

export function parseWhyUsItems(settings: SiteSettings): WhyUsItem[] {
  try {
    if (settings.why_us_images_json) {
      const parsed = JSON.parse(settings.why_us_images_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_WHY_US;
}

export function parseProcessSteps(settings: SiteSettings): ProcessStepItem[] {
  try {
    if (settings.process_images_json) {
      const parsed = JSON.parse(settings.process_images_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_PROCESS_STEPS;
}
