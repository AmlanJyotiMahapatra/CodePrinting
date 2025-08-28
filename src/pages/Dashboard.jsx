// import React from 'react';
// import {
//   Typography,
//   Grid,
//   Card,
//   CardContent,
//   Box,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
// } from '@mui/material';
// import {
//   QrCode as QrCodeIcon,
//   Print as PrintIcon,
//   Cancel as CancelIcon,
//   CheckCircle as CheckCircleIcon,
// } from '@mui/icons-material';
// import StatCard from '../components/ui/StatCard';
// import StatusChip from '../components/common/StatusChip';
// import useStore from '../store';

// const Dashboard = () => {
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
//                       <TableCell>PO</TableCell>
//                       <TableCell>LOT No</TableCell>
//                       <TableCell>Batch No</TableCell>
//                       <TableCell>No. of Prints</TableCell>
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

// export default Dashboard;

import React, { useEffect, useState } from 'react';
import {
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  QrCode as QrCodeIcon,
  Print as PrintIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import StatCard from '../components/ui/StatCard';
import StatusChip from '../components/common/StatusChip';

const Dashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("http://103.174.226.196:8080/QRPrintingAPI/rest/nsl/operatorInterface/get-dashboard-details", {
      headers: { "Content-Type": "application/json" },
    })
      .then(res => res.json())
      .then(res => {
        if (res.statusCode === 200) {
          setData(res.response);
        }
      })
      .catch(err => console.error("Dashboard fetch failed:", err));
  }, []);

  if (!data) {
    return <Typography>Loading...</Typography>;
  }

  const { productionOrders, printedCount } = data;

  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        QR Code Printing Dashboard
      </Typography>

      {/* Stat Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Printed"
            value={printedCount}
            icon={QrCodeIcon}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Printers"
            value={2 /* Replace with actual active printers API if available */}
            icon={PrintIcon}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Rejected Codes"
            value={0 /* Replace with rejected count if API provides */}
            icon={CancelIcon}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Success Rate"
            value="98.5%" // You can calculate this if API gives usedCount vs printedCount
            icon={CheckCircleIcon}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Recent Activity Table */}
      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Print Activity
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Print Job Id</TableCell>
                      <TableCell>Variety</TableCell>
                      <TableCell>LOT No</TableCell>
                      <TableCell>Batch No</TableCell>
                      <TableCell>No. of Prints</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {productionOrders.map((row) => (
                      <TableRow key={row.printJobId}> 
                        <TableCell>{row.printJobId}</TableCell>
                        <TableCell>{row.variety}</TableCell>
                        <TableCell>{row.lotNo}</TableCell>
                        <TableCell>{row.batchNumber}</TableCell>
                        <TableCell>{row.printedCount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Status
              </Typography>
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">FTP Connection</Typography>
                  <StatusChip status="active" />
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">Database</Typography>
                  <StatusChip status="active" />
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">Print Queue</Typography>
                  <StatusChip status="active" />
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Last CSV Sync</Typography>
                  <Typography variant="body2" color="text.secondary">
                    5 min ago
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
