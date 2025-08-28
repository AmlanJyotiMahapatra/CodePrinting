// import React, { useEffect, useState } from 'react';
// import {
//   Typography,
//   Card,
//   CardContent,
//   Button,
//   Box,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
//   TextField,
//   MenuItem,
//   Grid,
//   IconButton,
//   CircularProgress,
// } from '@mui/material';
// import {
//   Download as DownloadIcon,
//   Visibility as VisibilityIcon,
//   Refresh as RefreshIcon,
// } from '@mui/icons-material';
// import StatusChip from '../components/common/StatusChip';
// import useStore from '../store';
// import useNotification from '../hooks/useNotification';
// import { BaseUrl } from '../utils/constants';

// const PrintHistory = () => {
//   const { printHistory } = useStore();
//   const { notify } = useNotification();
//   const [history, setHistory] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [filters, setFilters] = useState({
//     productCode: "",
//     mfgDate: "",
//     expDate: "",
//   });

//   // Fetch print history
//   const fetchHistory = async () => {
//     debugger;
//     setLoading(true);
//     try {
//       const response = await fetch(
//         `${BaseUrl}rest/nsl/operatorInterface/printCodes/get-all-printed-jobs`,
//         {
//           method: "GET",
//           headers: { "Content-Type": "application/json" },
//         }
//       );
//       const data = await response.json();

//       if (response.ok && data.response) {
//         setHistory(data.response);
//       } else {
//         notify(data.message || "Failed to fetch print history", "error");
//       }
//     } catch (err) {
//       notify("Error fetching print history", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchHistory();
//   }, []);

//   const handleFilterChange = (field) => (event) => {
//     setFilters({ ...filters, [field]: event.target.value });
//   };

//   const handleResetFilters = () => {
//     setFilters({ productCode: "", mfgDate: "", expDate: "", });
//   };

//   const handleExport = () => {
//     notify('Report exported successfully!', 'success');
//   };

//   const handleView = (record) => {
//     notify(`Viewing QR for ${record.uid}`, 'info');
//   };

//   const filteredHistory = history.filter((record) => {
//     if (filters.productCode && record.variety !== filters.productCode)
//       return false;
//     if (filters.mfgDate && record.manufactureDate !== filters.mfgDate)
//       return false;
//     if (filters.expDate && record.expiryDate !== filters.expDate) return false;
//     return true;
//   });

//   return (
//     <Box>
//       <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
//         <Typography variant="h4" fontWeight="bold">
//           Print History
//         </Typography>
//         <Button
//           variant="outlined"
//           startIcon={<DownloadIcon />}
//           onClick={handleExport}
//         >
//           Export Report
//         </Button>
//       </Box>

//       <Card sx={{ mb: 3 }}>
//         <CardContent>
//           <Typography variant="h6" gutterBottom>
//             Filters
//           </Typography>
//           <Grid container spacing={2} alignItems="center">
//             {/* Product Code */}
//             <Grid item xs={12} sm={6} md={3}>
//               <TextField
//                 fullWidth
//                 label="Product Code"
//                 value={filters.productCode}
//                 onChange={handleFilterChange('productCode')}
//                 size="small"
//               />
//             </Grid>

//             {/* MFG Date */}
//             <Grid item xs={12} sm={6} md={3}>
//               <TextField
//                 fullWidth
//                 label="MFG Date"
//                 type="date"
//                 value={filters.mfgDate}
//                 onChange={handleFilterChange('mfgDate')}
//                 size="small"
//                 InputLabelProps={{ shrink: true }}
//               />
//             </Grid>

//             {/* EXP Date */}
//             <Grid item xs={12} sm={6} md={3}>
//               <TextField
//                 fullWidth
//                 label="EXP Date"
//                 type="date"
//                 value={filters.expDate}
//                 onChange={handleFilterChange('expDate')}
//                 size="small"
//                 InputLabelProps={{ shrink: true }}
//               />
//             </Grid>

