'use client';

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Alert,
  CircularProgress,
  AppBar,
  Toolbar,
} from '@mui/material';
import { Business as BusinessIcon, AttachMoney as MoneyIcon } from '@mui/icons-material';
import { onboardEntity, validateEntity, EntityData, EntityResponse } from '@/lib/api';
import Link from 'next/link';

const loanTypes = [
  { value: 'term_loan', label: 'Term Loan' },
  { value: 'working_capital', label: 'Working Capital' },
  { value: 'overdraft', label: 'Overdraft' },
  { value: 'car_loan', label: 'Car Loan' },
  { value: 'business_loan', label: 'Business Loan' },
];

const sectors = [
  'Manufacturing',
  'Technology',
  'Healthcare',
  'Retail',
  'Services',
  'Construction',
  'Transportation',
  'Finance',
  'Agriculture',
  'Other',
];

export default function OnboardingPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [entityId, setEntityId] = useState<number | null>(null);

  const [step1Data, setStep1Data] = useState({
    cin: '',
    pan: '',
    name: '',
    sector: '',
    turnover: '',
  });

  const [step2Data, setStep2Data] = useState({
    loan_type: '',
    loan_amount: '',
    tenure_months: '',
    interest_rate: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!step1Data.cin) newErrors.cin = 'CIN is required';
    else if (step1Data.cin.length !== 21) newErrors.cin = 'CIN must be 21 characters';
    
    if (!step1Data.pan) newErrors.pan = 'PAN is required';
    else if (step1Data.pan.length !== 10) newErrors.pan = 'PAN must be 10 characters';
    
    if (!step1Data.name) newErrors.name = 'Company name is required';
    if (!step1Data.sector) newErrors.sector = 'Sector is required';
    if (!step1Data.turnover || parseFloat(step1Data.turnover) <= 0) {
      newErrors.turnover = 'Valid turnover is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    // Step 2 is optional, so no validation needed
    return true;
  };

  const handleValidateCIN = async () => {
    if (!step1Data.cin) return;
    
    setLoading(true);
    try {
      const result = await validateEntity(step1Data.cin, undefined);
      if (!result.valid) {
        setError(result.message);
      } else {
        setError('');
      }
    } catch (err: any) {
      console.error('Validation error:', err);
    }
    setLoading(false);
  };

  const handleValidatePAN = async () => {
    if (!step1Data.pan) return;
    
    setLoading(true);
    try {
      const result = await validateEntity(undefined, step1Data.pan);
      if (!result.valid) {
        setError(result.message);
      } else {
        setError('');
      }
    } catch (err: any) {
      console.error('Validation error:', err);
    }
    setLoading(false);
  };

  const handleNext = async () => {
    setError('');
    setSuccess('');

    if (activeStep === 0) {
      if (!validateStep1()) return;
      setActiveStep(1);
    } else if (activeStep === 1) {
      if (!validateStep2()) return;
      
      setLoading(true);
      try {
        const entityData: EntityData = {
          cin: step1Data.cin.toUpperCase(),
          pan: step1Data.pan.toUpperCase(),
          name: step1Data.name,
          sector: step1Data.sector,
          turnover: parseFloat(step1Data.turnover),
          loan_type: step2Data.loan_type || undefined,
          loan_amount: step2Data.loan_amount ? parseFloat(step2Data.loan_amount) : undefined,
          tenure_months: step2Data.tenure_months ? parseInt(step2Data.tenure_months) : undefined,
          interest_rate: step2Data.interest_rate ? parseFloat(step2Data.interest_rate) : undefined,
        };

        const result = await onboardEntity(entityData);
        setEntityId(result.id);
        setSuccess(`Entity onboarded successfully! Entity ID: ${result.id}`);
        setActiveStep(2);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to onboard entity');
      }
      setLoading(false);
    }
  };

  const handleBack = () => {
    setActiveStep(activeStep - 1);
    setError('');
    setSuccess('');
  };

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Header */}
      <AppBar position="static" sx={{ bgcolor: '#1a365d' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Credit Underwriting Platform
          </Typography>
          <Button color="inherit" component={Link} href="/">
            Home
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', mb: 3 }}>
          Entity Onboarding
        </Typography>

        {/* Progress Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          <Step>
            <StepLabel>Entity Details</StepLabel>
          </Step>
          <Step>
            <StepLabel>Loan Details</StepLabel>
          </Step>
          <Step>
            <StepLabel>Complete</StepLabel>
          </Step>
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Card>
          <CardContent sx={{ p: 4 }}>
            {activeStep === 0 && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <BusinessIcon sx={{ mr: 2, color: '#1976d2', fontSize: 32 }} />
                  <Typography variant="h6">Step 1: Entity Details</Typography>
                </Box>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Corporate Identity Number (CIN)"
                      value={step1Data.cin}
                      onChange={(e) => setStep1Data({ ...step1Data, cin: e.target.value.toUpperCase() })}
                      error={!!errors.cin}
                      helperText={errors.cin || '21 character alphanumeric'}
                      onBlur={handleValidateCIN}
                      inputProps={{ maxLength: 21 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Permanent Account Number (PAN)"
                      value={step1Data.pan}
                      onChange={(e) => setStep1Data({ ...step1Data, pan: e.target.value.toUpperCase() })}
                      error={!!errors.pan}
                      helperText={errors.pan || '10 character alphanumeric'}
                      onBlur={handleValidatePAN}
                      inputProps={{ maxLength: 10 }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Company Name"
                      value={step1Data.name}
                      onChange={(e) => setStep1Data({ ...step1Data, name: e.target.value })}
                      error={!!errors.name}
                      helperText={errors.name}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="Sector"
                      value={step1Data.sector}
                      onChange={(e) => setStep1Data({ ...step1Data, sector: e.target.value })}
                      error={!!errors.sector}
                      helperText={errors.sector}
                    >
                      {sectors.map((sector) => (
                        <MenuItem key={sector} value={sector}>
                          {sector}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Annual Turnover (₹)"
                      type="number"
                      value={step1Data.turnover}
                      onChange={(e) => setStep1Data({ ...step1Data, turnover: e.target.value })}
                      error={!!errors.turnover}
                      helperText={errors.turnover}
                      InputProps={{
                        startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                      }}
                    />
                  </Grid>
                </Grid>
              </>
            )}

            {activeStep === 1 && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <MoneyIcon sx={{ mr: 2, color: '#388e3c', fontSize: 32 }} />
                  <Typography variant="h6">Step 2: Loan Details (Optional)</Typography>
                </Box>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="Loan Type"
                      value={step2Data.loan_type}
                      onChange={(e) => setStep2Data({ ...step2Data, loan_type: e.target.value })}
                    >
                      {loanTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Loan Amount (₹)"
                      type="number"
                      value={step2Data.loan_amount}
                      onChange={(e) => setStep2Data({ ...step2Data, loan_amount: e.target.value })}
                      InputProps={{
                        startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Tenure (Months)"
                      type="number"
                      value={step2Data.tenure_months}
                      onChange={(e) => setStep2Data({ ...step2Data, tenure_months: e.target.value })}
                      inputProps={{ max: 360 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Interest Rate (% p.a.)"
                      type="number"
                      value={step2Data.interest_rate}
                      onChange={(e) => setStep2Data({ ...step2Data, interest_rate: e.target.value })}
                      InputProps={{
                        endAdornment: <Typography>%</Typography>,
                      }}
                      inputProps={{ max: 50, step: 0.1 }}
                    />
                  </Grid>
                </Grid>
              </>
            )}

            {activeStep === 2 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ color: '#4caf50' }}>
                  ✓ Entity Onboarded Successfully!
                </Typography>
                <Typography variant="body1" color="text.secondary" paragraph>
                  Your entity has been registered with ID: {entityId}
                </Typography>
                <Typography variant="body1" color="text.secondary" paragraph>
                  You can now proceed to upload documents.
                </Typography>
                <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Button 
                    variant="contained" 
                    component={Link} 
                    href="/upload"
                    sx={{ bgcolor: '#1976d2' }}
                  >
                    Upload Documents
                  </Button>
                  <Button 
                    variant="outlined" 
                    component={Link} 
                    href="/"
                    sx={{ color: '#1a365d', borderColor: '#1a365d' }}
                  >
                    Go to Home
                  </Button>
                </Box>
              </Box>
            )}

            {activeStep < 2 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={activeStep === 0}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={loading}
                  sx={{ bgcolor: '#1a365d' }}
                >
                  {loading ? <CircularProgress size={24} /> : activeStep === 0 ? 'Next' : 'Submit'}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
