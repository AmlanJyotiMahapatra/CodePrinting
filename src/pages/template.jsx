import React, { useState } from "react";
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
    MenuItem,
} from "@mui/material";
import { Edit as EditIcon, Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";

const Template = () => {
    const [rows, setRows] = useState([
        { id: 1, name: "Template A", description: "Sample description A" },
        { id: 2, name: "Template B", description: "Sample description B" },
    ]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editRow, setEditRow] = useState(null);
    const [formData, setFormData] = useState({ name: "", description: "" });

    const handleOpenDialog = (row = null) => {
        if (row) {
            setEditRow(row.id);
            setFormData({ name: row.name, description: row.description });
        } else {
            setEditRow(null);
            setFormData({ name: "", description: "" });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
    };

    const handleChange = (field) => (e) => {
        setFormData({ ...formData, [field]: e.target.value });
    };

    const handleSave = () => {
        if (editRow) {
            setRows(
                rows.map((row) =>
                    row.id === editRow ? { ...row, ...formData } : row
                )
            );
        } else {
            setRows([...rows, { id: Date.now(), ...formData }]);
        }
        handleCloseDialog();
    };

    const handleDelete = (id) => {
        setRows(rows.filter((row) => row.id !== id));
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Master Template
            </Typography>

            <Card>
                <CardContent>
                    <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="h6">Template Records</Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenDialog()}
                        >
                            Add Template
                        </Button>
                    </Box>

                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell align="center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.description}</TableCell>
                                        <TableCell align="center">
                                            <IconButton onClick={() => handleOpenDialog(row)}>
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton onClick={() => handleDelete(row.id)}>
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            {/* Dialog for Add/Edit */}
            <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth>
                <DialogTitle>
                    {editRow ? "Edit Template" : "Add Template"}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        margin="dense"
                        label="Name"
                        fullWidth
                        value={formData.name}
                        onChange={handleChange("name")}
                    />
                    <TextField
                        margin="dense"
                        label="Description"
                        fullWidth
                        value={formData.description}
                        onChange={handleChange("description")}
                    />
                    <TextField
                        margin="dense"
                        select
                        label="Status"
                        fullWidth
                        value={formData.status}
                        onChange={handleChange("status")}
                    >
                        <MenuItem value="Active">Active</MenuItem>
                        <MenuItem value="Inactive">Inactive</MenuItem>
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

export default Template;
