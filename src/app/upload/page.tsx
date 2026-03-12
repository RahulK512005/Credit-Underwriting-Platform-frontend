'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  AppBar,
  Toolbar,
  TextField,
} from '@mui/material';
import { CloudUpload as UploadIcon, Description as FileIcon } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import Link from 'next/link';
import { 
  uploadDocument, 
  getEntityDocuments, 
  reclassifyDocument, 
  listEntities,
  DocumentData,
  EntityResponse 
} from '@/lib/api';

export default function UploadPage() {
  const [entityId, setEntityId] = useState<string>('');
  const [entities, setEntities] = useState<EntityResponse[]>([]);
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingEntities, setLoadingEntities] = useState(true);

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
    setLoadingEntities(false);
  };

  const loadDocuments = async (id: string) => {
    if (!id) return;
    try {
      const data = await getEntityDocuments(parseInt(id));
      setDocuments(data);
    } catch (err: any) {
      console.error('Error loading documents:', err);
    }
  };

  useEffect(() => {
    if (entityId) {
      loadDocuments(entityId);
    }
  }, [entityId]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!entityId) {
      setError('Please select an entity first');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');
    setUploadProgress(0);

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      try {
        setUploadProgress(((i + 0.5) / acceptedFiles.length) * 100);
        const result = await uploadDocument(parseInt(entityId), file);
        setUploadProgress(((i + 1) / acceptedFiles.length) * 100);
        setSuccess(`Uploaded: ${file.name} (${result.document_type})`);
      } catch (err: any) {
        setError(`Failed to upload ${file.name}: ${err.response?.data?.detail || err.message}`);
      }
    }

    setUploading(false);
    loadDocuments(entityId);
  }, [entityId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleReclassify = async (docId: number, newClass: string) => {
    try {
      await reclassifyDocument(docId, newClass);
      setSuccess('Document reclassified successfully');
      loadDocuments(entityId);
    } catch (err: any) {
      setError('Failed to reclassify document');
    }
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

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', mb: 3 }}>
          Document Upload
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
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
                    disabled={loadingEntities}
                  >
                    {entities.map((entity) => (
                      <MenuItem key={entity.id} value={entity.id.toString()}>
                        {entity.name} ({entity.cin})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </CardContent>
            </Card>
          </Grid>

          {/* Upload Area */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Upload Documents
                </Typography>
                <Box
                  {...getRootProps()}
                  sx={{
                    border: '2px dashed #ccc',
                    borderRadius: 2,
                    p: 4,
                    textAlign: 'center',
                    cursor: 'pointer',
                    bgcolor: isDragActive ? '#e3f2fd' : 'transparent',
                    transition: '0.3s',
                    '&:hover': {
                      borderColor: '#1976d2',
                      bgcolor: '#e3f2fd',
                    },
                  }}
                >
                  <input {...getInputProps()} />
                  <UploadIcon sx={{ fontSize: 48, color: '#1976d2', mb: 2 }} />
                  {isDragActive ? (
                    <Typography>Drop the files here...</Typography>
                  ) : (
                    <>
                      <Typography gutterBottom>
                        Drag & drop PDF or Excel files here
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        or click to select files (max 10MB)
                      </Typography>
                    </>
                  )}
                </Box>

                {uploading && (
                  <Box sx={{ mt: 2 }}>
                    <LinearProgress variant="determinate" value={uploadProgress} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Uploading... {Math.round(uploadProgress)}%
                    </Typography>
                  </Box>
                )}

                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Supported formats: PDF, XLSX, XLS
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Uploaded Documents */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Uploaded Documents
                </Typography>
                
                {documents.length === 0 ? (
                  <Typography color="text.secondary">
                    No documents uploaded yet.
                  </Typography>
                ) : (
                  <TableContainer component={Paper}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                          <TableCell>File Name</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell>Classification</TableCell>
                          <TableCell>Confidence</TableCell>
                          <TableCell>Uploaded At</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {documents.map((doc) => (
                          <TableRow key={doc.id}>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <FileIcon sx={{ mr: 1, color: '#666' }} />
                                {doc.filename}
                              </Box>
                            </TableCell>
                            <TableCell>{doc.file_type.toUpperCase()}</TableCell>
                            <TableCell>
                              <FormControl size="small" sx={{ minWidth: 150 }}>
                                <Select
                                  value={doc.document_class || 'unknown'}
                                  onChange={(e) => handleReclassify(doc.id, e.target.value)}
                                >
                                  <MenuItem value="annual_report">Annual Report</MenuItem>
                                  <MenuItem value="borrowing_profile">Borrowing Profile</MenuItem>
                                  <MenuItem value="unknown">Unknown</MenuItem>
                                </Select>
                              </FormControl>
                            </TableCell>
                            <TableCell>
                              {doc.classification_confidence 
                                ? `${Math.round(doc.classification_confidence * 100)}%` 
                                : 'N/A'}
                            </TableCell>
                            <TableCell>
                              {new Date(doc.uploaded_at).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Button 
                                size="small" 
                                variant="outlined"
                                component={Link}
                                href="/report"
                              >
                                View Report
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
