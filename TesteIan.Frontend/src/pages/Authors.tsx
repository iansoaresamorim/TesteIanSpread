import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useAuthors, useDeleteAuthor } from '../hooks/useAuthors';
import { formatDate } from '../utils/format';
import { translateErrorMessage } from '../utils/translations';
import { CreateAuthorModal } from '../components/CreateAuthorModal';
import { EditAuthorModal } from '../components/EditAuthorModal';

export const Authors: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<any>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string>('');

  const { data: authors = [], isLoading } = useAuthors();
  const deleteAuthor = useDeleteAuthor();

  const authorsArray = Array.isArray(authors) ? authors : [];

  const handleMenuClick = (author: any) => (event: React.MouseEvent<HTMLElement>) => {
    setSelectedAuthor(author);
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAuthor(null);
  };

  const handleEditClick = () => {
    setEditModalOpen(true);
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    setDeleteError('');
    setDeleteDialogOpen(true);
    setAnchorEl(null);
  };

  const handleDeleteConfirm = async () => {
    if (selectedAuthor) {
      try {
        setDeleteError('');
        
        const authorId = selectedAuthor.id || selectedAuthor.Id || selectedAuthor.ID;
        
        if (!authorId) {
          return;
        }
        
        await deleteAuthor.mutateAsync(authorId);
        setDeleteDialogOpen(false);
        setSelectedAuthor(null);
      } catch (error: any) {
        let errorMessage = 'Erro ao excluir autor. Tente novamente.';
        
        if (error?.response?.data?.Message) {
          errorMessage = translateErrorMessage(error.response.data.Message);
        } else if (error?.response?.data?.message) {
          errorMessage = translateErrorMessage(error.response.data.message);
        } else if (error?.message) {
          errorMessage = translateErrorMessage(error.message);
        }
        
        setDeleteError(errorMessage);
      }
    }
  };

  const filteredAuthors = authorsArray.filter((author: any) => {
    const authorName = author.name || author.Name || author.nome || '';
    return authorName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Carregando autores...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Autores
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreateModalOpen(true)}
        >
          Novo Autor
        </Button>
      </Box>

      <Box mb={3}>
        <TextField
          fullWidth
          placeholder="Buscar autores por nome..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Grid container spacing={3}>
        {filteredAuthors.map((author: any) => (
          <Grid item xs={12} sm={6} md={4} key={author.id || author.Id || author.ID}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box display="flex" alignItems="center" sx={{ flexGrow: 1 }}>
                    <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                      <PersonIcon />
                    </Avatar>
                    <Typography variant="h6" component="h2">
                      {author?.name || author?.Name || author?.nome || 'Nome não disponível'}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={handleMenuClick(author)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                {author?.birthDate || author?.BirthDate ? (
                  <Typography color="text.secondary" gutterBottom>
                    Nascimento: {formatDate(author.birthDate || author.BirthDate)}
                  </Typography>
                ) : null}

                {(author?.nationality || author?.Nationality) && (
                  <Typography color="text.secondary" gutterBottom>
                    Nacionalidade: {author.nationality || author.Nationality}
                  </Typography>
                )}

                {(author?.biography || author?.Biography) && (
                  <Typography variant="body2" color="text.secondary" mt={2}>
                    {(author.biography || author.Biography).substring(0, 150)}
                    {(author.biography || author.Biography).length > 150 && '...'}
                  </Typography>
                )}

                <Box mt={2}>
                  <Typography variant="caption" color="text.secondary">
                    ID: {author.id || author.Id || author.ID || 'N/A'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredAuthors.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="text.secondary">
            {searchTerm ? 'Nenhum autor encontrado' : 'Nenhum autor cadastrado'}
          </Typography>
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEditClick}>
          <EditIcon sx={{ mr: 1 }} />
          Editar
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <DeleteIcon sx={{ mr: 1 }} />
          Excluir
        </MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedAuthor(null);
          setDeleteError('');
        }}
      >
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          <DialogContentText>
            Tem certeza que deseja excluir o autor "{selectedAuthor?.name || selectedAuthor?.Name || 'autor selecionado'}"?
            Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteDialogOpen(false);
            setSelectedAuthor(null);
            setDeleteError('');
          }}>
            Cancelar
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={deleteAuthor.isPending}
          >
            {deleteAuthor.isPending ? 'Excluindo...' : 'Excluir'}
          </Button>
        </DialogActions>
      </Dialog>

      <CreateAuthorModal 
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      <EditAuthorModal
        open={editModalOpen}
        author={selectedAuthor}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedAuthor(null);
        }}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedAuthor(null);
        }}
      />
    </Box>
  );
};
