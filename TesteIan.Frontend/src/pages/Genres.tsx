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
  Chip,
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
  Category as CategoryIcon,
} from '@mui/icons-material';
import { useGenres, useDeleteGenre } from '../hooks/useGenres';
import { translateErrorMessage } from '../utils/translations';
import { CreateGenreModal } from '../components/CreateGenreModal';
import { EditGenreModal } from '../components/EditGenreModal';

export const Genres: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedGenre, setSelectedGenre] = useState<any>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string>('');

  const { data: genres = [], isLoading } = useGenres();
  const deleteGenre = useDeleteGenre();

  const genresArray = Array.isArray(genres) ? genres : [];

  const handleMenuClick = (genre: any) => (event: React.MouseEvent<HTMLElement>) => {
    setSelectedGenre(genre);
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedGenre(null);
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
    if (selectedGenre) {
      try {
        setDeleteError('');
        
        const genreId = selectedGenre.id || selectedGenre.Id || selectedGenre.ID;
        
        if (!genreId) {
          return;
        }
        
        await deleteGenre.mutateAsync(genreId);
        setDeleteDialogOpen(false);
        setSelectedGenre(null);
      } catch (error: any) {
        let errorMessage = 'Erro ao excluir gênero. Tente novamente.';
        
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

  const filteredGenres = genresArray.filter((genre: any) => {
    const genreName = genre.name || genre.Name || genre.nome || '';
    return genreName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Carregando gêneros...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Gêneros
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreateModalOpen(true)}
        >
          Novo Gênero
        </Button>
      </Box>

      <Box mb={3}>
        <TextField
          fullWidth
          placeholder="Buscar gêneros por nome..."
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
        {filteredGenres.map((genre: any) => (
          <Grid item xs={12} sm={6} md={4} key={genre.id || genre.Id || genre.ID}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box display="flex" alignItems="center" sx={{ flexGrow: 1 }}>
                    <Chip
                      icon={<CategoryIcon />}
                      label={genre?.name || genre?.Name || genre?.nome || 'Nome não disponível'}
                      color="primary"
                      variant="outlined"
                      sx={{ mr: 1 }}
                    />
                  </Box>
                  <IconButton
                    size="small"
                    onClick={handleMenuClick(genre)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                {(genre?.description || genre?.Description) && (
                  <Typography variant="body2" color="text.secondary" mt={2}>
                    {genre.description || genre.Description}
                  </Typography>
                )}

                <Box mt={2}>
                  <Typography variant="caption" color="text.secondary">
                    ID: {genre.id || genre.Id || genre.ID || 'N/A'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredGenres.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="text.secondary">
            {searchTerm ? 'Nenhum gênero encontrado' : 'Nenhum gênero cadastrado'}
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
          setSelectedGenre(null);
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
            Tem certeza que deseja excluir o gênero "{selectedGenre?.name || selectedGenre?.Name || 'gênero selecionado'}"?
            Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteDialogOpen(false);
            setSelectedGenre(null);
            setDeleteError('');
          }}>
            Cancelar
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={deleteGenre.isPending}
          >
            {deleteGenre.isPending ? 'Excluindo...' : 'Excluir'}
          </Button>
        </DialogActions>
      </Dialog>

      <CreateGenreModal 
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      <EditGenreModal
        open={editModalOpen}
        genre={selectedGenre}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedGenre(null);
        }}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedGenre(null);
        }}
      />
    </Box>
  );
};
