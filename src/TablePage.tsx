import { useState, useMemo } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  TextField,
  InputAdornment,
  Chip,
  CircularProgress,
  Backdrop,
  IconButton,
  Tooltip,
  Button,
  Stack,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InventoryIcon from '@mui/icons-material/Inventory';
import PaidIcon from '@mui/icons-material/Paid';
import { useAllEntries, type AllEntry } from './hooks/useAllEntries';
import { useNotification } from './hooks/useNotification';
import NotificationSnackbar from './components/NotificationSnackbar';
import { exportToCSV } from './utils/exportUtils';
import supabase from './lib/supabase';

type Order = 'asc' | 'desc';

type SortableField = 'name' | 'customer_name' | 'order_id' | 'date_purchased' | 'cost' | 'order_earnings' | 'type';

interface HeadCell {
  id: SortableField;
  label: string;
  numeric: boolean;
  sortable: boolean;
}

const headCells: HeadCell[] = [
  { id: 'type', label: 'Type', numeric: false, sortable: true },
  { id: 'name', label: 'Name/Product', numeric: false, sortable: true },
  { id: 'customer_name', label: 'Customer', numeric: false, sortable: true },
  { id: 'order_id', label: 'Order ID', numeric: false, sortable: true },
  { id: 'date_purchased', label: 'Date', numeric: false, sortable: true },
  { id: 'cost', label: 'Amount', numeric: true, sortable: true },
  { id: 'order_earnings', label: 'Earnings', numeric: true, sortable: true },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'shipping':
      return <LocalShippingIcon fontSize="small" />;
    case 'sourcing':
      return <InventoryIcon fontSize="small" />;
    case 'revenue':
      return <PaidIcon fontSize="small" />;
    default:
      return null;
  }
};

const getTypeColor = (type: string): 'error' | 'warning' | 'success' => {
  switch (type) {
    case 'shipping':
      return 'error';
    case 'sourcing':
      return 'warning';
    case 'revenue':
      return 'success';
    default:
      return 'error';
  }
};

const formatCurrency = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  return `$${value.toFixed(2)}`;
};

const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const TablePage = () => {
  const { entries, loading, error, refresh } = useAllEntries();
  const { notification, showSuccess, showError, closeNotification } = useNotification();
  const [order, setOrder] = useState<Order>('desc');
  const [orderBy, setOrderBy] = useState<SortableField>('date_purchased');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  const handleRequestSort = (property: SortableField) => {
    if (property === 'type') return;
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredAndSortedEntries = useMemo(() => {
    let filtered = [...entries];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((entry) => {
        const name = entry.type === 'revenue' ? entry.product : entry.name;
        const customer = 'customer_name' in entry ? entry.customer_name : '';
        const orderId = 'order_id' in entry ? String(entry.order_id || '') : '';
        return (
          name?.toLowerCase().includes(query) ||
          customer?.toLowerCase().includes(query) ||
          orderId.toLowerCase().includes(query) ||
          entry.type.toLowerCase().includes(query)
        );
      });
    }

    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (orderBy === 'name') {
        aValue = a.type === 'revenue' ? (a as any).product : (a as any).name;
        bValue = b.type === 'revenue' ? (b as any).product : (b as any).name;
      } else if (orderBy === 'type') {
        aValue = a.type;
        bValue = b.type;
      } else {
        aValue = (a as any)[orderBy];
        bValue = (b as any)[orderBy];
      }

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return order === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return order === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return filtered;
  }, [entries, order, orderBy, searchQuery]);

  const paginatedEntries = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredAndSortedEntries.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredAndSortedEntries, page, rowsPerPage]);

  const handleDelete = async (entry: AllEntry) => {
    try {
      let tableName: string;
      let idField: string;

      if (entry.type === 'shipping') {
        tableName = 'shipping_expenses';
        idField = 'id';
      } else if (entry.type === 'sourcing') {
        tableName = 'sourcing_expenses';
        idField = 'id';
      } else {
        tableName = 'revenue';
        idField = 'id';
      }

      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq(idField, entry.id);

      if (error) {
        showError(`Failed to delete entry: ${error.message}`);
      } else {
        showSuccess('Entry deleted successfully!');
        await refresh();
      }
    } catch (err) {
      showError('An unexpected error occurred. Please try again.');
      console.error(err);
    }
  };

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" color="error" align="center">
          Error loading entries: {error.message}
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h3" gutterBottom sx={{ mb: 4 }}>
        All Expenses & Revenue
      </Typography>

      <Backdrop
        open={loading}
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress color="primary" size={60} />
      </Backdrop>

      {!loading && (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search by name, product, customer, or order ID..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { xs: '100%', sm: 600 } }}
            />
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => {
                exportToCSV(filteredAndSortedEntries);
                showSuccess('Data exported to CSV successfully!');
              }}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Export CSV
            </Button>
          </Stack>

          <Paper elevation={3} sx={{ overflow: 'hidden' }}>
            <TableContainer>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {headCells.map((headCell) => (
                      <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        sortDirection={orderBy === headCell.id ? order : false}
                      >
                        {headCell.sortable && headCell.id !== 'type' ? (
                          <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id ? order : 'asc'}
                            onClick={() => handleRequestSort(headCell.id)}
                          >
                            {headCell.label}
                          </TableSortLabel>
                        ) : (
                          headCell.label
                        )}
                      </TableCell>
                    ))}
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedEntries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        <Typography variant="body1" color="text.secondary">
                          {searchQuery
                            ? 'No entries found matching your search.'
                            : 'No entries found. Add some expenses or revenue to get started!'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedEntries.map((entry, index) => (
                      <TableRow key={`${entry.type}-${entry.id}-${index}`} hover>
                        <TableCell>
                          {getTypeIcon(entry.type) && (
                            <Chip
                              icon={getTypeIcon(entry.type)!}
                              label={entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}
                              color={getTypeColor(entry.type)}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {entry.type === 'revenue'
                            ? (entry as any).product
                            : entry.name}
                        </TableCell>
                        <TableCell>
                          {'customer_name' in entry ? entry.customer_name : '-'}
                        </TableCell>
                        <TableCell>
                          {'order_id' in entry ? entry.order_id : '-'}
                        </TableCell>
                        <TableCell>{formatDate(entry.date_purchased)}</TableCell>
                        <TableCell align="right">
                          {'cost' in entry
                            ? formatCurrency(entry.cost)
                            : '-'}
                        </TableCell>
                        <TableCell align="right">
                          {'order_earnings' in entry
                            ? formatCurrency(entry.order_earnings)
                            : '-'}
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Delete entry">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(entry)}
                            >
                              🗑️
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={filteredAndSortedEntries.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </Paper>

          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Showing {paginatedEntries.length > 0 ? page * rowsPerPage + 1 : 0} to{' '}
              {Math.min((page + 1) * rowsPerPage, filteredAndSortedEntries.length)} of{' '}
              {filteredAndSortedEntries.length} entries
            </Typography>
          </Box>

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
};

export default TablePage;
