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
import dataJson from '../auto-question-gen-default-rtdb-export.json'

interface DataJsonType { 'generated-question-list': Record<string, any>; }

const typedDataJson: DataJsonType = dataJson as DataJsonType;

const data = typedDataJson['generated-question-list'];


const columns = ["En Hızlı Üretim Süresi", "En Hızlı Yavaş Üretim Süresi", "Ortalama Üretim Süresi (3240 soru)"]
const rows = ["GOOGLE (gemini-1.5-flash)", "GOOGLE (gemma2) [27b]", "MISTRAL (mistral-small) [22b]", "META (llama3.1) [70b]", "ALIBABA (qwen2.5) [32b]", "Cohere For AI (aya-expanse)[32b]", "NVIDIA (nvidia/nemotron-4-340b-instruct)"]

export default function EvaluationTableFromQuestioGenTimeContainer() {

  const getEvaluationTimeMetrics = () => {
    let evaluationTimeMetrics: any = {};

    Object.values(data).forEach((question: any) => {
      const model = question.data.generation_model;
      const elapsedTime = question.data.generation_elapsed_time;

      if (!evaluationTimeMetrics[model]) {
        evaluationTimeMetrics[model] = {
          fastest: elapsedTime,
          slowest: elapsedTime,
          sum: elapsedTime,
          count: 1
        };
      } else {
        evaluationTimeMetrics[model].fastest = Math.min(evaluationTimeMetrics[model].fastest, elapsedTime);
        evaluationTimeMetrics[model].slowest = Math.max(evaluationTimeMetrics[model].slowest, elapsedTime);
        evaluationTimeMetrics[model].sum += elapsedTime;
        evaluationTimeMetrics[model].count += 1;
      }
    });


    for (const model in evaluationTimeMetrics) {
      evaluationTimeMetrics[model].average = evaluationTimeMetrics[model].sum / evaluationTimeMetrics[model].count;
      delete evaluationTimeMetrics[model].sum;
      delete evaluationTimeMetrics[model].count;
    }

    return evaluationTimeMetrics;
  };

  return (
    <>
      <Typography variant="h6">{`Soruların Üretim Süreleri Karşılatırılması (Toplam ${22680} Soru)`}</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Model</TableCell>
              {columns.map((col) => (
                <TableCell key={col}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography>
                      {col}
                    </Typography>
                    <Typography typography={"caption"} color="textSecondary">
                      {"(saniye)"}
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
                <TableCell key={0} align="center">
                  {getEvaluationTimeMetrics()[row].fastest.toFixed(2)}
                </TableCell>
                <TableCell key={1} align="center">
                  {getEvaluationTimeMetrics()[row].slowest.toFixed(2)}
                </TableCell>
                <TableCell key={2} align="center">
                  {getEvaluationTimeMetrics()[row].average.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer >
    </>
  )
}