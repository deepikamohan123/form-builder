import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Form Builder
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            color="inherit" 
            onClick={() => navigate('/create')}
            sx={{ 
              backgroundColor: isActive('/create') ? 'rgba(255,255,255,0.1)' : 'transparent' 
            }}
          >
            Create Form
          </Button>
          <Button 
            color="inherit" 
            onClick={() => navigate('/preview')}
            sx={{ 
              backgroundColor: isActive('/preview') ? 'rgba(255,255,255,0.1)' : 'transparent' 
            }}
          >
            Preview
          </Button>
          <Button 
            color="inherit" 
            onClick={() => navigate('/myforms')}
            sx={{ 
              backgroundColor: isActive('/myforms') ? 'rgba(255,255,255,0.1)' : 'transparent' 
            }}
          >
            My Forms
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navigation; 