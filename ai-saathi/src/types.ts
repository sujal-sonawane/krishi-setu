export type Language = "marathi" | "english" | "hindi";

export type ViewTab =
  | "chat"
  | "crops"
  | "weather"
  | "schemes"
  | "marketplace"
  | "mandi"
  | "calendar"
  | "settings"
  | "help";

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  imageData?: string;
  cropContext?: string;
  status?: "pending" | "sending" | "sent" | "failed";
  originalQuery?: string;
  originalImage?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  timeLabel: string; // "Today", "Yesterday", "Previous 7 Days"
  messages: ChatMessage[];
  cropContext?: string;
}

export interface CropItem {
  id: string;
  name: string;
  season: "Kharif" | "Rabi" | "Zaid";
  location: string;
  plantedDate: string;
  estimatedHarvest: string;
  status: "Healthy" | "Attention Needed" | "Harvesting Soon";
  iconName: string;
  colorClass?: string;
}

export interface FarmerSchemeProfile {
  landholdingHa: "small" | "medium" | "large"; // small: < 2ha, medium: 2-5ha, large: > 5ha
  category: "owner" | "tenant" | "fpo";
  primaryCrop: "all" | "grains" | "horticulture" | "commercial";
}

export interface SchemeItem {
  id: string;
  title: string;
  category: "Direct Benefit" | "Risk Protection" | "Subsidy" | "Infrastructure" | "Credit";
  description: string;
  fullDetails?: string;
  eligibility?: string[];
  benefits?: string;
  icon: string;
  bgClass: string;
  iconBg: string;
  iconColor: string;
  requiredDocuments?: string[];
  maxLandholdingHa?: "small" | "medium" | "all";
  targetFarmerCategory?: ("owner" | "tenant" | "fpo")[];
  targetCropCategories?: ("all" | "grains" | "horticulture" | "commercial")[];
}



export interface MarketplaceProduct {
  id: string;
  name: string;
  category: string;
  sellerName: string;
  location: string;
  quantity: string;
  price: string;
  unit: string;
  image?: string;
  description?: string;
}

export interface WeatherInfo {
  district: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  rainProbability: number;
  advisory: string;
}

export interface MandiPrice {
  id: string;
  cropName: string;
  marketName: string;
  district: string;
  minPrice: string;
  maxPrice: string;
  avgPrice: string;
  lastUpdated: string;
  trend?: "up" | "down" | "stable";
}
