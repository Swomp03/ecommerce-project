import { useState, useEffect } from 'react';
import supabase from '../lib/supabase';

export interface ShippingExpense {
  id: number;
  name: string;
  date_purchased: string;
  cost: number;
  type: 'shipping';
}

export interface SourcingExpense {
  id: number;
  name: string;
  date_purchased: string;
  cost: number;
  type: 'sourcing';
}

export interface RevenueEntry {
  id: number;
  customer_name: string;
  product: string;
  order_id: string;
  order_earnings: number;
  date_purchased: string;
  type: 'revenue';
}

export type AllEntry = ShippingExpense | SourcingExpense | RevenueEntry;

export const useAllEntries = () => {
  const [entries, setEntries] = useState<AllEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAllEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const [shippingResult, sourcingResult, revenueResult] = await Promise.all([
        supabase.from('shipping_expenses').select('*').order('date_purchased', { ascending: false }),
        supabase.from('sourcing_expenses').select('*').order('date_purchased', { ascending: false }),
        supabase.from('revenue').select('*').order('date_purchased', { ascending: false }),
      ]);

      const allEntries: AllEntry[] = [
        ...(shippingResult.data?.map((e) => ({ ...e, type: 'shipping' as const })) || []),
        ...(sourcingResult.data?.map((e) => ({ ...e, type: 'sourcing' as const })) || []),
        ...(revenueResult.data?.map((e) => ({ ...e, type: 'revenue' as const })) || []),
      ];

      setEntries(allEntries);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching entries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllEntries();
  }, []);

  return { entries, loading, error, refresh: fetchAllEntries };
};


