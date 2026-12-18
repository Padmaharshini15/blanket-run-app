import { INITIAL_SEED_DATA } from '../data/seedData';
import {
  ActivityLog,
  BlanketRunStore,
  ContactMessage,
  CreateDonationInput,
  CreateRequestInput,
  DeliveryTask,
  Donation,
  ItemType,
  RegisterInput,
  ShelterRequest,
  User,
} from '../types';

const STORAGE_KEY = 'blanket_run_db_v1';
const SESSION_KEY = 'blanket_run_session_v1';

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function cloneSeed(): BlanketRunStore {
  return JSON.parse(JSON.stringify(INITIAL_SEED_DATA)) as BlanketRunStore;
}

export function loadStore(): BlanketRunStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = cloneSeed();
      saveStore(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<BlanketRunStore>;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.donations) || !Array.isArray(parsed.requests)) {
      const seed = cloneSeed();
      saveStore(seed);
      return seed;
    }
    return {
      users: parsed.users || [],
      donations: parsed.donations || [],
      requests: parsed.requests || [],
      tasks: parsed.tasks || [],
      inventory: parsed.inventory || [],
      activities: parsed.activities || [],
      contactMessages: parsed.contactMessages || [],
    };
  } catch {
    const seed = cloneSeed();
    saveStore(seed);
    return seed;
  }
}

