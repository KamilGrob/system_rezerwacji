import { useServices } from '@/services/hooks/useServices';
import { Service } from '@/utils/api-dtos';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

interface DeleteServiceModalProps {
  service: Service | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const DeleteServiceModal = ({ service, open, setOpen }: DeleteServiceModalProps) => {
  const { deleteService } = useServices();

  const handleClose = () => {
    setOpen(false);
  };

  const handleConfirm = async () => {
    if (service) {
      await deleteService(service.id);
      handleClose();
    }
  };

  if (!service) return null;

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>Usuń usługę</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Czy na pewno chcesz usunąć usługę <strong>{service.name}</strong>? Tej operacji nie można
          cofnąć.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="primary">
          Anuluj
        </Button>
        <Button onClick={handleConfirm} color="error" variant="contained" autoFocus>
          Usuń
        </Button>
      </DialogActions>
    </Dialog>
  );
};
