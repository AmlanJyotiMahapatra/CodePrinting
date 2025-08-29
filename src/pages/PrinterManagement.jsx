import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TablePagination,
  MenuItem,
} from "@mui/material";
import { Edit as EditIcon, Add as AddIcon } from "@mui/icons-material";
import { BaseUrl } from "../utils/constants";
import useNotification from '../hooks/useNotification';

const PrinterManagement = () => {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPrinterId, setSelectedPrinterId] = useState(null);
  const { notify } = useNotification();

  const [formData, setFormData] = useState({
    plantName: "",
    lineName: "",
    printerIp: "",
    printerPort: "",
    printerName: "",
    isAvailable: true,
    active: true,
    plantNumber: "",
    lineNumber: "",
  });

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Search
  const [search, setSearch] = useState("");

const fetchPrinters = async () => {
  setLoading(true);
  try {
    const res = await fetch(
      `${BaseUrl}rest/nsl/operatorInterface/printers/view-all-printers`
    );
    if (!res.ok) throw new Error("Failed to fetch printers");
    const data = await res.json();
    setPrinters(data.response || []);
  } catch (err) {
    console.error("Error fetching printers:", err);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchPrinters();
  }, []);

  const handleOpenDialog = (printer = null) => {
    if (printer) {
      setEditMode(true);
      setSelectedPrinterId(printer.id);
      setFormData(printer);
    } else {
      setEditMode(false);
      setFormData({
        plantName: "",
        lineName: "",
        printerIp: "",
        printerPort: "",
        printerName: "",
        isAvailable: true,
        active: true,
        plantNumber: "",
        lineNumber: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const url = editMode
        ? `${BaseUrl}rest/nsl/operatorInterface/printers/update-printer/${selectedPrinterId}`
        : `${BaseUrl}rest/nsl/operatorInterface/printers/add-printer`;

      const method = editMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Save failed");
      await fetchPrinters();
      handleCloseDialog();
       if (editMode) {
        notify('Printer updated successfully', 'success');
      } else {
        notify('Printer added successfully', 'success');
      }

    } catch (err) {
      console.error("Error saving printer:", err);
    }
  };

  const filteredPrinters =
    Array.isArray(printers) && printers.length > 0
      ? printers.filter((p) =>
          Object.values(p).some((val) =>
            String(val).toLowerCase().includes(search.toLowerCase())
          )
        )
      : [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Printer Configuration
      </Typography>

      {/* Search & Add */}
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <TextField
              label="Search"
              variant="outlined"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
            >
              Add Printer
            </Button>
          </Box>

          {/* Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Printer Name</TableCell>
                  <TableCell>IP</TableCell>
                  <TableCell>Port</TableCell>
                  <TableCell>Plant</TableCell>
                  <TableCell>Line</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(rowsPerPage > 0
                  ? filteredPrinters.slice(
                      page * rowsPerPage,
                      page * rowsPerPage + rowsPerPage
                    )
                  : filteredPrinters
                ).map((printer, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{printer.printerName}</TableCell>
                    <TableCell>{printer.printerIp}</TableCell>
                    <TableCell>{printer.printerPort}</TableCell>
                    <TableCell>{printer.plantName}</TableCell>
                    <TableCell>{printer.lineName}</TableCell>
                    <TableCell>
                      {printer.active ? "Active" : "Inactive"}
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleOpenDialog(printer)}>
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            component="div"
            count={filteredPrinters.length}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>

      {/* Dialog for Add/Edit */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth>
        <DialogTitle>{editMode ? "Edit Printer" : "Add Printer"}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Printer Name"
            fullWidth
            value={formData.printerName}
            onChange={handleChange("printerName")}
          />
          <TextField
            margin="dense"
            label="Printer IP"
            fullWidth
            value={formData.printerIp}
            onChange={handleChange("printerIp")}
          />
          <TextField
            margin="dense"
            label="Printer Port"
            fullWidth
            type="number"
            value={formData.printerPort}
            onChange={handleChange("printerPort")}
          />
          <TextField
            margin="dense"
            label="Plant Name"
            fullWidth
            value={formData.plantName}
            onChange={handleChange("plantName")}
          />
          <TextField
            margin="dense"
            label="Line Name"
            fullWidth
            value={formData.lineName}
            onChange={handleChange("lineName")}
          />
          <TextField
            fullWidth
            select
            label="Status"
            value={formData.active ? "active" : "inactive"}
            onChange={(e) =>
              setFormData({ ...formData, active: e.target.value === "active" })
            }
          >
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PrinterManagement;
