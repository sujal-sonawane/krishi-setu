import { MarketplaceProduct } from "../types";
import { apiClient } from "./api/client";
import { mockMarketplaceProducts } from "../data/mockData";

export const marketplaceService = {
  async getMarketplaceProducts(categoryFilter?: string): Promise<MarketplaceProduct[]> {
    try {
      const params = new URLSearchParams();
      if (categoryFilter) params.append('category', categoryFilter);

      const products: any[] = await apiClient(`/marketplace?${params.toString()}`);
      if (Array.isArray(products) && products.length > 0) {
        return products.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          sellerName: p.sellerName || p.seller?.name || "Local Farmer",
          location: p.location,
          quantity: typeof p.quantity === 'number' ? `${p.quantity} ${p.unit || ''}`.trim() : (p.quantity || p.unit || "Available"),
          price: typeof p.price === 'number' ? `₹${p.price.toLocaleString('en-IN')}` : p.price,
          unit: p.unit || 'unit',
          description: p.description || undefined,
          image: p.imageUrl || p.image || undefined,
        }));
      }
    } catch (error) {
      console.warn("Failed to fetch Marketplace products from API, using fallback data:", error);
    }
    
    if (categoryFilter) {
      return mockMarketplaceProducts.filter(
        p => p.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }
    return mockMarketplaceProducts;
  }
};
