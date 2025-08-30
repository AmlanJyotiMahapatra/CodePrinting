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
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh', // full viewport height
      }}
    >
      <Typography>Loading...</Typography>
    </Box>
  );
}

  const { productionOrders, printedCount } = data;

  return (
    <Box sx={{
       p: 1,
      minHeight: "100vh", // full screen height
    background: "linear-gradient(to bottom, #DA251C 50%, #f5f5f5 50%)",
    backgroundAttachment: "fixed", // keeps it fixed
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
    borderRadius: 5
     }}>
      <Typography variant="h5" gutterBottom fontWeight="bold"sx={{ color: "white" }}>
        QR Code Printing Dashboard
      </Typography>

      {/* Stat Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}
        >
          <Box sx={{ borderRadius: 5, overflow: "hidden" }}>
      <StatCard
        title="Total Printed"
        value={printedCount}
        icon={QrCodeIcon}
        color="primary"
      />
    </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ borderRadius: 5, overflow: "hidden" }}>
          <StatCard
            title="Active Printers"
            value={2 /* Replace with actual active printers API if available */}
            icon={PrintIcon}
            color="success"
          />
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ borderRadius: 5, overflow: "hidden" }}>
          <StatCard
            title="Rejected Codes"
            value={0 /* Replace with rejected count if API provides */}
            icon={CancelIcon}
            color="error"
          />
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ borderRadius: 5, overflow: "hidden" }}>
          <StatCard
            title="Success Rate"
            value="98.5%" // You can calculate this if API gives usedCount vs printedCount
            icon={CheckCircleIcon}
            color="info"
          />
          </Box>
        </Grid>
      </Grid>

      {/* Recent Activity Table */}
      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Box sx={{ borderRadius: 5, overflow: "hidden" }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Print Activity
              </Typography>
             
<Box display="flex" justifyContent="center">
  <TableContainer>
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell align="center">Print Job Id</TableCell>
          <TableCell align="center">Variety</TableCell>
          <TableCell align="center">LOT No</TableCell>
          <TableCell align="center">Batch No</TableCell>
          <TableCell align="center">No. of Prints</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {productionOrders.map((row) => (
          <TableRow key={row.printJobId}>
            <TableCell align="center">{row.printJobId}</TableCell>
            <TableCell align="center">{row.variety}</TableCell>
            <TableCell align="center">{row.lotNo}</TableCell>
            <TableCell align="center">{row.batchNumber}</TableCell>
            <TableCell align="center">{row.printedCount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
</Box>
            </CardContent>
          </Card>
          </Box>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Box sx={{ borderRadius: 5, overflow: "hidden" }}>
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
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
