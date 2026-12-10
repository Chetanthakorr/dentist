import chair from "@/assets/img/clinic-chair.jpg";
import detail from "@/assets/img/clinic-detail.jpg";
import wide from "@/assets/img/clinic-wide.jpg";
import sImplants from "@/assets/img/story-implants.jpg";
import sVeneers from "@/assets/img/story-veneers.jpg";
import sWhitening from "@/assets/img/story-whitening.jpg";
import sAligners from "@/assets/img/story-aligners.jpg";

export const clinic = {
  name: "The Smile World",
  tagline: "Advanced Dental Care",
  leadDentist: "Dr. Jubin Patel",
  brandMessage: "Advanced Dentistry. Personalized Care. Confident Smiles.",
  website: "https://www.thesmileworld.in/",
  phone: "+91 96383 66688",
  phoneHref: "tel:+919638366688",
  email: "atthesmileworld@gmail.com",
  address: "304, Silver Radiance One, Near Zydus Hospital, Thaltej–Hebatpur Road, Hebatpur, Ahmedabad – 380059.",
  shortAddress: "304, Silver Radiance One, Near Zydus Hospital, Thaltej, Ahmedabad – 380059.",
  mapHref:
    "https://www.google.com/maps/search/?api=1&query=The+Smile+World+Advanced+Dental+Care+Silver+Radiance+One+Hebatpur+Ahmedabad",
  hours: [
    { d: "Monday – Saturday", t: "9:30 AM – 8:30 PM" },
    { d: "Sunday", t: "Prior Appointment Only" },
  ],
};

export const images = { chair, detail, wide };

export type NavItem = {
  id: string;
  label: string;
  dropdown?: { id: string; label: string; serviceId?: ServiceId }[];
};

export const nav: NavItem[] = [
  { id: "top", label: "Home" },
  {
    id: "about",
    label: "About Us",
    dropdown: [
      { id: "about", label: "About The Smile World" },
      { id: "team", label: "Dr. Jubin Patel" },
    ],
  },
  {
    id: "services",
    label: "Treatments",
    dropdown: [
      { id: "services", label: "Smile Designing", serviceId: "smile" },
      { id: "services", label: "Dental Implants", serviceId: "implants" },
      { id: "services", label: "Full Mouth Rehabilitation", serviceId: "rehab" },
      { id: "services", label: "Crowns, Bridges & Veneers", serviceId: "crowns" },
      { id: "services", label: "Braces & Clear Aligners", serviceId: "aligners" },
      { id: "services", label: "Root Canal Treatment", serviceId: "rct" },
      { id: "services", label: "Teeth Whitening", serviceId: "whitening" },
      { id: "services", label: "General Dentistry", serviceId: "general" },
    ],
  },
  { id: "technology", label: "Technology" },
  { id: "estimate", label: "Estimate" },
  { id: "stories", label: "Smile Gallery" },
  { id: "appointment", label: "Contact" },
];

export const stats = [
  { value: 8, suffix: "+", label: "Dental Treatment Categories" },
  { value: 360, suffix: "°", label: "Comprehensive Dental Care" },
  { value: 6, suffix: " Days", label: "Open Every Week" },
  { value: 1, suffix: " Goal", label: "Your Healthy Smile" },
];

export const aboutHighlights = [
  "Personalized Dental Treatment Plans",
  "Advanced Dental Technology",
  "Compassionate, Patient-Centered Care",
  "Commitment to Long-Term Oral Health",
];

export type ServiceId =
  | "smile"
  | "implants"
  | "rehab"
  | "crowns"
  | "aligners"
  | "rct"
  | "whitening"
  | "general";

