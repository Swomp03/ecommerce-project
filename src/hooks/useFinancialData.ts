import { useState, useEffect } from 'react';
import supabase from '../lib/supabase';

type Totals = {
  shipping: number;
  sourcing: number;
  revenue: number;
  profit: number;
};

type MonthlyFinancial = {
  month: string;
  shipping_total: number;
  sourcing_total: number;
  revenue_total: number;
};

export const useFinancialData = () => {
  const [totals, setTotals] = useState<Totals>({
    shipping: 0,
    sourcing: 0,
    revenue: 0,
    profit: 0,
  });
  const [chartData, setChartData] = useState<MonthlyFinancial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTotals = async () => {
    try {
      const { data, error } = await supabase.rpc('get_totals');

      if (error) {
        console.error('Error fetching totals:', error);
        setError(error as Error);
        return;
      }

      if (data && data.length > 0) {
        const t = data[0];
        const profit =
          Number(t.revenue_total) -
          (Number(t.shipping_total) + Number(t.sourcing_total));

        setTotals({
          shipping: t.shipping_total,
          sourcing: t.sourcing_total,
          revenue: t.revenue_total,
          profit,
        });
      }
    } catch (err) {
      console.error('fetchTotals exception', err);
      setError(err as Error);
    }
  };

  const fetchChartData = async () => {
    try {
      const { data, error } = await supabase.rpc('get_monthly_financials');

      if (error) {
        console.error('get_monthly_financials error', error);
        setChartData([]);
        return;
      }

      const parsed = (data ?? []).map((r: any) => ({
        month: r?.month ? String(r.month) : '',
        shipping_total: Number(r?.shipping_total ?? 0),
        sourcing_total: Number(r?.sourcing_total ?? 0),
        revenue_total: Number(r?.revenue_total ?? 0),
      }));

      setChartData(parsed);
    } catch (err) {
      console.error('fetchChartData exception', err);
      setChartData([]);
    }
  };

  const refresh = async () => {
    setLoading(true);
    setError(null);
    await fetchTotals();
    await fetchChartData();
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  return { totals, chartData, loading, error, refresh };
};


