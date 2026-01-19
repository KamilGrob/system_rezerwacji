'use client';

import { Booking } from '@/components/booking/Booking';
import { ProtectedRoute } from '@/context/ProtectedRoute';

export default function BookingPage() {
  return (
    <ProtectedRoute>
      <Booking />
    </ProtectedRoute>
  );
}
