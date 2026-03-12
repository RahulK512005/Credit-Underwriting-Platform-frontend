'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  AppBar,
  Toolbar,
  Stepper,
  Step,
  StepLabel,
  Paper,
} from '@mui/material';
import {
  Business as BusinessIcon,
  CloudUpload as UploadIcon,
  Assessment as ReportIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import Link from 'next/link';

const steps = [
  { label: 'Entity Onboarding', icon: <BusinessIcon />, path: '/onboard' },
  { label: 'Document Upload', icon: <UploadIcon />, path: '/upload' },
  { label: 'Report & Analysis', icon: <ReportIcon />, path: '/report' },
];

export default function Home() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Header */}
      <AppBar position="static" sx={{ bgcolor: '#1a365d' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Credit Underwriting Platform
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Hero Section */}
        <Paper sx={{ p: 4, mb: 4, bgcolor: 'white', borderRadius: 2 }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ color: '#1a365d' }}>
            Credit Underwriting Platform
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            Streamline your credit assessment process with our comprehensive underwriting platform.
            Upload financial documents, extract key metrics, and generate instant credit recommendations.
          </Typography>
        </Paper>

        {/* Progress Stepper */}
        <Box sx={{ mb: 4 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((step, index) => (
              <Step key={step.label}>
                <Link href={step.path} style={{ textDecoration: 'none' }}>
                  <StepLabel
                    StepIconComponent={() => (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: index <= activeStep ? '#1a365d' : '#e0e0e0',
                          color: index <= activeStep ? 'white' : '#666',
                        }}
                      >
                        {step.icon}
                      </Box>
                    )}
                  >
                    {step.label}
                  </StepLabel>
                </Link>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Feature Cards */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } }}>
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ display: 'inline-flex', p: 2, borderRadius: '50%', bgcolor: '#e3f2fd', mb: 2 }}>
                  <BusinessIcon sx={{ fontSize: 40, color: '#1976d2' }} />
                </Box>
                <Typography variant="h5" gutterBottom>
                  Entity Onboarding
                </Typography>
                <Typography color="text.secondary" paragraph>
                  Register entities with their CIN, PAN, sector, and loan requirements in a multi-step form.
                </Typography>
                <Button variant="contained" component={Link} href="/onboard" sx={{ mt: 2, bgcolor: '#1976d2' }}>
                  Start Onboarding
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } }}>
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ display: 'inline-flex', p: 2, borderRadius: '50%', bgcolor: '#e8f5e9', mb: 2 }}>
                  <UploadIcon sx={{ fontSize: 40, color: '#388e3c' }} />
                </Box>
                <Typography variant="h5" gutterBottom>
                  Document Upload
                </Typography>
                <Typography color="text.secondary" paragraph>
                  Drag and drop PDF or Excel files. Our system auto-classifies and extracts financial data.
                </Typography>
                <Button variant="contained" component={Link} href="/upload" sx={{ mt: 2, bgcolor: '#388e3c' }}>
                  Upload Documents
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } }}>
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ display: 'inline-flex', p: 2, borderRadius: '50%', bgcolor: '#fff3e0', mb: 2 }}>
                  <ReportIcon sx={{ fontSize: 40, color: '#f57c00' }} />
                </Box>
                <Typography variant="h5" gutterBottom>
                  Reports & Analysis
                </Typography>
                <Typography color="text.secondary" paragraph>
                  View comprehensive credit reports with charts, SWOT analysis, and download PDF reports.
                </Typography>
                <Button variant="contained" component={Link} href="/report" sx={{ mt: 2, bgcolor: '#f57c00' }}>
                  View Reports
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Info Section */}
        <Paper sx={{ p: 4, mt: 4, bgcolor: 'white', borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom sx={{ color: '#1a365d' }}>
            How It Works
          </Typography>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                <CheckCircleIcon sx={{ color: '#4caf50', mr: 2, mt: 0.5 }} />
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Step 1: Entity Onboarding
                  </Typography>
                  <Typography color="text.secondary">
                    Enter company details including CIN, PAN, sector, and turnover.
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                <CheckCircleIcon sx={{ color: '#4caf50', mr: 2, mt: 0.5 }} />
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Step 2: Upload Documents
                  </Typography>
                  <Typography color="text.secondary">
                    Upload annual reports and loan documents in PDF or Excel format.
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                <CheckCircleIcon sx={{ color: '#4caf50', mr: 2, mt: 0.5 }} />
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Step 3: Data Extraction
                  </Typography>
                  <Typography color="text.secondary">
                    Our system automatically extracts key financial metrics from documents.
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                <CheckCircleIcon sx={{ color: '#4caf50', mr: 2, mt: 0.5 }} />
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Step 4: Get Recommendation
                  </Typography>
                  <Typography color="text.secondary">
                    Receive instant credit recommendation with detailed analysis.
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: '#1a365d', color: 'white', py: 3, mt: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="body2" textAlign="center">
            © 2024 Credit Underwriting Platform - MVP
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
