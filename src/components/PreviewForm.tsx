import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Container,
  Typography,
  TextField,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  RadioGroup,
  Radio,
  Checkbox,
  Select,
  MenuItem,
  Box,
  Alert,
  Paper
} from '@mui/material';
import { RootState } from '../store/store';
import { setPreviewData, updatePreviewData } from '../store/formBuilderSlice';
import { validateField, calculateDerivedValue } from '../utils/validation';

const PreviewForm: React.FC = () => {
  const dispatch = useDispatch();
  const { currentForm, previewData } = useSelector((state: RootState) => state.formBuilder);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (currentForm) {
      const initialData: Record<string, any> = {};
      currentForm.fields.forEach(field => {
        initialData[field.id] = field.defaultValue;
      });
      dispatch(setPreviewData(initialData));
    }
  }, [currentForm, dispatch]);

  // Recalculate derived fields when parent fields change
  useEffect(() => {
    if (currentForm) {
      const updatedData = { ...previewData };
      let hasChanges = false;

      currentForm.fields.forEach(field => {
        if (field.isDerived && field.parentFields.length > 0) {
          const parentValues: Record<string, any> = {};
          field.parentFields.forEach((parentLabel: string) => {
            const parentField = currentForm.fields.find(f => f.label === parentLabel);
            if (parentField) {
              parentValues[parentLabel] = previewData[parentField.id] || 0;
            }
          });
          const calculatedValue = calculateDerivedValue(field.formula, parentValues);
          if (updatedData[field.id] !== calculatedValue) {
            updatedData[field.id] = calculatedValue;
            hasChanges = true;
          }
        }
      });

      if (hasChanges) {
        dispatch(setPreviewData(updatedData));
      }
    }
  }, [previewData, currentForm, dispatch]);

  const handleFieldChange = (fieldId: string, value: any) => {
    dispatch(updatePreviewData({ fieldId, value }));
    
    // Clear error for this field
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldId];
      return newErrors;
    });
  };

  const validateForm = () => {
    if (!currentForm) return false;
    
    const newErrors: Record<string, string> = {};
    let isValid = true;

    currentForm.fields.forEach(field => {
      const value = previewData[field.id];
      const error = validateField(value, field.validationRules);
      
      if (error) {
        newErrors[field.id] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      alert('Form submitted successfully!');
    }
  };

  const renderField = (field: any) => {
    const value = previewData[field.id] || '';
    const error = errors[field.id];

    // Calculate derived value
    let displayValue = value;
    if (field.isDerived && field.parentFields.length > 0) {
      const parentValues: Record<string, any> = {};
      field.parentFields.forEach((parentLabel: string) => {
        // Find the parent field by label
        const parentField = currentForm?.fields.find(f => f.label === parentLabel);
        if (parentField) {
          parentValues[parentLabel] = previewData[parentField.id] || 0;
        }
      });
      displayValue = calculateDerivedValue(field.formula, parentValues);
    }

    switch (field.type) {
      case 'text':
        return (
          <TextField
            fullWidth
            label={field.label}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
          />
        );

      case 'number':
        return (
          <TextField
            fullWidth
            type="number"
            label={field.label}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
          />
        );

      case 'textarea':
        return (
          <TextField
            fullWidth
            multiline
            rows={4}
            label={field.label}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
          />
        );

      case 'select':
        return (
          <FormControl fullWidth error={!!error}>
            <FormLabel>{field.label}</FormLabel>
            <Select
              value={displayValue}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
            >
              {field.options?.map((option: string) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
            {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl error={!!error}>
            <FormLabel>{field.label}</FormLabel>
            <RadioGroup
              value={displayValue}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
            >
              {field.options?.map((option: string) => (
                <FormControlLabel
                  key={option}
                  value={option}
                  control={<Radio />}
                  label={option}
                />
              ))}
            </RadioGroup>
            {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControlLabel
            control={
              <Checkbox
                checked={!!displayValue}
                onChange={(e) => handleFieldChange(field.id, e.target.checked)}
              />
            }
            label={field.label}
          />
        );

      case 'date':
        return (
          <TextField
            fullWidth
            type="date"
            label={field.label}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
            InputLabelProps={{ shrink: true }}
          />
        );

      default:
        return null;
    }
  };

  if (!currentForm) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Preview Form
        </Typography>
        <Alert severity="info">
          No form is currently being built. Please go to Create Form to build a form first.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Preview Form: {currentForm.name}
      </Typography>
      
      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          {currentForm.fields.map((field) => (
            <Box key={field.id} sx={{ mb: 3 }}>
              {renderField(field)}
            </Box>
          ))}
          
          <Box sx={{ mt: 3 }}>
            <Button type="submit" variant="contained" size="large">
              Submit Form
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default PreviewForm; 