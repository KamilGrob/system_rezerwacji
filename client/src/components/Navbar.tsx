'use client';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/utils/api-dtos';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import Link from 'next/link';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <AppBar position="static" sx={{ mb: 4 }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              System Rezerwacji
            </Link>
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            {user?.role === UserRole.Client && (
              <Button color="inherit" component={Link} href="/booking">
                Umów wizytę
              </Button>
            )}

            {user?.role === UserRole.Admin && (
              <>
                <Button color="inherit" component={Link} href="/employees">
                  Pracownicy
                </Button>
                <Button color="inherit" component={Link} href="/services">
                  Usługi
                </Button>
              </>
            )}

            {user?.role === UserRole.Employee ||
              (user?.role === UserRole.Admin && (
                <>
                  <Button color="inherit" component={Link} href="/appointments">
                    Wizyty
                  </Button>
                </>
              ))}

            {user ? (
              <>
                <Typography variant="caption" sx={{ mx: 1, display: { xs: 'none', md: 'block' } }}>
                  {user.email}
                </Typography>
                <Button color="inherit" variant="outlined" size="small" onClick={logout}>
                  Wyloguj
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" component={Link} href="/login">
                  Zaloguj
                </Button>
                <Button color="secondary" variant="contained" component={Link} href="/register">
                  Rejestracja
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
