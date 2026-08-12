import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌾 Seeding Krishi Setu database...\n');

  // Clean old data to allow idempotent re-seeding
  await prisma.marketplaceProduct.deleteMany();
  await prisma.mandiPrice.deleteMany();
  await prisma.scheme.deleteMany();

  // =====================================================
  // DEMO USERS FOR MARKETPLACE
  // =====================================================
  console.log('👤 Seeding demo users...');
  const demoUser = await prisma.user.upsert({
    where: { mobileNumber: '9876543210' },
    update: {},
    create: {
      name: 'Ramesh Patil',
      mobileNumber: '9876543210',
      passwordHash: '$2a$10$dummyHashForDemoUser1234567890',
      district: 'Pune',
      state: 'Maharashtra',
      preferredWebsiteLanguage: 'english',
      preferredAiLanguage: 'english',
    },
  });

  const demoUser2 = await prisma.user.upsert({
    where: { mobileNumber: '9876543211' },
    update: {},
    create: {
      name: 'Sunita Deshmukh',
      mobileNumber: '9876543211',
      passwordHash: '$2a$10$dummyHashForDemoUser1234567890',
      district: 'Pune',
      state: 'Maharashtra',
      preferredWebsiteLanguage: 'english',
      preferredAiLanguage: 'english',
    },
  });

  // =====================================================
  // MARKETPLACE PRODUCTS
  // =====================================================
  console.log('🛒 Seeding marketplace products...');
  const marketplaceProducts = [
    {
      sellerId: demoUser.id,
      name: "Soybean Seeds (JS-335)",
      category: "Seeds",
      price: 3200,
      unit: "Quintal",
      quantity: 50,
      location: "Baramati, Pune",
      description: "High quality JS-335 variety seeds from last year's harvest.",
      status: "available"
    },
    {
      sellerId: demoUser2.id,
      name: "Organic Tomatoes",
      category: "Vegetables",
      price: 1500,
      unit: "Quintal",
      quantity: 200,
      location: "Shirur, Pune",
      description: "Freshly harvested organic tomatoes without chemical sprays.",
      status: "available"
    },
    {
      sellerId: demoUser.id,
      name: "Jowar (Rabi)",
      category: "Grains",
      price: 2400,
      unit: "Quintal",
      quantity: 15,
      location: "Indapur, Pune",
      description: "Premium quality Maldandi jowar.",
      status: "available"
    },
    {
      sellerId: demoUser2.id,
      name: "Neem Cake",
      category: "Fertilizers",
      price: 450,
      unit: "25 kg Bag",
      quantity: 20,
      location: "Pune",
      description: "Organic Neem Cake. Mix well in soil during field preparation to protect roots from nematodes.",
      status: "available"
    },
    {
      sellerId: demoUser.id,
      name: "Urea (46% N)",
      category: "Fertilizers",
      price: 266,
      unit: "45 kg Bag",
      quantity: 100,
      location: "Baramati",
      description: "Chemical Urea. Use strictly according to soil test recommendations. Apply as top dressing.",
      status: "available"
    },
    {
      sellerId: demoUser2.id,
      name: "Azotobacter",
      category: "Fertilizers",
      price: 180,
      unit: "1 Liter",
      quantity: 50,
      location: "Shirur",
      description: "Bio-fertilizer. Mix 10ml in 1 liter of water for seed treatment before sowing.",
      status: "available"
    }
  ];

  for (const prod of marketplaceProducts) {
    await prisma.marketplaceProduct.create({ data: prod });
  }
  console.log(`  ✅ ${marketplaceProducts.length} marketplace products seeded`);

  // =====================================================
  // MANDI PRICES — Maharashtra APMC Markets
  // =====================================================
  console.log('📊 Seeding Mandi prices...');

  const mandiPrices = [
    // --- Soybean ---
    { cropName: "Soybean", marketName: "Latur APMC", district: "Latur", state: "Maharashtra", minPrice: 4200, maxPrice: 4800, avgPrice: 4500, source: "AgMarknet" },
    { cropName: "Soybean", marketName: "Pune APMC", district: "Pune", state: "Maharashtra", minPrice: 4350, maxPrice: 4950, avgPrice: 4650, source: "AgMarknet" },
    { cropName: "Soybean", marketName: "Nagpur APMC", district: "Nagpur", state: "Maharashtra", minPrice: 4100, maxPrice: 4700, avgPrice: 4400, source: "AgMarknet" },
    { cropName: "Soybean", marketName: "Akola APMC", district: "Akola", state: "Maharashtra", minPrice: 4250, maxPrice: 4850, avgPrice: 4550, source: "AgMarknet" },
    { cropName: "Soybean", marketName: "Washim APMC", district: "Washim", state: "Maharashtra", minPrice: 4150, maxPrice: 4750, avgPrice: 4450, source: "AgMarknet" },

    // --- Cotton ---
    { cropName: "Cotton", marketName: "Yavatmal APMC", district: "Yavatmal", state: "Maharashtra", minPrice: 6500, maxPrice: 7200, avgPrice: 6900, source: "AgMarknet" },
    { cropName: "Cotton", marketName: "Amravati APMC", district: "Amravati", state: "Maharashtra", minPrice: 6400, maxPrice: 7100, avgPrice: 6750, source: "AgMarknet" },
    { cropName: "Cotton", marketName: "Jalgaon APMC", district: "Jalgaon", state: "Maharashtra", minPrice: 6550, maxPrice: 7300, avgPrice: 6925, source: "AgMarknet" },
    { cropName: "Cotton", marketName: "Nanded APMC", district: "Nanded", state: "Maharashtra", minPrice: 6450, maxPrice: 7150, avgPrice: 6800, source: "AgMarknet" },

    // --- Onion ---
    { cropName: "Onion", marketName: "Lasalgaon APMC", district: "Nashik", state: "Maharashtra", minPrice: 1500, maxPrice: 2800, avgPrice: 2200, source: "NHRDF" },
    { cropName: "Onion", marketName: "Pimpalgaon APMC", district: "Nashik", state: "Maharashtra", minPrice: 1400, maxPrice: 2600, avgPrice: 2050, source: "NHRDF" },
    { cropName: "Onion", marketName: "Pune APMC", district: "Pune", state: "Maharashtra", minPrice: 1600, maxPrice: 2900, avgPrice: 2300, source: "NHRDF" },
    { cropName: "Onion", marketName: "Solapur APMC", district: "Solapur", state: "Maharashtra", minPrice: 1450, maxPrice: 2700, avgPrice: 2100, source: "NHRDF" },

    // --- Wheat ---
    { cropName: "Wheat", marketName: "Pune APMC", district: "Pune", state: "Maharashtra", minPrice: 2100, maxPrice: 2400, avgPrice: 2250, source: "AgMarknet" },
    { cropName: "Wheat", marketName: "Aurangabad APMC", district: "Aurangabad", state: "Maharashtra", minPrice: 2050, maxPrice: 2350, avgPrice: 2200, source: "AgMarknet" },
    { cropName: "Wheat", marketName: "Nagpur APMC", district: "Nagpur", state: "Maharashtra", minPrice: 2150, maxPrice: 2450, avgPrice: 2300, source: "AgMarknet" },

    // --- Tur (Pigeon Pea / Arhar) ---
    { cropName: "Tur Dal", marketName: "Latur APMC", district: "Latur", state: "Maharashtra", minPrice: 8500, maxPrice: 9800, avgPrice: 9200, source: "AgMarknet" },
    { cropName: "Tur Dal", marketName: "Gulbarga APMC", district: "Gulbarga", state: "Karnataka", minPrice: 8200, maxPrice: 9500, avgPrice: 8900, source: "AgMarknet" },
    { cropName: "Tur Dal", marketName: "Akola APMC", district: "Akola", state: "Maharashtra", minPrice: 8400, maxPrice: 9700, avgPrice: 9050, source: "AgMarknet" },

    // --- Gram (Chana) ---
    { cropName: "Gram (Chana)", marketName: "Jalgaon APMC", district: "Jalgaon", state: "Maharashtra", minPrice: 5200, maxPrice: 5800, avgPrice: 5500, source: "AgMarknet" },
    { cropName: "Gram (Chana)", marketName: "Latur APMC", district: "Latur", state: "Maharashtra", minPrice: 5100, maxPrice: 5700, avgPrice: 5400, source: "AgMarknet" },
    { cropName: "Gram (Chana)", marketName: "Indore Mandi", district: "Indore", state: "Madhya Pradesh", minPrice: 5300, maxPrice: 5900, avgPrice: 5600, source: "AgMarknet" },

    // --- Sugarcane ---
    { cropName: "Sugarcane", marketName: "Kolhapur APMC", district: "Kolhapur", state: "Maharashtra", minPrice: 310, maxPrice: 350, avgPrice: 330, source: "ISMA" },
    { cropName: "Sugarcane", marketName: "Sangli APMC", district: "Sangli", state: "Maharashtra", minPrice: 300, maxPrice: 340, avgPrice: 320, source: "ISMA" },
    { cropName: "Sugarcane", marketName: "Ahmednagar APMC", district: "Ahmednagar", state: "Maharashtra", minPrice: 305, maxPrice: 345, avgPrice: 325, source: "ISMA" },

    // --- Rice / Paddy ---
    { cropName: "Rice (Paddy)", marketName: "Nagpur APMC", district: "Nagpur", state: "Maharashtra", minPrice: 2100, maxPrice: 2500, avgPrice: 2300, source: "AgMarknet" },
    { cropName: "Rice (Paddy)", marketName: "Ratnagiri APMC", district: "Ratnagiri", state: "Maharashtra", minPrice: 2200, maxPrice: 2600, avgPrice: 2400, source: "AgMarknet" },
    { cropName: "Rice (Paddy)", marketName: "Bhandara APMC", district: "Bhandara", state: "Maharashtra", minPrice: 2050, maxPrice: 2450, avgPrice: 2250, source: "AgMarknet" },

    // --- Tomato ---
    { cropName: "Tomato", marketName: "Pune APMC", district: "Pune", state: "Maharashtra", minPrice: 800, maxPrice: 2200, avgPrice: 1500, source: "AgMarknet" },
    { cropName: "Tomato", marketName: "Nashik APMC", district: "Nashik", state: "Maharashtra", minPrice: 700, maxPrice: 2000, avgPrice: 1400, source: "AgMarknet" },
    { cropName: "Tomato", marketName: "Mumbai APMC", district: "Mumbai", state: "Maharashtra", minPrice: 1000, maxPrice: 2500, avgPrice: 1800, source: "AgMarknet" },

    // --- Grapes ---
    { cropName: "Grapes", marketName: "Nashik APMC", district: "Nashik", state: "Maharashtra", minPrice: 3500, maxPrice: 6000, avgPrice: 4800, source: "AgMarknet" },
    { cropName: "Grapes", marketName: "Sangli APMC", district: "Sangli", state: "Maharashtra", minPrice: 3200, maxPrice: 5500, avgPrice: 4400, source: "AgMarknet" },

    // --- Pomegranate ---
    { cropName: "Pomegranate", marketName: "Solapur APMC", district: "Solapur", state: "Maharashtra", minPrice: 4000, maxPrice: 8000, avgPrice: 6000, source: "AgMarknet" },
    { cropName: "Pomegranate", marketName: "Sangli APMC", district: "Sangli", state: "Maharashtra", minPrice: 3800, maxPrice: 7500, avgPrice: 5800, source: "AgMarknet" },

    // --- Turmeric ---
    { cropName: "Turmeric", marketName: "Sangli APMC", district: "Sangli", state: "Maharashtra", minPrice: 9500, maxPrice: 14000, avgPrice: 11800, source: "AgMarknet" },
    { cropName: "Turmeric", marketName: "Erode APMC", district: "Erode", state: "Tamil Nadu", minPrice: 10000, maxPrice: 15000, avgPrice: 12500, source: "AgMarknet" },

    // --- Banana ---
    { cropName: "Banana", marketName: "Jalgaon APMC", district: "Jalgaon", state: "Maharashtra", minPrice: 500, maxPrice: 1200, avgPrice: 850, source: "AgMarknet" },
    { cropName: "Banana", marketName: "Pune APMC", district: "Pune", state: "Maharashtra", minPrice: 600, maxPrice: 1400, avgPrice: 1000, source: "AgMarknet" },

    // --- Jowar (Sorghum) ---
    { cropName: "Jowar", marketName: "Solapur APMC", district: "Solapur", state: "Maharashtra", minPrice: 2800, maxPrice: 3400, avgPrice: 3100, source: "AgMarknet" },
    { cropName: "Jowar", marketName: "Osmanabad APMC", district: "Osmanabad", state: "Maharashtra", minPrice: 2700, maxPrice: 3300, avgPrice: 3000, source: "AgMarknet" },

    // --- Bajra (Pearl Millet) ---
    { cropName: "Bajra", marketName: "Aurangabad APMC", district: "Aurangabad", state: "Maharashtra", minPrice: 2200, maxPrice: 2700, avgPrice: 2450, source: "AgMarknet" },
    { cropName: "Bajra", marketName: "Jalna APMC", district: "Jalna", state: "Maharashtra", minPrice: 2150, maxPrice: 2650, avgPrice: 2400, source: "AgMarknet" },

    // --- Groundnut ---
    { cropName: "Groundnut", marketName: "Kolhapur APMC", district: "Kolhapur", state: "Maharashtra", minPrice: 5500, maxPrice: 6500, avgPrice: 6000, source: "AgMarknet" },
    { cropName: "Groundnut", marketName: "Junagadh APMC", district: "Junagadh", state: "Gujarat", minPrice: 5800, maxPrice: 6800, avgPrice: 6300, source: "AgMarknet" },

    // --- Maize ---
    { cropName: "Maize", marketName: "Aurangabad APMC", district: "Aurangabad", state: "Maharashtra", minPrice: 1800, maxPrice: 2200, avgPrice: 2000, source: "AgMarknet" },
    { cropName: "Maize", marketName: "Davangere APMC", district: "Davangere", state: "Karnataka", minPrice: 1900, maxPrice: 2300, avgPrice: 2100, source: "AgMarknet" },
  ];

  for (const p of mandiPrices) {
    await prisma.mandiPrice.create({ data: p });
  }
  console.log(`  ✅ ${mandiPrices.length} mandi prices seeded`);

  // =====================================================
  // GOVERNMENT SCHEMES
  // =====================================================
  console.log('📋 Seeding government schemes...');

  const schemes = [
    {
      title: "PM-KISAN",
      category: "Finance",
      description: "Direct income support of ₹6,000 per year in three equal installments to farmer families.",
      fullDetails: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Sector scheme with 100% funding from Government of India. It provides income support of ₹6,000 per year to all farmer families across the country in three equal installments of ₹2,000 each every four months.",
      eligibility: "All landholding farmer families with cultivable land",
      benefits: "₹6,000 per year in 3 installments of ₹2,000",
      officialUrl: "https://pmkisan.gov.in",
      isActive: true
    },
    {
      title: "PMFBY (Crop Insurance)",
      category: "Insurance",
      description: "Comprehensive crop insurance against natural calamities, pests, and diseases.",
      fullDetails: "Pradhan Mantri Fasal Bima Yojana (PMFBY) provides financial support to farmers suffering crop loss/damage due to unforeseen events. Premium rates: Kharif 2%, Rabi 1.5%, Horticulture/Commercial 5%.",
      eligibility: "All farmers growing notified crops in notified area during the season",
      benefits: "Insurance cover and financial support against crop failure",
      officialUrl: "https://pmfby.gov.in",
      isActive: true
    },
    {
      title: "Kisan Credit Card (KCC)",
      category: "Finance",
      description: "Provides farmers with affordable credit for agriculture and allied activities.",
      fullDetails: "KCC provides short-term credit at subsidized interest rate of 4% for crop cultivation, post-harvest expenses, and consumption requirements. Credit limit up to ₹3 lakh at 4% interest (with prompt repayment).",
      eligibility: "All farmers — individual/joint borrowers who are owner cultivators, tenant farmers, sharecroppers",
      benefits: "Credit up to ₹3 lakh at 4% interest rate, crop insurance, personal accident insurance",
      officialUrl: "https://www.nabard.org",
      isActive: true
    },
    {
      title: "Soil Health Card Scheme",
      category: "Soil",
      description: "Free soil testing and nutrient-based recommendations for every farm.",
      fullDetails: "Government provides soil health cards to all farmers carrying crop-wise recommendations of nutrients and fertilizers. Soil samples are tested in labs for 12 parameters: N, P, K, S, Zn, Fe, Cu, Mn, Bo, pH, EC, and OC.",
      eligibility: "All farmers",
      benefits: "Free soil testing, nutrient recommendations, improved crop yield",
      officialUrl: "https://soilhealth.dac.gov.in",
      isActive: true
    },
    {
      title: "e-NAM (National Agriculture Market)",
      category: "Market",
      description: "Online trading platform for agricultural commodities across APMC mandis.",
      fullDetails: "e-NAM is a pan-India electronic trading portal that networks existing APMC mandis. Farmers can sell produce online and get competitive prices from buyers across the country.",
      eligibility: "All farmers and traders registered with APMC",
      benefits: "Better price discovery, transparent auctions, online payment, reduced intermediaries",
      officialUrl: "https://enam.gov.in",
      isActive: true
    },
    {
      title: "PM Krishi Sinchai Yojana",
      category: "Irrigation",
      description: "Subsidies for micro-irrigation — drip and sprinkler systems.",
      fullDetails: "PMKSY promotes efficient water use through micro-irrigation. Subsidy of 55% for small/marginal farmers and 45% for others on drip/sprinkler systems.",
      eligibility: "All farmers with own or leased land",
      benefits: "55% subsidy on drip irrigation, 45% for others, water savings up to 50%",
      officialUrl: "https://pmksy.gov.in",
      isActive: true
    },
    {
      title: "Rashtriya Krishi Vikas Yojana (RKVY)",
      category: "Infrastructure",
      description: "Financial assistance for agricultural infrastructure and innovation projects.",
      fullDetails: "RKVY-RAFTAAR provides states with flexibility and autonomy to plan and execute agriculture and allied sector schemes. Focus on agri-enterprises, innovation, and agri-business models.",
      eligibility: "State governments, farmer groups, agri-startups",
      benefits: "Project-based funding for agri infrastructure and innovation",
      officialUrl: "https://rkvy.nic.in",
      isActive: true
    },
    {
      title: "Mahatma Phule Shetkari Karj Mukti Yojana",
      category: "Finance",
      description: "Farm loan waiver scheme for Maharashtra farmers with outstanding crop loans.",
      fullDetails: "Maharashtra state scheme providing loan waiver up to ₹2 lakh for farmers who have taken crop loans from scheduled commercial banks, district central cooperative banks, etc.",
      eligibility: "Maharashtra farmers with crop loans up to ₹2 lakh",
      benefits: "Complete waiver of crop loans up to ₹2 lakh",
      state: "Maharashtra",
      isActive: true
    },
  ];

  for (const s of schemes) {
    await prisma.scheme.create({ data: s });
  }
  console.log(`  ✅ ${schemes.length} government schemes seeded`);

  console.log('\n🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
