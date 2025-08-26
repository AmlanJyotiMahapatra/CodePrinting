import React, { useState } from 'react';
import {
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import useStore from '../store';
import useNotification from '../hooks/useNotification';

const RejectedCodes = () => {
  const { rejectedCodes, addRejectedCode } = useStore();
  const { notify } = useNotification();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    uid: '',
    reason: '',
  });

  const handleOpenDialog = () => {
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setFormData({ uid: '', reason: '' });
  };

  const handleInputChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  const handleSubmit = () => {
    if (!formData.uid || !formData.reason) {
      notify('Please fill all fields', 'error');
      return;
    }

    addRejectedCode(formData);
    notify('Code marked as rejected!', 'success');
    handleCloseDialog();
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Rejected Codes
        </Typography>
        <Button
          variant="contained"
          color="error"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
        >
          Report Rejection
        </Button>
      </Box>

      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>UID</TableCell>
                  <TableCell>Rejection Reason</TableCell>
                  <TableCell>Reported At</TableCell>
                  <TableCell>Reported By</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rejectedCodes.map((rejection) => (
                  <TableRow key={rejection.id}>
                    <TableCell>{rejection.uid}</TableCell>
                    <TableCell>{rejection.reason}</TableCell>
                    <TableCell>{rejection.timestamp}</TableCell>
                    <TableCell>{rejection.reportedBy}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Report Code Rejection</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              fullWidth
              label="UID or QR Code"
              value={formData.uid}
              onChange={handleInputChange('uid')}
              placeholder="Scan QR or enter UID manually"
              required
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Rejection Reason"
              value={formData.reason}
              onChange={handleInputChange('reason')}
              placeholder="Describe why this code is being rejected..."
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            color="error"
            disabled={!formData.uid || !formData.reason}
          >
            Report Rejection
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RejectedCodes;
