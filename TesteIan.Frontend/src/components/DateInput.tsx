import React from 'react';
import { TextField } from '@mui/material';

interface DateInputProps {
  label: string;
  value: string | undefined;
  onChange: (date: string) => void;
  error?: boolean;
  helperText?: string;
  required?: boolean;
  fullWidth?: boolean;
}

export const DateInput: React.FC<DateInputProps> = ({
  label,
  value,
  onChange,
  error = false,
  helperText,
  required = false,
  fullWidth = true,
}) => {
  return (
    <TextField
      label={label}
      type="date"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      error={error}
      helperText={helperText}
      required={required}
      fullWidth={fullWidth}
      InputLabelProps={{
        shrink: true,
      }}
      inputProps={{
        max: '9999-12-31', // Máximo suportado
      }}
    />
  );
};
