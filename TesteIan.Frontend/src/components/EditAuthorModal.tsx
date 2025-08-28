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
import { useUpdateAuthor } from '../hooks/useAuthors';
import { DateInput } from './DateInput';
import { convertToISO, dateForInput } from '../utils/format';

interface Author {
  id: number;
  name: string;
  nationality?: string;
  birthDate?: string;
  biography?: string;
}

interface EditAuthorModalProps {
  open: boolean;
  author: Author | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const EditAuthorModal: React.FC<EditAuthorModalProps> = ({ 
  open, 
  author,
  onClose, 
  onSuccess 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    nationality: '',
    birthDate: '',
    biography: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const updateAuthor = useUpdateAuthor();

  useEffect(() => {
    if (author) {
      const authorData = author as any;
      setFormData({
        name: authorData.name || authorData.Name || '',
        nationality: authorData.nationality || authorData.Nationality || '',
        birthDate: dateForInput(authorData.birthDate || authorData.BirthDate),
        biography: authorData.biography || authorData.Biography || '',
      });
    }
  }, [author]);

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

    if (formData.birthDate && !isValidDate(formData.birthDate)) {
      newErrors.birthDate = 'Data inválida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidDate = (dateString: string): boolean => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime()) && date <= new Date();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!author || !validateForm()) {
      return;
    }

    try {
      const authorData = author as any;
      await updateAuthor.mutateAsync({
        id: authorData.id || authorData.Id,
        data: {
          name: formData.name,
          nationality: formData.nationality || undefined,
          birthDate: convertToISO(formData.birthDate) || undefined,
          biography: formData.biography || undefined,
        },
      });

      onSuccess?.();
      handleClose();
    } catch (error) {
      
    }
  };

  const handleClose = () => {
    setFormData({ name: '', nationality: '', birthDate: '', biography: '' });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Editar Autor</DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {updateAuthor.isError && (
              <Alert severity="error">
                Erro ao atualizar autor. Tente novamente.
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
              label="Nacionalidade"
              value={formData.nationality}
              onChange={handleChange('nationality')}
              error={!!errors.nationality}
              helperText={errors.nationality}
              fullWidth
            />

            <DateInput
              label="Data de Nascimento"
              value={formData.birthDate}
              onChange={(date) => setFormData(prev => ({ ...prev, birthDate: date }))}
              error={!!errors.birthDate}
              helperText={errors.birthDate}
            />

            <TextField
              label="Biografia"
              value={formData.biography}
              onChange={handleChange('biography')}
              error={!!errors.biography}
              helperText={errors.biography}
              multiline
              rows={4}
              fullWidth
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={updateAuthor.isPending}>
            Cancelar
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            disabled={updateAuthor.isPending}
          >
            {updateAuthor.isPending ? 'Atualizando...' : 'Atualizar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
