import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { type Dayjs } from 'dayjs';

export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date';
  required?: boolean;
  autoFocus?: boolean;
}

interface ExpenseDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, string>) => Promise<void>;
  title: string;
  fields: FieldConfig[];
  submitting?: boolean;
}

const ExpenseDialog = ({
  open,
  onClose,
  onSubmit,
  title,
  fields,
  submitting = false,
}: ExpenseDialogProps) => {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [dateValues, setDateValues] = useState<Record<string, Dayjs | null>>(
    {}
  );

  useEffect(() => {
    if (open) {
      const initialData: Record<string, string> = {};
      const initialDates: Record<string, Dayjs | null> = {};
      fields.forEach((field) => {
        initialData[field.name] = '';
        if (field.type === 'date') {
          initialDates[field.name] = null;
        }
      });
      setFormData(initialData);
      setDateValues(initialDates);
    }
  }, [open, fields]);

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, value: Dayjs | null) => {
    setDateValues((prev) => ({ ...prev, [name]: value }));
    setFormData((prev) => ({
      ...prev,
      [name]: value ? value.format('YYYY-MM-DD') : '',
    }));
  };

  const handleSubmit = async () => {
    await onSubmit(formData);
    onClose();
  };

  const isFormValid = () => {
    return fields.every(
      (field) => !field.required || formData[field.name]?.trim() !== ''
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {fields.map((field) => {
            if (field.type === 'date') {
              return (
                <LocalizationProvider key={field.name} dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label={field.label}
                    value={dateValues[field.name] || null}
                    onChange={(newValue) =>
                      handleDateChange(field.name, newValue)
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: 'standard',
                        margin: 'dense',
                      },
                    }}
                  />
                </LocalizationProvider>
              );
            }

            return (
              <TextField
                key={field.name}
                autoFocus={field.autoFocus}
                margin="dense"
                label={field.label}
                type={field.type}
                fullWidth
                variant="standard"
                value={formData[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                required={field.required}
                inputProps={
                  field.type === 'number' ? { step: '0.01' } : undefined
                }
              />
            );
          })}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!isFormValid() || submitting}
        >
          {submitting ? 'Adding...' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExpenseDialog;

