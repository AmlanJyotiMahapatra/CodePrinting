import { create } from 'zustand';

const useStore = create((set, get) => ({
  // Notification state
  notification: {
    open: false,
    message: '',
    severity: 'info',
  },
  
  showNotification: (message, severity = 'info') => {
    set({
      notification: {
        open: true,
        message,
        severity,
      },
    });
  },
  
  hideNotification: () => {
    set({
      notification: {
        open: false,
        message: '',
        severity: 'info',
      },
    });
  },

  // Printers state
  printers: [
    { id: 1, name: 'Printer 1', ipAddress: '192.168.1.100', status: 'active', location: 'Floor 1' },
    { id: 2, name: 'Printer 2', ipAddress: '192.168.1.101', status: 'inactive', location: 'Floor 2' }
  ],
  
  addPrinter: (printer) => {
    set((state) => ({
      printers: [...state.printers, { ...printer, id: Date.now() }]
    }));
  },
  
  updatePrinter: (updatedPrinter) => {
    set((state) => ({
      printers: state.printers.map(p => 
        p.id === updatedPrinter.id ? updatedPrinter : p
      )
    }));
  },
  
  deletePrinter: (printerId) => {
    set((state) => ({
      printers: state.printers.filter(p => p.id !== printerId)
    }));
  },
  
  togglePrinterStatus: (printerId) => {
    set((state) => ({
      printers: state.printers.map(p => 
        p.id === printerId 
          ? { ...p, status: p.status === 'active' ? 'inactive' : 'active' }
          : p
      )
    }));
  },

  // Print History state
  printHistory: [
    { 
      id: 1, 
      uid: 'UID001', 
      sequenceNumber: 'SEQ001', 
      product: 'Product A', 
      batch: 'B001', 
      printer: 'Printer 1', 
      status: 'printed', 
      timestamp: '2025-08-07 10:30:00' 
    },
    { 
      id: 2, 
      uid: 'UID002', 
      sequenceNumber: 'SEQ002', 
      product: 'Product B', 
      batch: 'B002', 
      printer: 'Printer 2', 
      status: 'rejected', 
      timestamp: '2025-08-07 11:15:00' 
    }
  ],
  
  addPrintRecord: (record) => {
    set((state) => ({
      printHistory: [...state.printHistory, { ...record, id: Date.now() }]
    }));
  },

  // Rejected Codes state
  rejectedCodes: [
    { 
      id: 1, 
      uid: 'UID002', 
      reason: 'Print quality issue', 
      timestamp: '2025-08-07 11:20:00', 
      reportedBy: 'User1' 
    }
  ],
  
  addRejectedCode: (rejection) => {
    set((state) => ({
      rejectedCodes: [...state.rejectedCodes, { 
        ...rejection, 
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        reportedBy: 'Current User'
      }]
    }));
  },
}));

export default useStore;
