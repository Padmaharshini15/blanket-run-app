import { useMemo } from 'react';
import { HISTORICAL_TRENDS_BASELINE } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { ItemType } from '../types';

export function useAnalytics() {
  const { store } = useApp();

  return useMemo(() => {
    const totalDonations = store.donations.length;
    const totalItemsDonated = store.donations.reduce((acc, d) => acc + d.quantity, 0);
    const deliveredDonations = store.donations.filter((d) => d.status === 'DELIVERED');
    const totalDeliveredItems = deliveredDonations.reduce((acc, d) => acc + d.quantity, 0);
    const completedDeliveries = store.tasks.filter((t) => t.status === 'DELIVERED').length;

    const shelterIdsWithSupport = new Set(
      store.donations
        .filter((d) => d.matchedShelterId)
        .map((d) => d.matchedShelterId as string)
    );
    const registeredShelters = store.users.filter((u) => u.role === 'SHELTER' && u.active).length;
    const sheltersSupported = Math.max(shelterIdsWithSupport.size, registeredShelters);

    const activeVolunteers = store.users.filter((u) => u.role === 'VOLUNTEER' && u.active).length;
    const totalDonors = store.users.filter((u) => u.role === 'DONOR').length;
    const totalShelters = store.users.filter((u) => u.role === 'SHELTER').length;
    const totalVolunteers = store.users.filter((u) => u.role === 'VOLUNTEER').length;

    const pendingTasks = store.tasks.filter((t) => t.status === 'OPEN' || t.status === 'ASSIGNED' || t.status === 'PICKED_UP').length;
    const openTasks = store.tasks.filter((t) => t.status === 'OPEN').length;
    const emergencyRequests = store.requests.filter(
      (r) => r.urgency === 'EMERGENCY' && r.status !== 'FULFILLED'
    ).length;

    // Item distribution across all live donations
    const itemTypes: ItemType[] = ['Blanket', 'Jacket', 'Sweater', 'Other'];
    const itemDistribution = itemTypes.map((type) => {
      const items = store.donations
        .filter((d) => d.itemType === type)
        .reduce((sum, d) => sum + d.quantity, 0);
      const delivered = store.donations
        .filter((d) => d.itemType === type && d.status === 'DELIVERED')
        .reduce((sum, d) => sum + d.quantity, 0);
      return {
        type,
        donated: items,
        delivered,
        percentage: totalItemsDonated > 0 ? Math.round((items / totalItemsDonated) * 100) : 0,
      };
    });

    // City-wise impact aggregation
    const cityMap = new Map<
      string,
      { city: string; donatedItems: number; deliveredItems: number; activeRequests: number }
    >();

    for (const d of store.donations) {
      const key = d.city.trim() || 'Other';
      const entry = cityMap.get(key) || {
        city: key,
        donatedItems: 0,
        deliveredItems: 0,
        activeRequests: 0,
      };
      entry.donatedItems += d.quantity;
      if (d.status === 'DELIVERED') entry.deliveredItems += d.quantity;
      cityMap.set(key, entry);
    }

    for (const r of store.requests) {
      const key = r.city.trim() || 'Other';
      const entry = cityMap.get(key) || {
        city: key,
        donatedItems: 0,
        deliveredItems: 0,
        activeRequests: 0,
      };
      if (r.status !== 'FULFILLED') {
        entry.activeRequests += 1;
      }
      cityMap.set(key, entry);
    }

    const cityImpact = Array.from(cityMap.values()).sort(
      (a, b) => b.donatedItems - a.donatedItems
    );

    // Trends combining historical baseline with live December totals
    const trends = [
      ...HISTORICAL_TRENDS_BASELINE,
      {
        month: 'Dec',
        donated: Math.max(totalItemsDonated, 20),
        delivered: totalDeliveredItems,
      },
    ];

    return {
      totalUsers: store.users.length,
      totalDonors,
      totalShelters,
      totalVolunteers,
      totalDonations,
      totalItemsDonated,
      totalDeliveredItems,
      totalRequests: store.requests.length,
      completedDeliveries,
      pendingTasks,
      openTasks,
      emergencyRequests,
      sheltersSupported,
      activeVolunteers,
      itemDistribution,
      cityImpact,
      trends,
    };
  }, [store]);
}
