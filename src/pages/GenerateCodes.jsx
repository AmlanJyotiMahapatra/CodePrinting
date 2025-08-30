// import React, { useEffect, useState } from "react";
// import {
//   Box,
//   Typography,
//   Card,
//   CardContent,
//   Button,
//   TextField,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
//   IconButton,
//   TablePagination,
//   MenuItem,
// } from "@mui/material";
// import { Edit as EditIcon, Add as AddIcon } from "@mui/icons-material";
// import { BaseUrl } from "../utils/constants";
// import useNotification from '../hooks/useNotification';

// const GenerateCodes = () => {
//   const { printers, printHistory, rejectedCodes } = useStore();

//   const activePrinters = printers.filter(p => p.status === 'active').length;
//   const recentHistory = printHistory.slice(0, 5);

//   return (
//     <Box>
//       <Typography variant="h4" gutterBottom fontWeight="bold">
//         QR Code Printing Dashboard
//       </Typography>

//       <Grid container spacing={3} sx={{ mb: 4 }}>
//         <Grid item xs={12} sm={6} md={3}>
//           <StatCard
//             title="Total Printed"
//             value="1,234"
//             icon={QrCodeIcon}
//             color="primary"
//           />
//         </Grid>
//         <Grid item xs={12} sm={6} md={3}>
//           <StatCard
//             title="Active Printers"
//             value={activePrinters}
//             icon={PrintIcon}
//             color="success"
//           />
//         </Grid>
//         <Grid item xs={12} sm={6} md={3}>
//           <StatCard
//             title="Rejected Codes"
//             value={rejectedCodes.length}
//             icon={CancelIcon}
//             color="error"
//           />
//         </Grid>
//         <Grid item xs={12} sm={6} md={3}>
//           <StatCard
//             title="Success Rate"
//             value="98.5%"
//             icon={CheckCircleIcon}
//             color="info"
//           />
//         </Grid>
//       </Grid>

//       <Grid container spacing={3}>
//         <Grid item xs={12} lg={8}>
//           <Card>
//             <CardContent>
//               <Typography variant="h6" gutterBottom>
//                 Recent Print Activity
//               </Typography>
//               <TableContainer>
//                 <Table>
//                   <TableHead>
//                     <TableRow>
//                       <TableCell>UID</TableCell>
//                       <TableCell>Product</TableCell>
//                       <TableCell>Batch</TableCell>
//                       <TableCell>Status</TableCell>
//                       <TableCell>Timestamp</TableCell>
//                     </TableRow>
//                   </TableHead>
//                   <TableBody>
//                     {recentHistory.map((row) => (
//                       <TableRow key={row.id}>
//                         <TableCell>{row.uid}</TableCell>
//                         <TableCell>{row.product}</TableCell>
//                         <TableCell>{row.batch}</TableCell>
//                         <TableCell>
//                           <StatusChip status={row.status} />
//                         </TableCell>
//                         <TableCell>{row.timestamp}</TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </TableContainer>
//             </CardContent>
//           </Card>
//         </Grid>

//         <Grid item xs={12} lg={4}>
//           <Card>
//             <CardContent>
//               <Typography variant="h6" gutterBottom>
//                 System Status
//               </Typography>
//               <Box sx={{ space: 2 }}>
//                 <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
//                   <Typography variant="body2">FTP Connection</Typography>
//                   <StatusChip status="active" />
//                 </Box>
//                 <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
//                   <Typography variant="body2">Database</Typography>
//                   <StatusChip status="active" />
//                 </Box>
//                 <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
//                   <Typography variant="body2">Print Queue</Typography>
//                   <StatusChip status="active" />
//                 </Box>
//                 <Box display="flex" justifyContent="space-between" alignItems="center">
//                   <Typography variant="body2">Last CSV Sync</Typography>
//                   <Typography variant="body2" color="text.secondary">
//                     5 min ago
//                   </Typography>
//                 </Box>
//               </Box>
//             </CardContent>
//           </Card>
//         </Grid>
//       </Grid>
//     </Box>
//   );
// };

// export default GenerateCodes;


import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Grid,
  CircularProgress,
} from "@mui/material";
import { BaseUrl } from "../utils/constants";
import useNotification from "../hooks/useNotification";

const GenerateCodes = () => {
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ used: 0, unused: 0 });
  const { notify } = useNotification();

// Fetch used/unused codes count
const fetchCounts = async () => {
  try {
    const response = await fetch(
      `${BaseUrl}rest/nsl/operatorInterface/printCodes/get-used-and-unused-codes-count`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
      }
    );
    const data = await response.json();

    if (response.ok && data.response) {
      setCounts({
        used: data.response.usedCodesCount,
        unused: data.response.unusedCodesCount,
      });
    } else {
      // if response is null -> show NA
      setCounts({ used: "NA", unused: "NA" });
      notify(data.message || "Error fetching codes count", "error");
    }
  } catch (err) {
    setCounts({ used: "NA", unused: "NA" });
    notify("Error fetching codes count", "error");
  }
};
// Generate codes
const generateCodes = async () => {
  if (!quantity || isNaN(quantity) || Number(quantity) <= 0) {
    notify("Please enter a valid quantity", "error");
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(
      `${BaseUrl}rest/nsl/operatorInterface/printCodes/generate-unique-codes`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: Number(quantity) }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      notify("Codes generated successfully!", "success");
      setQuantity(""); // ✅ reset quantity after success
      fetchCounts();   // ✅ refresh counts
    } else {
      // show backend error message
      notify(data.message || "Error generating codes", "error");

      // ✅ reset counts and quantity if backend failed
      if (!data.response) {
        // setCounts({ used: "NA", unused: "NA" });
        setQuantity(""); 
      }
    }
  } catch (err) {
    notify("Error generating codes", "error");
    // ✅ also reset quantity on network errors
    setQuantity(""); 
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchCounts();
  }, []);

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        UID Generator
      </Typography>

<Card sx={{ mb: 3, display: "flex", alignItems: "center" }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Number of UIDs
          </Typography>
      <Box display="flex" gap={2} alignItems="center">
            <TextField
              label="no of uid's"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <Button
              variant="contained"
              color="primary"
              onClick={generateCodes}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : "Generate"}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Codes Count Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <center>
              <Typography variant="h6" fontWeight="bold">USED CODES</Typography>
              <Typography variant="h4" color="error">
                {counts.used}
              </Typography>
              </center>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <center>
              <Typography variant="h6" fontWeight="bold">UNUSED CODES</Typography>
              <Typography variant="h4" color="primary">
                {counts.unused}
              </Typography>
              </center>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default GenerateCodes;
