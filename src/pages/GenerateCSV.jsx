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
    MenuItem,
} from "@mui/material";
import { BaseUrl } from "../utils/constants";
import useNotification from "../hooks/useNotification";

const GenerateCSV = () => {
    const [productionOrders, setProductionOrders] = useState([]); // list of POs
    const [selectedOrder, setSelectedOrder] = useState("");
    const [loading, setLoading] = useState(false);
    const { notify } = useNotification();

    // Fetch production orders from API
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

    // Trigger code generation for selected PO
    const getPOBasedReport = async () => {
        if (!selectedOrder) {
            notify("Please select a Production Order", "error");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                `${BaseUrl}rest/nsl/operatorInterface/excel/get-po-based-report?po=${selectedOrder}&requestType=CSV`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json();
            if (response.ok) {
                console.log("PO Based Report:", data); // You can replace this with state update or table rendering
                notify(data.message, "success");

            const link = document.createElement("a");
            link.href = data.response;
            link.setAttribute("download", ""); // empty → browser uses original filename
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            } else {
                notify(data.message || "Error fetching report", "error");
            }
        } catch (err) {
            console.error("Fetch error:", err);
            notify("Error fetching report", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProductionOrders();
    }, []);

    return (
        <Box>
            <Typography variant="h4" gutterBottom fontWeight="bold">
                CSV Generator
            </Typography>

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                    </Typography>
                    <Box display="flex" gap={2} alignItems="center">
                        <TextField
                            select
                            label="Production Order"
                            value={selectedOrder}
                            onChange={(e) => setSelectedOrder(e.target.value)}
                            fullWidth
                        >
                            {productionOrders.map((po) => (
                                <MenuItem key={po.id} value={po.productionOrderNo}>
                                    {po.productionOrderNo}
                                </MenuItem>
                            ))}
                        </TextField>

                        <Button
                            variant="contained"
                            color="primary"
                            onClick={getPOBasedReport}
                            disabled={loading || !selectedOrder}
                        >
                            {loading ? <CircularProgress size={24} /> : "Generate"}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default GenerateCSV;