export const services: {
  id: ServiceId;
  title: string;
  short: string;
  long: string;
  category: string;
  detail: string;
  calc?: string;
  bookAs: string;
}[] = [
  {
    id: "smile",
    title: "Smile Designing",
    short: "Enhance the shape, color, and appearance of your smile with personalized cosmetic dental treatments.",
    long: "Personalized cosmetic dentistry crafted around your facial harmony, tooth proportions, and shade goals—helping you achieve a confident, natural-looking smile.",
    category: "Cosmetic Dentistry",
    detail: "Cosmetic Contouring · Shade Harmony · Custom Smile Plan",
    calc: "veneers",
    bookAs: "Smile Designing",
  },
  {
    id: "implants",
    title: "Dental Implants",
    short: "Replace missing teeth with stable, natural-looking dental restorations designed to restore function and confidence.",
    long: "Long-lasting tooth replacement designed for stability, comfortable chewing, and a natural appearance that blends seamlessly with your surrounding teeth.",
    category: "Implant Dentistry",
    detail: "Single Tooth · Multiple Teeth · Implant Restorations",
    calc: "implants",
    bookAs: "Dental Implants",
  },
  {
    id: "rehab",
    title: "Full Mouth Rehabilitation",
    short: "Restore the health, function, and appearance of your entire smile with comprehensive dental rehabilitation.",
    long: "A thoughtfully sequenced, comprehensive treatment plan addressing bite balance, worn or missing teeth, and long-term oral health across the entire mouth.",
    category: "Restorative Care",
    detail: "Bite Balance · Restorative Planning · Functional Rebuild",
    bookAs: "Full Mouth Rehabilitation",
  },
  {
    id: "crowns",
    title: "Crowns, Bridges & Veneers",
    short: "Restore damaged or missing teeth and enhance your smile with customized dental restorations.",
    long: "Custom-crafted ceramic and aesthetic restorations designed to protect weakened teeth, bridge gaps, and refine the shape and shade of your smile.",
    category: "Prosthodontics",
    detail: "Dental Crowns · Bridges · Custom Veneers",
    calc: "crowns",
    bookAs: "Crowns, Bridges & Veneers",
  },
  {
    id: "aligners",
    title: "Braces & Clear Aligners",
    short: "Achieve a straighter, healthier smile with personalized orthodontic treatment options.",
    long: "Tailored orthodontic alignment options—including traditional braces and discreet removable clear aligners—chosen around your dental condition and lifestyle.",
    category: "Orthodontics",
    detail: "Traditional Braces · Clear Aligners · Bite Alignment",
    calc: "aligners",
    bookAs: "Braces & Clear Aligners",
  },
  {
    id: "rct",
    title: "Root Canal Treatment",
    short: "Relieve dental pain, treat infection, and preserve your natural teeth with precise root canal therapy.",
    long: "Modern root canal therapy performed with appropriate anesthesia to keep you comfortable while treating infection and preserving your natural tooth.",
    category: "Endodontics",
    detail: "Pain Relief · Infection Control · Natural Tooth Preservation",
    bookAs: "Root Canal Treatment",
  },
  {
    id: "whitening",
    title: "Teeth Whitening",
    short: "Brighten your smile with professional whitening treatments tailored to your dental needs.",
    long: "Safe, dentist-guided whitening care designed to lift surface stains and brighten your natural smile while prioritizing tooth comfort.",
    category: "Cosmetic Care",
    detail: "Shade Assessment · Tailored Whitening · Enamel Care",
    calc: "whitening",
    bookAs: "Teeth Whitening",
  },
  {
    id: "general",
    title: "General Dentistry",
    short: "Maintain healthy teeth and gums with comprehensive preventive and restorative dental care.",
    long: "Routine dental check-ups, thorough oral examinations, preventive guidance, and everyday restorative care to keep teeth and gums healthy long-term.",
    category: "Preventive Care",
    detail: "Routine Check-Ups · Gum Care · Preventive Guidance",
    bookAs: "General Dentistry",
  },
];

export const dentist = {
  eyebrow: "Meet Your Dental Expert",
  name: "Dr. Jubin Patel",
  role: "Lead Dentist · The Smile World",
  subheading: "Creating Confident Smiles with Expertise & Compassion",
  bio1: "Dr. Jubin Patel leads The Smile World with a commitment to delivering personalized, comprehensive dental care. With a focus on prosthodontics, dental implants, smile designing, and restorative dentistry, his approach combines modern dental techniques with careful attention to each patient's individual needs.",
  bio2: "He believes that exceptional dentistry goes beyond treating teeth—it's about restoring confidence, improving oral health, and building lasting relationships through trust and compassionate care.",
  focusAreas: [
    "Prosthodontics",
    "Implant Dentistry",
    "Cosmetic Dentistry",
    "Smile Designing",
    "Full Mouth Rehabilitation",
  ],
};

