import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Grid,
} from '@mui/material';
import { useUpdateBook } from '../hooks/useBooks';
import { useAuthors } from '../hooks/useAuthors';
import { useGenres } from '../hooks/useGenres';
import { DateInput } from './DateInput';
import { convertToISO, dateForInput } from '../utils/format';

interface Book {
  id: number;
  title: string;
  publicationDate?: string;
  pages?: number;
  price?: number;
  description?: string;
  authorId: number;
  genreId: number;
}

interface EditBookModalProps {
  open: boolean;
  book: Book | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const EditBookModal: React.FC<EditBookModalProps> = ({ 
  open, 
  book,
  onClose, 
  onSuccess 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    publicationDate: '',
    pages: '',
    price: '',
    description: '',
    authorId: '',
    genreId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const updateBook = useUpdateBook();
  const { data: authors } = useAuthors();
  const { data: genres } = useGenres();

  // Garantir que são sempre arrays
  const authorsArray = Array.isArray(authors) ? authors : [];
  const genresArray = Array.isArray(genres) ? genres : [];

  useEffect(() => {
    if (book) {
      const bookData = book as any;
      setFormData({
        title: bookData.title || bookData.Title || '',
        publicationDate: dateForInput(bookData.publicationDate || bookData.PublicationDate),
        pages: (bookData.pages || bookData.Pages)?.toString() || '',
        price: (bookData.price || bookData.Price)?.toString() || '',
        description: bookData.description || bookData.Description || '',
        authorId: (bookData.authorId || bookData.AuthorId)?.toString() || '',
        genreId: (bookData.genreId || bookData.GenreId)?.toString() || '',
      });
    }
  }, [book]);

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleSelectChange = (field: string) => (event: SelectChangeEvent<string>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório';
    }

    if (!formData.authorId) {
      newErrors.authorId = 'Autor é obrigatório';
    }

    if (!formData.genreId) {
      newErrors.genreId = 'Gênero é obrigatório';
    }

    if (formData.pages && (isNaN(Number(formData.pages)) || Number(formData.pages) <= 0)) {
      newErrors.pages = 'Número de páginas deve ser um número positivo';
    }

    if (formData.price && (isNaN(Number(formData.price)) || Number(formData.price) <= 0)) {
      newErrors.price = 'Preço deve ser um número positivo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!book || !validateForm()) {
      return;
    }

    try {
      const bookData = book as any;
      await updateBook.mutateAsync({
        id: bookData.id || bookData.Id,
        data: {
          title: formData.title,
          publicationDate: convertToISO(formData.publicationDate) || undefined,
          pages: formData.pages ? Number(formData.pages) : undefined,
          price: formData.price ? Number(formData.price) : undefined,
          description: formData.description || undefined,
          authorId: Number(formData.authorId),
          genreId: Number(formData.genreId),
        },
      });

      onSuccess?.();
      handleClose();
    } catch (error) {
      
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      publicationDate: '',
      pages: '',
      price: '',
      description: '',
      authorId: '',
      genreId: '',
    });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Editar Livro</DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {updateBook.isError && (
              <Alert severity="error">
                Erro ao atualizar livro. Tente novamente.
              </Alert>
            )}

            <TextField
              label="Título *"
              value={formData.title}
              onChange={handleChange('title')}
              error={!!errors.title}
              helperText={errors.title}
              fullWidth
              autoFocus
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.authorId}>
                  <InputLabel>Autor *</InputLabel>
                  <Select
                    value={formData.authorId}
                    onChange={handleSelectChange('authorId')}
                    label="Autor *"
                  >
                    {authorsArray?.map((author: any) => (
                      <MenuItem key={author.id || author.Id} value={author.id || author.Id}>
                        {author.name || author.Name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.authorId && (
                    <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5 }}>
                      {errors.authorId}
                    </Box>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.genreId}>
                  <InputLabel>Gênero *</InputLabel>
                  <Select
                    value={formData.genreId}
                    onChange={handleSelectChange('genreId')}
                    label="Gênero *"
                  >
                    {genresArray?.map((genre: any) => (
                      <MenuItem key={genre.id || genre.Id} value={genre.id || genre.Id}>
                        {genre.name || genre.Name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.genreId && (
                    <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5 }}>
                      {errors.genreId}
                    </Box>
                  )}
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <DateInput
                  label="Data de Publicação"
                  value={formData.publicationDate}
                  onChange={(date) => setFormData(prev => ({ ...prev, publicationDate: date }))}
                  error={!!errors.publicationDate}
                  helperText={errors.publicationDate}
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Número de Páginas"
                  type="number"
                  value={formData.pages}
                  onChange={handleChange('pages')}
                  error={!!errors.pages}
                  helperText={errors.pages}
                  inputProps={{ min: 1 }}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Preço (R$)"
                  type="number"
                  value={formData.price}
                  onChange={handleChange('price')}
                  error={!!errors.price}
                  helperText={errors.price}
                  inputProps={{ min: 0, step: 0.01 }}
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Descrição"
              value={formData.description}
              onChange={handleChange('description')}
              error={!!errors.description}
              helperText={errors.description}
              multiline
              rows={3}
              fullWidth
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={updateBook.isPending}>
            Cancelar
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            disabled={updateBook.isPending}
          >
            {updateBook.isPending ? 'Atualizando...' : 'Atualizar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
