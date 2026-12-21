import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { text, type Lang } from '@/data/atlas';
type AtlasState = { lang: Lang; setLang: (l: Lang)=>void; t: (key:string)=>string; answers: Record<string,string>; setAnswers: (a: Record<string,string>)=>void; questionIndex: number; setQuestionIndex: (n:number)=>void; complete: boolean; setComplete:(v:boolean)=>void; hydrated: boolean };
const Context = createContext<AtlasState | null>(null);
export function AtlasProvider({children}:{children:ReactNode}) {
 const [lang,setLang] = useState<Lang>('kk'); const [hydrated,setHydrated] = useState(false);
 const [answers,setAnswers] = useState<Record<string,string>>({}); const [questionIndex,setQuestionIndex] = useState(0); const [complete,setComplete] = useState(false);
 useEffect(()=>{try { const saved=localStorage.getItem('alemfest-language'); if(saved==='kk'||saved==='ru'||saved==='en') setLang(saved); } catch {} setHydrated(true);},[]);
 useEffect(()=>{if(hydrated){try {localStorage.setItem('alemfest-language',lang);}catch{} document.documentElement.lang=lang;}},[lang,hydrated]);
 return <Context.Provider value={{lang,setLang,t:(key)=>text(key,lang),answers,setAnswers,questionIndex,setQuestionIndex,complete,setComplete,hydrated}}>{children}</Context.Provider>;
}
export function useAtlas(){const value=useContext(Context);if(!value)throw new Error('AtlasProvider required');return value;}
