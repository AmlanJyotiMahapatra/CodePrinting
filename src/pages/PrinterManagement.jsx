// import React, { useState } from 'react';
// import {
//   Typography,
//   Card,
//   CardContent,
//   Button,
//   Box,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   TextField,
//   MenuItem,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   IconButton,
//   Paper,
// } from '@mui/material';
// import {
//   Add as AddIcon,
//   Edit as EditIcon,
//   Delete as DeleteIcon,
//   PowerSettingsNew as PowerIcon,
// } from '@mui/icons-material';
// import StatusChip from '../components/common/StatusChip';
// import useStore from '../store';
// import useNotification from '../hooks/useNotification';
// import { useEffect } from 'react';

// const PrinterManagement = () => {
//   const { printers, addPrinter, updatePrinter, deletePrinter, togglePrinterStatus } = useStore();
//   const [printers1, setPrinters] = useState([]);
//   const { notify } = useNotification();
//   const [dialogOpen, setDialogOpen] = useState(false);
//   const [editingPrinter, setEditingPrinter] = useState(null);
//   const [formData, setFormData] = useState({
//     name: '',
//     ipAddress: '',
//     location: '',
//     status: 'active',
//   });

//   const fetchPrinters = async () => {
//     try {
//       const response = await fetch(`${BaseUrl}rest/nsl/operatorInterface/printers/view-all-printers`);
//       if (!response.ok) {
//         throw new Error('Failed to fetch printers');
//       }
//       const data = await response.json();
//       setPrinters(data); // Adjust if your API wraps the list in a property
//     } catch (error) {
//       console.error('Error fetching printers:', error);
//       notify('Failed to load printers', 'error');
//     }
//   };

//   useEffect(() => {
//     fetchPrinters();
//   }, []);

//   const handleOpenDialog = (printer = null) => {
//     if (printer) {
//       setEditingPrinter(printer);
//       setFormData(printer);
//     } else {
//       setEditingPrinter(null);
//       setFormData({ name: '', ipAddress: '', location: '', status: 'active' });
//     }
//     setDialogOpen(true);
//   };

//   const handleCloseDialog = () => {
//     setDialogOpen(false);
//     setEditingPrinter(null);
//     setFormData({ name: '', ipAddress: '', location: '', status: 'active' });
//   };

//   const handleInputChange = (field) => (event) => {
//     setFormData({ ...formData, [field]: event.target.value });
//   };

//   const handleSave = () => {
//     if (!formData.name || !formData.ipAddress) {
//       notify('Please fill all required fields', 'error');
//       return;
//     }

//     if (editingPrinter) {
//       updatePrinter({ ...formData, id: editingPrinter.id });
//       notify('Printer updated successfully!', 'success');
//     } else {
//       addPrinter(formData);
//       notify('Printer added successfully!', 'success');
//     }

//     handleCloseDialog();
//   };

//   const handleSaveWithAPI = async () => {
//     if (!formData.plantName || !formData.lineName || !formData.printerIp || !formData.printerPort || !formData.printerName || !formData.plantNumber || !formData.lineNumber) {
//       notify('Please fill all required fields', 'error');
//       return;
//     }

//     const payload = {
//       plantName: formData.plantName,
//       lineName: formData.lineName,
//       printerIp: formData.printerIp,
//       printerPort: Number(formData.printerPort),
//       printerName: formData.printerName,
//       isAvailable: formData.isAvailable ?? true,
//       active: formData.active ?? true,
//       plantNumber: formData.plantNumber,
//       lineNumber: formData.lineNumber
//     };

//     const url = editingPrinter
//       ? `${BaseUrl}rest/nsl/operatorInterface/printers/update-printer/${editingPrinter.id}`
//       : `${BaseUrl}rest/nsl/operatorInterface/printers/add-printer`;

//     const method = editingPrinter ? 'PUT' : 'POST';

//     try {
//       const response = await fetch(url, {
//         method,
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         throw new Error('Failed to save printer');
//       }

//       notify(
//         editingPrinter ? 'Printer updated successfully!' : 'Printer added successfully!',
//         'success'
//       );
//       handleCloseDialog();
//     } catch (error) {
//       console.error('Error:', error);
//       notify('Error saving printer. Please check your input or try again.', 'error');
//     }
//   };

//   const handleDelete = (printer) => {
//     if (window.confirm(`Are you sure you want to delete ${printer.name}?`)) {
//       deletePrinter(printer.id);
//       notify('Printer deleted successfully!', 'success');
//     }
//   };

