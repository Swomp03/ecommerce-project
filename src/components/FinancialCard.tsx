import { type ReactNode } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

interface FinancialCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  variant: 'expense' | 'revenue' | 'profit';
}

const FinancialCard = ({ title, value, icon, variant }: FinancialCardProps) => {
  const getColor = () => {
    switch (variant) {
      case 'expense':
        return 'error.main';
      case 'revenue':
        return 'success.main';
      case 'profit':
        return value >= 0 ? 'success.main' : 'error.main';
      default:
        return 'text.primary';
    }
  };

  const formatValue = (val: number) => {
    return `$${val.toFixed(2)}`;
  };

  return (
    <Card
      elevation={3}
      sx={{
        minWidth: 280,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent sx={{ flexGrow: 1, py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1,
          }}
        >
          <Typography variant="subtitle1" component="h2" fontWeight={600}>
            {title}
          </Typography>
          <Box sx={{ color: 'text.secondary' }}>{icon}</Box>
        </Box>
        <Typography
          variant="h5"
          component="div"
          sx={{
            color: getColor(),
            fontWeight: 600,
            textAlign: 'center',
          }}
        >
          {formatValue(value)}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default FinancialCard;

