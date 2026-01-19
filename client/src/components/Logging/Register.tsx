import { useAuth } from '@/context/AuthContext';
import { Button, Link } from '@mui/material';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

export const Register = () => {
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Hasła nie są identyczne.');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Hasło musi mieć co najmniej 6 znaków.');
      setLoading(false);
      return;
    }

    try {
      const body = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };

      await register(body);
    } catch (err: any) {
      setError(err.response?.data || 'Wystąpił błąd podczas rejestracji.');
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Rejestracja
        </Typography>
        <Typography variant="body2" align="center" color="textSecondary" sx={{ mb: 3 }}>
          Załóż konto, aby umawiać wizyty
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <TextField
            label="Imię i Nazwisko"
            name="name"
            fullWidth
            required
            value={formData.name}
            onChange={handleChange}
          />

          <TextField
            label="Adres Email"
            name="email"
            type="email"
            fullWidth
            required
            value={formData.email}
            onChange={handleChange}
          />

          <TextField
            label="Hasło"
            name="password"
            type="password"
            fullWidth
            required
            value={formData.password}
            onChange={handleChange}
          />

          <TextField
            label="Powtórz Hasło"
            name="confirmPassword"
            type="password"
            fullWidth
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            error={
              formData.password !== formData.confirmPassword && formData.confirmPassword !== ''
            }
            helperText={
              formData.password !== formData.confirmPassword && formData.confirmPassword !== ''
                ? 'Hasła muszą być identyczne'
                : ''
            }
          />

          {error && <Alert severity="error">{error}</Alert>}

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={loading}
            sx={{ mt: 1 }}
          >
            {loading ? 'Rejestrowanie...' : 'Zarejestruj się'}
          </Button>

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2">
              Masz już konto?{' '}
              <Link
                href="/login"
                style={{ textDecoration: 'none', color: '#1976d2', fontWeight: 'bold' }}
              >
                Zaloguj się
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};
