import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Rating,
  Box,
} from "@mui/material";

type Props = {
  tableHeader: string;
  rates: any;
}

const columns = [
  { "key": "q1", "evaluation_question": "Sorular anlamlı mı ve soru formatına uygun mu?", "evaluation_type": "Relevance and Format Appropriateness" },
  { "key": "q2", "evaluation_question": "Soruların tipi uygun mu?", "evaluation_type": "Question Type Appropriateness" },
  { "key": "q3", "evaluation_question": "Sorunun zorluk seviyesi verilen düzey ile örtüşüyor mu?", "evaluation_type": "Difficulty Level Appropriateness" },
  { "key": "q4", "evaluation_question": "Cevaplar doğru ve açıklayıcı mı?", "evaluation_type": "Correctness of Answers" },
  { "key": "q5", "evaluation_question": "Soru açık ve anlaşılır mı?", "evaluation_type": "Clarity and Conciseness of Question" },
  { "key": "q6", "evaluation_question": "Genel olarak soru kalitesi nasıldır?", "evaluation_type": "Overall Quality of Question" }
]
const rows = ["GOOGLE (gemini-1.5-flash)", "GOOGLE (gemma2) [27b]", "MISTRAL (mistral-small) [22b]", "META (llama3.1) [70b]", "ALIBABA (qwen2.5) [32b]", "Cohere For AI (aya-expanse)[32b]", "NVIDIA (nvidia/nemotron-4-340b-instruct)"]

export default function EvaluationTableFromQuestioType({ rates, tableHeader }: Props) {


  const ratesTotalCount = Object.values(rates).reduce((sum: number, value: any) => sum + value.length, 0);

  const getAverageRatesRow = (modelName: string) => {
    const modelRates = rates[modelName];

    //retrun q1,q2,q3,q4,q5,q6 average rates
    return columns.map((col) => {
      const rates = modelRates.map((rate: any) => rate[col.key]?.evaluation_value === 'N/A' ? 5 : rate[col.key]?.evaluation_value || 0);
      const total = rates.reduce((sum: number, value: number) => sum + value, 0);
      const average = total / rates.length;
      return average;
    });
  }

  return (
    <>
      <Typography variant="h6">{`${tableHeader} Soruların Toplu Değerlerdirilmesi (Toplam ${ratesTotalCount} Soru)`}</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Model</TableCell>
              {columns.map((col) => (
                <TableCell key={col.key}>
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle2">
                      {col.evaluation_question}
                    </Typography>
                    <Typography variant="caption">
                      ({col.evaluation_type})
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Key: {col.key}
                    </Typography>
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell>{row}</TableCell>
                {getAverageRatesRow(row).map((rate, rateIndex) => (
                  <TableCell key={rateIndex}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <Rating
                        readOnly
                        name={`${row}-${columns[rateIndex].key}`}
                        value={rate}
                      />
                      <Typography variant="caption" fontWeight={'bold'}>
                        {rate.toFixed(2)}
                      </Typography>
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer >
    </>
  )
}