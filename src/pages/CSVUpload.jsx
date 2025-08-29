import React, { useRef, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from '@mui/material';
import {
  UploadFile as UploadFileIcon,
  CloudUpload as CloudUploadIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import useNotification from '../hooks/useNotification';
import { BaseUrl } from '../utils/constants';

const parseCSV = async (file) => {
  // Very basic CSV parsing without external libs (assumes simple CSV).
  // For production, prefer PapaParse.
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(',').map(c => c.trim());
    const obj = {};
    headers.forEach((h, i) => { obj[h] = cols[i] ?? ''; });
    return obj;
  });

  return { headers, rows };
};

const CSVUpload = () => {
  const fileInputRef = useRef(null);
  const { notify } = useNotification();

  const [file, setFile] = useState(null);
  const [filename, setFilename] = useState('');
  const [error, setError] = useState('');

  const [progressOpen, setProgressOpen] = useState(false);
  const [progressValue, setProgressValue] = useState(0);
  const [processing, setProcessing] = useState(false);

  const [resultOpen, setResultOpen] = useState(false);
  const [result, setResult] = useState({
    total: 0,
    successCount: 0,
    failureCount: 0,
    failures: [], // [{index, reason}]
  });

  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e) => {
    setError('');
    const f = e.target.files?.[0];
    if (!f) return;

    if (f.type !== 'text/csv' && !f.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a valid .csv file.');
      setFile(null);
      setFilename('');
      return;
    }

    setFile(f);
    setFilename(f.name);
  };

  const simulateRowUpload = async (row, index) => {
    // Simulate API call latency
    await new Promise((r) => setTimeout(r, 60));
    // Simulate a deterministic failure case: if any required field is missing
    // Adjust as per your schema; here we check if any value is empty
    const hasEmpty = Object.values(row).some((v) => v === '' || v == null);
    if (hasEmpty) {
      return { ok: false, reason: 'Missing required field(s)' };
    }
    // Additional simulated failure: every 13th row fails
    if ((index + 1) % 13 === 0) {
      return { ok: false, reason: 'Server rejected row' };
    }
    return { ok: true };
  };

  const handleUpload = async () => {
    try {
      setError('');
      if (!file) {
        setError('Select a CSV file to upload.');
        return;
      }

      const { headers, rows } = await parseCSV(file);
      if (rows.length === 0) {
        setError('CSV has no data rows.');
        return;
      }

      // Start progress modal
      setProgressValue(0);
      setProgressOpen(true);
      setProcessing(true);

      const total = rows.length;
      let successCount = 0;
      let failures = [];

      for (let i = 0; i < total; i++) {
        // In real app, call your API here; pass rows[i].
        const res = await simulateRowUpload(rows[i], i);
        if (res.ok) successCount++;
        else failures.push({ index: i + 1, reason: res.reason });

        const pct = Math.round(((i + 1) / total));
        setProgressValue(pct);
      }

      setProgressOpen(true);
      setProcessing(true);

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${BaseUrl}rest/nsl/operatorInterface/excel/upload-sap-details`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      setProgressValue(100); // since it's a single upload



      // Finish progress
      setProcessing(false);
      setProgressOpen(false);

      const summary = {
        total,
        successCount,
        failureCount: failures.length,
        failures,
      };
      setResult(summary);
      setResultOpen(true);

      notify(`Upload completed: ${successCount} success, ${failures.length} failed.`, failures.length ? 'warning' : 'success');
    } catch (err) {
      setProcessing(false);
      setProgressOpen(false);
      setError(err.message || 'Failed to process CSV.');
    }
  };

  const handleResultOk = () => {
    setResultOpen(false);
    // Optionally reset the form
    // setFile(null); setFilename('');
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
          Upload PO Details
      </Typography>

      <Card>
        <CardContent>
          <Typography variant="body1" gutterBottom>
            Upload a CSV file for processing. A progress modal will show during upload; on completion, a summary will appear.
          </Typography>

          {!!error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Selected File"
                value={filename}
                placeholder="No file selected"
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <Button
                      variant="outlined"
                      startIcon={<UploadFileIcon />}
                      onClick={handleSelectFile}
                    >
                      Choose File
                    </Button>
                  ),
                }}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={onFileChange}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<CloudUploadIcon />}
                onClick={handleUpload}
                disabled={!file || processing}
              >
                {processing ? 'Uploading...' : 'Upload & Process'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Progress Modal */}
      <Dialog open={progressOpen} fullWidth maxWidth="sm">
        <DialogTitle>Uploading CSV</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 1 }}>
            <LinearProgress variant="determinate" value={progressValue} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }} align="center">
              {progressValue}%
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Result Summary Modal */}
      <Dialog open={resultOpen} onClose={handleResultOk} fullWidth maxWidth="md">
        <DialogTitle>
          Upload Summary
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 2 }}>
            <Alert
              icon={<CheckCircleIcon fontSize="inherit" />}
              severity={result.failureCount ? 'warning' : 'success'}
            >
              Total: {result.total} • Uploaded: {result.successCount} • Failed: {result.failureCount}
            </Alert>
          </Box>

          {result.failureCount > 0 && (
            <Paper variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 120 }}>Row #</TableCell>
                    <TableCell>Reason</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {result.failures.map((f, idx) => (
                    <TableRow key={`${f.index}-${idx}`}>
                      <TableCell>{f.index}</TableCell>
                      <TableCell>{f.reason}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleResultOk} variant="contained">OK</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CSVUpload;
