import React from 'react';
import { Chip } from '@mui/material';

const StatusChip = ({ status }) => {
  const getColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'printed':
      case 'active':
      case 'online':
        return 'success';
      case 'rejected':
      case 'inactive':
      case 'offline':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Chip 
      label={status} 
      color={getColor(status)} 
      size="small" 
      variant="filled"
    />
  );
};

export default StatusChip;
