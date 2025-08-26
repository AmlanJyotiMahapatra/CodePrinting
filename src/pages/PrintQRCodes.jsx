import React, { useEffect, useState } from 'react';
import {
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Button,
  Box,
  Container,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  Tooltip,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Print as PrintIcon, Clear as ClearIcon, Pause, Stop, PlayArrow, Clear } from '@mui/icons-material';
import useStore from '../store';
import useNotification from '../hooks/useNotification';
import { BaseUrl } from '../utils/constants';
import mockPrintJobs from "../mock/printJobs";


const PrintQRCodes = () => {
  const { printers } = useStore();
  const { notify } = useNotification();
  const [printing, setPrinting] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false); // ✅ modal state
  const [printJobs, setPrintJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");


  const [formData, setFormData] = useState({
    product: '',
    batch: '',
    printer: '',
    quantity: 1,
  });
  const [productionOrders, setProductionOrders] = useState([]);

  useEffect(() => {
    // Preload with mock data on mount
    setPrintJobs(mockPrintJobs);
  }, []);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };


  const activePrinters = printers.filter(p => p.status === 'active');
const handleInputChange = (field) => (event) => {
  const value = event.target.value;

  // Validate expiry date
  if (field === "expiryDate" && formData.mfgDate && value) {
    const mfg = new Date(formData.mfgDate);
    const expiry = new Date(value);

    if (expiry <= mfg) {
      alert("Expiry Date must be greater than Manufacturing Date!");
      event.target.value = formData.expiryDate || "";
      return;    }
  }

  // Update state only if validation passes
  setFormData({ ...formData, [field]: value });
};


  const fetchProductionOrders = async () => {
    try {
      const response = await fetch(`${BaseUrl}rest/nsl/operatorInterface/get-distinct-production-orders`);

      if (!response.ok) {
        console.warn('Unexpected response status:', response.status);
        setProductionOrders([]);
        return;
      }

      const data = await response.json();

      if (data.statusCode === 200) {
        const orderNumbers = data.response.map(order => order.productionOrderNo);
        setProductionOrders(orderNumbers);
      } else {
        console.warn('Unexpected response message:', data.message);
        setProductionOrders([]);
      }

    } catch (error) {
      console.error('Error fetching production orders:', error);
      setProductionOrders([]);
    }
  };
  useEffect(() => {
    fetchProductionOrders();
  }, []);

  // Add to state
  const [currentCount, setCurrentCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  // Example: simulate progress
  useEffect(() => {
    let interval;
    if (printing && totalCount > 0) {
      interval = setInterval(() => {
        setCurrentCount(prev => {
          if (prev < totalCount) return prev + 1;
          clearInterval(interval);
          return prev;
        });
      }, 500); // update every 500ms (demo)
    }
    return () => clearInterval(interval);
  }, [printing, totalCount]);

  const handlePrint = async () => {
    setPrinting(true);
    setProgressOpen(true);
    setCurrentCount(0);
    setTotalCount(parseInt(formData.quantity) || 0); // ✅ use requested qty as total

    try {
      const printerDetails = activePrinters.find(pr => pr.id === formData.printer);

      const payload = {
        printJobId: 0,
        productName: formData.product,
        productionOrderNo: formData.productionOrder,
        printerIp: printerDetails?.ipAddress || "",
        lotNo: formData.lotNo || "", // Add if available
        variety: formData.variety || "", // Add if available
        crop: formData.crop || "", // Add if available
        packSize: formData.packSize,
        packUnit: "kg", // Assuming fixed
        manufactureDate: formData.mfgDate,
        expiryDate: formData.expiryDate,
        mrp: parseFloat(formData.mrp),
        unitPrice: parseFloat(formData.unitPrice),
        batchNumber: formData.batch,
        companyCode: formData.companyName,
        templateName: formData.template,
        qtySatchesToPrint: parseInt(formData.sachets),
        useShortUrl: "YES"
      };

      const response = await fetch(`${BaseUrl}rest/nsl/operatorInterface/printCodes/savePrintCodeDetails`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'userId': '1'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const result = await response.json();
      console.log("Print job saved:", result);

      // Optionally trigger actual print logic here
      // window.print() or react-to-print

    } catch (error) {
      console.error("Error saving print job:", error);
      alert("Failed to save print job. Please try again.");
      setPrinting(false);
      setProgressOpen(false);
    }
  };



  const handleClear = () => {
    setFormData({ product: '', batch: '', printer: '', quantity: 1 });
  };

  // ✅ Pause/Stop just close the modal
  const handlePause = () => {
    setProgressOpen(false);
    setPrinting(false);
  };
  // const handleStop = () => {
  //   setProgressOpen(false);
  //   setPrinting(false);
  // };

  const handleStop = (jobId) => {
    console.log(`Stopped job ${jobId}`);
    // later: call API to stop job
    // Optionally update state:
    setPrintJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, status: "Stopped" } : j
      )
    );
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Print QR Codes
      </Typography>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Print Configuration
          </Typography>

          <Container maxWidth="lg">
            <Grid container spacing={3} alignItems="stretch">
              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Production Order"
                    value={formData.productionOrder}
                    onChange={handleInputChange('productionOrder')}
                    select
                    disabled={printing}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected) =>
                        !selected ? (
                          <span style={{ color: '#9e9e9e' }}>Select Production Order</span>
                        ) : (
                          selected
                        ),
                    }}
                  >
                    <MenuItem value="">Select Production Order</MenuItem>
                    {productionOrders.map((orderNo, index) => (
                      <MenuItem key={index} value={orderNo}>
                        {orderNo}
                      </MenuItem>
                    ))}
                  </TextField>

                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Product Name"
                    value={formData.product}
                    onChange={handleInputChange('product')}
                    required
                    disabled={printing}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Batch Number"
                    value={formData.batch}
                    onChange={handleInputChange('batch')}
                    required
                    disabled={printing}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="MFG Date"
                    type="date"
                    value={formData.mfgDate}
                    onChange={handleInputChange('mfgDate')}
                    InputLabelProps={{ shrink: true }}
                    disabled={printing}
                    inputProps={{
        min: new Date().toISOString().split("T")[0] 
      }}
                    sx={{
                      "& .MuiInputBase-root": { height: "56px" },
                      "& input": { padding: "16.5px 14px" }
                    }}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Pack Size"
                    value={formData.packSize}
                    onChange={handleInputChange('packSize')}
                    disabled={printing}
                  />
                </Box>
              </Grid>

              {/* <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="GTIN No"
                    value={formData.gtin}
                    onChange={handleInputChange('gtin')}
                    disabled={printing}
                  />
                </Box>
              </Grid> */}

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="MRP (in INR)"
                    type="number"
                    value={formData.mrp}
                    onChange={handleInputChange('mrp')}
                    inputProps={{ min: 0 }}
                    disabled={printing}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Expiry Date"
                    type="date"
                    value={formData.expiryDate}
                    onChange={handleInputChange('expiryDate')}
                    InputLabelProps={{ shrink: true }}
                    disabled={printing}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Unit Price"
                    type="number"
                    value={formData.unitPrice}
                    onChange={handleInputChange('unitPrice')}
                    inputProps={{ min: 0 }}
                    disabled={printing}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="No of Sachets to be Printed"
                    type="number"
                    value={formData.sachets}
                    onChange={handleInputChange('sachets')}
                    inputProps={{ min: 1 }}
                    disabled={printing}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={12}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Company Name"
                    value={formData.companyName}
                    onChange={handleInputChange('companyName')}
                    disabled={printing}
                  />
                </Box>
              </Grid>





              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    select
                    label="Template"
                    value={formData.template}
                    onChange={handleInputChange('template')}
                    disabled={printing}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected) =>
                        !selected ? (
                          <span style={{ color: '#9e9e9e' }}>Select Template</span>
                        ) : (
                          selected
                        ),
                    }}
                  >
                    <MenuItem value="">Select Template</MenuItem>
                    <MenuItem value="Template-A">Template-A</MenuItem>
                    <MenuItem value="Template-B">Template-B</MenuItem>
                    <MenuItem value="Template-C">Template-C</MenuItem>
                  </TextField>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    select
                    label="Select Printer"
                    value={formData.printer}
                    onChange={handleInputChange('printer')}
                    required
                    disabled={printing}
                    helperText={activePrinters.length === 0 ? 'No active printers available' : ''}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected) => {
                        if (!selected) {
                          return <span style={{ color: '#9e9e9e' }}>Select a printer</span>;
                        }
                        const p = activePrinters.find(pr => pr.id === selected);
                        return p ? `${p.name} - ${p.ipAddress}` : '';
                      },
                    }}
                  >
                    <MenuItem value="">
                      <span style={{ color: '#9e9e9e' }}>Select a printer</span>
                    </MenuItem>
                    {activePrinters.map((printer) => (
                      <MenuItem key={printer.id} value={printer.id}>
                        {printer.name} - {printer.ipAddress}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Quantity"
                    value={formData.quantity}
                    onChange={handleInputChange('quantity')}
                    inputProps={{ min: 1, max: 1000 }}
                    disabled={printing}
                  />
                </Box>
              </Grid>
            </Grid>
          </Container>


          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={handlePrint}
              disabled={printing || activePrinters.length === 0}
            >
              {printing ? 'Printing...' : 'Print QR Codes'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={handleClear}
              disabled={printing}
            >
              Clear Form
            </Button>
          </Box>

          {printing && (
            <Box sx={{ mt: 3 }}>
              <LinearProgress />
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                sx={{ mt: 1 }}
              >
                Generating and printing QR codes...
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Print Jobs
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
            <TextField
              label="Search Jobs"
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchQuery("")}>
                      <Clear />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>UID</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Batch</TableCell>
                  <TableCell>Printer</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {printJobs.length > 0 ? (
                  printJobs
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage) // ✅ pagination slice
                    .map((job) => (
                      <TableRow key={job.id}>
                        <TableCell>{job.uid}</TableCell>
                        <TableCell>{job.product}</TableCell>
                        <TableCell>{job.batch}</TableCell>
                        <TableCell>{job.printer}</TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              color:
                                job.status === "Printed"
                                  ? "green"
                                  : job.status === "Failed"
                                    ? "red"
                                    : "orange",
                              fontWeight: "bold",
                            }}

                          >
                            {job.status}
                          </Typography>
                        </TableCell>
                        <TableCell>{job.timestamp}</TableCell>
                        <TableCell>
                          <Tooltip title="Resume">
                            <IconButton color="primary" onClick={() => handleResume(job.id)}>
                              <PlayArrow />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Stop">
                            <IconButton color="error" onClick={() => handleStop(job.id)}>
                              <Stop />
                            </IconButton>
                          </Tooltip>
                        </TableCell>

                      </TableRow>
                    ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No print jobs yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* ✅ Pagination Controls */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={printJobs.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </CardContent>
      </Card>



      {/* ✅ Progress Modal */}
      <Dialog open={progressOpen} onClose={handleStop} fullWidth maxWidth="sm">
        <DialogTitle>Printing in Progress</DialogTitle>
        <DialogContent>
          <LinearProgress
            variant={totalCount > 0 ? "determinate" : "indeterminate"}
            value={totalCount > 0 ? (currentCount / totalCount) * 100 : undefined}
          />
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mt: 2 }}
          >
            Generating and printing QR codes...
          </Typography>
          {totalCount > 0 && (
            <Typography
              variant="h6"
              align="center"
              sx={{ mt: 1, fontWeight: "bold" }}
            >
              {currentCount} / {totalCount}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePause} variant="outlined">Pause</Button>
          <Button onClick={handleStop} color="error" variant="contained">Stop</Button>
        </DialogActions>
      </Dialog>


    </Box >
  );
};

export default PrintQRCodes;
