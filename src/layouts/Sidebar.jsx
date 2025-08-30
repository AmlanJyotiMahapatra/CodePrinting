// import React, { useState } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import {
//   Drawer,
//   List,
//   ListItem,
//   ListItemButton,
//   ListItemIcon,
//   ListItemText,
//   Toolbar,
//   Typography,
//   Divider,
//   Collapse,
// } from '@mui/material';
// import {
//   ExpandLess,
//   ExpandMore,
//   Description as TemplateIcon,
// } from '@mui/icons-material';

// import {
//   Dashboard as DashboardIcon,
//   Print as PrintIcon,
//   Settings as SettingsIcon,
//   History as HistoryIcon,
//   Cancel as CancelIcon,
// } from '@mui/icons-material';
// import { UploadFile as UploadIcon } from '@mui/icons-material';

// const DRAWER_WIDTH = 240;

// const [openMaster, setOpenMaster] = useState(false);
// const toggleMaster = () => setOpenMaster((prev) => !prev);

// const MENU_ITEMS = [
//   { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: DashboardIcon },
//   { id: 'print', label: 'Print QR Codes', path: '/print', icon: PrintIcon },
//   { id: 'upload', label: 'CSV Upload', path: '/upload', icon: UploadIcon },
//   { id: 'printers', label: 'Printer Management', path: '/printers', icon: SettingsIcon },
//   { id: 'history', label: 'Print History', path: '/history', icon: HistoryIcon },
//   { id: 'rejected', label: 'Rejected Codes', path: '/rejected', icon: CancelIcon },
// ];

// const Sidebar = ({ open, onClose, variant = 'temporary' }) => {
//   const location = useLocation();
//   const navigate = useNavigate();

//   const handleNavigation = (path) => {
//     navigate(path);
//     if (variant === 'temporary') {
//       onClose();
//     }
//   };

//   const drawerContent = (
//     <>
//       <Toolbar>
//         <Typography variant="h6" noWrap component="div" sx={{ color: 'white' }}>
//           QR Printing App
//         </Typography>
//       </Toolbar>
//       <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
//       <List>
//         {MENU_ITEMS.map((item) => {
//           const Icon = item.icon;
//           const isActive = location.pathname === item.path;

//           return (
//             <ListItem key={item.id} disablePadding>
//               <ListItemButton
//                 onClick={() => handleNavigation(item.path)}
//                 selected={isActive}
//                 sx={{
//                   color: 'white',
//                   '&.Mui-selected': {
//                     backgroundColor: 'rgba(255, 255, 255, 0.08)',
//                     borderRight: '4px solid #1976d2',
//                   },
//                   '&:hover': {
//                     backgroundColor: 'rgba(255, 255, 255, 0.04)',
//                   },
//                 }}
//               >
//                 <ListItemIcon sx={{ color: 'white' }}>
//                   <Icon />
//                 </ListItemIcon>
//                 <ListItemText primary={item.label} />
//               </ListItemButton>
//             </ListItem>
//           );
//         })}
        
//         {/* Master Menu */}
//         <ListItem disablePadding>
//           <ListItemButton onClick={toggleMaster} sx={{ color: 'white' }}>
//             <ListItemIcon sx={{ color: 'white' }}>
//               <SettingsIcon />
//             </ListItemIcon>
//             <ListItemText primary="Master" />
//             {openMaster ? <ExpandLess /> : <ExpandMore />}
//           </ListItemButton>
//         </ListItem>

//         <Collapse in={openMaster} timeout="auto" unmountOnExit>
//           <List component="div" disablePadding>
//             <ListItem disablePadding>
//               <ListItemButton
//                 sx={{ pl: 4, color: 'white' }}
//                 onClick={() => handleNavigation('/master/template')}
//                 selected={location.pathname === '/master/template'}
//               >
//                 <ListItemIcon sx={{ color: 'white' }}>
//                   <TemplateIcon />
//                 </ListItemIcon>
//                 <ListItemText primary="Template" />
//               </ListItemButton>
//             </ListItem>
//           </List>
//         </Collapse>

//       </List>
//     </>
//   );

//   return (
//     <Drawer
//       variant={variant}
//       open={open}
//       onClose={onClose}
//       sx={{
//         width: DRAWER_WIDTH,
//         flexShrink: 0,
//         '& .MuiDrawer-paper': {
//           width: DRAWER_WIDTH,
//           boxSizing: 'border-box',
//           backgroundColor: '#1e293b',
//         },
//       }}
//     >
//       {drawerContent}
//     </Drawer>
//   );
// };

