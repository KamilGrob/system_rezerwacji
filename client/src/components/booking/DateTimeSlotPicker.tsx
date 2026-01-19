import { useAvailability } from '@/services/hooks/useAvailability';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/pl';
import { useMemo, useState } from 'react';

const SLOT_INTERVAL_MINUTES = 30;

interface DateTimeSlotPickerProps {
  employeeId: number | '';
  serviceDuration: number;
  currentDate: Dayjs | null;
  onDateChange: (date: Dayjs | null) => void;
  onDateTimeChange: (isoDate: string) => void;
  disabled: boolean;
  minTime: Dayjs | null;
  maxTime: Dayjs | null;
}

export const DateTimeSlotPicker = ({
  employeeId,
  serviceDuration,
  currentDate,
  onDateChange,
  onDateTimeChange,
  disabled,
  minTime,
  maxTime,
}: DateTimeSlotPickerProps) => {
  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const formattedDate = date ? date.format('YYYY-MM-DD') : null;

  const { busySlots: rawBusySlots, loading } = useAvailability(employeeId, formattedDate);

  const bookedSlots = useMemo(() => {
    return rawBusySlots.map((slot) => ({
      start: dayjs(slot.start_date),
      end: dayjs(slot.start_date).add(slot.duration, 'minute'),
    }));
  }, [rawBusySlots]);

  const generateSlots = () => {
    if (!currentDate || !minTime || !maxTime) return [];

    const slots = [];
    let currentTime = currentDate.hour(minTime.hour()).minute(minTime.minute()).second(0);
    const endTime = currentDate.hour(maxTime.hour()).minute(maxTime.minute()).second(0);

    while (currentTime.isBefore(endTime)) {
      const potentialEnd = currentTime.add(serviceDuration, 'minute');

      if (potentialEnd.isAfter(endTime)) break;

      const isOverlapping = bookedSlots.some((busy) => {
        return currentTime.isBefore(busy.end) && potentialEnd.isAfter(busy.start);
      });

      slots.push({
        time: currentTime,
        available: !isOverlapping,
      });

      currentTime = currentTime.add(SLOT_INTERVAL_MINUTES, 'minute');
    }

    return slots;
  };

  const handleDateChangeInternal = (newDate: Dayjs | null) => {
    onDateChange(newDate);
    setSelectedTime(null);
    onDateTimeChange('');
  };

  const handleTimeClick = (time: Dayjs) => {
    setSelectedTime(time.format('HH:mm'));
    onDateTimeChange(time.format());
  };

  if (disabled) {
    return <Alert severity="info">Najpierw wybierz usługę i pracownika.</Alert>;
  }

  const slots = generateSlots();

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pl">
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            1. Wybierz dzień
          </Typography>
          <DateCalendar
            value={date}
            onChange={handleDateChangeInternal}
            disablePast
            views={['day']}
          />
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            2. Wybierz godzinę
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                maxHeight: '300px',
                overflowY: 'auto',
              }}
            >
              {slots.length === 0 && (
                <Typography variant="body2">Brak wolnych terminów w tym dniu.</Typography>
              )}

              {slots.map((slot, index) => (
                <Button
                  key={index}
                  variant={selectedTime === slot.time.format('HH:mm') ? 'contained' : 'outlined'}
                  disabled={!slot.available}
                  onClick={() => handleTimeClick(slot.time)}
                  color={slot.available ? 'primary' : 'error'}
                  sx={{ width: '80px' }}
                >
                  {slot.time.format('HH:mm')}
                </Button>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </LocalizationProvider>
  );
};
