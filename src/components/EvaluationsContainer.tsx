import { Box, Typography } from '@mui/material';
import React from 'react';
import EvaluationTableFromQuestioType from '../components/EvaluationTableFromQuestioType';

type Props = {};
const tables = ["Çoktan Seçmeli", "Doğru Yanlış", "Boşluk doldurma", "Açık Soru", "Eşleştirme", "Kısa Cevaplı"]

export default function Evaluations({ }: Props) {
  return (
    <Box display="flex" flexDirection="column" sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>Değerlendirmeler</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {tables.map((table, index) => (
          <>
            <EvaluationTableFromQuestioType key={index} tableHeader={table} rates={[]} />
            {index !== tables.length - 1 && <Box sx={{ borderBottom: '1px solid #e0e0e0' }} />}
          </>
        ))}
      </Box>
    </Box>
  )
}