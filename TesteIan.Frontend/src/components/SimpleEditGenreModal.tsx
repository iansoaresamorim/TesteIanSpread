import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
} from '@mui/material';

interface SimpleEditGenreModalProps {
  open: boolean;
  genre: any;
  onClose: () => void;
  onUpdate: (id: number, data: any) => void;
}

export const SimpleEditGenreModal: React.FC<SimpleEditGenreModalProps> = ({ 
  open, 
  genre,
  onClose,
  onUpdate
}) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (genre) {
      setName(genre.name || '');
    }
  }, [genre]);

  const handleSubmit = () => {
    if (genre && name.trim()) {
      onUpdate(genre.id, { name: name.trim() });
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Editar Gênero (Teste)</DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <TextField
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            autoFocus
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} variant="contained">
          Atualizar
        </Button>
      </DialogActions>
    </Dialog>
  );
};