export const clinicPillars = [
  {
    title: "Clinical Expertise",
    tag: "01",
    bio: "Comprehensive dental care led by Dr. Jubin Patel with a focus on precision and quality.",
  },
  {
    title: "Advanced Technology",
    tag: "02",
    bio: "Modern diagnostic equipment and dental technology for accurate assessment and treatment planning.",
  },
  {
    title: "Personalized Treatment",
    tag: "03",
    bio: "Dental solutions tailored to your individual oral health needs, lifestyle, and smile goals.",
  },
  {
    title: "Comfortable Experience",
    tag: "04",
    bio: "A welcoming environment designed to help you feel relaxed and supported throughout your visit.",
  },
  {
    title: "Transparent Communication",
    tag: "05",
    bio: "Clear explanations of your treatment options, procedures, and recommended care.",
  },
  {
    title: "Continued Patient Support",
    tag: "06",
    bio: "Personalized aftercare guidance and follow-up support for long-term oral health.",
  },
];

export const technologyHighlights = [
  {
    id: "xray",
    model: "tooth" as const,
    title: "Digital X-Rays",
    text: "High-clarity digital radiographs that support accurate diagnosis and treatment planning while keeping appointments comfortable and efficient.",
  },
  {
    id: "camera",
    model: "arch" as const,
    title: "Intraoral Cameras",
    text: "Clear, magnified intraoral visuals that allow you to see your dental condition alongside your dentist for transparent, informed decisions.",
  },
  {
    id: "diagnostic",
    model: "implant" as const,
    title: "Modern Diagnostic Equipment",
    text: "Modern diagnostic equipment designed to evaluate tooth health, restorative needs, and bite alignment with greater clarity and accuracy.",
  },
  {
    id: "planning",
    model: "arch" as const,
    title: "Personalized Treatment Planning",
    text: "Every diagnostic finding informs a customized, step-by-step care plan tailored to your oral health, comfort, and smile goals.",
  },
];

/* ------------------------------ calculator ------------------------------- */
export type Treatment = {
  id: string;
  name: string;
  scope: "teeth" | "arch";
  min: number;
  max: number;
  visits: [number, number];
  weeks: [number, number];
  phases: { label: string; weight: number }[];
  note: string;
  bookAs: string;
};

export const treatments: Treatment[] = [
  {
    id: "implants",
    name: "Dental Implants",
    scope: "teeth",
    min: 28000,
    max: 65000,
    visits: [3, 5],
    weeks: [12, 26],
    phases: [
      { label: "Consultation & diagnostics", weight: 0.14 },
      { label: "Implant placement", weight: 0.2 },
      { label: "Healing", weight: 0.9 },
      { label: "Crown & finish", weight: 0.3 },
    ],
    note: "Indicative range per tooth · final treatment plan confirmed after clinical examination.",
    bookAs: "Dental Implants",
  },
  {
    id: "veneers",
    name: "Smile Designing",
    scope: "teeth",
    min: 9000,
    max: 22000,
    visits: [2, 3],
    weeks: [2, 4],
    phases: [
      { label: "Smile assessment", weight: 0.5 },
      { label: "Preparation", weight: 0.45 },
      { label: "Fitting", weight: 0.7 },
      { label: "Final polish", weight: 0.3 },
    ],
    note: "Indicative range per tooth · customized to your smile goals and oral health.",
    bookAs: "Smile Designing",
  },
  {
    id: "crowns",
    name: "Crowns, Bridges & Veneers",
    scope: "teeth",
    min: 5000,
    max: 15000,
    visits: [2, 2],
    weeks: [1, 2],
    phases: [
      { label: "Assessment", weight: 0.4 },
      { label: "Preparation", weight: 0.5 },
      { label: "Fabrication", weight: 0.8 },
      { label: "Fitting", weight: 0.35 },
    ],
    note: "Indicative range per tooth · shade-matched restorations tailored to your bite.",
    bookAs: "Crowns, Bridges & Veneers",
  },
  {
    id: "aligners",
    name: "Braces & Clear Aligners",
    scope: "arch",
    min: 55000,
    max: 120000,
    visits: [6, 12],
    weeks: [26, 72],
    phases: [
      { label: "Assessment & plan", weight: 0.12 },
      { label: "Active alignment", weight: 0.95 },
      { label: "Refinement", weight: 0.35 },
      { label: "Retention", weight: 0.3 },
    ],
    note: "Indicative range per arch · customized orthodontic care after clinical evaluation.",
    bookAs: "Braces & Clear Aligners",
  },
  {
    id: "whitening",
    name: "Teeth Whitening",
    scope: "arch",
    min: 4000,
    max: 8000,
    visits: [1, 2],
    weeks: [0.5, 2],
    phases: [
      { label: "Shade check", weight: 0.25 },
      { label: "Clean & protect", weight: 0.3 },
      { label: "Whitening", weight: 0.55 },
      { label: "Aftercare", weight: 0.2 },
    ],
    note: "Indicative range per arch · tailored to your enamel sensitivity and shade goals.",
    bookAs: "Teeth Whitening",
  },
];

