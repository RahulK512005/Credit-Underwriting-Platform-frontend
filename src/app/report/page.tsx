'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  AppBar,
  Toolbar,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  Assessment as ReportIcon,
  Download as DownloadIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Link from 'next/link';
import { 
  getReportData, 
  downloadPdfReport, 
  getRecommendation,
  listEntities,
  ReportData,
  EntityResponse,
  RecommendationData 
} from '@/lib/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function ReportPage() {
  const [entityId, setEntityId] = useState<string>('');
  const [entities, setEntities] = useState<EntityResponse[]>([]);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadEntities();
  }, []);

  const loadEntities = async () => {
    try {
      const data = await listEntities();
      setEntities(data);
      if (data.length > 0) {
        setEntityId(data[0].id.toString());
      }
    } catch (err: any) {
      console.error('Error loading entities:', err);
    }
  };

  const loadReport = async (id: string) => {
    if (!id) return;
    
    setLoading(true);
    setError('');
    
    try {
      const data = await getReportData(parseInt(id));
      setReportData(data);
      
      const rec = await getRecommendation(parseInt(id));
      setRecommendation(rec);
    } catch (err: any) {
      console.error('Error loading report:', err);
      setError('Failed to load report data');
    }
    
    setLoading(false);
  };

  useEffect(() => {
    if (entityId) {
      loadReport(entityId);
    }
  }, [entityId]);

  const handleDownloadPdf = async () => {
    if (!entityId) return;
    
    setDownloading(true);
    try {
      const blob = await downloadPdfReport(parseInt(entityId));
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `credit_report_${entityId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError('Failed to download PDF');
    }
    setDownloading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'flagged': return 'warning';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckIcon />;
      case 'flagged': return <WarningIcon />;
      case 'rejected': return <CancelIcon />;
      default: return null;
    }
  };

  const revenueData = reportData?.historical_data?.map((item) => ({
    year: item.year,
    revenue: item.revenue || 0,
    ebitda: item.ebitda || 0,
    netProfit: item.net_profit || 0,
  })) || [];

  const borrowingData = reportData?.borrowing_profile ? [
    { name: 'Principal', value: reportData.borrowing_profile.loan_amount || 0 },
    { name: 'Interest', value: (reportData.borrowing_profile.loan_amount || 0) * 0.2 },
  ] : [];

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

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', mb: 3 }}>
          Credit Assessment Report
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Entity Selection */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Select Entity
                </Typography>
                <FormControl fullWidth>
                  <InputLabel>Entity</InputLabel>
                  <Select
                    value={entityId}
                    onChange={(e) => setEntityId(e.target.value)}
                    label="Entity"
                  >
                    {entities.map((entity) => (
                      <MenuItem key={entity.id} value={entity.id.toString()}>
                        {entity.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<DownloadIcon />}
                  onClick={handleDownloadPdf}
                  disabled={downloading || !entityId}
                  sx={{ mt: 2, bgcolor: '#1a365d' }}
                >
                  {downloading ? 'Downloading...' : 'Download PDF'}
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Recommendation Card */}
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <ReportIcon sx={{ mr: 2, color: '#1a365d', fontSize: 32 }} />
                  <Typography variant="h6">Credit Recommendation</Typography>
                </Box>
                
                {recommendation ? (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {(() => {
                        const statusIcon = getStatusIcon(recommendation.status);
                        return statusIcon ? (
                          <Chip
                            icon={statusIcon}
                            label={recommendation.status.toUpperCase()}
                            color={getStatusColor(recommendation.status) as any}
                            sx={{ mr: 2, fontWeight: 'bold' }}
                          />
                        ) : (
                          <Chip
                            label={recommendation.status.toUpperCase()}
                            color={getStatusColor(recommendation.status) as any}
                            sx={{ mr: 2, fontWeight: 'bold' }}
                          />
                        );
                      })()}
                      <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                        Score: {recommendation.score}/100
                      </Typography>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {recommendation.reasoning}
                    </Typography>

                    {recommendation.warnings.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          Warnings:
                        </Typography>
                        {recommendation.warnings.map((warning, idx) => (
                          <Chip
                            key={idx}
                            label={warning}
                            size="small"
                            color="warning"
                            sx={{ mr: 1, mb: 1 }}
                          />
                        ))}
                      </Box>
                    )}
                  </>
                ) : (
                  <Typography color="text.secondary">
                    {loading ? 'Loading...' : 'No recommendation available'}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Entity Details */}
          {reportData?.entity && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Entity Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                      <Typography>{reportData.entity.name}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="subtitle2" color="text.secondary">CIN</Typography>
                      <Typography>{reportData.entity.cin}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="subtitle2" color="text.secondary">PAN</Typography>
                      <Typography>{reportData.entity.pan}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="subtitle2" color="text.secondary">Sector</Typography>
                      <Typography>{reportData.entity.sector}</Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Financial Charts */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: 400 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Revenue & Profit Trend
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#1976d2" name="Revenue" />
                    <Bar dataKey="ebitda" fill="#388e3c" name="EBITDA" />
                    <Bar dataKey="netProfit" fill="#f57c00" name="Net Profit" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ height: 400 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Loan Composition
                </Typography>
                {borrowingData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={borrowingData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {borrowingData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography color="text.secondary" sx={{ mt: 8, textAlign: 'center' }}>
                    No borrowing profile data
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Financial Metrics Table */}
          {reportData?.annual_report && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Financial Metrics (FY {reportData.annual_report.year})
                  </Typography>
                  <TableContainer component={Paper}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                          <TableCell>Metric</TableCell>
                          <TableCell>Value</TableCell>
                          <TableCell>Metric</TableCell>
                          <TableCell>Value</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Revenue</TableCell>
                          <TableCell>₹{reportData.annual_report.revenue?.toLocaleString() || 'N/A'}</TableCell>
                          <TableCell>Total Debt</TableCell>
                          <TableCell>₹{reportData.annual_report.total_debt?.toLocaleString() || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>EBITDA</TableCell>
                          <TableCell>₹{reportData.annual_report.ebitda?.toLocaleString() || 'N/A'}</TableCell>
                          <TableCell>Total Equity</TableCell>
                          <TableCell>₹{reportData.annual_report.total_equity?.toLocaleString() || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Net Profit</TableCell>
                          <TableCell>₹{reportData.annual_report.net_profit?.toLocaleString() || 'N/A'}</TableCell>
                          <TableCell>Debt to Equity</TableCell>
                          <TableCell>{reportData.annual_report.debt_to_equity?.toFixed(2) || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Cash Flow</TableCell>
                          <TableCell>₹{reportData.annual_report.cashflow_from_operations?.toLocaleString() || 'N/A'}</TableCell>
                          <TableCell>Profit Margin</TableCell>
                          <TableCell>{reportData.annual_report.profit_margin?.toFixed(2) || 'N/A'}%</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* SWOT Analysis */}
          {recommendation?.swot_analysis && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    SWOT Analysis
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box sx={{ p: 2, bgcolor: '#e8f5e9', borderRadius: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" color="success.main" gutterBottom>
                          Strengths
                        </Typography>
                        {recommendation.swot_analysis.strengths.map((item, idx) => (
                          <Typography key={idx} variant="body2" paragraph>• {item}</Typography>
                        ))}
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box sx={{ p: 2, bgcolor: '#ffebee', borderRadius: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" color="error.main" gutterBottom>
                          Weaknesses
                        </Typography>
                        {recommendation.swot_analysis.weaknesses.map((item, idx) => (
                          <Typography key={idx} variant="body2" paragraph>• {item}</Typography>
                        ))}
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box sx={{ p: 2, bgcolor: '#e3f2fd', borderRadius: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" color="info.main" gutterBottom>
                          Opportunities
                        </Typography>
                        {recommendation.swot_analysis.opportunities.map((item, idx) => (
                          <Typography key={idx} variant="body2" paragraph>• {item}</Typography>
                        ))}
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box sx={{ p: 2, bgcolor: '#fff3e0', borderRadius: 1 }}>
                        <Typography variant="subtitle1" fontWeight="bold" color="warning.main" gutterBottom>
                          Threats
                        </Typography>
                        {recommendation.swot_analysis.threats.map((item, idx) => (
                          <Typography key={idx} variant="body2" paragraph>• {item}</Typography>
                        ))}
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
}
