export type UserRole = 'customer' | 'provider';

export interface ExternalService {
  id: string;
  name: string;
  category: string;
  rating?: number;
  reviewCount?: number;
  address: string;
  phoneNumber?: string;
  website?: string;
  location: {
    lat: number;
    lng: number;
  };
  photoUrl?: string;
  source: 'google_maps';
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  bio?: string;
  photoUrl?: string;
  category?: string;
  pricePerHour?: number;
  rating?: number;
  reviewCount?: number;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  favorites?: string[];
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  providerId: string;
  serviceCategory: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalPrice: number;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  providerId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageAt?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'chat' | 'system';
  read: boolean;
  createdAt: string;
  link?: string;
}
