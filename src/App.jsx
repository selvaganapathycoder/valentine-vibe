import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { toPng } from "html-to-image";
import { Heart, Share2, Download, RefreshCw, Instagram } from "lucide-react";

import { quizData } from "./data/quizData";
import { calculateCompatibility, getResultContent } from "./utils/scoring";
import { useSound } from "./hooks/useSound";

import FloatingHearts from "./components/FloatingHearts";
import backgroundVid from "./assets/background.mp4";
import profileImg from "./assets/profile image.jpg";

const getInitialState = () => {
  const saved = localStorage.getItem("valentine_quiz");
  try {
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

function App() {
  const initialState = getInitialState();

  const [stage, setStage] = useState(initialState.stage || "start");
  const [partnerA, setPartnerA] = useState(initialState.partnerA || "");
  const [partnerB, setPartnerB] = useState(initialState.partnerB || "");
  const [quizPartnerA, setQuizPartnerA] = useState(
    initialState.quizPartnerA || "",
  );
  const [quizPartnerB, setQuizPartnerB] = useState(
    initialState.quizPartnerB || "",
  );
  const [answersA, setAnswersA] = useState(initialState.answersA || []);
  const [answersB, setAnswersB] = useState(initialState.answersB || []);
  const [currentQuestion, setCurrentQuestion] = useState(
    initialState.currentQuestion || 0,
  );
  const [finalResult, setFinalResult] = useState(
    initialState.finalResult || null,
  );
  const [displayScore, setDisplayScore] = useState(0);

  const { playClick, playCelebration } = useSound();
  const resultRef = useRef(null);

  // Save Progress whenever state changes
  useEffect(() => {
    const stateToSave = {
      partnerA,
      partnerB,
      quizPartnerA,
      quizPartnerB,
      answersA,
      answersB,
      stage,
      currentQuestion,
      finalResult,
    };
    localStorage.setItem("valentine_quiz", JSON.stringify(stateToSave));
  }, [
    partnerA,
    partnerB,
    quizPartnerA,
    quizPartnerB,
    answersA,
    answersB,
    stage,
    currentQuestion,
    finalResult,
  ]);

  // Score counter animation
  useEffect(() => {
    if (stage === "results" && finalResult) {
      let start = 0;
      const end = finalResult.finalScore;
      if (start === end) {
        setDisplayScore(end);
        return;
      }

      const duration = 2000;
      const increment = end / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setDisplayScore(end);
          clearInterval(timer);
        } else {
          setDisplayScore(Math.floor(start));
        }
      }, 16);

      return () => clearInterval(timer);
    }
  }, [stage, finalResult]);

  const startQuiz = () => {
    if (!partnerA || !partnerB) return;
    playClick();
    setQuizPartnerA(partnerA);
    setQuizPartnerB(partnerB);
    setPartnerA("");
    setPartnerB("");
    setStage("quizA");
  };

  const handleAnswer = (optionIndex) => {
    playClick();
    if (stage === "quizA") {
      const newAnswers = [...answersA, optionIndex];
      setAnswersA(newAnswers);
      if (newAnswers.length < quizData.length) {
        setCurrentQuestion(newAnswers.length);
      } else {
        setStage("loading");
        setTimeout(() => setStage("quizB_intro"), 1500);
        setCurrentQuestion(0);
      }
    } else if (stage === "quizB") {
      const newAnswers = [...answersB, optionIndex];
      setAnswersB(newAnswers);
      if (newAnswers.length < quizData.length) {
        setCurrentQuestion(newAnswers.length);
      } else {
        setStage("loading");
        const result = calculateCompatibility(answersA, newAnswers, quizData);
        setFinalResult(result);
        if (result.finalScore >= 70) {
          setTimeout(() => {
            setStage("results");
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 },
              colors: ["#FF85A1", "#C41E3A", "#FFDAB9"],
            });
            playCelebration();
          }, 2000);
        } else {
          setTimeout(() => setStage("results"), 2000);
        }
      }
    }
  };

  const restart = () => {
    playClick();
    setStage("start");
    setPartnerA("");
    setPartnerB("");
    setQuizPartnerA("");
    setQuizPartnerB("");
    setAnswersA([]);
    setAnswersB([]);
    setCurrentQuestion(0);
    setFinalResult(null);
    setDisplayScore(0);
  };

  const downloadImage = async (format) => {
    if (!resultRef.current) return;
    playClick();
    try {
      const dataUrl = await toPng(resultRef.current, {
        cacheBust: true,
        backgroundColor: "#fff",
      });
      const link = document.createElement("a");
      link.download = `love-compatibility-${format}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Download failed", err);
    }
  };

  const copyShareText = () => {
    playClick();
    const text = `${quizPartnerA} ❤️ ${quizPartnerB}\nNamma compatibility ${finalResult.finalScore}% 💕🔥\n\nIndha Valentine's Day la neenga test pannunga 😍\n#LoveTest #TanglishLove #CoupleGoals`;
    navigator.clipboard.writeText(text);
    alert("Share text copied to clipboard!");
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-start md:justify-center overflow-y-auto overflow-x-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-0 pointer-events-none"
      >
        <source src={backgroundVid} type="video/mp4" />
      </video>

      {/* Overlay to ensure readability */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" />

      {/* Floating Hearts */}
      <div className="fixed inset-0 z-[2] pointer-events-none">
        <FloatingHearts />
      </div>

      <div className="relative z-10 w-full max-w-full px-4 pt-4 pb-20 md:py-12 flex flex-col items-center min-h-full">
        <AnimatePresence mode="wait">
          {stage === "start" && (
            <motion.div
              key="start"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="premium-glass p-6 md:p-8 w-full max-w-lg space-y-6 md:space-y-8"
            >
              <div className="text-center space-y-5 md:space-y-6">
                <div className="relative w-full h-48 md:h-56 rounded-[2rem] overflow-hidden shadow-2xl group border-4 border-white/30">
                  <img
                    src={profileImg}
                    alt="Valentine Profile"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-romantic-deep/40 to-transparent" />
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Heart className="w-16 h-16 md:w-20 md:h-20 text-white fill-current drop-shadow-[0_0_20px_rgba(255,133,161,0.8)]" />
                  </motion.div>
                </div>

                <div className="space-y-2">
                  <h1 className="text-4xl md:text-5xl font-romantic text-romantic-deep drop-shadow-sm px-2">
                    Valentine Vibe
                  </h1>
                  <div className="h-1 w-20 bg-romantic-pink mx-auto rounded-full" />
                  <p className="text-gray-600 font-medium italic">
                    Un love evlo strong nu check pannalama?
                  </p>
                </div>

                <div className="space-y-3 md:space-y-4 pt-2 md:pt-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Ungaloda Name"
                      className="w-full p-4 md:p-5 text-sm md:text-base rounded-2xl border-none ring-2 ring-white/50 focus:ring-romantic-pink bg-white/40 backdrop-blur-sm outline-none transition-all shadow-inner placeholder:text-gray-400 font-bold"
                      value={partnerA}
                      onChange={(e) => setPartnerA(e.target.value)}
                    />
                    <span className="absolute right-4 top-4 md:right-5 md:top-5 opacity-30 text-romantic-deep">
                      ❤️
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Partner Name"
                      className="w-full p-4 md:p-5 text-sm md:text-base rounded-2xl border-none ring-2 ring-white/50 focus:ring-romantic-pink bg-white/40 backdrop-blur-sm outline-none transition-all shadow-inner placeholder:text-gray-400 font-bold"
                      value={partnerB}
                      onChange={(e) => setPartnerB(e.target.value)}
                    />
                    <span className="absolute right-4 top-4 md:right-5 md:top-5 opacity-30 text-romantic-deep">
                      🔥
                    </span>
                  </div>
                </div>

                <button
                  disabled={!partnerA || !partnerB}
                  onClick={startQuiz}
                  className="btn-primary w-full py-5 text-lg"
                >
                  Let's Test! 💖
                </button>
              </div>
            </motion.div>
          )}

          {stage === "quizB_intro" && (
            <motion.div
              key="quizB_intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="premium-glass p-8 w-full max-w-lg text-center space-y-8"
            >
              <div className="w-24 h-24 bg-romantic-pink/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <RefreshCw className="w-10 h-10 text-romantic-deep" />
              </div>
              <h2 className="text-4xl font-romantic text-romantic-deep">
                Next Turn: {quizPartnerB}
              </h2>
              <p className="text-gray-600 font-medium px-4">
                Ipo {quizPartnerB} turn. Same questions, neenga reply
                pannunga!😉
              </p>
              <button
                onClick={() => {
                  playClick();
                  setStage("quizB");
                }}
                className="btn-primary w-full py-5"
              >
                Start My Turn! 🚀
              </button>
            </motion.div>
          )}

          {(stage === "quizA" || stage === "quizB") && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="premium-glass p-8 w-full max-w-2xl space-y-8"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest leading-none">
                      Responding
                    </span>
                    <p className="text-2xl font-black text-romantic-deep">
                      {stage === "quizA" ? quizPartnerA : quizPartnerB}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-romantic-pink/30">
                      {currentQuestion + 1}
                    </span>
                    <span className="text-xs font-black text-gray-300 ml-1 uppercase">
                      / {quizData.length}
                    </span>
                  </div>
                </div>

                <div className="h-3 w-full bg-white/50 rounded-full overflow-hidden shadow-inner ring-1 ring-white/50">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${((currentQuestion + 1) / quizData.length) * 100}%`,
                    }}
                    className="h-full bg-linear-to-r from-romantic-pink to-romantic-deep"
                  />
                </div>

                <div className="py-2 md:py-4">
                  <h2 className="text-2xl md:text-4xl font-romantic text-gray-800 leading-tight">
                    {quizData[currentQuestion].question}
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 md:gap-4">
                  {quizData[currentQuestion].options.map((option, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.01, x: 5 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAnswer(idx)}
                      className="w-full text-left p-4 md:p-6 rounded-[1.2rem] md:rounded-[1.5rem] bg-white/60 hover:bg-white border border-white/40 shadow-sm hover:shadow-md transition-all duration-300 font-bold text-gray-700 flex justify-between items-center group"
                    >
                      <span className="text-base md:text-lg pr-4">
                        {option}
                      </span>
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity text-romantic-pink">
                        💝
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {stage === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center space-y-6 md:space-y-8 py-20"
            >
              <div className="relative w-20 h-20 md:w-24 md:h-24 mx-auto">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="w-full h-full border-[6px] border-romantic-pink/20 border-t-romantic-deep rounded-full"
                />
                <Heart className="absolute inset-0 m-auto w-6 h-6 md:w-8 md:h-8 text-romantic-deep animate-pulse" />
              </div>
              <p className="text-romantic-deep font-romantic text-2xl md:text-3xl px-4">
                Analyzing Harmony... 💫
              </p>
            </motion.div>
          )}

          {stage === "results" && finalResult && (
            <motion.div
              key="results"
              className="w-full max-w-5xl mx-auto space-y-8 pb-32"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div
                ref={resultRef}
                className="premium-glass p-8 md:p-12 relative overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #fff0f3 100%)",
                }}
              >
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-romantic-pink/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-romantic-deep/5 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 space-y-10">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-8 border-b border-romantic-pink/20 pb-10">
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden ring-4 ring-romantic-pink ring-offset-4 bg-gray-50 flex items-center justify-center">
                          <span className="text-4xl md:text-5xl font-black text-romantic-deep/20 uppercase">
                            {quizPartnerA[0]}
                          </span>
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-romantic-deep text-white p-2 rounded-full shadow-lg">
                          <Heart className="w-4 h-4 fill-current" />
                        </div>
                      </div>
                      <div className="space-y-1 text-center md:text-left">
                        <span className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-widest leading-none">
                          Compatibility Verdict
                        </span>
                        <h2 className="text-2xl md:text-4xl font-black text-gray-800 flex flex-wrap justify-center md:justify-start items-center gap-2 md:gap-3">
                          {quizPartnerA}{" "}
                          <span className="text-romantic-pink text-xl">&</span>{" "}
                          {quizPartnerB}
                        </h2>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2">
                          <span className="px-3 py-1 bg-romantic-pink/10 text-romantic-deep text-[10px] font-bold rounded-full uppercase">
                            Verified Match
                          </span>
                          <span className="px-3 py-1 bg-romantic-peach/20 text-orange-600 text-[10px] font-bold rounded-full uppercase">
                            Love Level: Max
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-center md:text-right">
                      <div className="relative inline-block">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                          }}
                          className="text-6xl md:text-9xl font-black text-romantic-deep leading-none drop-shadow-2xl"
                        >
                          {displayScore}%
                        </motion.div>
                        <p className="text-gray-400 font-bold uppercase tracking-tighter text-xs md:text-sm mt-2">
                          Overall Harmony Score
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8 md:gap-12 pt-4">
                    <div className="space-y-8 order-2 md:order-1">
                      {(() => {
                        const content = getResultContent(
                          finalResult.finalScore,
                        );
                        return (
                          <>
                            <div className="space-y-4">
                              <h3 className="text-4xl md:text-5xl font-romantic text-romantic-deep leading-tight">
                                {content.headline}
                              </h3>
                              <p className="text-xl text-gray-600 font-medium italic underline decoration-romantic-pink/30 decoration-4 underline-offset-8">
                                "{content.message}"
                              </p>
                            </div>

                            <div className="glow-card group premium-glass overflow-hidden !rounded-[2.5rem] p-3 transition-all duration-500 hover:scale-[1.02]">
                              <div className="relative aspect-video rounded-[1.8rem] overflow-hidden">
                                <img
                                  src={content.image}
                                  alt="Movie Match"
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                  crossOrigin="anonymous"
                                  loading="eager"
                                  onError={(e) => {
                                    e.target.src =
                                      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=800&auto=format";
                                  }}
                                />
                                <div className="absolute inset-0 bg-linear-to-t from-gray-900/90 via-gray-900/40 to-transparent flex flex-col justify-end p-6">
                                  <span className="text-romantic-pink text-xs font-black uppercase tracking-widest mb-1">
                                    Soulmate Vibe
                                  </span>
                                  <h4 className="text-white font-romantic text-4xl">
                                    {content.movie}
                                  </h4>
                                  <div className="w-12 h-1 bg-romantic-pink mt-3 rounded-full transition-all duration-500 group-hover:w-24" />
                                </div>
                              </div>
                            </div>

                            {/* Famous Dialogue Section */}
                            <div className="relative p-7 bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] group overflow-hidden transition-all duration-500 hover:shadow-xl">
                              <div className="absolute top-0 left-0 w-1.5 h-full bg-linear-to-b from-romantic-pink to-romantic-deep" />
                              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-romantic-pink mb-3 block">
                                Iconic Scene Dialogue
                              </span>
                              <p className="text-xl font-romantic text-gray-800 leading-relaxed italic relative z-10">
                                "{content.dialogue}"
                              </p>
                              <Heart className="absolute -bottom-4 -right-4 w-20 h-20 text-romantic-pink/5 group-hover:text-romantic-pink/10 group-hover:scale-125 group-hover:rotate-12 transition-all duration-700" />
                            </div>
                          </>
                        );
                      })()}
                    </div>

                    <div className="order-1 md:order-2 space-y-6">
                      <div className="premium-glass !bg-white/40 p-6 !rounded-[2.5rem] h-full flex flex-col justify-center items-center">
                        <h4 className="text-gray-400 text-xs font-black uppercase tracking-widest mb-4">
                          Harmony Spectrum
                        </h4>
                        <div className="w-full aspect-square max-w-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={finalResult.radarData}>
                              <PolarGrid stroke="#ff85a1" strokeOpacity={0.4} />
                              <PolarAngleAxis
                                dataKey="subject"
                                tick={{
                                  fill: "#C41E3A",
                                  fontSize: 10,
                                  fontWeight: 700,
                                }}
                              />
                              <PolarRadiusAxis
                                angle={30}
                                domain={[0, 100]}
                                axisLine={false}
                                tick={false}
                              />
                              <Radar
                                name="Compatibility"
                                dataKey="score"
                                stroke="#C41E3A"
                                strokeWidth={3}
                                fill="#FF85A1"
                                fillOpacity={0.6}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-4 w-full">
                          {finalResult.radarData.slice(0, 4).map((d, i) => (
                            <div
                              key={i}
                              className="bg-white/60 p-3 rounded-2xl flex flex-col items-center"
                            >
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter whitespace-nowrap">
                                {d.subject}
                              </span>
                              <span className="text-lg font-black text-romantic-deep">
                                {d.score}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-10 border-t border-romantic-pink/10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-romantic-deep rounded-full flex items-center justify-center text-white font-black text-xs shadow-lg">
                        💖
                      </div>
                      <div>
                        <p className="text-xs font-black tracking-widest uppercase text-gray-800">
                          Valentine Vibe 2026
                        </p>
                        <p className="text-[10px] font-medium text-gray-400 italic">
                          Inspired by Tamil Cinema
                        </p>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
                      #ValentineTanglishQuiz
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-4 mt-12">
                <button
                  onClick={() => downloadImage("story")}
                  className="btn-secondary group flex items-center gap-3 !px-8"
                >
                  <Instagram className="w-5 h-5 transition-transform group-hover:rotate-12 text-pink-500" />
                  <span className="font-bold">Insta Story</span>
                </button>
                <button
                  onClick={() => downloadImage("square")}
                  className="btn-secondary group flex items-center gap-3 !px-8"
                >
                  <Download className="w-5 h-5 transition-transform group-hover:translate-y-1 text-romantic-deep" />
                  <span className="font-bold">Save PNG</span>
                </button>
                <button
                  onClick={copyShareText}
                  className="btn-secondary group flex items-center gap-3 !px-8"
                >
                  <Share2 className="w-5 h-5 transition-transform group-hover:scale-110 text-blue-500" />
                  <span className="font-bold">Share Link</span>
                </button>
                <button
                  onClick={restart}
                  className="btn-primary !from-gray-800 !to-gray-900 group flex items-center gap-3 !px-10"
                >
                  <RefreshCw className="w-5 h-5 transition-transform group-hover:rotate-180 duration-700" />
                  <span className="font-bold">Retake Quiz</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-12 text-romantic-deep font-black text-xs opacity-70 uppercase tracking-[0.2em] relative z-10 text-center">
          Valentine Vibe &copy; 2026
        </footer>
      </div>
    </div>
  );
}

export default App;
