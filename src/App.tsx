/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  User, 
  GraduationCap, 
  ChevronRight, 
  Award, 
  RefreshCw, 
  Image as ImageIcon, 
  CheckCircle2, 
  XCircle,
  Flag,
  BookOpen,
  Trophy,
  Download,
  Share2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// Types
type Gender = 'male' | 'female';

interface UserData {
  name: string;
  grade: string;
  gender: Gender;
}

interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "מה היה הגורם המרכזי למחאת המתיישבים נגד בריטניה?",
    options: [
      "הטלת מיסים ללא ייצוג בפרלמנט",
      "איסור על לימוד השפה האנגלית",
      "חוסר באספקת מזון מהמושבות",
      "רצון להצטרף לאימפריה הצרפתית"
    ],
    correctAnswer: 0,
    explanation: "הסיסמה 'אין מיסוי ללא ייצוג' (No Taxation Without Representation) הייתה לב המאבק."
  },
  {
    id: 2,
    text: "איזה אירוע מכונה 'מסיבת התה של בוסטון'?",
    options: [
      "נשף מפואר שנערך לכבוד המלך ג'ורג'",
      "השלכת מטען תה בריטי לים במחאה על חוק התה",
      "חתימה על הסכם סחר חדש עם סין",
      "פגישת פיוס בין מנהיגי המושבות לבריטים"
    ],
    correctAnswer: 1,
    explanation: "בשנת 1773, מתיישבים מחופשים לאינדיאנים עלו על ספינות בריטיות והשליכו את התה לים."
  },
  {
    id: 3,
    text: "מי נחשב לכותב העיקרי של הכרזת העצמאות האמריקאית?",
    options: [
      "ג'ורג' וושינגטון",
      "בנג'מין פרנקלין",
      "תומאס ג'פרסון",
      "אברהם לינקולן"
    ],
    correctAnswer: 2,
    explanation: "תומאס ג'פרסון ניסח את ההכרזה שאומצה ב-4 ביולי 1776."
  },
  {
    id: 4,
    text: "מהן הזכויות הטבעיות המוזכרות בהכרזת העצמאות?",
    options: [
      "הזכות לרכוש, לחינוך ולבריאות",
      "הזכות לחיים, לחירות ולרדיפה אחר האושר",
      "הזכות להצביע, לעבוד ולטייל",
      "הזכות לשאת נשק ולדבר בחופשיות"
    ],
    correctAnswer: 1,
    explanation: "אלו הן הזכויות הבסיסיות שכל אדם זכאי להן לפי תפיסת המהפכנים."
  },
  {
    id: 5,
    text: "מי מונה למפקד העליון של הצבא הקונטיננטלי?",
    options: [
      "תומאס ג'פרסון",
      "ג'ורג' וושינגטון",
      "ג'ון אדמס",
      "בנג'מין פרנקלין"
    ],
    correctAnswer: 1,
    explanation: "ג'ורג' וושינגטון הוביל את הצבא לאורך כל שנות המלחמה."
  },
  {
    id: 6,
    text: "איזה קרב נחשב ל'נקודת המפנה' של המלחמה?",
    options: [
      "קרב סרטוגה",
      "קרב יורקטאון",
      "קרב בנקר היל",
      "קרב לקסינגטון"
    ],
    correctAnswer: 0,
    explanation: "הניצחון בסרטוגה שכנע את הצרפתים להצטרף למלחמה לצד המושבות."
  },
  {
    id: 7,
    text: "כיצד כונו המתיישבים שנשארו נאמנים לבריטניה?",
    options: [
      "פטריוטים",
      "לויאליסטים (נאמנים)",
      "רפובליקנים",
      "דמוקרטים"
    ],
    correctAnswer: 1,
    explanation: "הלויאליסטים התנגדו למהפכה ורצו להישאר תחת שלטון הכתר הבריטי."
  },
  {
    id: 8,
    text: "איזו מדינה העניקה סיוע צבאי וכלכלי משמעותי למושבות?",
    options: [
      "ספרד",
      "צרפת",
      "הולנד",
      "גרמניה"
    ],
    correctAnswer: 1,
    explanation: "צרפת הייתה בעלת הברית המרכזית של המושבות במלחמה נגד בריטניה."
  },
  {
    id: 9,
    text: "מה היה הקרב המרכזי האחרון במלחמה?",
    options: [
      "קרב יורקטאון",
      "קרב פרינסטון",
      "קרב טרנטון",
      "קרב צ'רלסטון"
    ],
    correctAnswer: 0,
    explanation: "בקרב יורקטאון (1781) נכנע הצבא הבריטי בפיקודו של קורנווליס."
  },
  {
    id: 10,
    text: "מה היה שמו של המנשר שכתב תומאס פיין לעידוד העצמאות?",
    options: [
      "הכרזת הזכויות",
      "שכל ישר (Common Sense)",
      "אמנה חברתית",
      "חוקת ארצות הברית"
    ],
    correctAnswer: 1,
    explanation: "המנשר הסביר בשפה פשוטה מדוע המושבות חייבות להיפרד מבריטניה."
  },
  {
    id: 11,
    text: "מה היה שמה של החוקה הראשונה של ארצות הברית?",
    options: [
      "חוקת המדינה",
      "תקנות הקונפדרציה",
      "מגילת הזכויות",
      "הצהרת בוסטון"
    ],
    correctAnswer: 1,
    explanation: "תקנות הקונפדרציה היו המסמך המכונן הראשון לפני החוקה הנוכחית."
  },
  {
    id: 12,
    text: "היכן בילה הצבא הקונטיננטלי חורף קשה במיוחד ב-1777-1778?",
    options: [
      "בוסטון",
      "ואלי פורג' (Valley Forge)",
      "ניו יורק",
      "פילדלפיה"
    ],
    correctAnswer: 1,
    explanation: "בוואלי פורג' סבל הצבא מרעב ומקור, אך עבר אימונים שהפכו אותו לצבא מקצועי."
  },
  {
    id: 13,
    text: "מי היה מלך בריטניה בזמן המהפכה האמריקאית?",
    options: [
      "ג'ורג' השני",
      "ג'ורג' השלישי",
      "הנרי השמיני",
      "ויליאם הכובש"
    ],
    correctAnswer: 1,
    explanation: "המלך ג'ורג' השלישי היה השליט הבריטי שנגדו יצאו המושבות למלחמה."
  },
  {
    id: 14,
    text: "איזה חוזה סיים רשמית את המלחמה בשנת 1783?",
    options: [
      "חוזה ורסאי",
      "חוזה פריז",
      "חוזה לונדון",
      "חוזה וושינגטון"
    ],
    correctAnswer: 1,
    explanation: "בחוזה פריז הכירה בריטניה בעצמאותן של 13 המושבות."
  }
];

