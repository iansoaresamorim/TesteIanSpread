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
} from '@mui/material';
import { useUpdateGenre } from '../hooks/useGenres';

interface Genre {
  id: number;
  name: string;
  description?: string;
}

interface EditGenreModalProps {
  open: boolean;
  genre: Genre | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const EditGenreModal: React.FC<EditGenreModalProps> = ({ 
  open, 
  genre,
  onClose, 
  onSuccess 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const updateGenre = useUpdateGenre();

  useEffect(() => {
    if (genre) {
      const genreData = genre as any;
      setFormData({
        name: genreData.name || genreData.Name || '',
        description: genreData.description || genreData.Description || '',
      });
    }
  }, [genre]);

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

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Nome deve ter pelo menos 2 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!genre || !validateForm()) {
      return;
    }
    
    try {
      const genreData = genre as any;
      const mutationData = {
        id: genreData.id || genreData.Id,
        data: {
          name: formData.name,
          description: formData.description || undefined,
        },
      };
      
      await updateGenre.mutateAsync(mutationData);
      onSuccess?.();
      handleClose();
    } catch (error) {
      
    }
  };

  const handleClose = () => {
    setFormData({ name: '', description: '' });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Editar Gênero</DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {updateGenre.isError && (
              <Alert severity="error">
                Erro ao atualizar gênero. Tente novamente.
              </Alert>
            )}

            <TextField
              label="Nome *"
              value={formData.name}
              onChange={handleChange('name')}
              error={!!errors.name}
              helperText={errors.name}
              fullWidth
              autoFocus
            />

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
          <Button onClick={handleClose} disabled={updateGenre.isPending}>
            Cancelar
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            disabled={updateGenre.isPending}
          >
            {updateGenre.isPending ? 'Atualizando...' : 'Atualizar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
