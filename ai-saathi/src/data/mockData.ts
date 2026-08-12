import { CropItem, ChatThread, SchemeItem, WeatherInfo, MarketplaceProduct, MandiPrice } from "../types";
export const initialCrops: CropItem[] = [
  {
    id: "crop-1",
    name: "Soybean",
    season: "Kharif",
    location: "Pune",
    plantedDate: "15 Jun 2023",
    estimatedHarvest: "Oct 2023",
    status: "Attention Needed",
    iconName: "agriculture",
    colorClass: "#D9A441",
  },
  {
    id: "crop-2",
    name: "Cotton",
    season: "Kharif",
    location: "Pune",
    plantedDate: "20 May 2023",
    estimatedHarvest: "Nov 2023",
    status: "Healthy",
    iconName: "eco",
    colorClass: "#486730",
  },
  {
    id: "crop-3",
    name: "Wheat",
    season: "Rabi",
    location: "Pune",
    plantedDate: "10 Nov 2023",
    estimatedHarvest: "Mar 2024",
    status: "Healthy",
    iconName: "grass",
    colorClass: "#2f5d3a",
  },
];

export const initialThreads: ChatThread[] = [
  {
    id: "thread-1",
    title: "Soybean leaves turning yellow",
    timeLabel: "Today",
    cropContext: "Soybean",
    messages: [
      {
        id: "m1",
        sender: "user",
        text: "माझ्या सोयाबीनच्या पिकाची पाने पिवळी पडत आहेत. मी पुणे जिल्ह्यात आहे. कालपासून पाऊस पडत आहे. काय करावे?",
        timestamp: "10:42 AM",
        cropContext: "Soybean",
      },
      {
        id: "m2",
        sender: "ai",
        text: "चला, आधी काही गोष्टी तपासूया.\n\n1. शेतात पाणी साचले आहे का?\n2. पानांच्या खाली कीड दिसत आहे का?\n3. पानांचा रंग संपूर्ण शेतात बदलला आहे का?\n\nपावसानंतर पाणी साचल्यामुळेही पाने पिवळी पडू शकतात. खात्रीने कारण सांगण्यासाठी अजून माहिती आवश्यक आहे. समस्या वाढत असल्यास स्थानिक कृषी तज्ज्ञांचा सल्ला घ्या.",
        timestamp: "10:43 AM",
        cropContext: "Soybean",
      },
    ],
  },
  {
    id: "thread-2",
    title: "Rain forecast for my farm",
    timeLabel: "Yesterday",
    cropContext: "Weather",
    messages: [
      {
        id: "m3",
        sender: "user",
        text: "What is the rain forecast for Pune district for the next 3 days?",
        timestamp: "Yesterday, 4:15 PM",
      },
      {
        id: "m4",
        sender: "ai",
        text: "Heavy rain is expected in Pune district over the next 24 to 48 hours with around 88% humidity. Avoid applying pesticides or liquid fertilizers during this spell.",
        timestamp: "Yesterday, 4:16 PM",
      },
    ],
  },
  {
    id: "thread-3",
    title: "Urea application timing",
    timeLabel: "Previous 7 Days",
    cropContext: "Wheat",
    messages: [
      {
        id: "m5",
        sender: "user",
        text: "When should I apply top dressing Urea for wheat crop in Rabi season?",
        timestamp: "3 Aug, 11:20 AM",
      },
      {
        id: "m6",
        sender: "ai",
        text: "Top dressing of Urea in wheat should be done at Crown Root Initiation (CRI) stage (20-25 days after sowing) followed by immediate light irrigation.",
        timestamp: "3 Aug, 11:21 AM",
      },
    ],
  },
];

