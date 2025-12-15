import { type AllEntry } from '../hooks/useAllEntries';

export const exportToCSV = (entries: AllEntry[], filename: string = 'expenses-revenue') => {
  const headers = [
    'Type',
    'Name/Product',
    'Customer',
    'Order ID',
    'Date',
    'Amount',
    'Earnings',
  ];

  const rows = entries.map((entry) => {
    const name = entry.type === 'revenue' ? (entry as any).product : entry.name;
    const customer = 'customer_name' in entry ? entry.customer_name : '';
    const orderId = 'order_id' in entry ? String(entry.order_id || '') : '';
    const amount = 'cost' in entry ? entry.cost : '';
    const earnings = 'order_earnings' in entry ? entry.order_earnings : '';

    return [
      entry.type,
      name || '',
      customer || '',
      orderId || '',
      entry.date_purchased,
      amount || '',
      earnings || '',
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


