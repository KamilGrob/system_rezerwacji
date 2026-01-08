import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';

interface ConfirmDialogProps {
  open: boolean;
  disabled?: boolean;
  title: string;
  message: string;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog = ({
  open,
  disabled = false,
  title,
  message,
  cancelLabel = 'Anuluj',
  confirmLabel = 'Potwierdź',
  onCancel,
  onConfirm,
}: ConfirmDialogProps) => {
  return (
    <Dialog open={open} onClose={() => !disabled && onCancel()}>
      <DialogTitle id="confirm-dialog-title">{title}</DialogTitle>

      <DialogContent>
        <DialogContentText id="confirm-dialog-description">{message}</DialogContentText>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel} color="primary" disabled={disabled}>
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          color={'primary'}
          variant="contained"
          autoFocus
          disabled={disabled}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