export const initialSchemes: SchemeItem[] = [
  {
    id: "scheme-1",
    title: "PM-KISAN",
    category: "Direct Benefit",
    description: "Income support of ₹6,000 per year for all landholding farmer families, paid in three equal installments.",
    fullDetails: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Sector scheme with 100% funding from Government of India. It provides direct income support of ₹6,000 per year in 3 equal installments of ₹2,000 every 4 months directly into the bank accounts of farmer families.",
    eligibility: [
      "All landholding farmer families with cultivable landholding in their names",
      "Valid Aadhaar card linked with active bank account",
      "e-KYC verification completed on PM-KISAN portal",
    ],
    benefits: "Direct cash transfer of ₹6,000/year via DBT",
    icon: "currency_rupee",
    bgClass: "bg-surface-container-lowest",
    iconBg: "bg-primary-container",
    iconColor: "text-on-primary-container",
    requiredDocuments: [
      "7/12 Land Extract Document",
      "Aadhaar Card linked to Mobile",
      "Bank Passbook with IFSC Code",
      "e-KYC Verification Certificate"
    ],
    maxLandholdingHa: "all",
    targetFarmerCategory: ["owner"],
    targetCropCategories: ["all"]
  },
  {
    id: "scheme-2",
    title: "Crop Insurance (PMFBY)",
    category: "Risk Protection",
    description: "Pradhan Mantri Fasal Bima Yojana (PMFBY). Comprehensive insurance cover against failure of the crop.",
    fullDetails: "PMFBY provides financial support to farmers suffering crop loss/damage arising out of non-preventable natural risks, encouraging farmers to adopt innovative agricultural practices.",
    eligibility: [
      "All farmers growing notified crops in notified areas",
      "Sharecroppers and tenant farmers eligible",
      "Low premium rate: 2% for Kharif, 1.5% for Rabi crops",
    ],
    benefits: "Comprehensive coverage from pre-sowing to post-harvest losses",
    icon: "local_florist",
    bgClass: "bg-surface-container-lowest",
    iconBg: "bg-secondary-container",
    iconColor: "text-on-secondary-container",
    requiredDocuments: [
      "Crop Sowing Certificate (Pahani/7-12)",
      "Aadhaar Card",
      "Bank Account Details",
      "Land Possession Letter or Lease Agreement"
    ],
    maxLandholdingHa: "all",
    targetFarmerCategory: ["owner", "tenant"],
    targetCropCategories: ["all", "grains", "commercial"]
  },
  {
    id: "scheme-3",
    title: "Equipment Support (SMAM)",
    category: "Subsidy",
    description: "Sub Mission on Agricultural Mechanization (SMAM). Financial assistance for purchasing modern farming machinery.",
    fullDetails: "SMAM aims to increase the reach of farm mechanization to small and marginal farmers and to regions where availability of farm power is low, offering up to 40%-50% subsidy on tractors, rotavators, and harvesters.",
    eligibility: [
      "Small and marginal farmers",
      "Registered farmer producer organizations (FPOs)",
      "Custom Hiring Center entrepreneurs",
    ],
    benefits: "40% to 50% capital subsidy on farm machinery",
    icon: "agriculture",
    bgClass: "bg-surface-container-lowest",
    iconBg: "bg-surface-tint",
    iconColor: "text-on-primary",
    requiredDocuments: [
      "Land Ownership Certificate / 7-12 Extract",
      "Aadhaar & PAN Card",
      "Caste/Category Certificate (if applicable)",
      "Proforma Quotation from Authorized Dealer"
    ],
    maxLandholdingHa: "small",
    targetFarmerCategory: ["owner", "fpo"],
    targetCropCategories: ["all"]
  },
  {
    id: "scheme-4",
    title: "Irrigation Support (PMKSY)",
    category: "Infrastructure",
    description: "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY). Focus on 'Har Khet ko Pani' and improving water use efficiency.",
    fullDetails: "PMKSY has been formulated with the vision of extending coverage of irrigation 'Har Khet ko Pani' and improving water use efficiency 'More Crop Per Drop' through drip and sprinkler systems.",
    eligibility: [
      "Farmers owning agricultural land with available water source",
      "Group of farmers, Self Help Groups, and Cooperatives",
    ],
    benefits: "Up to 55% subsidy for drip and sprinkler irrigation installations",
    icon: "water_drop",
    bgClass: "bg-surface-container-lowest",
    iconBg: "bg-[#89CFF0]",
    iconColor: "text-[#005A9C]",
    requiredDocuments: [
      "7/12 & 8A Land Record Extract",
      "Water Source Availability Certificate/Proof",
      "Aadhaar Card",
      "Soil & Water Test Report"
    ],
    maxLandholdingHa: "medium",
    targetFarmerCategory: ["owner", "fpo"],
    targetCropCategories: ["horticulture", "commercial"]
  },
  {
    id: "scheme-5",
    title: "Kisan Credit Card (KCC)",
    category: "Credit",
    description: "Low-interest institutional credit for crop cultivation, post-harvest expenses, and farm maintenance.",
    fullDetails: "KCC scheme aims at providing adequate and timely credit support from the banking system under a single window with flexible and simplified procedure to the farmers for their cultivation and other needs.",
    eligibility: [
      "All farmers - individuals / joint borrowers who are owner cultivators",
      "Tenant farmers, oral lessees & share croppers",
      "Animal husbandry and fisheries farmers",
    ],
    benefits: "Concessional interest rate of 4% per annum upon prompt repayment for loans up to ₹3 Lakh",
    icon: "credit_card",
    bgClass: "bg-surface-container-lowest",
    iconBg: "bg-tertiary-fixed-dim",
    iconColor: "text-on-tertiary-fixed",
    requiredDocuments: [
      "Application Form filled with Land Details",
      "7/12 Extract or Crop Sowing Evidence",
      "Aadhaar Card & Passport Photo",
      "No Dues Certificate from Local Co-operative Bank"
    ],
    maxLandholdingHa: "all",
    targetFarmerCategory: ["owner", "tenant"],
    targetCropCategories: ["all"]
  },
];

