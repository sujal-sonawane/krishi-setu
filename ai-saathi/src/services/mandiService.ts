import { MandiPrice } from "../types";
import { apiClient } from "./api/client";
import { mockMandiPrices } from "../data/mockData";

export const mandiService = {
  async getMandiPrices(searchQuery?: string): Promise<MandiPrice[]> {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('crop', searchQuery);
      
      const data: any[] = await apiClient(`/mandi?${params.toString()}`);
      if (Array.isArray(data) && data.length > 0) {
        const trends: ("up" | "down" | "stable")[] = ["up", "stable", "down"];
        return data.map((p, idx) => ({
          id: p.id,
          cropName: p.cropName,
          marketName: p.marketName,
          district: p.district,
          minPrice: typeof p.minPrice === 'number' ? `₹${p.minPrice.toLocaleString('en-IN')}` : p.minPrice,
          maxPrice: typeof p.maxPrice === 'number' ? `₹${p.maxPrice.toLocaleString('en-IN')}` : p.maxPrice,
          avgPrice: typeof p.avgPrice === 'number' ? `₹${p.avgPrice.toLocaleString('en-IN')}` : p.avgPrice,
          lastUpdated: typeof p.lastUpdated === 'string' && p.lastUpdated.includes('T') ? "Today, 10:00 AM" : (p.lastUpdated || "Today"),
          trend: p.trend || trends[idx % 3],
        }));
      }
    } catch (error) {
      console.warn("Failed to fetch Mandi prices from API, using fallback data:", error);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return mockMandiPrices.filter(
        (m) =>
          m.cropName.toLowerCase().includes(q) ||
          m.marketName.toLowerCase().includes(q) ||
          m.district.toLowerCase().includes(q)
      );
    }
    return mockMandiPrices;
  }
};
