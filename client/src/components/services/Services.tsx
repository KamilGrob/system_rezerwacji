import { useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Box,
  Alert,
  IconButton,
} from '@mui/material';
import { useServices } from '@/services/hooks/useServices';
import NumberField from '../NumberField';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { EditServiceModal } from './modals/EditServiceModal';
import { DeleteServiceModal } from './modals/DeleteServiceModal';
import { Service } from '@/utils/api-dtos';

export const Services = () => {
  const { services, loading, error, addService, updateService, deleteService } = useServices();

  const [duration, setDuration] = useState(1);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(1);

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selected, setSelected] = useState<Service | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!duration || !name || !price) return;

    const success = await addService({ duration: duration, name: name, price: price.toString() });

    if (success) {
      setDuration(1);
      setName('');
      setPrice(1);
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h5" gutterBottom>
        Zarządzanie Usługami
      </Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Dodaj nową usługę
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Nazwa"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
          />
          <NumberField label="Cena produktu" value={price} onChange={setPrice} min={1} max={1000} />
          <NumberField
            label="Czas wykonania usługi"
            value={duration}
            onChange={setDuration}
            min={1}
            max={1000}
          />
          <Button variant="contained" type="submit" disabled={loading}>
            Dodaj
          </Button>
        </Box>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">Lista usług ({services.length})</Typography>
        <List>
          {loading && <Typography sx={{ p: 2 }}>Ładowanie...</Typography>}

          {services.map((service, index) => (
            <div key={service.id}>
              <ListItem
                secondaryAction={
                  <>
                    <IconButton
                      edge="end"
                      aria-label="edit"
                      onClick={() => {
                        setSelected(service);
                        setOpenEdit(true);
                      }}
                      sx={{ mr: 1 }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => {
                        setSelected(service);
                        setOpenDelete(true);
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </>
                }
              >
                <ListItemText
                  primary={`${service.name} (${service.price} PLN)`}
                  secondary={`Czas wykonania: ${service.duration} minut`}
                />
              </ListItem>
              {index < services.length - 1 && <Divider />}
            </div>
          ))}

          {!loading && services.length === 0 && <Typography sx={{ p: 2 }}>Brak usług.</Typography>}
        </List>
      </Paper>

      <EditServiceModal
        service={selected}
        open={openEdit}
        setOpen={setOpenEdit}
        key={selected ? selected.id : 'closed'}
      />
      <DeleteServiceModal service={selected} open={openDelete} setOpen={setOpenDelete} />
    </Container>
  );
};
