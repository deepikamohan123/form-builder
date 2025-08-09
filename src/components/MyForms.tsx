import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Alert,
  IconButton
} from '@mui/material';
import { Delete, Visibility } from '@mui/icons-material';
import { RootState } from '../store/store';
import { setCurrentForm, deleteForm } from '../store/formBuilderSlice';

const MyForms: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { savedForms } = useSelector((state: RootState) => state.formBuilder);

  const handleViewForm = (form: any) => {
    dispatch(setCurrentForm(form));
    navigate('/preview');
  };

  const handleDeleteForm = (formId: string) => {
    if (window.confirm('Are you sure you want to delete this form?')) {
      dispatch(deleteForm(formId));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (savedForms.length === 0) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          My Forms
        </Typography>
        <Alert severity="info" sx={{ mt: 3 }}>
          No forms have been saved yet. Create your first form in the Create Form section.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Forms
      </Typography>
      
      <Grid container spacing={3}>
        {savedForms.map((form) => (
          <Grid item xs={12} md={6} lg={4} key={form.id}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {form.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Created: {formatDate(form.createdAt)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Fields: {form.fields.length}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  startIcon={<Visibility />}
                  onClick={() => handleViewForm(form)}
                >
                  Preview
                </Button>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => handleDeleteForm(form.id)}
                >
                  <Delete />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default MyForms; 