//   const handleToggleStatus = (printer) => {
//     togglePrinterStatus(printer.id);
//     notify(`Printer ${printer.status === 'active' ? 'deactivated' : 'activated'}!`, 'info');
//   };

//   return (
//     <Box>
//       <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
//         <Typography variant="h4" fontWeight="bold">
//           Printer Management
//         </Typography>
//         <Button
//           variant="contained"
//           startIcon={<AddIcon />}
//           onClick={() => handleOpenDialog()}
//         >
//           Add Printer
//         </Button>
//       </Box>

//       <Card>
//         <CardContent>
//           <TableContainer component={Paper}>
//             <Table>
//               <TableHead>
//                 <TableRow>
//                   <TableCell>Printer Name</TableCell>
//                   <TableCell>IP Address</TableCell>
//                   <TableCell>Location</TableCell>
//                   <TableCell>Status</TableCell>
//                   <TableCell align="center">Actions</TableCell>
//                 </TableRow>
//               </TableHead>
//               <TableBody>
//                 {printers.map((printer) => (
//                   <TableRow key={printer.id}>
//                     <TableCell>{printer.name}</TableCell>
//                     <TableCell>{printer.ipAddress}</TableCell>
//                     <TableCell>{printer.location}</TableCell>
//                     <TableCell>
//                       <Box display="flex" alignItems="center" gap={1}>
//                         <StatusChip status={printer.status} />
//                         <IconButton
//                           size="small"
//                           onClick={() => handleToggleStatus(printer)}
//                           color={printer.status === 'active' ? 'error' : 'success'}
//                         >
//                           <PowerIcon />
//                         </IconButton>
//                       </Box>
//                     </TableCell>
//                     <TableCell align="center">
//                       <IconButton
//                         color="primary"
//                         onClick={() => handleOpenDialog(printer)}
//                       >
//                         <EditIcon />
//                       </IconButton>
//                       <IconButton
//                         color="error"
//                         onClick={() => handleDelete(printer)}
//                       >
//                         <DeleteIcon />
//                       </IconButton>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </TableContainer>
//         </CardContent>
//       </Card>

//       <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
//         <DialogTitle>
//           {editingPrinter ? 'Edit Printer' : 'Add New Printer'}
//         </DialogTitle>
//         <DialogContent>
//           <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
//             <TextField
//               fullWidth
//               label="Printer Name"
//               value={formData.name}
//               onChange={handleInputChange('name')}
//               required
//             />
//             <TextField
//               fullWidth
//               label="IP Address"
//               value={formData.ipAddress}
//               onChange={handleInputChange('ipAddress')}
//               placeholder="192.168.1.100"
//               required
//             />
//             <TextField
//               fullWidth
//               label="Location"
//               value={formData.location}
//               onChange={handleInputChange('location')}
//             />
//             <TextField
//               fullWidth
//               select
//               label="Status"
//               value={formData.status}
//               onChange={handleInputChange('status')}
//             >
//               <MenuItem value="active">Active</MenuItem>
//               <MenuItem value="inactive">Inactive</MenuItem>
//             </TextField>
//           </Box>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={handleCloseDialog}>Cancel</Button>
//           <Button
//             onClick={handleSave}
//             variant="contained"
//             disabled={!formData.name || !formData.ipAddress}
//           >
//             {editingPrinter ? 'Update' : 'Add'}
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// };

// export default PrinterManagement;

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

const PrinterManagement = () => {
    const [printers, setPrinters] = useState([]);
    const [loading, setLoading] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedPrinterId, setSelectedPrinterId] = useState(null);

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
            const res = await fetch(`${BaseUrl}rest/nsl/operatorInterface/printers/view-all-printers`);
            if (!res.ok) throw new Error("Failed to fetch printers");
            const data = await res.json();
            setPrinters(data); // assuming API returns an array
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
        } catch (err) {
            console.error("Error saving printer:", err);
        }
    };

    // Filter by search
    const filteredPrinters =
        typeof printers === "object" && printers !== null
            ? Object.values(printers).filter((p) =>
                  Object.values(p).some((val) =>
                      String(val).toLowerCase().includes(search.toLowerCase())
                  )
              )
            : [];

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Printer Templates
            </Typography>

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
                        value={formData.status}
                        onChange={handleChange('status')}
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
