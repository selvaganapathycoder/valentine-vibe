import alaipayutheyImg from '../assets/Alaipayuthey.jpg';
import okKanmaniImg from '../assets/OK Kanmani.jpg';
import rajaRaniImg from '../assets/Raja Rani.jpg';
import sacheinImg from '../assets/sachein.jpg';

export const calculateCompatibility = (answersA, answersB, quizData) => {
  const categoryScores = {};
  const categoryMaxPoints = {};

  const categories = ["communication", "conflict", "love_language", "trust", "future"];
  
  categories.forEach(cat => {
    categoryScores[cat] = 0;
    categoryMaxPoints[cat] = 0;
  });

  quizData.forEach((question, index) => {
    const ansA = answersA[index];
    const ansB = answersB[index];
    if (ansA !== undefined && ansB !== undefined) {
      const diff = Math.abs(ansA - ansB);
      
      let points = 0;
      if (diff === 0) points = 10;
      else if (diff === 1) points = 7;
      else if (diff === 2) points = 4;
      else if (diff === 3) points = 0;

      categoryScores[question.category] += points;
      categoryMaxPoints[question.category] += 10;
    }
  });

  const categoryWeights = {
    communication: 1.3,
    conflict: 1.4,
    love_language: 1.0,
    trust: 1.5,
    future: 1.2
  };

  let totalWeightedScore = 0;
  let totalWeights = 0;
  const radarData = [];

  categories.forEach(cat => {
    const earned = categoryScores[cat];
    const max = categoryMaxPoints[cat];
    const weight = categoryWeights[cat];
    
    if (max > 0) {
      const categoryScore = (earned / max) * 100;
      totalWeightedScore += categoryScore * weight;
      totalWeights += weight;
      
      radarData.push({
        subject: cat.replace('_', ' ').charAt(0).toUpperCase() + cat.replace('_', ' ').slice(1),
        score: Math.round(categoryScore),
        fullMark: 100,
      });
    }
  });

  const finalScore = totalWeights > 0 ? Math.round(totalWeightedScore / totalWeights) : 0;

  return {
    finalScore,
    radarData
  };
};

export const getResultContent = (score) => {
  if (score >= 90) {
    return {
      headline: "Made For Each Other da ❤️🔥",
      message: "Unga love story ku A.R. Rahman dhaan BGM podanum. Semma sync!",
      movie: "Alaipayuthey",
      image: alaipayutheyImg,
      dialogue: "Sakti, Naan unna love pannala... Un mela aasappadala... Idharku mela sollitheriyala!"
    };
  } else if (score >= 75) {
    return {
      headline: "Modern Love Vibes 💕",
      message: "Konjam independent, neraiya love. Perfect modern couple!",
      movie: "OK Kanmani",
      image: okKanmaniImg,
      dialogue: "Indha game la rendu perume win pannalam... Adhu dhaan love!"
    };
  } else if (score >= 50) {
    return {
      headline: "Raja Rani Style Love 😌",
      message: "Problems irukkum, fights irukkum. Aana end-la love dhaan win pannum.",
      movie: "Raja Rani",
      image: rajaRaniImg,
      dialogue: "There is a life after love failure, but there is no life after love!"
    };
  } else {
    return {
      headline: "Sachein Style Teasing Love 😉",
      message: "Always fights and teasing... aana adhu dhaan unga secret recipe!",
      movie: "Sachein",
      image: sacheinImg,
      dialogue: "Naalu per kitta poi naanu unnakaaga dhaan wait pandren-nu sollipadi!"
    };
  }
};