// export default Sidebar;


// import React, { useState } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import {
//   Drawer,
//   List,
//   ListItem,
//   ListItemButton,
//   ListItemIcon,
//   ListItemText,
//   Toolbar,
//   Typography,
//   Divider,
//   Collapse,
// } from '@mui/material';
// import {
//   Dashboard as DashboardIcon,
//   Print as PrintIcon,
//   Settings as SettingsIcon,
//   History as HistoryIcon,
//   Cancel as CancelIcon,
//   ExpandLess,
//   ExpandMore,
//   Folder as MasterIcon,

// } from '@mui/icons-material';
// import { UploadFile as UploadIcon } from '@mui/icons-material';

// const DRAWER_WIDTH = 240;

// const MENU_ITEMS = [
//   { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: DashboardIcon },
//   { id: 'print', label: 'Print QR Codes', path: '/print', icon: PrintIcon },
//   { id: 'upload', label: 'CSV Upload', path: '/upload', icon: UploadIcon },
//   { id: 'printers', label: 'Printer Management', path: '/printers', icon: SettingsIcon },
//   { id: 'history', label: 'Print History', path: '/history', icon: HistoryIcon },
//   { id: 'rejected', label: 'Rejected Codes', path: '/rejected', icon: CancelIcon },
//    {
//     id: 'master',
//     label: 'Master',
//     icon: TemplateIcon,   // ✅ Template icon for master
//     children: [
//       { id: 'template', label: 'Template', path: '/master/template', icon: TemplateIcon },
//     ],
//   },
// ];

// const Sidebar = ({ open, onClose, variant = 'temporary' }) => {
//   const location = useLocation();
//   const navigate = useNavigate();

//   const [masterOpen, setMasterOpen] = useState(false);

//   const handleNavigation = (path) => {
//     navigate(path);
//     if (variant === 'temporary') onClose();
//   };

//   const drawerContent = (
//     <>
//       <Toolbar>
//         <Typography variant="h6" noWrap component="div" sx={{ color: 'white' }}>
//           QR Printing App
//         </Typography>
//       </Toolbar>
//       <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
//       <List>
//         {MENU_ITEMS.map((item) => {
//           const Icon = item.icon;
//           const isActive = location.pathname === item.path;

//           return (
//             <ListItem key={item.id} disablePadding>
//               <ListItemButton
//                 onClick={() => handleNavigation(item.path)}
//                 selected={isActive}
//                 sx={{
//                   color: 'white',
//                   '&.Mui-selected': {
//                     backgroundColor: 'rgba(255, 255, 255, 0.08)',
//                     borderRight: '4px solid #1976d2',
//                   },
//                   '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.04)' },
//                 }}
//               >
//                 <ListItemIcon sx={{ color: 'white' }}>
//                   <Icon />
//                 </ListItemIcon>
//                 <ListItemText primary={item.label} />
//               </ListItemButton>
//             </ListItem>
//           );
//         })}

//         {/* Master with submenu */}
//         <ListItem disablePadding>
//           <ListItemButton
//             onClick={() => setMasterOpen(!masterOpen)}
//             sx={{ color: 'white' }}
//           >
//             <ListItemIcon sx={{ color: 'white' }}>
//               <MasterIcon />
//             </ListItemIcon>
//             <ListItemText primary="Master" />
//             {masterOpen ? <ExpandLess /> : <ExpandMore />}
//           </ListItemButton>
//         </ListItem>
//         <Collapse in={masterOpen} timeout="auto" unmountOnExit>
//           <List component="div" disablePadding>
//             <ListItemButton
//               sx={{ pl: 4, color: 'white' }}
//               selected={location.pathname === '/master/template'}
//               onClick={() => handleNavigation('/master/template')}
//             >
//               <ListItemText primary="Template" />
//             </ListItemButton>
//           </List>
//         </Collapse>
//       </List>
//     </>
//   );

//   return (
//     <Drawer
//       variant={variant}
//       open={open}
//       onClose={onClose}
//       sx={{
//         width: DRAWER_WIDTH,
//         flexShrink: 0,
//         '& .MuiDrawer-paper': {
//           width: DRAWER_WIDTH,
//           boxSizing: 'border-box',
//           backgroundColor: '#1e293b',
//         },
//       }}
//     >
//       {drawerContent}
//     </Drawer>
//   );
// };

