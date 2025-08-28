import React, { useState } from 'react';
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
  InputAdornment,
  SelectChangeEvent,
} from '@mui/material';
import { useCreateBook } from '../hooks/useBooks';
import { useAuthors } from '../hooks/useAuthors';
import { useGenres } from '../hooks/useGenres';
import { CreateBookDto } from '../types/api';
import { DateInput } from './DateInput';
import { convertToISO } from '../utils/format';

interface CreateBookModalProps {
  open: boolean;
  onClose: () => void;
}

export const CreateBookModal: React.FC<CreateBookModalProps> = ({ open, onClose }) => {
  const [formData, setFormData] = useState<CreateBookDto>({
    title: '',
    description: '',
    publicationDate: '',
    pages: undefined,
    price: undefined,
    authorId: 0,
    genreId: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createBookMutation = useCreateBook();
  const { data: authors = [] } = useAuthors();
  const { data: genres = [] } = useGenres();

  // Garantir que são sempre arrays
  const authorsArray = Array.isArray(authors) ? authors : [];
  const genresArray = Array.isArray(genres) ? genres : [];

  const handleChange = (field: keyof CreateBookDto) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    let value: any = event.target.value;
    
    if (field === 'pages' || field === 'authorId' || field === 'genreId') {
      value = value ? Number(value) : undefined;
    } else if (field === 'price') {
      value = value ? parseFloat(value as string) : undefined;
    }

    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleSelectChange = (field: 'authorId' | 'genreId') => (
    event: SelectChangeEvent<number>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: Number(event.target.value),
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
    } else if (formData.title.length > 200) {
      newErrors.title = 'Título deve ter no máximo 200 caracteres';
    }

    if (!formData.authorId || formData.authorId === 0) {
      newErrors.authorId = 'Autor é obrigatório';
    }

    if (!formData.genreId || formData.genreId === 0) {
      newErrors.genreId = 'Gênero é obrigatório';
    }

    if (formData.description && formData.description.length > 1000) {
      newErrors.description = 'Descrição deve ter no máximo 1000 caracteres';
    }

    if (formData.pages && formData.pages < 1) {
      newErrors.pages = 'Número de páginas deve ser maior que zero';
    }

    if (formData.price && formData.price < 0) {
      newErrors.price = 'Preço deve ser maior ou igual a zero';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const submitData = {
        ...formData,
        description: formData.description || undefined,
        publicationDate: convertToISO(formData.publicationDate) || undefined,
        pages: formData.pages || undefined,
        price: formData.price || undefined,
      };
      
      await createBookMutation.mutateAsync(submitData);
      handleClose();
    } catch (error) {
      
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      publicationDate: '',
      pages: undefined,
      price: undefined,
      authorId: 0,
      genreId: 0,
    });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Novo Livro</DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {createBookMutation.isError && (
              <Alert severity="error">
                Erro ao criar livro. Tente novamente.
              </Alert>
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                label="Título *"
                value={formData.title}
                onChange={handleChange('title')}
                error={!!errors.title}
                helperText={errors.title}
                fullWidth
                autoFocus
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <FormControl fullWidth error={!!errors.authorId}>
                <InputLabel>Autor *</InputLabel>
                <Select
                  value={formData.authorId}
                  onChange={handleSelectChange('authorId')}
                  label="Autor *"
                >
                  <MenuItem value={0}>Selecione um autor</MenuItem>
                  {authorsArray.map((author: any) => (
                    <MenuItem key={author.id || author.Id} value={author.id || author.Id}>
                      {author.name || author.Name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.authorId && (
                  <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 2 }}>
                    {errors.authorId}
                  </Box>
                )}
              </FormControl>

              <FormControl fullWidth error={!!errors.genreId}>
                <InputLabel>Gênero *</InputLabel>
                <Select
                  value={formData.genreId}
                  onChange={handleSelectChange('genreId')}
                  label="Gênero *"
                >
                  <MenuItem value={0}>Selecione um gênero</MenuItem>
                  {genresArray.map((genre: any) => (
                    <MenuItem key={genre.id || genre.Id} value={genre.id || genre.Id}>
                      {genre.name || genre.Name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.genreId && (
                  <Box sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 2 }}>
                    {errors.genreId}
                  </Box>
                )}
              </FormControl>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
              <DateInput
                label="Data de Publicação"
                value={formData.publicationDate}
                onChange={(date) => setFormData(prev => ({ ...prev, publicationDate: date }))}
                error={!!errors.publicationDate}
                helperText={errors.publicationDate}
              />

              <TextField
                label="Páginas"
                type="number"
                value={formData.pages || ''}
                onChange={handleChange('pages')}
                error={!!errors.pages}
                helperText={errors.pages}
                fullWidth
              />

              <TextField
                label="Preço"
                type="number"
                inputProps={{ step: 0.01 }}
                value={formData.price || ''}
                onChange={handleChange('price')}
                error={!!errors.price}
                helperText={errors.price}
                fullWidth
                InputProps={{
                  startAdornment: <InputAdornment position="start">R$</InputAdornment>,
                }}
              />
            </Box>

            <TextField
              label="Descrição"
              value={formData.description}
              onChange={handleChange('description')}
              error={!!errors.description}
              helperText={errors.description}
              multiline
              rows={4}
              fullWidth
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={createBookMutation.isPending}>
            Cancelar
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            disabled={createBookMutation.isPending}
          >
            {createBookMutation.isPending ? 'Criando...' : 'Criar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
