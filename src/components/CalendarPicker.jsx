import React, { useMemo, useState } from 'react';
import { Box, ButtonBase, Paper, Stack, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

const parseLocalDate = (dateStr) => {
  if (!dateStr) return new Date();
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const formatLocalDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const CalendarPicker = ({ value, onChange }) => {
  const [viewDate, setViewDate] = useState(() => startOfMonth(value ? parseLocalDate(value) : new Date()));

  const days = useMemo(() => {
    const firstDay = startOfMonth(viewDate);
    const offset = firstDay.getDay();
    const count = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
    return { offset, count };
  }, [viewDate]);

  const cells = [];
  for (let i = 0; i < days.offset; i += 1) cells.push(null);
  for (let d = 1; d <= days.count; d += 1) cells.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), d));

  return (
    <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle1" fontWeight={700}>{monthLabels[viewDate.getMonth()]} {viewDate.getFullYear()}</Typography>
          <Stack direction="row" spacing={1}>
            <ButtonBase onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} sx={{ p: 1, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <ChevronLeft fontSize="small" />
            </ButtonBase>
            <ButtonBase onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} sx={{ p: 1, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <ChevronRight fontSize="small" />
            </ButtonBase>
          </Stack>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 1 }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
            <Typography key={day} variant="caption" align="center" color="text.secondary" fontWeight={600}>{day}</Typography>
          ))}
          {cells.map((date, index) => {
            if (!date) {
              return <Box key={`empty-${index}`} />;
            }
            const dateStr = formatLocalDate(date);
            const selected = value === dateStr;
            return (
              <ButtonBase
                key={dateStr}
                onClick={() => onChange(dateStr)}
                sx={{
                  minHeight: 42,
                  borderRadius: 2.5,
                  border: '1px solid',
                  borderColor: selected ? 'primary.main' : 'transparent',
                  bgcolor: selected ? 'primary.main' : 'background.paper',
                  color: selected ? 'primary.contrastText' : 'text.primary',
                  fontWeight: selected ? 700 : 500,
                  fontSize: '0.875rem',
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: selected ? 'primary.main' : 'rgba(212,175,55,0.1)',
                    borderColor: selected ? 'primary.main' : 'primary.light',
                  }
                }}
              >
                {date.getDate()}
              </ButtonBase>
            );
          })}
        </Box>
      </Stack>
    </Paper>
  );
};

export default CalendarPicker;
