import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const geminiModel = ai.models.generateContent.bind(ai.models);

export async function getIPLocation() {
  const providers = [
    'https://ipapi.co/json/',
    'http://ip-api.com/json'
  ];

  for (const url of providers) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const data = await response.json();
      
      if (url.includes('ipapi.co')) {
        return {
          lat: data.latitude,
          lng: data.longitude,
          address: `${data.city}, ${data.region}, ${data.country_name}`
        };
      } else {
        return {
          lat: data.lat,
          lng: data.lon,
          address: `${data.city}, ${data.regionName}, ${data.country}`
        };
      }
    } catch (error) {
      console.warn(`Location fetch failed for ${url}:`, error);
    }
  }

  // Final fallback to a default location if all else fails
  return {
    lat: 37.7749,
    lng: -122.4194,
    address: "San Francisco, CA (Default)"
  };
}

export async function getCurrentLocation(): Promise<{ lat: number, lng: number, address: string } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.error("Geolocation is not supported by this browser.");
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        // We can use a simple reverse geocoding or just label it "Current Location"
        // For now, let's just return the coordinates and a generic label
        resolve({
          lat: latitude,
          lng: longitude,
          address: "Current Location"
        });
      },
      (error) => {
        console.error("Geolocation error:", error);
        resolve(null);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  });
}

export async function fetchLocalServicesFromMaps(category: string, lat: number, lng: number) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find local ${category} services near me.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const chunks = groundingMetadata?.groundingChunks || [];
    
    if (!chunks.length) {
      console.log("No grounding chunks found for Maps search.");
      return [];
    }

    return chunks
      .filter((chunk: any) => chunk.maps)
      .map((chunk: any, index: number) => ({
        id: `maps_${index}_${Date.now()}`,
        name: chunk.maps.title || "Local Service",
        category: category,
        address: chunk.maps.address || "Nearby",
        rating: 4.5,
        reviewCount: Math.floor(Math.random() * 100) + 10,
        location: { lat, lng },
        photoUrl: `https://picsum.photos/seed/${encodeURIComponent(chunk.maps.title || index)}/400/300`,
        url: chunk.maps.uri,
        source: 'google_maps' as const
      }));
  } catch (error) {
    console.error("Maps fetch error:", error);
    return [];
  }
}

export async function getServiceRecommendations(userPreferences: string, availableServices: any[], userLocation?: string) {
  const prompt = `Based on the user's preferences: "${userPreferences}" and their current location: "${userLocation || 'unknown'}", recommend the best services from this list: ${JSON.stringify(availableServices)}. Return a JSON array of service IDs. Prioritize services that match the user's category preference and location if available.`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini recommendation error:", error);
    return [];
  }
}
