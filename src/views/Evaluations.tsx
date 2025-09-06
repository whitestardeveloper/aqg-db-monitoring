import { Box, Tab, Tabs, Typography } from '@mui/material';
import React from 'react';
import EvaluationTableFromQuestioType from '../components/EvaluationTableFromQuestioType';
import dataJson from '../auto-question-gen-default-rtdb-export.json'
import EvaluationTableFromQuestioGenTimeContainer from '../components/EvaluationTableFromQuestioGenTimeContainer';
import EvaluationTableFromAIModel from '../components/EvaluationTableFromAIModel';

interface DataJsonType {
  'generated-question-list': Record<string, any>;
  'question-gen-sources': Record<string, any>;
}

const typedDataJson: DataJsonType = dataJson as DataJsonType;

const questionTypetables = ["Çoktan Seçmeli", "Doğru Yanlış", "Boşluk doldurma", "Açık Soru", "Eşleştirme", "Kısa Cevaplı"]
const modelTables = ["GOOGLE (gemini-1.5-flash)", "GOOGLE (gemma2) [27b]", "MISTRAL (mistral-small) [22b]", "META (llama3.1) [70b]", "ALIBABA (qwen2.5) [32b]", "Cohere For AI (aya-expanse)[32b]", "NVIDIA (nvidia/nemotron-4-340b-instruct)"]



