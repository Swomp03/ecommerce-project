import { Snackbar, Alert, type AlertColor } from '@mui/material';
import { type NotificationSeverity } from '../hooks/useNotification';

interface NotificationSnackbarProps {
  open: boolean;
  message: string;
  severity: NotificationSeverity;
  onClose: () => void;
}

const NotificationSnackbar = ({
  open,
  message,
  severity,
  onClose,
}: NotificationSnackbarProps) => {
  const handleClose = (_event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    onClose();
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={handleClose}
        severity={severity as AlertColor}
        sx={{ width: '100%' }}
        variant="filled"
        elevation={6}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default NotificationSnackbar;

