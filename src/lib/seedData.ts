import { collection, getDocs, query, where, setDoc, doc } from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from '../types';

const mockProviders: UserProfile[] = [
  {
    uid: 'mock-provider-1',
    name: "John Smith",
    email: "john@example.com",
    role: "provider",
    category: "Plumber",
    pricePerHour: 50,
    bio: "Expert plumber with 10 years of experience. Specializing in leaks and pipe repairs.",
    rating: 4.8,
    reviewCount: 24,
    location: { address: "Downtown, San Francisco", lat: 37.7749, lng: -122.4194 },
    favorites: [],
    createdAt: new Date().toISOString()
  },
  {
    uid: 'mock-provider-2',
    name: "Sarah Miller",
    email: "sarah@example.com",
    role: "provider",
    category: "Tutor",
    pricePerHour: 35,
    bio: "Math and Science tutor for high school students. Patient and result-oriented.",
    rating: 4.9,
    reviewCount: 42,
    location: { address: "Sunset District, SF", lat: 37.7549, lng: -122.4794 },
    favorites: [],
    createdAt: new Date().toISOString()
  },
  {
    uid: 'mock-provider-3',
    name: "Mike Johnson",
    email: "mike@example.com",
    role: "provider",
    category: "Electrician",
    pricePerHour: 60,
    bio: "Certified electrician for residential and commercial projects.",
    rating: 4.7,
    reviewCount: 18,
    location: { address: "Mission District, SF", lat: 37.7599, lng: -122.4148 },
    favorites: [],
    createdAt: new Date().toISOString()
  },
  {
    uid: 'mock-provider-4',
    name: "Elena Rodriguez",
    email: "elena@example.com",
    role: "provider",
    category: "Cleaning",
    pricePerHour: 25,
    bio: "Professional home cleaning with eco-friendly products.",
    rating: 4.6,
    reviewCount: 56,
    location: { address: "Richmond, SF", lat: 37.7808, lng: -122.4836 },
    favorites: [],
    createdAt: new Date().toISOString()
  }
];

export async function seedDatabase() {
  try {
    const q = query(collection(db, 'users'), where('role', '==', 'provider'));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.log("Seeding database...");
      for (const provider of mockProviders) {
        await setDoc(doc(db, 'users', provider.uid), provider);
      }
      console.log("Seeding complete.");
    }
  } catch (error) {
    console.warn("Database seeding skipped or failed:", error);
  }
}
