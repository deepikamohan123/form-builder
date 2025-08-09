import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import { Delete, DragIndicator, ExpandMore, Add } from '@mui/icons-material';
import { RootState } from '../store/store';
import { setCurrentForm, addField, updateField, removeField, saveForm, reorderFields } from '../store/formBuilderSlice';
import { FormField, FieldType, ValidationRule } from '../types';

const CreateForm: React.FC = () => {
  const dispatch = useDispatch();
  const { currentForm } = useSelector((state: RootState) => state.formBuilder);
  const [showAddField, setShowAddField] = useState(false);
  const [newField, setNewField] = useState<Partial<FormField>>({
    type: 'text',
    label: '',
    required: false,
    defaultValue: '',
    validationRules: [],
    isDerived: false,
    parentFields: [],
    formula: '',
    options: []
  });
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [formName, setFormName] = useState('');
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [currentFieldId, setCurrentFieldId] = useState('');
  const [newValidationRule, setNewValidationRule] = useState<Partial<ValidationRule>>({
    type: 'required',
    message: ''
  });
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  React.useEffect(() => {
    if (!currentForm) {
      dispatch(setCurrentForm({
        id: Date.now().toString(),
        name: '',
        fields: [],
        createdAt: new Date().toISOString()
      }));
    }
  }, [dispatch, currentForm]);

  const handleAddField = () => {
    if (newField.label && newField.type) {
      const field: FormField = {
        id: Date.now().toString(),
        type: newField.type as FieldType,
        label: newField.label,
        required: newField.required || false,
        defaultValue: newField.defaultValue || '',
        validationRules: newField.validationRules || [],
        isDerived: newField.isDerived || false,
        parentFields: newField.parentFields || [],
        formula: newField.formula || '',
        options: newField.options || []
      };
      dispatch(addField(field));
      setNewField({
        type: 'text',
        label: '',
        required: false,
        defaultValue: '',
        validationRules: [],
        isDerived: false,
        parentFields: [],
        formula: '',
        options: []
      });
      setShowAddField(false);
    }
  };

  const handleSaveForm = () => {
    if (formName && currentForm) {
      const formToSave = { ...currentForm, name: formName };
      dispatch(saveForm(formToSave));
      setShowSaveDialog(false);
      setFormName('');
    }
  };

  const addValidationRule = (fieldId: string, rule: ValidationRule) => {
    const field = currentForm?.fields.find(f => f.id === fieldId);
    if (field) {
      const updatedRules = [...field.validationRules, rule];
      dispatch(updateField({ id: fieldId, field: { validationRules: updatedRules } }));
    }
  };

  const removeValidationRule = (fieldId: string, ruleIndex: number) => {
    const field = currentForm?.fields.find(f => f.id === fieldId);
    if (field) {
      const updatedRules = field.validationRules.filter((_, index) => index !== ruleIndex);
      dispatch(updateField({ id: fieldId, field: { validationRules: updatedRules } }));
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    if (dragIndex !== dropIndex && !isNaN(dragIndex)) {
      dispatch(reorderFields({ fromIndex: dragIndex, toIndex: dropIndex }));
    }
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  if (!currentForm) return <div>Loading...</div>;

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Create Form
      </Typography>
      
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button 
          variant="contained" 
          onClick={() => setShowAddField(true)}
        >
          Add Field
        </Button>
        <Button 
          variant="outlined" 
          onClick={() => setShowSaveDialog(true)}
          disabled={currentForm.fields.length === 0}
        >
          Save Form
        </Button>
      </Box>

      {currentForm.fields.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No fields added yet. Click "Add Field" to start building your form.
          </Typography>
        </Box>
      )}

      <Grid container spacing={3}>
        {currentForm.fields.map((field, index) => (
          <Grid item xs={12} key={field.id}>
            <Card 
              sx={{ 
                opacity: draggedIndex === index ? 0.5 : 1,
                transform: draggedIndex === index ? 'scale(0.95)' : 'scale(1)',
                transition: 'all 0.2s ease'
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <IconButton
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    sx={{ 
                      mr: 1, 
                      cursor: 'grab',
                      '&:active': { cursor: 'grabbing' }
                    }}
                    title="Drag to reorder"
                  >
                    <DragIndicator />
                  </IconButton>
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    {field.label || 'Untitled Field'} ({field.type})
                  </Typography>
                  <IconButton 
                    onClick={() => dispatch(removeField(field.id))}
                    color="error"
                    title="Delete field"
                  >
                    <Delete />
                  </IconButton>
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Field Label"
                      value={field.label}
                      onChange={(e) => dispatch(updateField({ 
                        id: field.id, 
                        field: { label: e.target.value } 
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Field Type</InputLabel>
                      <Select
                        value={field.type}
                        onChange={(e) => dispatch(updateField({ 
                          id: field.id, 
                          field: { type: e.target.value as FieldType } 
                        }))}
                      >
                        <MenuItem value="text">Text</MenuItem>
                        <MenuItem value="number">Number</MenuItem>
                        <MenuItem value="textarea">Textarea</MenuItem>
                        <MenuItem value="select">Select</MenuItem>
                        <MenuItem value="radio">Radio</MenuItem>
                        <MenuItem value="checkbox">Checkbox</MenuItem>
                        <MenuItem value="date">Date</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Default Value"
                      value={field.defaultValue}
                      onChange={(e) => dispatch(updateField({ 
                        id: field.id, 
                        field: { defaultValue: e.target.value } 
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.required}
                          onChange={(e) => dispatch(updateField({ 
                            id: field.id, 
                            field: { required: e.target.checked } 
                          }))}
                        />
                      }
                      label="Required"
                    />
                  </Grid>
                  
                  {(field.type === 'select' || field.type === 'radio') && (
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Options (comma-separated)"
                        value={field.options?.join(', ') || ''}
                        onChange={(e) => dispatch(updateField({ 
                          id: field.id, 
                          field: { options: e.target.value.split(',').map(s => s.trim()).filter(s => s) } 
                        }))}
                        helperText="Enter options separated by commas"
                      />
                    </Grid>
                  )}

                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.isDerived}
                          onChange={(e) => dispatch(updateField({ 
                            id: field.id, 
                            field: { isDerived: e.target.checked } 
                          }))}
                        />
                      }
                      label="Derived Field"
                    />
                  </Grid>

                  {field.isDerived && (
                    <>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Formula"
                          value={field.formula}
                          onChange={(e) => dispatch(updateField({ 
                            id: field.id, 
                            field: { formula: e.target.value } 
                          }))}
                          helperText="Use ${fieldLabel} to reference other fields. Example: ${Current Year} - ${Date of Birth}"
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Parent Fields</InputLabel>
                          <Select
                            multiple
                            value={field.parentFields}
                            onChange={(e) => dispatch(updateField({ 
                              id: field.id, 
                              field: { parentFields: e.target.value as string[] } 
                            }))}
                          >
                            {currentForm.fields
                              .filter(f => f.id !== field.id)
                              .map(f => (
                                <MenuItem key={f.id} value={f.label || 'Untitled Field'}>
                                  {f.label || 'Untitled Field'}
                                </MenuItem>
                              ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </>
                  )}
                </Grid>

                <Accordion sx={{ mt: 2 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography variant="subtitle2">Validation Rules</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ mb: 2 }}>
                      {field.validationRules.map((rule, ruleIndex) => (
                        <Chip
                          key={ruleIndex}
                          label={`${rule.type}: ${rule.message}`}
                          onDelete={() => removeValidationRule(field.id, ruleIndex)}
                          sx={{ mr: 1, mb: 1 }}
                        />
                      ))}
                    </Box>
                    <Button
                      size="small"
                      startIcon={<Add />}
                      onClick={() => {
                        setCurrentFieldId(field.id);
                        setShowValidationDialog(true);
                      }}
                    >
                      Add Validation Rule
                    </Button>
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add Field Dialog */}
      <Dialog open={showAddField} onClose={() => setShowAddField(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Field</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Field Label"
                value={newField.label}
                onChange={(e) => setNewField({ ...newField, label: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Field Type</InputLabel>
                <Select
                  value={newField.type}
                  onChange={(e) => setNewField({ ...newField, type: e.target.value as FieldType })}
                >
                  <MenuItem value="text">Text</MenuItem>
                  <MenuItem value="number">Number</MenuItem>
                  <MenuItem value="textarea">Textarea</MenuItem>
                  <MenuItem value="select">Select</MenuItem>
                  <MenuItem value="radio">Radio</MenuItem>
                  <MenuItem value="checkbox">Checkbox</MenuItem>
                  <MenuItem value="date">Date</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Default Value"
                value={newField.defaultValue}
                onChange={(e) => setNewField({ ...newField, defaultValue: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={newField.required}
                    onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                  />
                }
                label="Required"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddField(false)}>Cancel</Button>
          <Button onClick={handleAddField} variant="contained">Add Field</Button>
        </DialogActions>
      </Dialog>

      {/* Validation Rule Dialog */}
      <Dialog open={showValidationDialog} onClose={() => setShowValidationDialog(false)}>
        <DialogTitle>Add Validation Rule</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Validation Type</InputLabel>
                <Select
                  value={newValidationRule.type}
                  onChange={(e) => setNewValidationRule({ 
                    ...newValidationRule, 
                    type: e.target.value as ValidationRule['type'] 
                  })}
                >
                  <MenuItem value="required">Required</MenuItem>
                  <MenuItem value="minLength">Minimum Length</MenuItem>
                  <MenuItem value="maxLength">Maximum Length</MenuItem>
                  <MenuItem value="email">Email Format</MenuItem>
                  <MenuItem value="password">Password Rule</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {(newValidationRule.type === 'minLength' || newValidationRule.type === 'maxLength') && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="number"
                  label="Length Value"
                  value={newValidationRule.value || ''}
                  onChange={(e) => setNewValidationRule({ 
                    ...newValidationRule, 
                    value: parseInt(e.target.value) 
                  })}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Error Message"
                value={newValidationRule.message}
                onChange={(e) => setNewValidationRule({ 
                  ...newValidationRule, 
                  message: e.target.value 
                })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowValidationDialog(false)}>Cancel</Button>
          <Button 
            onClick={() => {
              if (newValidationRule.type && newValidationRule.message) {
                addValidationRule(currentFieldId, newValidationRule as ValidationRule);
                setNewValidationRule({ type: 'required', message: '' });
                setShowValidationDialog(false);
              }
            }} 
            variant="contained"
          >
            Add Rule
          </Button>
        </DialogActions>
      </Dialog>

      {/* Save Form Dialog */}
      <Dialog open={showSaveDialog} onClose={() => setShowSaveDialog(false)}>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Form Name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSaveDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveForm} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CreateForm; 