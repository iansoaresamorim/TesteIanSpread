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
} from '@mui/material';
import { useCreateAuthor } from '../hooks/useAuthors';
import { CreateAuthorDto } from '../types/api';
import { apiClient } from '../services/api';
import { DateInput } from './DateInput';
import { convertToISO } from '../utils/format';

interface CreateAuthorModalProps {
  open: boolean;
  onClose: () => void;
}

export const CreateAuthorModal: React.FC<CreateAuthorModalProps> = ({ open, onClose }) => {
  const [formData, setFormData] = useState<CreateAuthorDto>({
    name: '',
    biography: '',
    birthDate: '',
    nationality: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string>('');
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  const createAuthorMutation = useCreateAuthor();

  const testConnection = async () => {
    setIsTestingConnection(true);
    setApiError('');
    
    try {
      await apiClient.get('/authors');
      setApiError('✅ Conexão com backend funcionando. Você pode tentar criar o autor novamente.');
    } catch (error: any) {
      
      let errorMessage = '❌ ';
      if (error?.code === 'ERR_NETWORK' || error?.code === 'ECONNREFUSED') {
        errorMessage += 'Backend não está rodando. Inicie o backend na porta 5133.';
      } else if (error?.response?.status === 404) {
        errorMessage += 'Endpoint /authors não encontrado. Verifique se a API está correta.';
      } else if (error?.response?.status >= 500) {
        errorMessage += 'Erro interno do servidor. Verifique os logs do backend.';
      } else {
        errorMessage += `Erro: ${error?.message || 'Erro desconhecido'}`;
      }
      
      setApiError(errorMessage);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleChange = (field: keyof CreateAuthorDto) => (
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

    if (formData.biography && formData.biography.length > 2000) {
      newErrors.biography = 'Biografia deve ter no máximo 2000 caracteres';
    }

    if (formData.birthDate) {
      const date = new Date(formData.birthDate);
      const today = new Date();
      if (date > today) {
        newErrors.birthDate = 'Data de nascimento não pode ser no futuro';
      }
    }

    if (formData.nationality && formData.nationality.length > 50) {
      newErrors.nationality = 'Nacionalidade deve ter no máximo 50 caracteres';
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
        biography: formData.biography || undefined,
        birthDate: convertToISO(formData.birthDate) || undefined,
        nationality: formData.nationality || undefined,
      };
      
      setApiError('');
      await createAuthorMutation.mutateAsync(submitData);
      handleClose();
    } catch (error: any) {
      
      let errorMessage = 'Erro desconhecido ao criar autor.';
      
      if (error?.response?.status === 500) {
        errorMessage = 'Erro interno do servidor. Verifique se o backend está rodando corretamente.';
      } else if (error?.code === 'ERR_NETWORK') {
        errorMessage = 'Erro de rede. Verifique se o backend está rodando na porta 5133.';
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setApiError(errorMessage);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', biography: '', birthDate: '', nationality: '' });
    setErrors({});
    setApiError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Novo Autor</DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {(createAuthorMutation.isError || apiError) && (
              <Alert severity={apiError.includes('✅') ? 'success' : 'error'}>
                {apiError || 'Erro ao criar autor. Verifique se o backend está funcionando e tente novamente.'}
              </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Button 
                variant="outlined" 
                onClick={testConnection}
                disabled={isTestingConnection}
                size="small"
              >
                {isTestingConnection ? 'Testando...' : 'Testar Conexão Backend'}
              </Button>
            </Box>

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
          <Button onClick={handleClose} disabled={createAuthorMutation.isPending}>
            Cancelar
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            disabled={createAuthorMutation.isPending}
          >
            {createAuthorMutation.isPending ? 'Criando...' : 'Criar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
