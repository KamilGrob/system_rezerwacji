import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
} from '@mui/material';
import { Service } from '@/utils/api-dtos';
import { useServices } from '@/services/hooks/useServices';
import NumberField from '@/components/NumberField';

interface EditServiceModalProps {
  service: Service | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const EditServiceModal = ({ service, open, setOpen }: EditServiceModalProps) => {
  const { updateService } = useServices();

  const [name, setName] = useState(service?.name || '');
  const [price, setPrice] = useState<number | null>(service ? parseFloat(service.price) : 0);
  const [duration, setDuration] = useState<number | null>(service?.duration || 0);

  useEffect(() => {
    if (service) {
      setName(service.name);
      setPrice(parseFloat(service.price));
      setDuration(service.duration);
    }
  }, [service]);

  const handleClose = () => {
    setOpen(false);
  };

  const handleSave = async () => {
    if (service && name && price && duration) {
      await updateService(service.id, {
        name,
        price: price.toString(),
        duration,
      });
      handleClose();
    }
  };

  if (!service) return null;

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Edytuj usługę</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Nazwa"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
          />
          <NumberField label="Cena (PLN)" value={price} onChange={setPrice} min={0} max={10000} />
          <NumberField
            label="Czas trwania (min)"
            value={duration}
            onChange={setDuration}
            min={1}
            max={480}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="primary">
          Anuluj
        </Button>
        <Button onClick={handleSave} color="primary" variant="contained">
          Zapisz zmiany
        </Button>
      </DialogActions>
    </Dialog>
  );
};