//             <Grid item xs={12} sm={6} md={3}>
//               <Button
//                 variant="outlined"
//                 startIcon={<RefreshIcon />}
//                 onClick={handleResetFilters}
//                 fullWidth
//               >
//                 Reset
//               </Button>
//             </Grid>
//           </Grid>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardContent>
//           {loading ? (
//             <Box display="flex" justifyContent="center" py={4}>
//               <CircularProgress />
//             </Box>
//           ) : (
//             <TableContainer component={Paper}>
//               <Table>
//                 <TableHead>
//                   <TableRow>
//                     <TableCell>Print Job ID</TableCell>
//                     <TableCell>Variety</TableCell>
//                     <TableCell>Lot No</TableCell>
//                     <TableCell>Batch No</TableCell>
//                     <TableCell>Printed Count</TableCell>
//                     <TableCell>Production Order</TableCell>
//                     <TableCell>No. of Prints Given</TableCell>
//                     <TableCell>MFG Date</TableCell>
//                     <TableCell>EXP Date</TableCell>
//                     <TableCell>Used Count</TableCell>
//                     <TableCell align="center">Actions</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 <TableBody>
//                   {filteredHistory.map((record) => (
//                     <TableRow key={record.printJobId}>
//                       <TableCell>{record.printJobId}</TableCell>
//                       <TableCell>{record.variety}</TableCell>
//                       <TableCell>{record.lotNo}</TableCell>
//                       <TableCell>{record.batchNumber}</TableCell>
//                       <TableCell>{record.printedCount}</TableCell>
//                       <TableCell>{record.productionOrderNumber}</TableCell>
//                       <TableCell>{record.noOfPrintsGiven}</TableCell>
//                       <TableCell>{record.manufactureDate}</TableCell>
//                       <TableCell>{record.expiryDate}</TableCell>
//                       <TableCell>{record.usedCount}</TableCell>
//                       <TableCell align="center">
//                         <IconButton
//                           color="primary"
//                           onClick={() => handleView(record)}
//                           size="small"
//                         >
//                           <VisibilityIcon />
//                         </IconButton>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                   {filteredHistory.length === 0 && (
//                     <TableRow>
//                       <TableCell colSpan={11} align="center">
//                         No records found
//                       </TableCell>
//                     </TableRow>
//                   )}
//                 </TableBody>
//               </Table>
//             </TableContainer>
//           )}
//         </CardContent>
//       </Card>
//     </Box >
//   );
// };

// export default PrintHistory;


import React, { useEffect, useState } from 'react';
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
  Grid,
  IconButton,
  CircularProgress,
  TablePagination,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import StatusChip from '../components/common/StatusChip';
import useStore from '../store';
import useNotification from '../hooks/useNotification';
import { BaseUrl } from '../utils/constants';

const PrintHistory = () => {
  const { notify } = useNotification();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    productCode: "",
    mfgDate: "",
    expDate: "",
  });

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Fetch print history
  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${BaseUrl}rest/nsl/operatorInterface/printCodes/get-all-printed-jobs`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );
      const data = await response.json();

      if (response.ok && data.response) {
        setHistory(data.response);
      } else {
        notify(data.message || "Failed to fetch print history", "error");
      }
    } catch (err) {
      notify("Error fetching print history", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFilterChange = (field) => (event) => {
    setFilters({ ...filters, [field]: event.target.value });
    setPage(0); // reset page on filter change
  };

  const handleResetFilters = () => {
    setFilters({ productCode: "", mfgDate: "", expDate: "" });
    setPage(0);
  };

  const handleExport = () => {
    notify('Report exported successfully!', 'success');
  };

  const handleView = (record) => {
    notify(`Viewing QR for ${record.printJobId}`, 'info');
  };

  const filteredHistory = history.filter((record) => {
    if (filters.productCode && record.variety !== filters.productCode)
      return false;
    if (filters.mfgDate && record.manufactureDate !== filters.mfgDate)
      return false;
    if (filters.expDate && record.expiryDate !== filters.expDate) return false;
    return true;
  });

  // Paginated data
  const paginatedHistory = filteredHistory.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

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

      {/* Filters */}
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

      {/* Table with Pagination */}
      <Card>
        <CardContent>
          {loading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Print Job ID</TableCell>
                      <TableCell>Variety</TableCell>
                      <TableCell>Lot No</TableCell>
                      <TableCell>Batch No</TableCell>
                      <TableCell>Printed Count</TableCell>
                      <TableCell>Production Order</TableCell>
                      <TableCell>No. of Prints Given</TableCell>
                      <TableCell>MFG Date</TableCell>
                      <TableCell>EXP Date</TableCell>
                      <TableCell>Used Count</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedHistory.map((record) => (
                      <TableRow key={record.printJobId}>
                        <TableCell>{record.printJobId}</TableCell>
                        <TableCell>{record.variety}</TableCell>
                        <TableCell>{record.lotNo}</TableCell>
                        <TableCell>{record.batchNumber}</TableCell>
                        <TableCell>{record.printedCount}</TableCell>
                        <TableCell>{record.productionOrderNumber}</TableCell>
                        <TableCell>{record.noOfPrintsGiven}</TableCell>
                        <TableCell>{record.manufactureDate}</TableCell>
                        <TableCell>{record.expiryDate}</TableCell>
                        <TableCell>{record.usedCount}</TableCell>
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
                    {filteredHistory.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={11} align="center">
                          No records found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination Control */}
              <TablePagination
                component="div"
                count={filteredHistory.length}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default PrintHistory;
