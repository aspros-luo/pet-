export interface Pet {
  id: string;
  name: string;
  type: "dog" | "cat" | "other";
  breed: string;
  age: number; // in years
  weight: number; // in kg
  gender: "male" | "female";
  avatar: string;
}

export interface HealthLog {
  id: string;
  petId: string;
  date: string;
  type: "vaccination" | "weight" | "medication" | "symptom" | "general";
  title: string;
  notes: string;
  status?: string; // e.g. "completed", "pending"
}

export interface GroomingPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string; // e.g., "1.5 hours"
  suitableFor: string; // e.g., "Small dogs", "Long hair cats"
}

export interface GroomingStylist {
  id: string;
  name: string;
  rating: number;
  avatar: string;
  specialty: string;
  availability: string[]; // e.g., ["09:00", "11:00", "14:00", "16:00"]
}

export interface GroomingBooking {
  id: string;
  petId: string;
  stylistId: string;
  packageId: string;
  date: string;
  timeSlot: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes?: string;
}

export interface SitterProfile {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  bio: string;
  ratePerDay: number;
  ratePerVisit: number; // for feeding
  address: string;
  services: ("boarding" | "feeding")[];
  experience: string; // e.g., "3 years pet caring"
}

export interface BoardingBooking {
  id: string;
  petId: string;
  sitterId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes?: string;
}

export interface FeedingRequest {
  id: string;
  petId: string;
  sitterId?: string; // assigned sitter
  date: string;
  timeSlot: "morning" | "noon" | "evening";
  instructions: {
    kibbleGrams: number;
    waterRefill: boolean;
    litterClean: boolean;
    additionalNotes?: string;
  };
  status: "pending" | "assigned" | "in_progress" | "completed";
  reports?: FeedingReport[];
}

export interface FeedingReport {
  id: string;
  timestamp: string;
  status: "started" | "fed" | "finished";
  photoUrl?: string;
  notes: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  petName?: string;
  content: string;
  tags: string[];
  likes: number;
  hasLiked?: boolean;
  likedUserIds?: string[];
  replies: CommunityReply[];
  timestamp: string;
}

export interface CommunityReply {
  id: string;
  authorName: string;
  content: string;
  timestamp: string;
}