// export default Sidebar;
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  Collapse,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Print as PrintIcon,
  Settings as SettingsIcon,
  History as HistoryIcon,
  ExpandLess,
  ExpandMore,
  Folder as MasterIcon,
  Description as TemplateIcon,
  Assessment as ReportIcon,
  UploadFile as UploadIcon,
} from '@mui/icons-material';
import nslDashboardLogo from "../components/icons/nslDashboardLogo.jpg";

const DRAWER_WIDTH = 240;

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: DashboardIcon },
  { id: 'print', label: 'Print', path: '/print', icon: PrintIcon },
  { id: 'upload', label: 'Upload PO', path: '/upload', icon: UploadIcon },
  { id: 'printers', label: 'Printer Configuration', path: '/printers', icon: SettingsIcon },
  { id: 'history', label: 'Print History', path: '/history', icon: HistoryIcon },
  { id: 'template', label: 'Templates', path: '/master/template', icon: TemplateIcon },
  { id: 'generatecodes', label: 'Generate Codes', path: '/generatecodes', icon: TemplateIcon },
  { id: 'generatecsv', label: 'Sync To SAP', path: '/generatecsv', icon: TemplateIcon },
  // { id: 'rejected', label: 'Rejected Codes', path: '/rejected', icon: CancelIcon },
  {
    id: 'reports',
    label: 'Reports',
    icon: ReportIcon,
    children: [
      { id: 'daily', label: 'Daily Report', path: '/reports/daily', icon: HistoryIcon },
      { id: 'monthly', label: 'Monthly Report', path: '/reports/monthly', icon: HistoryIcon },
    ],
  },
];

const Sidebar = ({ open, onClose, variant = 'temporary' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState({});

  const toggleMenu = (id) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (variant === 'temporary') onClose();
  };

  const renderMenuItem = (item, depth = 0) => {
  // Check if current route matches this item or any child
  const isActive =
    location.pathname === item.path ||
    (item.children && item.children.some((child) => location.pathname === child.path));

  if (item.children) {
    const isOpen = openMenus[item.id] || isActive; // auto-open if child active
    return (
      <React.Fragment key={item.id}>
        <ListItemButton
          onClick={() => toggleMenu(item.id)}
          sx={{
            pl: 2 + depth,
            mb: 1,
            borderRadius: 2,
            fontWeight: isActive ? 700 : 500,
            color: isActive ? 'black' : 'black', // active in black
            backgroundColor: isActive ? '#E0E0E0' : 'white', // light gray for active
            "&:hover": { backgroundColor: "#DA251C", color: "white", "& .MuiListItemIcon-root": { color: "white" } },
          }}
        >
          <ListItemIcon sx={{ color: isActive ? 'black' : 'black' }}>
            <item.icon />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="body1" fontWeight={isActive ? 700 : 500} noWrap>
                {item.label}
              </Typography>
            }
          />
          {isOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={isOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {item.children.map((child) => renderMenuItem(child, depth + 2))}
          </List>
        </Collapse>
      </React.Fragment>
    );
  }

  return (
    <ListItemButton
      key={item.id}
      onClick={() => handleNavigation(item.path)}
      selected={isActive}
      sx={{
        pl: 2 + depth,
        mb: 1,
        borderRadius: 2,
        fontWeight: isActive ? 700 : 500,
        color: 'black', // active in black
        backgroundColor: isActive ? '#e0e0e093' : 'white',
        "&:hover": { backgroundColor: "#DA251C", color: "white", "& .MuiListItemIcon-root": { color: "white" } },
      }}
    >
      <ListItemIcon sx={{ color: 'black' }}>
        <item.icon />
      </ListItemIcon>
      <ListItemText
        primary={
          <Typography variant="body1" fontWeight={isActive ? 700 : 500} noWrap>
            {item.label}
          </Typography>
        }
      />
    </ListItemButton>
  );
};
  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          overflowY: 'auto',
          backgroundColor: 'white',
        },
      }}
    >
      <Toolbar>
        <img src={nslDashboardLogo} alt="icon" style={{ width: 30, height: 30, marginRight: 8 }} />
        <Typography variant="h6" fontFamily= '"Roboto", "Helvetica", "Arial", sans-serif' fontWeight="bold" noWrap component="div" sx={{ color: 'black' }}>
          QR Matrix
        </Typography>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
      <List>{MENU_ITEMS.map((item) => renderMenuItem(item))}</List>
    </Drawer>
  );
};

export default Sidebar;
