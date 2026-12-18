import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { matchDonationViaLambdaApi } from '../services/apiClient';
import {
  getSavedSessionUserId,
  loadStore,
  resetDemoStore,
  saveSessionUserId,
  storageService,
} from '../services/storageService';
import {
  BlanketRunStore,
  ContactMessage,
  CreateDonationInput,
  CreateRequestInput,
  Donation,
  ItemType,
  RegisterInput,
  ShelterRequest,
  User,
} from '../types';

interface AppContextValue {
  store: BlanketRunStore;
  currentUser: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => User;
  register: (input: RegisterInput) => User;
  logout: () => void;
  resetPasswordDemo: (email: string, newPassword: string) => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'phone' | 'city' | 'address' | 'postalCode' | 'organizationName' | 'vehicleInfo'>>) => User;
  toggleUserActive: (targetUserId: string) => void;
  createDonation: (input: CreateDonationInput) => Donation;
  createShelterRequest: (input: CreateRequestInput) => ShelterRequest;
  matchDonationToRequest: (donationId: string, requestId: string) => Promise<{ usedBackend: boolean }>;
  claimTask: (taskId: string) => void;
  markTaskPickedUp: (taskId: string) => void;
  markTaskDelivered: (taskId: string) => void;
  adjustShelterInventory: (itemType: ItemType, delta: number, distributeDelta?: number) => void;
  submitContactMessage: (input: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<BlanketRunStore>(() => loadStore());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => getSavedSessionUserId());
  const [isLoading, setIsLoading] = useState(false);

  const currentUser = sessionUserId
    ? store.users.find((u) => u.id === sessionUserId && u.active) || null
    : null;

  // Sync across tabs if LocalStorage changes
  useEffect(() => {
    const onStorage = () => {
      setStore(loadStore());
      setSessionUserId(getSavedSessionUserId());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback((email: string, password: string): User => {
    const user = storageService.authenticate(email, password);
    setStore(loadStore());
    setSessionUserId(user.id);
    return user;
  }, []);

  const register = useCallback((input: RegisterInput): User => {
    const { store: nextStore, user } = storageService.registerUser(input);
    setStore(nextStore);
    setSessionUserId(user.id);
    return user;
  }, []);

  const logout = useCallback(() => {
    saveSessionUserId(null);
    setSessionUserId(null);
  }, []);

  const resetPasswordDemo = useCallback((email: string, newPassword: string) => {
    const nextStore = storageService.resetPasswordDemo(email, newPassword);
    setStore(nextStore);
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'phone' | 'city' | 'address' | 'postalCode' | 'organizationName' | 'vehicleInfo'>>) => {
      if (!currentUser) throw new Error('Not authenticated.');
      const { store: nextStore, user } = storageService.updateProfile(currentUser.id, updates);
      setStore(nextStore);
      return user;
    },
    [currentUser]
  );

  const toggleUserActive = useCallback(
    (targetUserId: string) => {
      if (!currentUser) throw new Error('Not authenticated.');
      const nextStore = storageService.toggleUserActive(currentUser, targetUserId);
      setStore(nextStore);
    },
    [currentUser]
  );

  const createDonation = useCallback(
    (input: CreateDonationInput): Donation => {
      if (!currentUser) throw new Error('Not authenticated.');
      const { store: nextStore, donation } = storageService.createDonation(currentUser, input);
      setStore(nextStore);
      return donation;
    },
    [currentUser]
  );

  const createShelterRequest = useCallback(
    (input: CreateRequestInput): ShelterRequest => {
      if (!currentUser) throw new Error('Not authenticated.');
      const { store: nextStore, request } = storageService.createShelterRequest(currentUser, input);
      setStore(nextStore);
      return request;
    },
    [currentUser]
  );

  const matchDonationToRequest = useCallback(
    async (donationId: string, requestId: string): Promise<{ usedBackend: boolean }> => {
      if (!currentUser) throw new Error('Not authenticated.');
      if (currentUser.role !== 'ADMIN') {
        throw new Error('Only administrators can match donations to shelter requests.');
      }

      const currentStore = loadStore();
      const donation = currentStore.donations.find((d) => d.id === donationId);
      const request = currentStore.requests.find((r) => r.id === requestId);

      if (!donation) throw new Error('Donation not found.');
      if (!request) throw new Error('Shelter request not found.');

      const apiOutcome = await matchDonationViaLambdaApi({
        donationId: donation.id,
        requestId: request.id,
        itemType: donation.itemType,
        requestItemType: request.itemType,
        donationQuantity: donation.quantity,
        requestQuantityRequired: request.quantityRequired,
        requestQuantityMatched: request.quantityMatched,
        donationStatus: donation.status,
        requestStatus: request.status,
      });

      if (apiOutcome.status === 'REJECTED') {
        throw new Error(apiOutcome.message);
      }

      if (apiOutcome.status === 'MATCHED') {
        const { match } = apiOutcome.data;
        const nextStore = storageService.matchDonationToRequest(currentUser, donationId, requestId, {
          taskId: match.taskId,
          matchedAt: match.matchedAt,
          matchedQuantity: match.matchedQuantity,
          newRequestStatus: match.newRequestStatus,
          source: 'AWS_LAMBDA',
        });
        setStore(nextStore);
        return { usedBackend: true };
      }

      // Fallback to local engine when AWS SAM endpoint is unconfigured or offline
      const nextStore = storageService.matchDonationToRequest(currentUser, donationId, requestId);
      setStore(nextStore);
      return { usedBackend: false };
    },
    [currentUser]
  );

  const claimTask = useCallback(
    (taskId: string) => {
      if (!currentUser) throw new Error('Not authenticated.');
      const nextStore = storageService.claimTask(currentUser, taskId);
      setStore(nextStore);
    },
    [currentUser]
  );

  const markTaskPickedUp = useCallback(
    (taskId: string) => {
      if (!currentUser) throw new Error('Not authenticated.');
      const nextStore = storageService.markTaskPickedUp(currentUser, taskId);
      setStore(nextStore);
    },
    [currentUser]
  );

  const markTaskDelivered = useCallback(
    (taskId: string) => {
      if (!currentUser) throw new Error('Not authenticated.');
      const nextStore = storageService.markTaskDelivered(currentUser, taskId);
      setStore(nextStore);
    },
    [currentUser]
  );

  const adjustShelterInventory = useCallback(
    (itemType: ItemType, delta: number, distributeDelta = 0) => {
      if (!currentUser) throw new Error('Not authenticated.');
      const nextStore = storageService.adjustShelterInventory(currentUser, itemType, delta, distributeDelta);
      setStore(nextStore);
    },
    [currentUser]
  );

  const submitContactMessage = useCallback((input: Omit<ContactMessage, 'id' | 'createdAt'>) => {
    const nextStore = storageService.submitContactMessage(input);
    setStore(nextStore);
  }, []);

  const resetDemoData = useCallback(() => {
    setIsLoading(true);
    const nextStore = resetDemoStore();
    setStore(nextStore);
    // Keep session valid if user is one of the seed accounts, otherwise clear
    if (sessionUserId && !nextStore.users.some((u) => u.id === sessionUserId)) {
      saveSessionUserId(null);
      setSessionUserId(null);
    }
    setIsLoading(false);
  }, [sessionUserId]);

  return (
    <AppContext.Provider
      value={{
        store,
        currentUser,
        isLoading,
        login,
        register,
        logout,
        resetPasswordDemo,
        updateProfile,
        toggleUserActive,
        createDonation,
        createShelterRequest,
        matchDonationToRequest,
        claimTask,
        markTaskPickedUp,
        markTaskDelivered,
        adjustShelterInventory,
        submitContactMessage,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
