export interface Car {
  id: number;
  name: string;
  brand: string;
  type: string;
  seats: number;
  transmission: string;
  fuel: string;
  pricePerDay: number;
  image: string;
  description: string;
  features: string[];
  available: boolean;
  location: string;
  year: number;
  rating: number;
}

export interface RentalFormData {
  fullName: string;
  email: string;
  phone: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  notes: string;
}