export const addons = [
  { id: "xray", label: "Digital diagnostic assessment", min: 2000, max: 3500 },
  { id: "comfort", label: "Extended comfort care", min: 6000, max: 12000 },
  { id: "polish", label: "Whitening finish", min: 4000, max: 6000, not: "whitening" },
];

/* ----------------------------- smile gallery ----------------------------- */
export const galleryCases = [
  {
    id: "smile-designing",
    category: "Smile Designing",
    img: sVeneers,
    alt: "Natural smile enhancement representing personalized smile designing care",
    title: "Personalized Smile Designing",
    summary:
      "Thoughtfully planned cosmetic dental care designed to enhance tooth shape, shade, and facial harmony while keeping your smile natural.",
    highlights: "Shape · Color · Natural Proportions",
    pos: "center",
  },
  {
    id: "dental-implants",
    category: "Dental Implants",
    img: sImplants,
    alt: "Confident natural smile representing restorative dental implant care",
    title: "Stable Dental Implants",
    summary:
      "Designed to replace missing teeth with stable, natural-looking restorations that support comfortable chewing and everyday confidence.",
    highlights: "Function · Stability · Natural Aesthetics",
    pos: "center",
  },
  {
    id: "teeth-whitening",
    category: "Teeth Whitening",
    img: sWhitening,
    alt: "Bright natural smile representing professional teeth whitening care",
    title: "Professional Teeth Whitening",
    summary:
      "Tailored whitening treatments guided by Dr. Jubin Patel to gently lift discoloration and refresh your natural enamel shade.",
    highlights: "Tailored Shade · Comfort-Focused",
    pos: "center",
  },
  {
    id: "full-mouth-rehab",
    category: "Full Mouth Rehabilitation",
    img: wide,
    alt: "Modern dental treatment room at The Smile World in Thaltej, Ahmedabad",
    title: "Full Mouth Rehabilitation",
    summary:
      "Comprehensive restorative care that rebuilds bite comfort, oral health, and smile aesthetics through a coordinated treatment plan.",
    highlights: "Bite Harmony · Comprehensive Care",
    pos: "center",
  },
  {
    id: "crowns-veneers",
    category: "Crowns & Veneers",
    img: chair,
    alt: "Dental treatment suite equipped for customized crowns and veneers",
    title: "Crowns, Bridges & Veneers",
    summary:
      "Customized restorations crafted to strengthen damaged teeth, replace missing spaces, and blend naturally with neighboring teeth.",
    highlights: "Custom Fit · Natural Translucency",
    pos: "center",
  },
  {
    id: "orthodontics",
    category: "Orthodontics",
    img: sAligners,
    alt: "Aligned natural smile representing braces and clear aligner care",
    title: "Braces & Clear Aligners",
    summary:
      "Personalized orthodontic care—offering both braces and clear aligners—to align teeth comfortably and support long-term gum and bite health.",
    highlights: "Braces · Clear Aligners · Bite Alignment",
    pos: "center",
  },
];

export const bookingTreatments = [
  "Smile Designing",
  "Dental Implants",
  "Full Mouth Rehabilitation",
  "Crowns, Bridges & Veneers",
  "Braces & Clear Aligners",
  "Root Canal Treatment",
  "Teeth Whitening",
  "General Dentistry",
];
