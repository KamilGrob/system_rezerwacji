'use client';
import { AppBar, Toolbar, Typography, Button, Container, Box } from '@mui/material';
import Link from 'next/link';

export default function Navbar() {
  return (
    <AppBar position="static" sx={{ mb: 4 }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            System Rezerwacji
          </Typography>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button color="inherit" component={Link} href="/">
              Rezerwacje (Klient)
            </Button>
            <Button color="inherit" component={Link} href="/employees">
              Pracownicy (Admin)
            </Button>
            <Button color="inherit" component={Link} href="/appointments">
              Wizyty (Admin)
            </Button>
            <Button color="inherit" component={Link} href="/services">
              Usługi (Admin)
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