export default function App() {
  const [step, setStep] = useState<'intro' | 'learning' | 'quiz' | 'ai-image' | 'certificate'>('intro');
  const [userData, setUserData] = useState<UserData>({ name: '', grade: "ח'1", gender: 'male' });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [aiImage, setAiImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const address = (male: string, female: string) => userData.gender === 'male' ? male : female;

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (userData.name) setStep('learning');
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers, optionIndex];
    setAnswers(newAnswers);
    if (optionIndex === QUESTIONS[currentQuestionIndex].correctAnswer) {
      setScore(score + Math.round(100 / QUESTIONS.length));
    }
    
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setStep('ai-image');
    }
  };

  const generateAiImage = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `A new modern symbol for the United States of America, incorporating historical elements of the American Revolution but with a futuristic twist. High quality, professional logo style. Prompt: ${aiPrompt}` }],
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setAiImage(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Error generating image:", error);
      // Fallback for demo if API fails
      setAiImage(`https://picsum.photos/seed/usa-symbol/800/800`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-slate-50">
      {/* Background Motifs */}
      <div className="fixed inset-0 pointer-events-none opacity-5 overflow-hidden">
        <div className="absolute top-10 left-10"><Star size={100} fill="currentColor" className="text-usa-blue" /></div>
        <div className="absolute bottom-10 right-10"><Star size={120} fill="currentColor" className="text-usa-red" /></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10">
          <Flag size={400} className="text-usa-blue" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'intro' && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100"
          >
            <div className="usa-gradient p-8 text-white text-center relative overflow-hidden">
              <div className="star-pattern absolute inset-0" />
              <Star className="mx-auto mb-4 text-yellow-400" fill="currentColor" size={48} />
              <h1 className="text-3xl font-display mb-2">המהפכה האמריקאית</h1>
              <p className="text-blue-100">יחידת לימוד אינטראקטיבית לכיתה ח'</p>
            </div>
            
            <form onSubmit={handleStart} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">שם פרטי</label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    required
                    type="text" 
                    value={userData.name}
                    onChange={e => setUserData({...userData, name: e.target.value})}
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-usa-blue focus:border-transparent outline-none transition-all"
                    placeholder="הכנס את שמך..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">כיתה</label>
                  <div className="relative">
                    <GraduationCap className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select 
                      value={userData.grade}
                      onChange={e => setUserData({...userData, grade: e.target.value})}
                      className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-usa-blue outline-none appearance-none"
                    >
                      <option value="ח'1">כיתה ח'1</option>
                      <option value="ח'2">כיתה ח'2</option>
                      <option value="ח'3">כיתה ח'3</option>
                      <option value="ח'4">כיתה ח'4</option>
                      <option value="ח'5">כיתה ח'5</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">מגדר</label>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button 
                      type="button"
                      onClick={() => setUserData({...userData, gender: 'male'})}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${userData.gender === 'male' ? 'bg-white shadow-sm text-usa-blue' : 'text-slate-500'}`}
                    >
                      זכר
                    </button>
                    <button 
                      type="button"
                      onClick={() => setUserData({...userData, gender: 'female'})}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${userData.gender === 'female' ? 'bg-white shadow-sm text-usa-red' : 'text-slate-500'}`}
                    >
                      נקבה
                    </button>
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full usa-gradient text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
              >
                בואו נתחיל!
                <ChevronRight size={20} />
              </button>
            </form>
          </motion.div>
        )}

        {step === 'learning' && (
          <motion.div 
            key="learning"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col md:flex-row h-full">
              <div className="md:w-1/3 usa-gradient p-8 text-white flex flex-col justify-between">
                <div>
                  <Star className="text-yellow-400 mb-6" fill="currentColor" size={32} />
                  <h2 className="text-2xl font-display mb-4">שלום {userData.name},</h2>
                  <p className="text-blue-100 leading-relaxed">
                    {address('היום נלמד', 'היום נלמד')} על המהפכה ששינתה את פני ההיסטוריה - המהפכה האמריקאית. 
                    {address('התכונן', 'התכונני')} למסע אל המאה ה-18!
                  </p>
                </div>
                <div className="mt-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">1</div>
                    <span className="text-sm">רקע וגורמים</span>
                  </div>
                  <div className="flex items-center gap-3 mb-4 opacity-50">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">2</div>
                    <span className="text-sm">אירועים מרכזיים</span>
                  </div>
                  <div className="flex items-center gap-3 opacity-50">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">3</div>
                    <span className="text-sm">הכרזת העצמאות</span>
                  </div>
                </div>
              </div>
              
              <div className="md:w-2/3 p-8 md:p-12 overflow-y-auto max-h-[70vh]">
                <div className="prose prose-slate max-w-none">
                  <div className="flex items-center gap-2 text-usa-red mb-4">
                    <BookOpen size={20} />
                    <span className="font-bold uppercase tracking-wider text-xs">תוכן הלימוד</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-6">המושבות והמאבק לעצמאות</h3>
                  <p className="mb-4 text-lg leading-relaxed">
                    במהלך המאה ה-18, בריטניה הקימה 13 מושבות לאורך החוף המזרחי של צפון אמריקה. המתיישבים ראו בעצמם אזרחים בריטים, אך לאחר מלחמת שבע השנים, בריטניה נקלעה לחובות כבדים.
                  </p>
                  <div className="bg-slate-50 border-r-4 border-usa-blue p-6 my-8 rounded-l-xl">
                    <h4 className="font-bold text-usa-blue mb-2">הגורם הכלכלי:</h4>
                    <p>כדי לכסות את חובותיה, הטילה בריטניה מיסים כבדים על המושבות (כמו חוק הבולים וחוק התה) מבלי לתת להם ייצוג בפרלמנט בלונדון.</p>
                  </div>
                  <p className="mb-6 text-lg leading-relaxed">
                    המתיישבים טבעו את הסיסמה: <span className="font-bold italic">"No Taxation Without Representation"</span> - אין מיסוי ללא ייצוג. הם טענו שזכויותיהם הטבעיות נפגעות.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">
                    <img src="https://picsum.photos/seed/boston-tea/400/300" alt="Boston Tea Party" className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
                    <img src="https://picsum.photos/seed/declaration/400/300" alt="Declaration of Independence" className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
                    <img src="https://picsum.photos/seed/george-washington/400/300" alt="George Washington" className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
                    <img src="https://picsum.photos/seed/liberty-bell/400/300" alt="Liberty Bell" className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
                    <img src="https://picsum.photos/seed/american-flag-old/400/300" alt="Old American Flag" className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
                    <img src="https://picsum.photos/seed/battlefield/400/300" alt="Revolutionary War Battle" className="rounded-xl shadow-md" referrerPolicy="no-referrer" />
                  </div>
                </div>
                
                <button 
                  onClick={() => setStep('quiz')}
                  className="mt-8 w-full bg-usa-red text-white py-4 rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                >
                  {address('אני מוכן לחידון!', 'אני מוכנה לחידון!')}
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'quiz' && (
          <motion.div 
            key="quiz"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-8 border-t-8 border-usa-blue"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                <Trophy className="text-yellow-500" size={24} />
                <span className="font-bold text-slate-700">ניקוד: {score}</span>
              </div>
              <div className="text-slate-400 font-medium">
                שאלה {currentQuestionIndex + 1} מתוך {QUESTIONS.length}
              </div>
            </div>

            <div className="mb-8">
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-usa-blue h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            <h3 className="text-2xl font-bold mb-8 text-slate-800">
              {QUESTIONS[currentQuestionIndex].text}
            </h3>

            <div className="space-y-4">
              {QUESTIONS[currentQuestionIndex].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="w-full text-right p-5 rounded-2xl border-2 border-slate-100 hover:border-usa-blue hover:bg-blue-50 transition-all group flex items-center justify-between"
                >
                  <span className="text-lg font-medium text-slate-700 group-hover:text-usa-blue">{option}</span>
                  <div className="w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-usa-blue flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-usa-blue opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'ai-image' && (
          <motion.div 
            key="ai-image"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center"
          >
            <div className="usa-gradient w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <ImageIcon className="text-white" size={40} />
            </div>
            <h2 className="text-3xl font-display mb-4">משימת יצירתיות ב-AI</h2>
            <p className="text-slate-600 mb-8 max-w-lg mx-auto">
              {userData.name}, לאחר {address('שלמדת', 'שלמדת')} על סמלי המהפכה (הדגל, הנשר, פעמון החירות), {address('נסה', 'נסי')} ליצור סמל חדש ומודרני לארצות הברית בעזרת בינה מלאכותית.
            </p>

            {!aiImage ? (
              <div className="space-y-6">
                <textarea 
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="תאר/י את הסמל החדש שלך... (למשל: נשר דיגיטלי עם כנפיים בצבעי הדגל וסמל של שלום)"
                  className="w-full p-6 rounded-2xl border-2 border-slate-100 focus:border-usa-blue outline-none min-h-[120px] text-lg text-center"
                />
                <button 
                  onClick={generateAiImage}
                  disabled={isGenerating || !aiPrompt}
                  className="usa-gradient text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3 mx-auto"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="animate-spin" size={20} />
                      יוצר תמונה...
                    </>
                  ) : (
                    <>
                      <ImageIcon size={20} />
                      צור סמל חדש!
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group"
                >
                  <img src={aiImage} alt="AI Generated Symbol" className="w-full max-w-md mx-auto rounded-2xl shadow-2xl border-4 border-usa-blue" />
                  <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => setAiImage(null)} className="bg-white text-usa-blue p-3 rounded-full shadow-lg hover:scale-110 transition-all">
                      <RefreshCw size={24} />
                    </button>
                  </div>
                </motion.div>
                <button 
                  onClick={() => setStep('certificate')}
                  className="usa-gradient text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg hover:scale-105 transition-all"
                >
                  סיום וקבלת תעודה
                </button>
              </div>
            )}
          </motion.div>
        )}

        {step === 'certificate' && (
          <motion.div 
            key="certificate"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-4xl"
          >
            <div id="certificate-content" className="bg-white p-12 rounded-[40px] shadow-2xl border-[16px] border-usa-blue relative overflow-hidden">
              {/* Certificate Decorative Elements */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-usa-red -translate-x-16 -translate-y-16 rotate-45" />
              <div className="absolute top-0 right-0 w-32 h-32 bg-usa-red translate-x-16 -translate-y-16 -rotate-45" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-usa-red -translate-x-16 translate-y-16 -rotate-45" />
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-usa-red translate-x-16 translate-y-16 rotate-45" />
              
              <div className="text-center relative z-10">
                <Award className="mx-auto text-yellow-500 mb-6" size={80} />
                <h1 className="text-5xl font-display text-usa-blue mb-4">תעודת סיום</h1>
                <p className="text-xl text-slate-500 mb-12">מוענקת בגאווה ל-</p>
                
                <div className="mb-12">
                  <h2 className="text-6xl font-bold text-slate-800 border-b-4 border-slate-100 inline-block px-12 pb-4">
                    {userData.name}
                  </h2>
                </div>
                
                <p className="text-2xl text-slate-700 mb-8 max-w-2xl mx-auto leading-relaxed">
                  על סיום בהצלחה של יחידת הלימוד האינטראקטיבית בנושא <br />
                  <span className="font-bold text-usa-red text-3xl">המהפכה האמריקאית</span>
                </p>
                
                <div className="flex justify-center gap-12 mb-12">
                  <div className="text-center">
                    <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">ציון סופי</p>
                    <p className="text-4xl font-bold text-usa-blue">{score}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">כיתה</p>
                    <p className="text-4xl font-bold text-usa-blue">{userData.grade}'</p>
                  </div>
                  <div className="text-center">
                    <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">תאריך</p>
                    <p className="text-4xl font-bold text-usa-blue">{new Date().toLocaleDateString('he-IL')}</p>
                  </div>
                </div>

                {aiImage && (
                  <div className="mt-8">
                    <p className="text-slate-400 text-sm mb-4">הסמל החדש שנוצר:</p>
                    <img src={aiImage} alt="My Symbol" className="w-32 h-32 mx-auto rounded-lg border-2 border-slate-100 shadow-sm" />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button 
                onClick={() => window.print()}
                className="bg-white text-usa-blue px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-slate-50 transition-all flex items-center gap-2"
              >
                <Download size={20} />
                הורדת תעודה
              </button>
              <button 
                onClick={() => {
                  const url = window.location.href;
                  navigator.clipboard.writeText(url);
                  alert('הקישור הועתק! ניתן להפיץ אותו לתלמידים נוספים.');
                }}
                className="usa-gradient text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:scale-105 transition-all flex items-center gap-2"
              >
                <Share2 size={20} />
                העתקת קישור להפצה
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="bg-slate-200 text-slate-700 px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-slate-300 transition-all flex items-center gap-2"
              >
                <RefreshCw size={20} />
                התחלה מחדש
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-12 text-slate-400 text-sm flex items-center gap-2">
        <span>© 2026 המהפכה האמריקאית - יחידת לימוד דיגיטלית</span>
        <div className="w-1 h-1 rounded-full bg-slate-300" />
        <div className="flex gap-1">
          <div className="w-3 h-2 bg-usa-red" />
          <div className="w-3 h-2 bg-usa-white border border-slate-200" />
          <div className="w-3 h-2 bg-usa-blue" />
        </div>
      </footer>
    </div>
  );
}
