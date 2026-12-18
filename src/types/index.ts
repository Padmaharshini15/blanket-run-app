export type UserRole = 'ADMIN' | 'DONOR' | 'SHELTER' | 'VOLUNTEER';

export type ItemType = 'Blanket' | 'Jacket' | 'Sweater' | 'Other';

export type ItemCondition = 'New' | 'Like New' | 'Gently Used';

export type DonationStatus = 'AVAILABLE' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED';

export type UrgencyLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';

export type RequestStatus = 'OPEN' | 'PARTIALLY_MATCHED' | 'MATCHED' | 'FULFILLED';

export type TaskStatus = 'OPEN' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string; // Demo authentication only — replaced by AWS Cognito / IAM in production
  role: UserRole;
  active: boolean;
  organizationName?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  vehicleInfo?: string;
  createdAt: string;
}

export interface Donation {
  id: string;
  donorId: string;
  donorName: string;
  itemType: ItemType;
  quantity: number;
  condition: ItemCondition;
  description: string;
  pickupAddress: string;
  city: string;
  postalCode: string;
  availablePickupDate: string;
  contactNumber: string;
  status: DonationStatus;
  matchedRequestId?: string;
  matchedShelterId?: string;
  matchedShelterName?: string;
  taskId?: string;
  volunteerId?: string;
  volunteerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShelterRequest {
  id: string;
  shelterId: string;
  shelterName: string;
  itemType: ItemType;
  quantityRequired: number;
  quantityMatched: number;
  quantityDelivered: number;
  urgency: UrgencyLevel;
  address: string;
  city: string;
  postalCode: string;
  contactPerson: string;
  phone: string;
  description: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryTask {
  id: string;
  donationId: string;
  requestId: string;
  donorId: string;
  donorName: string;
  donorPhone: string;
  shelterId: string;
  shelterName: string;
  shelterContactPerson: string;
  shelterPhone: string;
  itemType: ItemType;
  quantity: number;
  urgency: UrgencyLevel;
  pickupAddress: string;
  pickupCity: string;
  pickupPostalCode: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPostalCode: string;
  volunteerId?: string;
  volunteerName?: string;
  status: TaskStatus;
  createdAt: string;
  assignedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
}

export interface InventoryItem {
  id: string;
  shelterId: string;
  shelterName: string;
  itemType: ItemType;
  quantityAvailable: number;
  distributedCount: number;
  lastUpdated: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  summary: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface BlanketRunStore {
  users: User[];
  donations: Donation[];
  requests: ShelterRequest[];
  tasks: DeliveryTask[];
  inventory: InventoryItem[];
  activities: ActivityLog[];
  contactMessages: ContactMessage[];
}

export interface CreateDonationInput {
  itemType: ItemType;
  quantity: number;
  condition: ItemCondition;
  description: string;
  pickupAddress: string;
  city: string;
  postalCode: string;
  availablePickupDate: string;
  contactNumber: string;
}

export interface CreateRequestInput {
  itemType: ItemType;
  quantityRequired: number;
  urgency: UrgencyLevel;
  shelterName: string;
  address: string;
  city: string;
  postalCode: string;
  contactPerson: string;
  phone: string;
  description: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Exclude<UserRole, 'ADMIN'>;
  organizationName?: string;
  city?: string;
}