export default function Evaluations() {

  const [tabValue, setTabValue] = React.useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const data = typedDataJson['generated-question-list'];

  //filtered rates data
  const getJsonArrayReview = (questionRawList: any) => {
    if (typeof questionRawList === "string") {
      questionRawList = questionRawList
        .replace(/```json|```/g, '') // ```json ve ``` gibi kod bloklarını temizle
        .replace(/\n/g, '') // Satır sonu karakterlerini temizle
        .replace(/\r/g, '') // Windows carriage return'leri temizle
        .replace(/,(\s*[\]}])/g, '$1'); // Fazladan virgül varsa, temizle (örnek: "[1, 2,]" -> "[1, 2]")
    }
    try {
      return Array.isArray(questionRawList) ? questionRawList : [];
    } catch (error) {
      return [];
    }
  };


  const getRatesFromQuestionType = (questionType?: string) => {
    let error_json_array_ids: string[] = [];
    let error_json_review: any[] = [];
    let models_rates: any = {}

    Object.entries(data).forEach(([key, item]: [string, any]) => {
      if (!questionType || (questionType && item?.questions_info?.question_type === questionType)) {
        const reviewArr: any[] = item.review && item.review.length > 0 && item.review[0].question_rates ? getJsonArrayReview(item?.review[0].question_rates) : [];
        let invalid_review = true;
        if (reviewArr.length !== 3) {
          error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key)
          // error_json_review.push(item)
          // console.log("review_arrrrrrrr", item)
          invalid_review = false;
        } else {

          reviewArr.forEach((review, index) => {
            const evaluations = review.evaluations;
            if (!evaluations || typeof evaluations !== "object") {
              // error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key);
              error_json_review.push(item)
              invalid_review = false;
              // console.log("evaluations", item)
              return;
            }
            // Check each required question for validity
            const requiredQuestions = ["q1", "q2",];
            // const requiredQuestions = ["q1", "q2", "q3", "q4", "q5", "q6"];

            for (const question of requiredQuestions) {
              const evaluation = evaluations[question];
              if (!evaluation || typeof evaluation !== "object") {
                // error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key);
                error_json_review.push(item.review)
                invalid_review = false;
                break;
              }

              // Check for required fields in each evaluation
              const { description, evaluation_question, evaluation_type, evaluation_value } = evaluation;
              if (
                typeof description !== "string" ||
                typeof evaluation_question !== "string" ||
                typeof evaluation_type !== "string"
              ) {
                // error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key);
                error_json_review.push(item)
                invalid_review = false;
                break;
              }
            }
          });
        }

        if (invalid_review) {
          reviewArr.forEach((review, index) => {
            const evaluations = review.evaluations;
            const modelName = item?.data?.generation_model;
            if (!models_rates[modelName]) {
              models_rates[modelName] = []
            }
            models_rates[modelName].push(evaluations)
          });
        }
      }
    });

    // console.log("error_json_review", error_json_review)
    console.log("error_json_array_ids", error_json_array_ids)

    return models_rates;
  }


  const getRatesFromModel = (modelName?: string) => {
    let error_json_array_ids: string[] = [];
    let error_json_review: any[] = [];
    let question_type_rates: any = {}

    Object.entries(data).forEach(([key, item]: [string, any]) => {
      if (!modelName || (modelName && item?.data?.generation_model === modelName)) {
        const reviewArr: any[] = item.review && item.review.length > 0 && item.review[0].question_rates ? getJsonArrayReview(item?.review[0].question_rates) : [];
        let invalid_review = true;
        if (reviewArr.length !== 3) {
          error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key)
          // error_json_review.push(item)
          // console.log("review_arrrrrrrr", item)
          invalid_review = false;
        } else {

          reviewArr.forEach((review, index) => {
            const evaluations = review.evaluations;
            if (!evaluations || typeof evaluations !== "object") {
              // error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key);
              error_json_review.push(item)
              invalid_review = false;
              // console.log("evaluations", item)
              return;
            }
            // Check each required question for validity
            const requiredQuestions = ["q1", "q2",];
            // const requiredQuestions = ["q1", "q2", "q3", "q4", "q5", "q6"];

            for (const question of requiredQuestions) {
              const evaluation = evaluations[question];
              if (!evaluation || typeof evaluation !== "object") {
                // error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key);
                error_json_review.push(item.review)
                invalid_review = false;
                break;
              }

              // Check for required fields in each evaluation
              const { description, evaluation_question, evaluation_type, evaluation_value } = evaluation;
              if (
                typeof description !== "string" ||
                typeof evaluation_question !== "string" ||
                typeof evaluation_type !== "string"
              ) {
                // error_json_array_ids.findIndex(eKey => eKey === key) === -1 && error_json_array_ids.push(key);
                error_json_review.push(item)
                invalid_review = false;
                break;
              }
            }
          });
        }

        if (invalid_review) {
          reviewArr.forEach((review, index) => {
            const evaluations = review.evaluations;
            const questionType = item?.questions_info?.question_type;
            if (!question_type_rates[questionType]) {
              question_type_rates[questionType] = []
            }
            question_type_rates[questionType].push(evaluations)
          });
        }
      }
    });

    // console.log("error_json_review", error_json_review)
    console.log("error_json_array_ids", error_json_array_ids)

    return question_type_rates;
  }


  return (
    <Box display="flex" flexDirection="column" sx={{ p: 3 }}>
      <Typography variant="h3" gutterBottom textAlign="center">Değerlendirmeler</Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleChange} aria-label="basic tabs example">
          <Tab label="AI soru değerlendirmesi" {...a11yProps(0)} />
          <Tab label="Modeller ve Soru Üretim Süreleri" {...a11yProps(1)} />
          <Tab label="Item Three...." {...a11yProps(2)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <EvaluationTableFromQuestioType key={-1} tableHeader={"Tüm"} rates={getRatesFromQuestionType()} />
          <Box sx={{ borderBottom: '3px solid #e0e0e0' }} />

          {questionTypetables.map((table, index) => (
            <>
              <EvaluationTableFromQuestioType key={index} tableHeader={table} rates={getRatesFromQuestionType(table)} />
              {index !== questionTypetables.length - 1 && <Box sx={{ borderBottom: '1px solid #e0e0e0' }} />}
            </>
          ))}
        </Box>
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={1}>
        <EvaluationTableFromQuestioGenTimeContainer />
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={2}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <EvaluationTableFromAIModel key={-1} tableHeader={"Tüm"} rates={getRatesFromModel()} />
          <Box sx={{ borderBottom: '3px solid #e0e0e0' }} />

          {modelTables.map((table, index) => (
            <>
              <EvaluationTableFromAIModel key={index} tableHeader={table} rates={getRatesFromModel(table)} />
              {index !== modelTables.length - 1 && <Box sx={{ borderBottom: '1px solid #e0e0e0' }} />}
            </>
          ))}
        </Box>
      </CustomTabPanel>


    </Box>
  )
}






interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}
