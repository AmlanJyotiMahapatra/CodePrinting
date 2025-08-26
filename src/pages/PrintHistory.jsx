import React, { useState } from 'react';
import {
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Grid,
  IconButton,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import StatusChip from '../components/common/StatusChip';
import useStore from '../store';
import useNotification from '../hooks/useNotification';

const PrintHistory = () => {
  const { printHistory } = useStore();
  const { notify } = useNotification();
  const [filters, setFilters] = useState({
    status: '',
    product: '',
  });

  const handleFilterChange = (field) => (event) => {
    setFilters({ ...filters, [field]: event.target.value });
  };

  const handleResetFilters = () => {
    setFilters({ status: '', product: '' });
  };

  const handleExport = () => {
    notify('Report exported successfully!', 'success');
  };

  const handleView = (record) => {
    notify(`Viewing QR for ${record.uid}`, 'info');
  };

  const filteredHistory = printHistory.filter((record) => {
    if (filters.status && record.status !== filters.status) return false;
    if (filters.product && record.product !== filters.product) return false;
    return true;
  });

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Print History
        </Typography>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExport}
        >
          Export Report
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filters
          </Typography>
          <Grid container spacing={2} alignItems="center">
            {/* Product Code */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Product Code"
                value={filters.productCode}
                onChange={handleFilterChange('productCode')}
                size="small"
              />
            </Grid>

            {/* MFG Date */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="MFG Date"
                type="date"
                value={filters.mfgDate}
                onChange={handleFilterChange('mfgDate')}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* EXP Date */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="EXP Date"
                type="date"
                value={filters.expDate}
                onChange={handleFilterChange('expDate')}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleResetFilters}
                fullWidth
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>UID</TableCell>
                  <TableCell>Sequence No.</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Batch</TableCell>
                  <TableCell>Printer</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Timestamp</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredHistory.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{record.uid}</TableCell>
                    <TableCell>{record.sequenceNumber}</TableCell>
                    <TableCell>{record.product}</TableCell>
                    <TableCell>{record.batch}</TableCell>
                    <TableCell>{record.printer}</TableCell>
                    <TableCell>
                      <StatusChip status={record.status} />
                    </TableCell>
                    <TableCell>{record.timestamp}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        onClick={() => handleView(record)}
                        size="small"
                      >
                        <VisibilityIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box >
  );
};

export default PrintHistory;
