import { initializeApp } from 'firebase/app';
import { getDatabase, limitToFirst, onValue, orderByChild, query, ref, startAt } from "firebase/database";
import { useEffect, useState } from 'react';
import DataTable from '../DataTable';
import '../App.css';
import Filters from '../Filters';
import { useLocation } from 'react-router-dom';
import { Pagination, Stack } from '@mui/material';
import { firebaseConfig, getJsonArrayFromRaw } from '../utils';
import dataJson from '../auto-question-gen-default-rtdb-export.json';
const dJSON = require('dirty-json');

interface DataJsonType {
  'generated-question-list': Record<string, any>;
  'question-gen-sources': Record<string, any>;
}

const typedDataJson: DataJsonType = dataJson as DataJsonType;


// Firebase uygulamasını başlatın
// const app = initializeApp(firebaseConfig);

// Veritabanı referansını alın
// const database = getDatabase(app);
// const dbRef = ref(database, 'generated-question-list');
// const dbQuery = query(dbRef, orderByChild('index'), startAt(1), limitToFirst(7560));

// const allSourcesDataRef = ref(database, 'question-gen-sources');



const TAKE_ITEM_COUNT = 25;

function GeneradQuestionList() {
  const [items, setItems] = useState([]);
  const [allSourcesData, setAllSourcesData] = useState([]);
  const [page, setPage] = useState(1);

  const loc = useLocation();
  const qs = new URLSearchParams(loc.search);


  useEffect(() => {

    let vals = items;

    const searchText = qs.get('searchText');
    const qType = qs.get('qType');
    const qDiffLevel = qs.get('qDiffLevel');
    const qModel = qs.get('qModel');
    const qClass = qs.get('qClass');
    const qCourse = qs.get('qCourse');
    const qCategory = qs.get('qCategory');


    vals = vals.filter((v: any) => (
      (!searchText || v?.data?.generated_text.includes(searchText)) &&
      (!qType || v?.questions_info?.question_type === qType) &&
      (!qDiffLevel || v?.questions_info?.question_difficulty_level === qDiffLevel) &&
      (!qModel || v?.data?.generation_model === qModel) &&
      (!qClass || v?.source_info?.class === qClass) &&
      (!qCourse || v?.source_info?.course === qCourse) &&
      (!qCategory || v?.source_info?.category === qCategory)
    ));


    // console.log(vals)
    setPage(1)
    setItems(vals)

  }, [loc.search])


  const getJsonArrayQuestion = (questionRawList: any) => {
    // Eğer questionRawList zaten bir dizi ya da nesne ise, string'e dönüştürmeye gerek yok
    // console.log(typeof questionRawList);

    // Eğer questionRawList bir stringse, onu işleyelim
    if (typeof questionRawList === "string") {
      // Gereksiz ` ```json ` ve ` ``` ` gibi karakterleri temizleyelim
      questionRawList = questionRawList
        .replace(/```json|```/g, '') // ```json ve ``` gibi kod bloklarını temizle
        .replace(/\n/g, '') // Satır sonu karakterlerini temizle
        .replace(/\r/g, '') // Windows carriage return'leri temizle
        .replace(/False/g, 'false') // Python tarzı False'u JS false'a çevir
        .replace(/True/g, 'true') // Python tarzı True'u JS true'a çevir
        .replace(/,(\s*[\]}])/g, '$1'); // Fazladan virgül varsa, temizle (örnek: "[1, 2,]" -> "[1, 2]")
    }

    // Eğer verimiz hala string'teyse, False/True'yu işleyelim
    let cleanedData = questionRawList.replace(/False/g, 'false').replace(/True/g, 'true');

    try {
      // JSON.parse işlemi ile geçerli bir JSON nesnesine dönüştürme

      // let parsedJson = dJSON.parse(cleanedData); ## with json-parse package
      let parsedJson = JSON.parse(cleanedData);


      // parsedJson'ın türünü kontrol et
      // console.log(typeof parsedJson);
      // console.log(JSON.stringify(parsedJson))

      // Eğer parsedJson bir dizi ise döndürelim, yoksa boş dizi dönelim
      return Array.isArray(parsedJson) ? parsedJson : [];
    } catch (error) {
      // console.error("JSON.parse hata:", error);
      return []; // JSON.parse hatası varsa boş dizi döndürelim
    }
  };



  const getJsonArrayReview = (questionRawList: any) => {
    // Eğer questionRawList zaten bir dizi ya da nesne ise, string'e dönüştürmeye gerek yok
    // console.log(typeof questionRawList);

    // Eğer questionRawList bir stringse, onu işleyelim
    if (typeof questionRawList === "string") {
      // Gereksiz ` ```json ` ve ` ``` ` gibi karakterleri temizleyelim
      questionRawList = questionRawList
        .replace(/```json|```/g, '') // ```json ve ``` gibi kod bloklarını temizle
        .replace(/\n/g, '') // Satır sonu karakterlerini temizle
        .replace(/\r/g, '') // Windows carriage return'leri temizle
        .replace(/,(\s*[\]}])/g, '$1'); // Fazladan virgül varsa, temizle (örnek: "[1, 2,]" -> "[1, 2]")
    }

    try {
      // JSON.parse işlemi ile geçerli bir JSON nesnesine dönüştürme
      // parsedJson'ın türünü kontrol et
      // console.log(typeof parsedJson);
      // console.log(JSON.stringify(parsedJson))

      // Eğer parsedJson bir dizi ise döndürelim, yoksa boş dizi dönelim
      return Array.isArray(questionRawList) ? questionRawList : [];
    } catch (error) {
      // console.error("JSON.parse hata:", error);
      return []; // JSON.parse hatası varsa boş dizi döndürelim
    }
  };




  const dataBuild = () => {

    let arr_updated: any[] = [];
    let q_list: any[] = [];

    let error_json_array_ids: string[] = [];


    const data = typedDataJson['generated-question-list'];
    Object.entries(data).forEach(([key, item]: [string, any]) => {
      arr_updated.push({ ...item, key: key })

      const arr = getJsonArrayQuestion(item?.data?.generated_questions);

      if (arr.length === 3) {
        q_list = q_list.concat(arr)
      }

      const reviewArr: any[] = item.review && item.review.length > 0 && item.review[0].question_rates ? getJsonArrayReview(item?.review[0].question_rates) : [];
      console.log(reviewArr)

      // console.log(reviewArr)
      if (reviewArr.length !== 3) {
        error_json_array_ids.push(key)
      } else {
        reviewArr.forEach((review, index) => {
          const evaluations = review.evaluations;
          if (!evaluations || typeof evaluations !== "object") {
            error_json_array_ids.push(key);
            return;
          }
          // Check each required question for validity
          const requiredQuestions = ["q1", "q2", "q3", "q4", "q5", "q6"];
          // missing required questions
          if (Object.keys(evaluations).length !== requiredQuestions.length) {
            error_json_array_ids.push(key);
            return;
          }

          for (const question of requiredQuestions) {
            const evaluation = evaluations[question];
            if (!evaluation || typeof evaluation !== "object") {
              error_json_array_ids.push(key);
              break;
            }

            // Check for required fields in each evaluation
            const { description, evaluation_question, evaluation_type, evaluation_value } = evaluation;
            if (!description || !evaluation_question || !evaluation_type || !evaluation_value) {
              error_json_array_ids.push(key);
              break;
            }

          }
        });
      }

    });

    if (data !== null) {
      // const unique_error_json_array_ids = [...new Set(error_json_array_ids)];
      const unique_error_json_array_ids = error_json_array_ids.filter((v, i, a) => a.indexOf(v) === i);
      console.log(unique_error_json_array_ids)
      console.log(unique_error_json_array_ids.length)

      let vals = arr_updated;
      vals = vals.sort((prev: any, next: any) => prev.index - next.index)
      // vals = vals.filter(v => error_json_array_ids.findIndex((e: any) => e === v.key) > -1)
      setItems(vals as any);
    }
  }


  //question sources get
  const sourcesBuild = () => {
    const data = typedDataJson['question-gen-sources'];
    let arr_updated: any[] = [];

    Object.entries(data).forEach(([key, item]: [string, any]) => {
      arr_updated.push({ ...item, key: key })
    });

    if (data !== null) {
      let vals = arr_updated;
      vals = vals.sort((prev: any, next: any) => prev.index - next.index)
      setAllSourcesData(vals as any);
    }
  };

  useEffect(() => {
    sourcesBuild();
    dataBuild();
  }, []);



  return (
    <div className="App">
      {items.length > 0 && allSourcesData.length > 0 && <Filters />}
      {items.length > 0 && allSourcesData.length > 0 && <DataTable questionList={items.slice(TAKE_ITEM_COUNT * (page - 1), TAKE_ITEM_COUNT * page)} allSourcesData={allSourcesData} />}
      <Stack>
        <Pagination
          count={Math.ceil(items.length / TAKE_ITEM_COUNT)}
          variant="outlined"
          color="secondary"
          size="large"
          sx={{ my: 3, mx: 'auto' }}
          page={page}
          onChange={(event: React.ChangeEvent<unknown>, value: number) => setPage(value)}
        />
      </Stack>
    </div>
  );
}

export default GeneradQuestionList;
