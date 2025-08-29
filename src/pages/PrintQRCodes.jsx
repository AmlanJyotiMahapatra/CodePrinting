import React, { useEffect, useRef, useState } from 'react';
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


  const initialFormData = {
    product: '',
    batch: '',
    printer: '',
    quantity: 1,
    productionOrder: '',
    variety: '',
    lotNo: '',
    indentNumber: '',
    crop: '',
    packSize: '',
    mfgDate: '',
    expiryDate: '',
    mrp: '',
    unitPrice: '',
    companyName: '',
    template: '',
    sachets: ''
  };

  const [formData, setFormData] = useState(initialFormData);


  const [productionOrders, setProductionOrders] = useState([]);
  const [currentVarieties, setCurrentVarieties] = useState([]);
  const [currentLotNos, setCurrentLotNos] = useState([]);

  const fetchPrintedJobs = async () => {
    try {
      const res = await fetch(
        `${BaseUrl}rest/nsl/operatorInterface/printCodes/get-all-printed-jobs`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      const data = await res.json();

      if (data?.statusCode === 200) {
        setPrintJobs(data.response);
      } else {
        console.warn("Unexpected response:", data);
        setPrintJobs([]);
      }
    } catch (error) {
      console.error("Error fetching printed jobs:", error);
      setPrintJobs([]);
    }
  };

  useEffect(() => {
    // Preload with mock data on mount
    fetchPrintedJobs();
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

    if (field === "productionOrder") {
      const selectedOrder = productionOrders.find(order => order.productionOrderNo === value);

      // Extract varieties and lotNos from the array of objects
      const varietyList = selectedOrder?.varieties?.map(v => v.variety) || [];
      const lotNoList = selectedOrder?.varieties?.map(v => v.lotNo) || [];

      const autoVariety = varietyList.length === 1 ? varietyList[0] : '';
      const autoLotNo = lotNoList.length === 1 ? lotNoList[0] : '';

      setCurrentVarieties(varietyList);
      setCurrentLotNos(lotNoList);

      setFormData({
        ...formData,
        productionOrder: value,
        variety: autoVariety,
        lotNo: autoLotNo
      });

      return;
    }

    // Validate expiry date
    if (field === "expiryDate" && formData.mfgDate && value) {
      const mfg = new Date(formData.mfgDate);
      const expiry = new Date(value);

      if (expiry <= mfg) {
        alert("Expiry Date must be greater than Manufacturing Date!");
        event.target.value = formData.expiryDate || "";
        return;
      }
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
        // const orderNumbers = data.response.map(order => order.productionOrderNo);
        setProductionOrders(data.response);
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
  const pollIntervalRef = useRef(null);

  const handlePrint = async () => {
    setPrinting(true);
    setProgressOpen(true);
    setCurrentCount(0);
    setTotalCount(parseInt(formData.sachets) || 0);

    try {
      const printerDetails = activePrinters.find(pr => pr.id === formData.printer);

      const payload = {
        printJobId: 0,
        productionOrderNo: formData.productionOrder,
        printerIp: printerDetails?.ipAddress || "",
        lotNo: formData.lotNo || "",
        variety: formData.variety || "",
        packSize: formData.packSize,
        packUnit: "kg",
        manufactureDate: formData.mfgDate,
        expiryDate: formData.expiryDate,
        mrp: parseFloat(formData.mrp).toFixed(1),
        unitPrice: parseFloat(formData.unitPrice).toFixed(1),
        batchNumber: formData.batch || "BATCH-2025-001",
        templateName: formData.template || "Template-A",
        qtySatchesToPrint: parseInt(formData.sachets),
        useShortUrl: "YES"
      };

      const response = await fetch(
        `${BaseUrl}rest/nsl/operatorInterface/printCodes/save-print-code-details`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'userId': '1' },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) throw new Error(`Server responded with ${response.status}`);

      const result = await response.json();
      const parsedResponse = JSON.parse(result.response); // {"id":13,"printedCount":0}

      if (!parsedResponse?.id) throw new Error("No job ID returned from API");

      const printJobId = parsedResponse.id;

      // ✅ Start polling
      startPolling(printJobId, parseInt(formData.sachets));
    } catch (error) {
      console.error("Error saving print job:", error);
      alert("Failed to save print job. Please try again.");
      setPrinting(false);
      setProgressOpen(false);
    }
  };

  const startPolling = (id, targetTotal) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    pollIntervalRef.current = setInterval(async () => {
      try {
        const statusResponse = await fetch(
          `${BaseUrl}rest/nsl/operatorInterface/printCodes/view-print-code-status`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
          }
        );

        const statusData = await statusResponse.json();

        // ✅ API returns {statusCode, message, response: 2}
        const currentCodeCount = Number(statusData?.response) || 0;

        setCurrentCount(currentCodeCount);

        // ✅ Stop when done
        if (currentCodeCount >= targetTotal) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;

          setPrinting(false);
          setProgressOpen(false);
          notify(`Codes generation complete. Total: ${currentCodeCount}`);
        }
      } catch (error) {
        console.error("Polling error:", error);
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
        setPrinting(false);
        setProgressOpen(false);
      }
    }, 1000); // poll every second
  };

  // ✅ Cleanup when component unmounts
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, []);



  // Then just:
  const handleClear = () => {
    setFormData(initialFormData);
  };

  // ✅ Pause/Stop just close the modal
  const handlePause = () => {
    setProgressOpen(true);
    setPrinting(false);
  };
  // const handleStop = () => {
  //   setProgressOpen(false);
  //   setPrinting(false);
  // };

  const handleStop = async (jobId) => {
    console.log(`Stopped job ${jobId}`);
    setProgressOpen(false);

    try {
      const response = await fetch(`${BaseUrl}rest/nsl/operatorInterface/printCodes/stop-printing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: jobId }),
      });

      if (!response.ok) {
        throw new Error(`Failed to stop job ${jobId}`);
      }

      // Optionally handle response data
      const result = await response.json();
      console.log('API response:', result);

      // Update state
      setPrintJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, status: 'Stopped' } : j
        )
      );
    } catch (error) {
      console.error('Error stopping job:', error);
      // Optionally show error to user
    }
  };

  const [templates, setTemplates] = useState([]);

  const fetchTemplates = async () => {
    try {
      const response = await fetch(
        `${BaseUrl}rest/nsl/operatorInterface/printers/templates/view-all-templates`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json();

      if (data.statusCode === 200 && Array.isArray(data.response)) {
        const templateNames = data.response.map((t) => t.templateName);
        setTemplates(templateNames);
      } else {
        console.error("Failed to fetch templates: Invalid response");
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    }
  };

  // Call this in useEffect
  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleReprint = (jobId) => {
    debugger;
    const selectedJob = printJobs.find((j) => j.printJobId === jobId);
    console.log("selectedJob : " + JSON.stringify(selectedJob));
    if (selectedJob) {
      setFormData({
        productionOrder: selectedJob.productionOrderNumber || "",
        variety: selectedJob.variety || "",
        lotNo: selectedJob.lotNo || "",
        batch: selectedJob.batchNumber || "",
        mfgDate: selectedJob.manufactureDate || "",
        expiryDate: selectedJob.expiryDate || "",
        sachets: selectedJob.printedCount || "",
        template: "Template-A", // default, API does not return template
        ...formData, // keep other existing fields
      });
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Product Details
      </Typography>

      <Card>
        <CardContent>
          {/* <Typography variant="h6" gutterBottom>
            Print Configuration
          </Typography> */}

          <Container maxWidth="xl">
            <Grid container spacing={2} alignItems="stretch">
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
                    sx={{
                      minWidth: 220, // <-- Ensures select stays wide and doesn't shrink
                    }}
                  >
                    <MenuItem value="">Select Production Order</MenuItem>
                    {productionOrders.map((order) => (
                      <MenuItem key={order.productionOrderNo} value={order.productionOrderNo}>
                        {order.productionOrderNo}
                      </MenuItem>
                    ))}
                  </TextField>

                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Variety"
                    value={formData.variety || ""}
                    InputProps={{
                      readOnly: true,       // <-- users cannot edit, but can copy
                    }}
                    // Or, if you want gray-out:
                    // disabled={true}
                    variant="outlined"
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Lot No"
                    value={formData.lotNo || ''}
                    InputProps={{
                      readOnly: true, // user cannot edit text, but can select or copy it
                    }}
                    variant="outlined"
                  />
                </Box>
              </Grid>

              {/* <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Indent Number"
                    value={formData.indentNumber}
                    onChange={handleInputChange('indentNumber')}
                    disabled={printing}
                  />
                </Box>
              </Grid> */}

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="Batch Number"
                    value={formData.batch}
                    onChange={handleInputChange('batch')}
                    disabled={printing}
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
                    select
                    label="Template"
                    value={formData.template}
                    onChange={handleInputChange("template")}
                    disabled={printing}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected) =>
                        !selected ? (
                          <span style={{ color: "#9e9e9e" }}>Select Template</span>
                        ) : (
                          selected
                        ),
                    }}
                  >
                    <MenuItem value="">
                      <span style={{ color: "#9e9e9e" }}>Select Template</span>
                    </MenuItem>

                    {templates.map((template, index) => (
                      <MenuItem key={index} value={template}>
                        {template}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ width: '100%' }}>
                  <TextField
                    fullWidth
                    label="No of Sachets"
                    type="number"
                    value={formData.sachets}
                    onChange={handleInputChange('sachets')}
                    inputProps={{ min: 1 }}
                    disabled={printing}
                  />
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
                        return p ? `${p.ipAddress}` : '';
                      },
                    }}
                  >
                    <MenuItem value="">
                      <span style={{ color: '#9e9e9e' }}>Select a printer</span>
                    </MenuItem>
                    {activePrinters.map((printer) => (
                      <MenuItem key={printer.id} value={printer.id}>
                        {printer.ipAddress}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Grid>

            </Grid>
          </Container>

          <Box
            sx={{
              mt: 3,
              display: 'flex',
              gap: 2,
              justifyContent: 'center', // <-- This centers the buttons horizontally
            }}
          >
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={handlePrint}
              disabled={printing || !formData.printer}
            >
              {printing ? 'Printing...' : 'Print'}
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

          {/* {printing && (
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
          )} */}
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
                  <TableCell>Print Job Id</TableCell>
                  <TableCell>PO</TableCell>
                  <TableCell>Variety</TableCell>
                  <TableCell>LOT No</TableCell>
                  <TableCell>Batch No</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>No of Prints Given</TableCell>
                  <TableCell>Printed Count</TableCell>
                  <TableCell>MFG Date</TableCell>
                  <TableCell>Expiry Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {printJobs.length > 0 ? (
                  printJobs
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)   // ✅ pagination
                    .map((job) => (
                      <TableRow key={job.printJobId}>
                        <TableCell>{job.printJobId}</TableCell>
                        <TableCell>{job.productionOrderNumber}</TableCell>
                        <TableCell>{job.variety}</TableCell>
                        <TableCell>{job.lotNo}</TableCell>
                        <TableCell>{job.batchNumber}</TableCell>
                        <TableCell>{job.noOfPrintsGiven}</TableCell>
                        <TableCell>{job.printedCount}</TableCell>
                        <TableCell>{job.printedCount}</TableCell>
                        <TableCell>{job.manufactureDate}</TableCell>
                        <TableCell>{job.expiryDate}</TableCell>
                        <TableCell>
                          <Tooltip title="Reprint">
                            <IconButton color="primary" onClick={() => handleReprint(job.printJobId)}>
                              <PrintIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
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
          {/* <Button onClick={handlePause} variant="outlined">Pause</Button>
          <Button onClick={handleStop} color="error" variant="contained">Continue</Button> */}
          <Button onClick={handleStop} color="error" variant="contained">Cancel</Button>
        </DialogActions>
      </Dialog>


    </Box >
  );
};

export default PrintQRCodes;
