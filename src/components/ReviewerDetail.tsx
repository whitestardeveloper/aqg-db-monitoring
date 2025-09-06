import { Box, Divider, IconButton, Rating, Tab, Tabs, Typography } from '@mui/material';
import React from 'react'
import { getJsonArrayFromRaw, getJsonObjectFromRaw } from '../utils';
import MarkdownPreview from '@uiw/react-markdown-preview';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { TabPanel } from './TabPanel';

type ReviewerDetailProps = {
  reviwer_rates: any[];
  reviewer_name?: string;
  reviewer_mail?: string;
  reviwer_type: string;
  onCloseDetail: () => void;
}

export default function ReviewerDetail({ reviwer_rates, reviewer_name, reviewer_mail, reviwer_type, onCloseDetail }: ReviewerDetailProps) {

  //tab value use state
  const [tabValue, setTabValue] = React.useState(0); // 0 => general, 1,2,3 => questionIndex

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };


  const getRatesObject = () => {
    const values = Object.values(reviwer_rates) as any[];
    return values;
  }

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

  const getAverageReviwerRating = (rateIndex: number) => {
    const rates_evaluations = reviwer_rates.map((rate: any) => Object.values(rate.evaluations));
    const values = rates_evaluations.map((item: any) => item[rateIndex]?.evaluation_value || 0);
    const total = values.reduce((sum, value) => sum + value, 0);
    const average = total / values.length;
    return average;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mt: 1, mb: 4, alignItems: 'center' }}>
        <Rating
          readOnly
          name="question-score"
          value={getGeneralReviwerRating()}
        />
        {/* <Typography fontWeight={'bold'}>
          {reviewer_name}
        </Typography> */}
        {reviewer_mail && (
          <Typography>
            {reviewer_mail}
          </Typography>
        )}

        <IconButton aria-label="delete" onClick={onCloseDetail}>
          <VisibilityOffIcon fontSize="inherit" />
        </IconButton>
      </Box>


      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          textColor="secondary"
          indicatorColor="secondary"
          aria-label="secondary tabs example"
        >
          <Tab value={0} label="Genel (3 soru)" />
          <Tab value={1} label="1. Soru" />
          <Tab value={2} label="2. Soru" />
          <Tab value={3} label="3. Soru" />
        </Tabs>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h6">Değerlendirme Detayları</Typography>
        {reviwer_type === 'ai' ? (
          <>
            {tabValue === 0 && Object.values(getRatesObject()[0].evaluations).map((rate: any, index: number, rate_list: any[]) => (
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                {rate?.evaluation_question.split('-').map((question_item: any, question_index: number) => (
                  <Typography sx={{ ml: question_index > 0 ? 1.75 : 0 }}>
                    {question_index === 0 ? `${index + 1} - ` : '-'}
                    {question_item}
                  </Typography>
                ))}

                <Rating
                  readOnly
                  sx={{ ml: 1.75 }}
                  name={rate?.evaluation_type}
                  value={rate?.evaluation_value}
                />
                <Typography variant="caption" sx={{ ml: 1.75 }}>{' '}</Typography>
                {index + 1 !== rate_list.length && (<Divider sx={{ mt: 2 }} />)}
              </Box>
            ))}

            {tabValue > 0 && Object.values(getRatesObject()[tabValue - 1].evaluations).map((rate: any, index: number, rate_list: any[]) => (
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                {rate?.evaluation_question.split('-').map((question_item: any, question_index: number) => (
                  <Typography sx={{ ml: question_index > 0 ? 1.75 : 0 }}>
                    {question_index === 0 ? `${index + 1} - ` : '-'}
                    {question_item}
                  </Typography>
                ))}

                <Rating
                  readOnly
                  sx={{ ml: 1.75 }}
                  name={rate?.evaluation_type}
                  value={getAverageReviwerRating(index)}
                />
                <Typography variant="caption" sx={{ ml: 1.75 }}>{rate?.description}</Typography>
                {index + 1 !== rate_list.length && (<Divider sx={{ mt: 2 }} />)}
              </Box>
            ))}
          </>

        ) : (
          <></>
        )}
      </Box>
    </Box >
  )
}