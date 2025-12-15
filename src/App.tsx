import { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Backdrop,
  CircularProgress,
  Stack,
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InventoryIcon from '@mui/icons-material/Inventory';
import PaidIcon from '@mui/icons-material/Paid';
import { BarChart } from '@mui/x-charts/BarChart';
import { useTheme } from '@mui/material/styles';
import supabase from './lib/supabase';
import { useFinancialData } from './hooks/useFinancialData';
import { useNotification } from './hooks/useNotification';
import FinancialCard from './components/FinancialCard';
import ExpenseDialog, { type FieldConfig } from './components/ExpenseDialog';
import NotificationSnackbar from './components/NotificationSnackbar';
import './App.css';

function App() {
  const theme = useTheme();
  const { totals, chartData, loading, refresh } = useFinancialData();
  const { notification, showSuccess, showError, closeNotification } = useNotification();

  const [shippingDialogOpen, setShippingDialogOpen] = useState(false);
  const [sourcingDialogOpen, setSourcingDialogOpen] = useState(false);
  const [revenueDialogOpen, setRevenueDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const shippingFields: FieldConfig[] = [
    { name: 'name', label: 'Expense Name', type: 'text', required: true, autoFocus: true },
    { name: 'date_purchased', label: 'Date Purchased', type: 'date', required: true },
    { name: 'cost', label: 'Cost $', type: 'number', required: true },
  ];

  const sourcingFields: FieldConfig[] = [
    { name: 'name', label: 'Expense Name', type: 'text', required: true, autoFocus: true },
    { name: 'date_purchased', label: 'Date Purchased', type: 'date', required: true },
    { name: 'cost', label: 'Cost $', type: 'number', required: true },
  ];

  const revenueFields: FieldConfig[] = [
    { name: 'order_id', label: 'Order ID', type: 'text', required: true },
    { name: 'customer_name', label: 'Customer', type: 'text', required: true, autoFocus: true },
    { name: 'date_purchased', label: 'Date', type: 'date', required: true },
    { name: 'order_earnings', label: 'Earning $', type: 'number', required: true },
    { name: 'product', label: 'Product', type: 'text', required: true },
  ];

  const handleShippingSubmit = async (data: Record<string, string>) => {
    setSubmitting(true);
    try {
      const { error } = await supabase.from('shipping_expenses').insert([
        {
          name: data.name,
          date_purchased: data.date_purchased,
          cost: data.cost,
        },
      ]);

      if (error) {
        console.error(error);
        showError(`Failed to add shipping expense: ${error.message}`);
      } else {
        showSuccess('Shipping expense added successfully!');
        await refresh();
        setShippingDialogOpen(false);
      }
    } catch (err) {
      showError('An unexpected error occurred. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSourcingSubmit = async (data: Record<string, string>) => {
    setSubmitting(true);
    try {
      const { error } = await supabase.from('sourcing_expenses').insert([
        {
          name: data.name,
          date_purchased: data.date_purchased,
          cost: data.cost,
        },
      ]);

      if (error) {
        console.error(error);
        showError(`Failed to add sourcing expense: ${error.message}`);
      } else {
        showSuccess('Sourcing expense added successfully!');
        await refresh();
        setSourcingDialogOpen(false);
      }
    } catch (err) {
      showError('An unexpected error occurred. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevenueSubmit = async (data: Record<string, string>) => {
    setSubmitting(true);
    try {
      const { error } = await supabase.from('revenue').insert([
        {
          customer_name: data.customer_name,
          product: data.product,
          order_id: data.order_id,
          order_earnings: data.order_earnings,
          date_purchased: data.date_purchased,
        },
      ]);

      if (error) {
        console.error(error);
        showError(`Failed to add revenue: ${error.message}`);
      } else {
        showSuccess('Revenue added successfully!');
        await refresh();
        setRevenueDialogOpen(false);
      }
    } catch (err) {
      showError('An unexpected error occurred. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Typography variant="h3" align="center" gutterBottom marginBottom={2}>
        Ebay Expense Tracker
      </Typography>

      <Backdrop
        open={loading}
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress color="primary" size={60} />
      </Backdrop>

      {!loading && (
        <>
          {chartData.length > 0 && (
            <Box
              sx={{
                mb: 2,
                p: 2,
                borderRadius: 2,
                backgroundColor: 'background.paper',
                boxShadow: 3,
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ mb: 1 }}>
                Monthly Financial Overview
              </Typography>
              <BarChart
                xAxis={[
                  {
                    scaleType: 'band',
                    data: chartData.map((r) => r.month),
                    categoryGapRatio: 0.3,
                    barGapRatio: 0.1,
                  },
                ]}
                series={[
                  {
                    label: 'Revenue',
                    data: chartData.map((r) => r.revenue_total),
                    color: theme.palette.success.main,
                  },
                  {
                    label: 'Shipping',
                    data: chartData.map((r) => r.shipping_total),
                    stack: 'expenses',
                    color: theme.palette.error.main,
                  },
                  {
                    label: 'Sourcing',
                    data: chartData.map((r) => r.sourcing_total),
                    stack: 'expenses',
                    color: theme.palette.warning.main,
                  },
                ]}
                height={220}
                sx={{
                  '& .MuiChartsLegend-root': {
                    fill: theme.palette.text.primary,
                  },
                  '& .MuiChartsTooltip-root': {
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                  },
                }}
              />
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)' } }}>
              <FinancialCard
                title="Total Expenses"
                value={totals.shipping + totals.sourcing}
                icon={<AccountBalanceWalletIcon fontSize="large" />}
                variant="expense"
              />
            </Box>
            <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)' } }}>
              <FinancialCard
                title="Profit/Loss"
                value={totals.profit}
                icon={<TrendingUpIcon fontSize="large" />}
                variant="profit"
              />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 calc(33.333% - 11px)' } }}>
              <Stack spacing={1.5}>
                <FinancialCard
                  title="Shipping Expenses"
                  value={totals.shipping}
                  icon={<LocalShippingIcon fontSize="large" />}
                  variant="expense"
                />
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => setShippingDialogOpen(true)}
                  size="small"
                >
                  Add Shipping Expense
                </Button>
              </Stack>
            </Box>
            <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 calc(33.333% - 11px)' } }}>
              <Stack spacing={1.5}>
                <FinancialCard
                  title="Sourcing Expenses"
                  value={totals.sourcing}
                  icon={<InventoryIcon fontSize="large" />}
                  variant="expense"
                />
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => setSourcingDialogOpen(true)}
                  size="small"
                >
                  Add Sourcing Expense
                </Button>
              </Stack>
            </Box>
            <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 calc(33.333% - 11px)' } }}>
              <Stack spacing={1.5}>
                <FinancialCard
                  title="Order Revenue"
                  value={totals.revenue}
                  icon={<PaidIcon fontSize="large" />}
                  variant="revenue"
                />
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => setRevenueDialogOpen(true)}
                  size="small"
                >
                  Add Order Revenue
                </Button>
              </Stack>
            </Box>
          </Box>

          <ExpenseDialog
            open={shippingDialogOpen}
            onClose={() => setShippingDialogOpen(false)}
            onSubmit={handleShippingSubmit}
            title="Add Shipping Expense"
            fields={shippingFields}
            submitting={submitting}
          />

          <ExpenseDialog
            open={sourcingDialogOpen}
            onClose={() => setSourcingDialogOpen(false)}
            onSubmit={handleSourcingSubmit}
            title="Add Sourcing Expense"
            fields={sourcingFields}
            submitting={submitting}
          />

          <ExpenseDialog
            open={revenueDialogOpen}
            onClose={() => setRevenueDialogOpen(false)}
            onSubmit={handleRevenueSubmit}
            title="Add Order Revenue"
            fields={revenueFields}
            submitting={submitting}
          />

          <NotificationSnackbar
            open={notification.open}
            message={notification.message}
            severity={notification.severity}
            onClose={closeNotification}
          />
        </>
      )}
    </Container>
  );
}

export default App;