export const mockMarketplaceProducts: MarketplaceProduct[] = [
  {
    id: "prod-1",
    name: "Soybean Seeds (JS-335)",
    category: "Seeds",
    sellerName: "Ramesh Patil",
    location: "Baramati, Pune",
    quantity: "50 kg",
    price: "₹3,200",
    unit: "Quintal",
    description: "High quality JS-335 variety seeds from last year's harvest."
  },
  {
    id: "prod-2",
    name: "Organic Tomatoes",
    category: "Vegetables",
    sellerName: "Sunita Deshmukh",
    location: "Shirur, Pune",
    quantity: "200 kg",
    price: "₹1,500",
    unit: "Quintal",
    description: "Freshly harvested organic tomatoes without chemical sprays."
  },
  {
    id: "prod-3",
    name: "Jowar (Rabi)",
    category: "Grains",
    sellerName: "Anil More",
    location: "Indapur, Pune",
    quantity: "15 Quintals",
    price: "₹2,400",
    unit: "Quintal",
    description: "Premium quality Maldandi jowar."
  },
  {
    id: "prod-4",
    name: "Neem Cake",
    category: "Fertilizers",
    sellerName: "Kisan Agro Center",
    location: "Pune",
    quantity: "20 bags",
    price: "₹450",
    unit: "25 kg Bag",
    description: "Organic Neem Cake. Mix well in soil during field preparation to protect roots from nematodes."
  },
  {
    id: "prod-5",
    name: "Urea (46% N)",
    category: "Fertilizers",
    sellerName: "Govt Subsidized Shop",
    location: "Baramati",
    quantity: "100 bags",
    price: "₹266",
    unit: "45 kg Bag",
    description: "Chemical Urea. Use strictly according to soil test recommendations. Apply as top dressing."
  },
  {
    id: "prod-6",
    name: "Azotobacter",
    category: "Fertilizers",
    sellerName: "Agri Bio Solutions",
    location: "Shirur",
    quantity: "50 bottles",
    price: "₹180",
    unit: "1 Liter",
    description: "Bio-fertilizer. Mix 10ml in 1 liter of water for seed treatment before sowing."
  }
];

export const initialWeather: WeatherInfo = {
  district: "Pune",
  temperature: 24,
  condition: "Heavy Rain Expected",
  humidity: 88,
  windSpeed: 18,
  rainProbability: 90,
  advisory: "Heavy rainfall predicted over the next 24 hours. Ensure drainage channels are clear and postpone chemical spraying.",
};

export const mockMandiPrices: MandiPrice[] = [
  {
    id: "mandi-1",
    cropName: "Soybean",
    marketName: "Pune APMC",
    district: "Pune",
    minPrice: "₹4,200",
    maxPrice: "₹4,800",
    avgPrice: "₹4,600",
    lastUpdated: "Today, 10:00 AM",
    trend: "up"
  },
  {
    id: "mandi-2",
    cropName: "Cotton",
    marketName: "Baramati APMC",
    district: "Pune",
    minPrice: "₹7,000",
    maxPrice: "₹7,500",
    avgPrice: "₹7,200",
    lastUpdated: "Today, 09:30 AM",
    trend: "stable"
  },
  {
    id: "mandi-3",
    cropName: "Wheat",
    marketName: "Indapur APMC",
    district: "Pune",
    minPrice: "₹2,100",
    maxPrice: "₹2,400",
    avgPrice: "₹2,250",
    lastUpdated: "Yesterday, 04:00 PM",
    trend: "down"
  },
  {
    id: "mandi-4",
    cropName: "Tomato",
    marketName: "Narayanpur",
    district: "Pune",
    minPrice: "₹1,500",
    maxPrice: "₹2,000",
    avgPrice: "₹1,800",
    lastUpdated: "Today, 08:15 AM",
    trend: "up"
  }
];

