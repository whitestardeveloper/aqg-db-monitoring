import { Box, IconButton, Rating, Typography } from '@mui/material';
import React from 'react'
import VisibilityIcon from '@mui/icons-material/Visibility';

type ReviewerCardProps = {
  reviwer_rates: any[];
  reviewer_name?: string;
  reviewer_mail?: string;
  reviwer_type: string;
  onShowDetail: () => void;
}

export default function ReviewerCard({ reviwer_rates, reviewer_name, reviewer_mail, reviwer_type, onShowDetail }: ReviewerCardProps) {
  const getGeneralReviwerRating = () => {
    if (reviwer_type === 'ai') {
      const rates_evaluations = reviwer_rates.map((rate: any) => Object.values(rate.evaluations)).flat();
      const values = rates_evaluations.map((item: any) => item?.evaluation_value || 0);
      const total = values.reduce((sum, value) => sum + value, 0);
      const average = total / values.length;
      return average;
    }
    return 0;
  }

  return (
    <Box sx={{ display: 'flex', gap: 2, my: 1, alignItems: 'center' }}>
      <Rating
        readOnly
        name="question-score"
        value={getGeneralReviwerRating()}
      />
      <Typography fontWeight={'bold'}>
        {reviewer_name}
      </Typography>
      {reviewer_mail && (
        <Typography>
          {reviewer_mail}
        </Typography>
      )}
      <IconButton aria-label="delete" onClick={onShowDetail}>
        <VisibilityIcon fontSize="inherit" />
      </IconButton>
    </Box>
  )
}