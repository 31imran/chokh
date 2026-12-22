// Clearly-labelled DEMO catalogue. No real channels, streams or servers from any existing app.
// Users add their own servers (Servers screen); playback uses URLs they provide.
export type Title={id:string;name:string;bn:string;year:number;type:'movie'|'series';genre:string;rating:number;runtime:string;hue:number;sources:{quality:string;size:string;server:string}[];episodes?:string[]};
const src=(q:string[])=>q.map((quality,i)=>({quality,size:['1.4 GB','2.8 GB','700 MB'][i]||'1 GB',server:'Demo Server '+(i+1)}));
export const TITLES:Title[]=[
{id:'t1',name:'Demo River Story',bn:'নদীর গল্প',year:2024,type:'movie',genre:'Bangla Drama',rating:8.1,runtime:'2h 05m',hue:210,sources:src(['1080p','720p','480p'])},
{id:'t2',name:'City Lights Dhaka',bn:'ঢাকার আলো',year:2023,type:'movie',genre:'Bangla',rating:7.8,runtime:'1h 52m',hue:265,sources:src(['1080p','720p'])},
{id:'t3',name:'The Last Train',bn:'শেষ ট্রেন',year:2025,type:'series',genre:'Thriller',rating:8.6,runtime:'3 Seasons',hue:350,sources:src(['1080p','720p']),episodes:['Episode 1 — Departure','Episode 2 — Signal','Episode 3 — Night Halt','Episode 4 — Arrival']},
{id:'t4',name:'Monsoon Kitchen',bn:'বর্ষার রান্নাঘর',year:2024,type:'series',genre:'Comedy',rating:7.9,runtime:'2 Seasons',hue:140,sources:src(['720p','480p']),episodes:['Episode 1 — First Rain','Episode 2 — Market Day','Episode 3 — Family Feast']},
{id:'t5',name:'Star Voyage',bn:'তারার যাত্রা',year:2025,type:'movie',genre:'Sci-Fi',rating:8.3,runtime:'2h 18m',hue:190,sources:src(['2160p','1080p','720p'])},
{id:'t6',name:'Village Doctor',bn:'গ্রামের ডাক্তার',year:2022,type:'movie',genre:'Bangla Drama',rating:8.0,runtime:'1h 47m',hue:95,sources:src(['1080p','720p'])},
{id:'t7',name:'Cricket Fever',bn:'ক্রিকেট জ্বর',year:2024,type:'series',genre:'Sports',rating:7.6,runtime:'1 Season',hue:25,sources:src(['1080p']),episodes:['Episode 1 — Trials','Episode 2 — The Match']},
{id:'t8',name:'Old Town Mystery',bn:'পুরান ঢাকার রহস্য',year:2023,type:'movie',genre:'Mystery',rating:7.7,runtime:'2h 01m',hue:285,sources:src(['1080p','720p','480p'])},
{id:'t9',name:'Rainy Day Songs',bn:'বৃষ্টির গান',year:2025,type:'movie',genre:'Music',rating:7.5,runtime:'1h 38m',hue:320,sources:src(['720p'])},
{id:'t10',name:'Mountain Post',bn:'পাহাড়ের ডাক',year:2024,type:'series',genre:'Adventure',rating:8.4,runtime:'2 Seasons',hue:165,sources:src(['1080p','720p']),episodes:['Episode 1 — The Climb','Episode 2 — Letters']},
{id:'t11',name:'Campus Days',bn:'ক্যাম্পাসের দিন',year:2023,type:'series',genre:'Romance',rating:7.4,runtime:'4 Seasons',hue:45,sources:src(['720p','480p']),episodes:['Episode 1 — First Class','Episode 2 — Library']},
{id:'t12',name:'Deep Sea',bn:'গভীর সাগর',year:2025,type:'movie',genre:'Documentary',rating:8.8,runtime:'1h 30m',hue:200,sources:src(['2160p','1080p'])},
];
export type Channel={id:string;name:string;bn:string;category:string;hue:number};
export const CHANNELS:Channel[]=[
{id:'c1',name:'Demo News 24',bn:'ডেমো নিউজ',category:'News',hue:0},{id:'c2',name:'Demo Sports',bn:'ডেমো খেলা',category:'Sports',hue:140},
{id:'c3',name:'Demo Movies',bn:'ডেমো সিনেমা',category:'Movies',hue:265},{id:'c4',name:'Demo Music',bn:'ডেমো গান',category:'Music',hue:320},
{id:'c5',name:'Demo Kids',bn:'ডেমো কার্টুন',category:'Kids',hue:45},{id:'c6',name:'Demo Bangla',bn:'ডেমো বাংলা',category:'Bangla',hue:95},
{id:'c7',name:'Demo World',bn:'ডেমো ওয়ার্ল্ড',category:'News',hue:210},{id:'c8',name:'Demo Cricket',bn:'ডেমো ক্রিকেট',category:'Sports',hue:25},
];
export const CATEGORIES=['All','News','Sports','Movies','Music','Kids','Bangla'];
export const posterBg=(hue:number)=>`linear-gradient(160deg,hsl(${hue} 70% 38%),hsl(${(hue+60)%360} 75% 16%))`;
