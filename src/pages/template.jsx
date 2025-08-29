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
  MenuItem,
  TablePagination,
} from "@mui/material";
import { Edit as EditIcon, Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { BaseUrl } from "../utils/constants"; // Make sure BaseUrl points to your API
import useNotification from "../hooks/useNotification";

const Template = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const { notify } = useNotification();

  const [formData, setFormData] = useState({
    templateName: "",
    active: true,
    createdOn: "",
  });

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Search
  const [search, setSearch] = useState("");

  // Fetch all templates
  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BaseUrl}rest/nsl/operatorInterface/printers/templates/view-all-templates`, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("Failed to fetch templates");
      const data = await res.json();
      setTemplates(data.response || []);
    } catch (err) {
      console.error("Error fetching templates:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleOpenDialog = (row = null) => {
    if (row) {
      setEditRow(row.id);
      setFormData({
        templateName: row.templateName,
        active: row.active,
        createdOn: row.createdOn,
      });
    } else {
      setEditRow(null);
      setFormData({
        templateName: "",
        active: true,
        createdOn: new Date().toISOString().slice(0, 19),
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleChange = (field) => (e) => {
    const value = field === "active" ? e.target.value === "Active" : e.target.value;
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    try {
      const url = editRow
        ? `${BaseUrl}rest/nsl/operatorInterface/printers/templates/update-template/${editRow}`
        : `${BaseUrl}rest/nsl/operatorInterface/printers/templates/add-template`;
      const method = editRow ? "PUT" : "POST";

      const payload = editRow
        ? { ...formData, id: editRow, modifiedOn: new Date().toISOString() }
        : { ...formData };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Save failed");
      await fetchTemplates();
      handleCloseDialog();
      notify(editRow ? "Template updated successfully" : "Template added successfully", "success");
    } catch (err) {
      console.error("Error saving template:", err);
    }
  };

  const handleDelete = (id) => {
    setTemplates(templates.filter((row) => row.id !== id));
    // Optional: Integrate DELETE API if available
  };

  const filteredTemplates = templates.filter((t) =>
    Object.values(t).some((val) => String(val).toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Template Configuration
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
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
              Add Template
            </Button>
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created On</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(rowsPerPage > 0
                  ? filteredTemplates.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  : filteredTemplates
                ).map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.templateName}</TableCell>
                    <TableCell>{row.active ? "Active" : "Inactive"}</TableCell>
                    <TableCell>{row.createdOn}</TableCell>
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

          <TablePagination
            component="div"
            count={filteredTemplates.length}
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

      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth>
        <DialogTitle>{editRow ? "Edit Template" : "Add Template"}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Name"
            fullWidth
            value={formData.templateName}
            onChange={handleChange("templateName")}
          />
          <TextField
            margin="dense"
            select
            label="Status"
            fullWidth
            value={formData.active ? "Active" : "Inactive"}
            onChange={handleChange("active")}
          >
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </TextField>
          <TextField
            margin="dense"
            label="Created On"
            type="datetime-local"
            fullWidth
            value={formData.createdOn}
            onChange={handleChange("createdOn")}
          />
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