export function saveStore(store: BlanketRunStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function resetDemoStore(): BlanketRunStore {
  const seed = cloneSeed();
  saveStore(seed);
  return seed;
}

export function getSavedSessionUserId(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function saveSessionUserId(userId: string | null): void {
  if (userId) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function prependActivity(store: BlanketRunStore, entry: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog[] {
  const newLog: ActivityLog = {
    id: generateId('act'),
    timestamp: new Date().toISOString(),
    ...entry,
  };
  return [newLog, ...store.activities].slice(0, 50);
}

export const storageService = {
  authenticate(email: string, password: string): User {
    const store = loadStore();
    const user = store.users.find(
      (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase()
    );
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.');
    }
    if (!user.active) {
      throw new Error('This account has been deactivated. Contact an administrator.');
    }
    saveSessionUserId(user.id);
    return user;
  },

  registerUser(input: RegisterInput): { store: BlanketRunStore; user: User } {
    const store = loadStore();
    const normalizedEmail = input.email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: User = {
      id: generateId('usr'),
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      password: input.password,
      role: input.role,
      active: true,
      organizationName: input.role === 'SHELTER' ? (input.organizationName?.trim() || `${input.name.trim()} Shelter`) : undefined,
      city: input.city?.trim() || 'Boston',
      createdAt: new Date().toISOString(),
    };

    const nextStore: BlanketRunStore = {
      ...store,
      users: [newUser, ...store.users],
      activities: prependActivity(store, {
        actorName: newUser.name,
        actorRole: newUser.role,
        action: 'Account Registered',
        summary: `${newUser.name} joined as ${newUser.role.toLowerCase()}.`,
      }),
    };

    saveStore(nextStore);
    saveSessionUserId(newUser.id);
    return { store: nextStore, user: newUser };
  },

  resetPasswordDemo(email: string, newPassword: string): BlanketRunStore {
    const store = loadStore();
    const index = store.users.findIndex(
      (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase()
    );
    if (index === -1) {
      throw new Error('No registered account found with that email address.');
    }
    const updatedUsers = [...store.users];
    updatedUsers[index] = {
      ...updatedUsers[index],
      password: newPassword,
    };
    const nextStore: BlanketRunStore = { ...store, users: updatedUsers };
    saveStore(nextStore);
    return nextStore;
  },

  updateProfile(userId: string, updates: Partial<Pick<User, 'name' | 'phone' | 'city' | 'address' | 'postalCode' | 'organizationName' | 'vehicleInfo'>>): { store: BlanketRunStore; user: User } {
    const store = loadStore();
    const index = store.users.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new Error('User not found.');
    }
    const updatedUser: User = {
      ...store.users[index],
      ...updates,
    };
    const users = [...store.users];
    users[index] = updatedUser;
    const nextStore: BlanketRunStore = { ...store, users };
    saveStore(nextStore);
    return { store: nextStore, user: updatedUser };
  },

  toggleUserActive(adminUser: User, targetUserId: string): BlanketRunStore {
    const store = loadStore();
    if (adminUser.role !== 'ADMIN') {
      throw new Error('Only administrators can change account status.');
    }
    if (adminUser.id === targetUserId) {
      throw new Error('You cannot deactivate your own active admin account.');
    }
    const target = store.users.find((u) => u.id === targetUserId);
    if (!target) {
      throw new Error('User not found.');
    }
    const nextActive = !target.active;
    const users = store.users.map((u) =>
      u.id === targetUserId ? { ...u, active: nextActive } : u
    );
    const nextStore: BlanketRunStore = {
      ...store,
      users,
      activities: prependActivity(store, {
        actorName: adminUser.name,
        actorRole: adminUser.role,
        action: nextActive ? 'Activated Account' : 'Deactivated Account',
        summary: `${nextActive ? 'Activated' : 'Deactivated'} account for ${target.name} (${target.role}).`,
      }),
    };
    saveStore(nextStore);
    return nextStore;
  },

  createDonation(donor: User, input: CreateDonationInput): { store: BlanketRunStore; donation: Donation } {
    if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
      throw new Error('Donation quantity must be greater than zero.');
    }
    const store = loadStore();
    const now = new Date().toISOString();
    const donation: Donation = {
      id: generateId('don'),
      donorId: donor.id,
      donorName: donor.name,
      itemType: input.itemType,
      quantity: Math.floor(input.quantity),
      condition: input.condition,
      description: input.description.trim(),
      pickupAddress: input.pickupAddress.trim(),
      city: input.city.trim(),
      postalCode: input.postalCode.trim(),
      availablePickupDate: input.availablePickupDate,
      contactNumber: input.contactNumber.trim(),
      status: 'AVAILABLE',
      createdAt: now,
      updatedAt: now,
    };

    const nextStore: BlanketRunStore = {
      ...store,
      donations: [donation, ...store.donations],
      activities: prependActivity(store, {
        actorName: donor.name,
        actorRole: donor.role,
        action: 'New Donation',
        summary: `Pledged ${donation.quantity} ${donation.itemType}(s) in ${donation.city}.`,
      }),
    };

    saveStore(nextStore);
    return { store: nextStore, donation };
  },

  createShelterRequest(shelter: User, input: CreateRequestInput): { store: BlanketRunStore; request: ShelterRequest } {
    if (!Number.isFinite(input.quantityRequired) || input.quantityRequired <= 0) {
      throw new Error('Requested quantity must be greater than zero.');
    }
    const store = loadStore();
    const now = new Date().toISOString();
    const request: ShelterRequest = {
      id: generateId('req'),
      shelterId: shelter.id,
      shelterName: input.shelterName.trim(),
      itemType: input.itemType,
      quantityRequired: Math.floor(input.quantityRequired),
      quantityMatched: 0,
      quantityDelivered: 0,
      urgency: input.urgency,
      address: input.address.trim(),
      city: input.city.trim(),
      postalCode: input.postalCode.trim(),
      contactPerson: input.contactPerson.trim(),
      phone: input.phone.trim(),
      description: input.description.trim(),
      status: 'OPEN',
      createdAt: now,
      updatedAt: now,
    };

    const nextStore: BlanketRunStore = {
      ...store,
      requests: [request, ...store.requests],
      activities: prependActivity(store, {
        actorName: shelter.name,
        actorRole: shelter.role,
        action: `${input.urgency === 'EMERGENCY' ? 'Emergency ' : ''}Shelter Request`,
        summary: `${request.shelterName} requested ${request.quantityRequired} ${request.itemType}(s) (${request.urgency}).`,
      }),
    };

    saveStore(nextStore);
    return { store: nextStore, request };
  },

  matchDonationToRequest(
    admin: User,
    donationId: string,
    requestId: string,
    backendOverride?: {
      taskId?: string;
      matchedAt?: string;
      matchedQuantity?: number;
      newRequestStatus?: ShelterRequest['status'];
      source?: 'AWS_LAMBDA' | 'LOCAL_STORAGE';
    }
  ): BlanketRunStore {
    if (admin.role !== 'ADMIN') {
      throw new Error('Only administrators can match donations to shelter requests.');
    }
    const store = loadStore();
    const donation = store.donations.find((d) => d.id === donationId);
    const request = store.requests.find((r) => r.id === requestId);
    const donor = donation ? store.users.find((u) => u.id === donation.donorId) : undefined;

    if (!donation) throw new Error('Donation not found.');
    if (!request) throw new Error('Shelter request not found.');

    if (donation.status !== 'AVAILABLE' || donation.matchedRequestId) {
      throw new Error('Duplicate assignment prevented: this donation is already matched or in transit.');
    }

    if (donation.itemType !== request.itemType) {
      throw new Error(`Item mismatch: cannot match ${donation.itemType} donation to ${request.itemType} request.`);
    }

    if (request.status === 'FULFILLED') {
      throw new Error('This shelter request is already fulfilled.');
    }

    const remainingNeeded = request.quantityRequired - request.quantityMatched;
    if (remainingNeeded <= 0) {
      throw new Error('Over-fulfillment prevented: request already has full matched quantity.');
    }
    if (donation.quantity > remainingNeeded) {
      throw new Error(
        `Over-fulfillment prevented: donation quantity (${donation.quantity}) exceeds remaining needed (${remainingNeeded}).`
      );
    }

    const now = backendOverride?.matchedAt || new Date().toISOString();
    const matchedQty = backendOverride?.matchedQuantity ?? donation.quantity;
    const task: DeliveryTask = {
      id: backendOverride?.taskId || generateId('tsk'),
      donationId: donation.id,
      requestId: request.id,
      donorId: donation.donorId,
      donorName: donation.donorName,
      donorPhone: donation.contactNumber || donor?.phone || 'N/A',
      shelterId: request.shelterId,
      shelterName: request.shelterName,
      shelterContactPerson: request.contactPerson,
      shelterPhone: request.phone,
      itemType: donation.itemType,
      quantity: matchedQty,
      urgency: request.urgency,
      pickupAddress: donation.pickupAddress,
      pickupCity: donation.city,
      pickupPostalCode: donation.postalCode,
      deliveryAddress: request.address,
      deliveryCity: request.city,
      deliveryPostalCode: request.postalCode,
      status: 'OPEN',
      createdAt: now,
    };

    const nextMatched = request.quantityMatched + matchedQty;
    const nextRequestStatus =
      backendOverride?.newRequestStatus ||
      (nextMatched >= request.quantityRequired ? 'MATCHED' : 'PARTIALLY_MATCHED');

    const donations = store.donations.map((d) =>
      d.id === donation.id
        ? {
            ...d,
            status: 'ASSIGNED' as const,
            matchedRequestId: request.id,
            matchedShelterId: request.shelterId,
            matchedShelterName: request.shelterName,
            taskId: task.id,
            updatedAt: now,
          }
        : d
    );

    const requests = store.requests.map((r) =>
      r.id === request.id
        ? {
            ...r,
            quantityMatched: nextMatched,
            status: nextRequestStatus as ShelterRequest['status'],
            updatedAt: now,
          }
        : r
    );

    const sourceTag = backendOverride?.source === 'AWS_LAMBDA' ? ' (via AWS Lambda API)' : '';

    const nextStore: BlanketRunStore = {
      ...store,
      donations,
      requests,
      tasks: [task, ...store.tasks],
      activities: prependActivity(store, {
        actorName: admin.name,
        actorRole: admin.role,
        action: 'Matched Donation',
        summary: `Matched ${matchedQty} ${donation.itemType}(s) from ${donation.donorName} to ${request.shelterName}${sourceTag}.`,
      }),
    };

    saveStore(nextStore);
    return nextStore;
  },

  claimTask(volunteer: User, taskId: string): BlanketRunStore {
    if (volunteer.role !== 'VOLUNTEER') {
      throw new Error('Only volunteers can claim delivery tasks.');
    }
    const store = loadStore();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found.');

    if (task.status !== 'OPEN' || task.volunteerId) {
      throw new Error('Task already claimed by another volunteer.');
    }

    const now = new Date().toISOString();
    const tasks = store.tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: 'ASSIGNED' as const,
            volunteerId: volunteer.id,
            volunteerName: volunteer.name,
            assignedAt: now,
          }
        : t
    );

    const donations = store.donations.map((d) =>
      d.id === task.donationId
        ? {
            ...d,
            status: 'ASSIGNED' as const,
            volunteerId: volunteer.id,
            volunteerName: volunteer.name,
            updatedAt: now,
          }
        : d
    );

    const nextStore: BlanketRunStore = {
      ...store,
      tasks,
      donations,
      activities: prependActivity(store, {
        actorName: volunteer.name,
        actorRole: volunteer.role,
        action: 'Claimed Delivery Task',
        summary: `${volunteer.name} claimed pickup of ${task.quantity} ${task.itemType}(s) for ${task.shelterName}.`,
      }),
    };

    saveStore(nextStore);
    return nextStore;
  },

  markTaskPickedUp(volunteer: User, taskId: string): BlanketRunStore {
    const store = loadStore();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found.');
    if (task.volunteerId !== volunteer.id) {
      throw new Error('You can only update tasks assigned to you.');
    }
    if (task.status !== 'ASSIGNED') {
      throw new Error(`Invalid status transition: task must be ASSIGNED before PICKED_UP (current: ${task.status}).`);
    }

    const now = new Date().toISOString();
    const tasks = store.tasks.map((t) =>
      t.id === taskId ? { ...t, status: 'PICKED_UP' as const, pickedUpAt: now } : t
    );
    const donations = store.donations.map((d) =>
      d.id === task.donationId ? { ...d, status: 'PICKED_UP' as const, updatedAt: now } : d
    );

    const nextStore: BlanketRunStore = {
      ...store,
      tasks,
      donations,
      activities: prependActivity(store, {
        actorName: volunteer.name,
        actorRole: volunteer.role,
        action: 'Picked Up Donation',
        summary: `Picked up ${task.quantity} ${task.itemType}(s) from ${task.donorName}.`,
      }),
    };

    saveStore(nextStore);
    return nextStore;
  },

  markTaskDelivered(volunteer: User, taskId: string): BlanketRunStore {
    const store = loadStore();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found.');
    if (task.volunteerId !== volunteer.id) {
      throw new Error('You can only update tasks assigned to you.');
    }
    if (task.status !== 'PICKED_UP') {
      throw new Error(`Invalid status transition: task must be PICKED_UP before DELIVERED (current: ${task.status}).`);
    }

    const now = new Date().toISOString();

    const tasks = store.tasks.map((t) =>
      t.id === taskId ? { ...t, status: 'DELIVERED' as const, deliveredAt: now } : t
    );

    const donations = store.donations.map((d) =>
      d.id === task.donationId ? { ...d, status: 'DELIVERED' as const, updatedAt: now } : d
    );

    const requests = store.requests.map((r) => {
      if (r.id !== task.requestId) return r;
      const nextDelivered = Math.min(r.quantityRequired, r.quantityDelivered + task.quantity);
      const nextStatus: ShelterRequest['status'] =
        nextDelivered >= r.quantityRequired
          ? 'FULFILLED'
          : r.quantityMatched >= r.quantityRequired
          ? 'MATCHED'
          : 'PARTIALLY_MATCHED';
      return {
        ...r,
        quantityDelivered: nextDelivered,
        status: nextStatus,
        updatedAt: now,
      };
    });

    // Update or create shelter inventory entry
    const existingInvIndex = store.inventory.findIndex(
      (inv) => inv.shelterId === task.shelterId && inv.itemType === task.itemType
    );
    const inventory = [...store.inventory];
    if (existingInvIndex >= 0) {
      const current = inventory[existingInvIndex];
      inventory[existingInvIndex] = {
        ...current,
        quantityAvailable: current.quantityAvailable + task.quantity,
        lastUpdated: now,
      };
    } else {
      inventory.unshift({
        id: generateId('inv'),
        shelterId: task.shelterId,
        shelterName: task.shelterName,
        itemType: task.itemType,
        quantityAvailable: task.quantity,
        distributedCount: 0,
        lastUpdated: now,
      });
    }

    const nextStore: BlanketRunStore = {
      ...store,
      tasks,
      donations,
      requests,
      inventory,
      activities: prependActivity(store, {
        actorName: volunteer.name,
        actorRole: volunteer.role,
        action: 'Delivery Completed',
        summary: `Delivered ${task.quantity} ${task.itemType}(s) to ${task.shelterName}.`,
      }),
    };

    saveStore(nextStore);
    return nextStore;
  },

  adjustShelterInventory(shelter: User, itemType: ItemType, delta: number, distributeDelta = 0): BlanketRunStore {
    const store = loadStore();
    const now = new Date().toISOString();
    const existingIndex = store.inventory.findIndex(
      (inv) => inv.shelterId === shelter.id && inv.itemType === itemType
    );

    const inventory = [...store.inventory];
    if (existingIndex >= 0) {
      const current = inventory[existingIndex];
      const nextQty = current.quantityAvailable + delta;
      if (nextQty < 0) {
        throw new Error('Inventory cannot drop below zero.');
      }
      inventory[existingIndex] = {
        ...current,
        quantityAvailable: nextQty,
        distributedCount: Math.max(0, current.distributedCount + distributeDelta),
        lastUpdated: now,
      };
    } else {
      if (delta < 0) {
        throw new Error('Inventory cannot start with a negative quantity.');
      }
      inventory.unshift({
        id: generateId('inv'),
        shelterId: shelter.id,
        shelterName: shelter.organizationName || shelter.name,
        itemType,
        quantityAvailable: delta,
        distributedCount: Math.max(0, distributeDelta),
        lastUpdated: now,
      });
    }

    const nextStore: BlanketRunStore = {
      ...store,
      inventory,
      activities: prependActivity(store, {
        actorName: shelter.organizationName || shelter.name,
        actorRole: shelter.role,
        action: distributeDelta > 0 ? 'Distributed Inventory' : 'Updated Inventory',
        summary:
          distributeDelta > 0
            ? `Distributed ${distributeDelta} ${itemType}(s) to shelter guests.`
            : `Updated ${itemType} stock by ${delta > 0 ? `+${delta}` : delta}.`,
      }),
    };
    saveStore(nextStore);
    return nextStore;
  },

  submitContactMessage(input: Omit<ContactMessage, 'id' | 'createdAt'>): BlanketRunStore {
    const store = loadStore();
    const msg: ContactMessage = {
      id: generateId('msg'),
      ...input,
      createdAt: new Date().toISOString(),
    };
    const nextStore: BlanketRunStore = {
      ...store,
      contactMessages: [msg, ...store.contactMessages],
    };
    saveStore(nextStore);
    return nextStore;
  },
};
