'use client';

import { ScheduleItem } from '@/utils/api-dtos';
import { getDayName } from '@/utils/dateHelpers';
import { Box, Divider, FormControlLabel, Grid, Switch, TextField, Typography } from '@mui/material';

interface ScheduleEditorProps {
  schedule: ScheduleItem[];
  onScheduleChange: (index: number, field: keyof ScheduleItem, value: any) => void;
}

export const ScheduleEditor = ({ schedule, onScheduleChange }: ScheduleEditorProps) => {
  return (
    <Grid size={{ xs: 12 }}>
      <Divider sx={{ my: 2 }}>GRAFIK PRACY</Divider>
      {schedule.map((slot, index) => (
        <Box key={slot.day_of_week} sx={{ display: 'flex', gap: 2, mb: 1, alignItems: 'center' }}>
          <FormControlLabel
            control={
              <Switch
                checked={slot.active}
                onChange={(e) => onScheduleChange(index, 'active', e.target.checked)}
              />
            }
            label={getDayName(slot.day_of_week)}
            sx={{ width: '150px' }}
          />
          <TextField
            type="time"
            size="small"
            label="Start"
            value={slot.start_time}
            onChange={(e) => onScheduleChange(index, 'start_time', e.target.value)}
            disabled={!slot.active}
            InputLabelProps={{ shrink: true }}
          />
          <Typography>-</Typography>
          <TextField
            type="time"
            size="small"
            label="Koniec"
            value={slot.end_time}
            onChange={(e) => onScheduleChange(index, 'end_time', e.target.value)}
            disabled={!slot.active}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      ))}
    </Grid>
  );
};
