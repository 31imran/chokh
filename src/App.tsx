import {useEffect,useMemo,useRef,useState} from 'react';
import {Routes,Route,NavLink,Link,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {useLiveQuery} from 'dexie-react-hooks';
import {Home,Tv,Search,Bookmark,MoreHorizontal,Play,Plus,Check,Heart,ChevronLeft,Server as ServerIcon,Settings as SettingsIcon,Trash2,QrCode,PictureInPicture2,Pause,RotateCcw,RotateCw,Maximize,Star,X,Download,RefreshCw,ExternalLink} from 'lucide-react';
import {TITLES,CHANNELS,CATEGORIES,posterBg,type Title} from './data/demo';
import {db,seedBundledStreams} from './data/db';
import {M3U_PLAYLISTS,type StreamKind} from './data/bundledStreams';
import {fetchM3uPlaylist,type M3uChannel} from './data/m3u';
import {useStore,useT} from './app/store';
import {getAdsConfig,setAdsConfig,initializeAds,showBanner,hideBanner,maybeShowInterstitial,showRewarded} from './ads/applovin';
import {APP_VERSION,checkForUpdate,downloadAndInstall,formatBytes,getRepoSlug,setRepoSlug,isRepoConfigured,getDismissedVersion,dismissVersion,type UpdateInfo,type DownloadProgress} from './update/updater';

const Poster=({t,wide}:{t:Title;wide?:boolean})=>(
 <Link to={`/title/${t.id}`} className="block shrink-0" style={{width:wide?260:128}} aria-label={t.name}>
  <div className="poster" style={{background:posterBg(t.hue),aspectRatio:wide?'16/9':'2/3'}}>{t.bn}<span className="absolute top-2 left-2 text-[11px] font-bold px-2 py-1 rounded-md" style={{background:'rgba(0,0,0,.55)'}}>DEMO</span></div>
  <div className="mt-2 font-semibold text-[15px] leading-5 line-clamp-2">{t.name}</div>
  <div className="caption">{t.year} · {t.genre} · ★ {t.rating}</div>
 </Link>);
const Shelf=({title,items,wide}:{title:string;items:Title[];wide?:boolean})=>(
 <section className="mt-8"><h2 className="shelf-title px-4 mb-3">{title}</h2>
 <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">{items.map(t=><Poster key={t.id} t={t} wide={wide}/>)}</div></section>);
const LargeTitle=({children}:{children:string})=>{
 const [small,setSmall]=useState(false);
 useEffect(()=>{const f=()=>setSmall(scrollY>40);addEventListener('scroll',f,{passive:true});return()=>removeEventListener('scroll',f)},[]);
 return <header className="sticky top-0 z-30 px-4 pt-[env(safe-area-inset-top)]">
  <div className={small?'glass rounded-pill px-5 py-2 mt-2 inline-block font-bold text-[17px]':'pt-4'} style={{transition:'all var(--dur-base) var(--spring)'}}>
   <h1 className={small?'text-[17px] font-bold':'large-title'}>{children}</h1></div></header>};

function HomePage(){const t=useT();const prog=useLiveQuery(()=>db.progress.orderBy('updatedAt').reverse().toArray(),[])||[];
 const cont=prog.map(p=>TITLES.find(x=>x.id===p.titleId)).filter(Boolean) as Title[];
 const hero=TITLES[4];
 return <div className="page"><LargeTitle>{t.home}</LargeTitle>
  <div className="mx-4 mt-4 rounded-xl overflow-hidden relative" style={{background:posterBg(hero.hue),aspectRatio:'16/10'}}>
   <div className="absolute inset-0" style={{background:'linear-gradient(transparent 35%,rgba(0,0,0,.78))'}}/>
   <div className="absolute bottom-0 p-5"><div className="caption" style={{color:'#fff'}}>{t.demo}</div>
   <div className="text-[26px] font-extrabold leading-8">{hero.bn}</div><div className="meta" style={{color:'rgba(255,255,255,.75)'}}>{hero.year} · {hero.genre} · ★ {hero.rating}</div>
   <div className="flex gap-3 mt-3"><Link to={`/title/${hero.id}`} className="btn-primary inline-flex items-center gap-2"><Play size={20}/> {t.play}</Link>
   <Link to="/browse" className="btn-glass glass inline-flex items-center">{t.browse}</Link></div></div></div>
  {cont.length>0&&<Shelf title={t.continue} items={cont} wide/>}
  <Shelf title={t.trending} items={TITLES.slice(0,8)}/>
  <Shelf title={t.movies} items={TITLES.filter(x=>x.type==='movie')}/>
  <Shelf title={t.series} items={TITLES.filter(x=>x.type==='series')}/>
  <div className="h-28"/></div>}

function Browse(){const t=useT();const [kind,setKind]=useState<'all'|'movie'|'series'>('all');
 const items=TITLES.filter(x=>kind==='all'||x.type===kind);
 return <div className="page"><LargeTitle>{t.browse}</LargeTitle>
 <div className="flex gap-2 px-4 mt-3 overflow-x-auto no-scrollbar">
  {(['all','movie','series'] as const).map(k=><button key={k} className={`chip ${kind===k?'on':''}`} onClick={()=>setKind(k)}>{k==='all'?'সব / All':k==='movie'?t.movies:t.series}</button>)}</div>
 <div className="grid gap-3 px-4 mt-5" style={{gridTemplateColumns:'repeat(auto-fill,minmax(128px,1fr))'}}>
  {items.map(x=><div key={x.id} className="[&>a]:!w-full"><Poster t={x}/></div>)}</div><div className="h-28"/></div>}

function TitlePage(){const {id}=useParams();const t=useT();const nav=useNavigate();
 const item=TITLES.find(x=>x.id===id)||TITLES[0];
 const inList=useLiveQuery(()=>db.mylist.get(item.id),[item.id]);
 const [srcIdx,setSrcIdx]=useState(0);const [sheet,setSheet]=useState(false);
 return <div className="page">
  <div className="relative" style={{background:posterBg(item.hue),aspectRatio:'16/10'}}>
   <button aria-label="Back" onClick={()=>nav(-1)} className="glass absolute top-4 left-4 rounded-full w-12 h-12 grid place-items-center"><ChevronLeft/></button>
   <div className="absolute inset-0" style={{background:'linear-gradient(transparent 40%,var(--bg))'}}/></div>
  <div className="px-4 -mt-10 relative"><h1 className="text-[26px] font-extrabold leading-8">{item.bn}</h1>
   <div className="meta mt-1">{item.name} · {item.year} · {item.runtime} · {item.genre}</div>
   <div className="flex items-center gap-1 mt-1 font-semibold"><Star size={16} fill="var(--warning)" color="var(--warning)"/> {item.rating}</div>
   <div className="flex gap-3 mt-4">
    <button className="btn-primary flex-1 inline-flex justify-center items-center gap-2" onClick={()=>setSheet(true)}><Play size={20}/> {t.play}</button>
    <button className="btn-glass glass inline-flex items-center gap-2" aria-label={t.addList}
     onClick={async()=>inList?db.mylist.delete(item.id):db.mylist.put({titleId:item.id,addedAt:Date.now()})}>
     {inList?<Check size={20}/>:<Plus size={20}/>} {inList?t.inList:t.addList}</button></div>
   <p className="mt-5 text-[17px] leading-7" style={{color:'var(--label-secondary)'}}>Demo synopsis. এই টাইটেলটি ডেমো ক্যাটালগের। নিজের সার্ভার যোগ করলে আপনার কনটেন্ট এখানে আসবে।</p>
   {item.episodes&&<><h2 className="shelf-title mt-7 mb-2">{t.episodes}</h2>
    {item.episodes.map((e,i)=><button key={e} className="card w-full text-left px-4 py-4 mb-2 flex justify-between items-center" onClick={()=>setSheet(true)}><span className="font-semibold">{e}</span><Play size={18}/></button>)}</>}
  </div><div className="h-28"/>
  {sheet&&<div className="fixed inset-0 z-50" style={{background:'rgba(0,0,0,.45)'}} onClick={()=>setSheet(false)}>
   <div className="sheet glass absolute bottom-0 left-0 right-0 p-5 pb-10" style={{borderRadius:'28px 28px 0 0'}} onClick={e=>e.stopPropagation()}>
    <div className="w-10 h-1.5 rounded-full mx-auto mb-4" style={{background:'var(--label-tertiary)'}}/>
    <h3 className="shelf-title mb-3">{t.sources}</h3>
    {item.sources.map((s,i)=><button key={i} className="card w-full px-4 py-4 mb-2 flex justify-between" onClick={()=>setSrcIdx(i)}>
     <span className="font-bold">{s.quality}</span><span className="meta">{s.server} · {s.size}</span>{srcIdx===i&&<Check color="var(--accent)"/>}</button>)}
    <button className="btn-primary w-full inline-flex justify-center items-center gap-2 mt-2"
     onClick={async()=>{await maybeShowInterstitial();nav(`/play?title=${item.id}&q=${item.sources[srcIdx].quality}`)}}><Play size={20}/> {t.play} · {item.sources[srcIdx].quality}</button>
    <p className="caption mt-3 text-center">{t.demo}</p>
   </div></div>}
 </div>}

function Player(){const [sp]=useSearchParams();const nav=useNavigate();
 const titleId=sp.get('title')||'t1';const item=TITLES.find(x=>x.id===titleId);
 const initialUrl=sp.get('url')||'';
 const displayName=sp.get('name')||(item?item.bn:'Player');
 const [url,setUrl]=useState(initialUrl);const [playing,setPlaying]=useState(false);
 const [pos,setPos]=useState(0);const [dur,setDur]=useState(0);const [err,setErr]=useState('');
 const vid=useRef<HTMLVideoElement>(null);
 const hlsRef=useRef<{destroy:()=>void}|null>(null);
 const destroyHls=()=>{if(hlsRef.current){try{hlsRef.current.destroy()}catch{}hlsRef.current=null;}};
 const load=async(u:string)=>{const clean=u.trim();setErr('');const v=vid.current;if(!v||!clean)return;
  destroyHls();
  if(/\.m3u8?($|\?)/i.test(clean)){
   try{
    const Hls=(await import('hls.js')).default;
    if(Hls.isSupported()){
     const h=new Hls({enableWorker:true});
     hlsRef.current=h;
     h.loadSource(clean);
     h.attachMedia(v);
     h.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)setErr('Stream load failed. Check the URL, ISP network, or open externally.');});
    }else{v.src=clean;}
   }catch{v.src=clean;}
  }else{v.src=clean;}
  v.play().catch(()=>setErr('Tap play to start.'));};
 useEffect(()=>{
  if(!initialUrl){db.progress.get(titleId).then(p=>{if(p&&vid.current&&p.position>5)vid.current.currentTime=p.position});}
  else{load(initialUrl);}
  return ()=>destroyHls();
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[titleId,initialUrl]);
 const fmt=(s:number)=>isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
 return <div className="page px-4 pt-4">
  <button aria-label="Back" onClick={()=>nav(-1)} className="glass rounded-full w-12 h-12 grid place-items-center mb-3"><ChevronLeft/></button>
  <h1 className="text-[20px] font-bold">{displayName} <span className="caption">{sp.get('q')||''}</span></h1>
  <div className="relative mt-3 rounded-lg overflow-hidden bg-black" style={{aspectRatio:'16/9'}}>
   <video ref={vid} className="w-full h-full" playsInline controls={false}
    onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
    onTimeUpdate={e=>{const v=e.currentTarget;setPos(v.currentTime);setDur(v.duration||0);
     if(!initialUrl&&Math.floor(v.currentTime)%5===0)db.progress.put({titleId,position:v.currentTime,duration:v.duration||0,updatedAt:Date.now()});}}
    onError={()=>url&&setErr('Could not play this URL in the web player. Try HLS (.m3u8), MP4, or open externally.')}/>
   {!url&&<div className="absolute inset-0 grid place-items-center text-center p-6"><div>
    <Play size={44} className="mx-auto mb-2"/><p className="meta">Demo title — paste your own stream URL below to play.<br/>নিজের সার্ভারের স্ট্রিম URL দিন।</p></div></div>}
  </div>
  <input type="range" className="w-full mt-3" min={0} max={dur||0} value={pos} aria-label="Seek"
   onChange={e=>{if(vid.current)vid.current.currentTime=+e.target.value}}/>
  <div className="flex justify-between caption"><span>{fmt(pos)}</span><span>{fmt(dur)}</span></div>
  <div className="glass rounded-pill mt-2 px-3 py-1 flex items-center justify-center gap-2">
   <button aria-label="Back 10 seconds" className="w-12 grid place-items-center" onClick={()=>vid.current&&(vid.current.currentTime-=10)}><RotateCcw/></button>
   <button aria-label={playing?'Pause':'Play'} className="w-14 h-14 grid place-items-center" onClick={()=>playing?vid.current?.pause():vid.current?.play()}>{playing?<Pause size={30}/>:<Play size={30}/>}</button>
   <button aria-label="Forward 10 seconds" className="w-12 grid place-items-center" onClick={()=>vid.current&&(vid.current.currentTime+=10)}><RotateCw/></button>
   <button aria-label="Picture in picture" className="w-12 grid place-items-center" onClick={async()=>{try{await (vid.current as any)?.requestPictureInPicture()}catch{setErr('PiP not available here.')}}}><PictureInPicture2/></button>
   <button aria-label="Fullscreen" className="w-12 grid place-items-center" onClick={()=>vid.current?.requestFullscreen?.()}><Maximize/></button>
  </div>
  {err&&<p className="mt-3 font-semibold" style={{color:'var(--live)'}}>{err}</p>}
  <label className="block mt-6 font-semibold">Your stream URL (.m3u8 / .mp4)</label>
  <div className="flex gap-2 mt-2"><input className="input" placeholder="https://your-server/stream.m3u8" value={url} onChange={e=>setUrl(e.target.value)}/>
  <button className="btn-primary shrink-0" onClick={()=>load(url)}>Load</button></div>
  {url.trim()&&<a href={url.trim()} target="_blank" rel="noreferrer" className="btn-glass glass w-full mt-3 inline-flex justify-center items-center gap-2"><ExternalLink size={18}/> Open in browser / external player</a>}
  <div className="h-28"/></div>}

function Live(){const t=useT();const nav=useNavigate();const [sp]=useSearchParams();
 const savedServers=useLiveQuery(()=>db.servers.orderBy('addedAt').reverse().toArray(),[])||[];
 const playlists=useMemo(()=>{
  const fromDb=savedServers.filter(s=>s.kind==='M3U');
  return fromDb.length>0?fromDb:M3U_PLAYLISTS.map(p=>({...p,id:undefined,addedAt:0,isBundled:true}));
 },[savedServers]);
 const portals=useMemo(()=>savedServers.filter(s=>s.kind==='LiveTV'||s.kind==='Jellyfin'),[savedServers]);
 const initialPlaylist=sp.get('playlist')||playlists[0]?.url||'';
 const [activePlaylist,setActivePlaylist]=useState(initialPlaylist);
 const [liveChannels,setLiveChannels]=useState<M3uChannel[]>([]);
 const [loading,setLoading]=useState(false);
 const [loadErr,setLoadErr]=useState('');
 const [cat,setCat]=useState('All');const [q,setQ]=useState('');
 const [showPortals,setShowPortals]=useState(false);
 const favs=useLiveQuery(()=>db.favChannels.toArray(),[])||[];const favSet=new Set(favs.map(f=>f.channelId));

 const loadPlaylist=async(url:string)=>{
  if(!url)return;
  setActivePlaylist(url);setLoading(true);setLoadErr('');setCat('All');
  const r=await fetchM3uPlaylist(url);
  setLoading(false);
  if(r.error){setLoadErr(r.error);setLiveChannels([]);}
  else{setLiveChannels(r.channels);}
 };
 useEffect(()=>{
  const target=sp.get('playlist');
  if(target){loadPlaylist(target);}
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[sp]);

 const realMode=liveChannels.length>0;
 const dynCategories=useMemo(()=>{
  if(!realMode)return CATEGORIES;
  const g=Array.from(new Set(liveChannels.map(c=>c.group))).filter(Boolean).slice(0,20);
  return ['All',...g];
 },[realMode,liveChannels]);
 const filteredReal=useMemo(()=>{
  const ql=q.toLowerCase();
  return liveChannels.filter(c=>(cat==='All'||c.group===cat)&&(c.name+' '+c.group).toLowerCase().includes(ql));
 },[liveChannels,cat,q]);
 const shownReal=filteredReal.slice(0,120);
 const demoItems=CHANNELS.filter(c=>(cat==='All'||c.category===cat)&&(c.name+c.bn).toLowerCase().includes(q.toLowerCase()));
 const [sel,setSel]=useState(CHANNELS[0]);
 const hueOf=(s:string)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h;};
 const filteredPortals=useMemo(()=>{
  const ql=q.toLowerCase();
  return portals.filter(p=>(p.name+' '+p.url).toLowerCase().includes(ql));
 },[portals,q]);

 return <div className="page"><LargeTitle>{t.live}</LargeTitle>
  {!realMode&&<div className="mx-4 mt-3 rounded-lg relative grid place-items-center" style={{background:posterBg(sel.hue),aspectRatio:'16/9'}}>
   <span className="absolute top-3 left-3 text-[11px] font-extrabold px-2 py-1 rounded-md text-white" style={{background:'var(--live)'}}>● LIVE · DEMO</span>
   <div className="text-center px-4"><div className="text-[24px] font-extrabold">{sel.bn}</div><div className="meta" style={{color:'rgba(255,255,255,.8)'}}>{sel.name} · {sel.category}</div>
   <p className="caption mt-1" style={{color:'rgba(255,255,255,.85)'}}>Tap any playlist below to load real channels.</p>
   <button className="btn-primary inline-flex items-center gap-2 mt-3"
     onClick={async()=>{await maybeShowInterstitial();nav(`/play?title=live-${sel.id}`)}}><Play size={18}/> {t.play}</button></div></div>}

  <h2 className="shelf-title px-4 mt-5 mb-2">Playlists ({playlists.length})</h2>
  <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar pb-1">
   {playlists.map(p=><button key={p.url} className={`chip shrink-0 ${activePlaylist===p.url?'on':''}`}
    onClick={()=>loadPlaylist(p.url)}>{p.name}</button>)}
  </div>
  {loading&&<p className="meta px-4 mt-3">Loading playlist channels…</p>}
  {loadErr&&<p className="mt-3 px-4 font-semibold" style={{color:'var(--live)'}}>{loadErr}</p>}

  <div className="px-4 mt-4"><input className="input" placeholder={t.searchPh} value={q} onChange={e=>setQ(e.target.value)} aria-label={t.search}/></div>
  <div className="flex gap-2 px-4 mt-3 overflow-x-auto no-scrollbar">{dynCategories.map(c=><button key={c} className={`chip shrink-0 ${cat===c?'on':''}`} onClick={()=>setCat(c)}>{c}</button>)}</div>

  {realMode?<>
   <p className="caption px-4 mt-3">{filteredReal.length} channels loaded{filteredReal.length>120?' (showing first 120, search to narrow)':''}.</p>
   <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-4 mt-3">
    {shownReal.map(c=><div key={c.id} className="card p-3 relative">
     <button className="w-full text-left" style={{minHeight:0}}
      onClick={async()=>{await maybeShowInterstitial();nav(`/play?url=${encodeURIComponent(c.url)}&name=${encodeURIComponent(c.name)}`)}}>
      <div className="rounded-md grid place-items-center overflow-hidden font-bold text-[14px]" style={{background:posterBg(hueOf(c.name)),aspectRatio:'16/10'}}>
       {c.logo?<img src={c.logo} alt={c.name} className="w-full h-full object-contain p-2" loading="lazy" onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none'}}/>:c.name.slice(0,10)}
      </div>
      <div className="font-semibold text-[14px] mt-2 leading-5 line-clamp-2">{c.name}</div><div className="caption truncate">{c.group}</div></button>
     <button aria-label="Favourite" className="absolute top-1 right-1 w-10 h-10 grid place-items-center"
      onClick={()=>favSet.has(c.id)?db.favChannels.delete(c.id):db.favChannels.put({channelId:c.id})}>
      <Heart size={18} fill={favSet.has(c.id)?'var(--live)':'none'} color={favSet.has(c.id)?'var(--live)':'currentColor'}/></button>
    </div>)}
   </div>
   {filteredReal.length===0&&<p className="meta px-4 mt-6">No channels match your search.</p>}
  </>:<div className="grid grid-cols-3 gap-3 px-4 mt-5">
   {demoItems.map(c=><div key={c.id} className="card p-3 relative">
    <button className="w-full text-left" style={{minHeight:0}} onClick={()=>setSel(c)}>
     <div className="rounded-md grid place-items-center font-extrabold text-[18px]" style={{background:posterBg(c.hue),aspectRatio:'16/10'}}>{c.bn.slice(0,6)}</div>
     <div className="font-semibold text-[14px] mt-2 leading-5">{c.name}</div><div className="caption">{c.category}</div></button>
    <button aria-label="Favourite" className="absolute top-1 right-1 w-12 h-12 grid place-items-center"
     onClick={()=>favSet.has(c.id)?db.favChannels.delete(c.id):db.favChannels.put({channelId:c.id})}>
     <Heart size={20} fill={favSet.has(c.id)?'var(--live)':'none'} color={favSet.has(c.id)?'var(--live)':'currentColor'}/></button>
   </div>)}
  </div>}

  <div className="px-4 mt-8">
   <button className="card w-full px-4 py-4 flex items-center justify-between font-semibold"
    onClick={()=>setShowPortals(v=>!v)}>
    <span>Live TV & Stream Portals ({filteredPortals.length})</span>
    <span className="caption">{showPortals?'Hide':'Show'}</span>
   </button>
   {showPortals&&<div className="mt-3 flex flex-col gap-2">
    {filteredPortals.map(p=><a key={p.id||p.url} href={p.url} target="_blank" rel="noreferrer" className="card px-4 py-3 flex items-center gap-3">
     <div className="flex-1 min-w-0"><div className="font-semibold truncate">{p.name}</div><div className="caption truncate">{p.kind} · {p.url}</div></div>
     <ExternalLink size={18}/>
    </a>)}
   </div>}
  </div>
  <div className="h-28"/></div>}

function SearchPage(){const t=useT();const [q,setQ]=useState('');
 const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF ]/g,'');
 const titles=useMemo(()=>q?TITLES.filter(x=>norm(x.name+x.bn+x.genre).includes(norm(q))):[],[q]);
 const chans=useMemo(()=>q?CHANNELS.filter(x=>norm(x.name+x.bn).includes(norm(q))):[],[q]);
 return <div className="page"><LargeTitle>{t.search}</LargeTitle>
  <div className="px-4 mt-3"><input autoFocus className="input" placeholder={t.searchPh} value={q} onChange={e=>setQ(e.target.value)} aria-label={t.search}/></div>
  {!q&&<><div className="flex gap-2 px-4 mt-4 flex-wrap">{['Bangla','Thriller','নদী','Cricket','Sci-Fi'].map(c=><button key={c} className="chip" onClick={()=>setQ(c)}>{c}</button>)}</div>
  <Shelf title={t.trending} items={TITLES.slice(2,9)}/></>}
  {q&&<><h2 className="shelf-title px-4 mt-6 mb-3">{t.movies} / {t.series} ({titles.length})</h2>
  <div className="grid gap-3 px-4" style={{gridTemplateColumns:'repeat(auto-fill,minmax(128px,1fr))'}}>{titles.map(x=><div key={x.id} className="[&>a]:!w-full"><Poster t={x}/></div>)}</div>
  <h2 className="shelf-title px-4 mt-7 mb-2">{t.live} ({chans.length})</h2>
  {chans.map(c=><Link key={c.id} to="/live" className="card mx-4 mb-2 px-4 py-4 flex justify-between"><span className="font-semibold">{c.bn}</span><span className="meta">{c.category}</span></Link>)}
  {titles.length+chans.length===0&&<p className="meta px-4 mt-4">কিছু পাওয়া যায়নি। অন্য বানানে চেষ্টা করুন।</p>}</>}
  <div className="h-28"/></div>}

function MyList(){const t=useT();const items=useLiveQuery(()=>db.mylist.orderBy('addedAt').reverse().toArray(),[])||[];
 const titles=items.map(i=>TITLES.find(x=>x.id===i.titleId)).filter(Boolean) as Title[];
 return <div className="page"><LargeTitle>{t.mylist}</LargeTitle>
  {titles.length===0?<div className="px-4 mt-10 text-center"><Bookmark size={44} className="mx-auto mb-3"/>
   <p className="meta">তালিকা খালি। টাইটেল পেজ থেকে “{t.addList}” চাপুন।</p>
   <Link to="/browse" className="btn-primary inline-flex mt-4">{t.browse}</Link></div>
  :<div className="grid gap-3 px-4 mt-5" style={{gridTemplateColumns:'repeat(auto-fill,minmax(128px,1fr))'}}>
   {titles.map(x=><div key={x.id} className="relative [&>a]:!w-full"><Poster t={x}/>
    <button aria-label="Remove" className="glass absolute top-2 right-2 w-12 h-12 rounded-full grid place-items-center" onClick={()=>db.mylist.delete(x.id)}><X size={18}/></button></div>)}</div>}
  <div className="h-28"/></div>}

function Servers(){const t=useT();const servers=useLiveQuery(()=>db.servers.orderBy('addedAt').reverse().toArray(),[])||[];
 const [name,setName]=useState('');const [url,setUrl]=useState('');const [kind,setKind]=useState<StreamKind>('M3U');
 const [filter,setFilter]=useState<'All'|StreamKind>('All');const [q,setQ]=useState('');const [msg,setMsg]=useState('');
 const shown=useMemo(()=>{
  const ql=q.toLowerCase();
  return servers.filter(s=>(filter==='All'||s.kind===filter)&&(s.name+' '+s.url).toLowerCase().includes(ql));
 },[servers,filter,q]);
 return <div className="page px-4"><LargeTitle>{t.servers}</LargeTitle>
  <p className="meta mt-2">Bundled IPTV playlists, Live TV portals, and Jellyfin servers are pre-loaded ({servers.length} saved). Add your own servers below — everything stays on this device.</p>
  <div className="card p-4 mt-4">
   <label className="font-semibold">Name</label><input className="input mt-1 mb-3" value={name} onChange={e=>setName(e.target.value)} placeholder="My ISP Server"/>
   <label className="font-semibold">URL / Address</label><input className="input mt-1 mb-3" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…/playlist.m3u8"/>
   <div className="flex gap-2 mb-4 flex-wrap">{(['M3U','LiveTV','Jellyfin','FTP'] as const).map(k=><button key={k} className={`chip ${kind===k?'on':''}`} onClick={()=>setKind(k)}>{k}</button>)}</div>
   <button className="btn-primary w-full" disabled={!url.trim()} style={{opacity:url.trim()?1:.45}}
    onClick={async()=>{await db.servers.add({name:name.trim()||url.trim(),url:url.trim(),kind,group:'user',isBundled:false,addedAt:Date.now()});setName('');setUrl('')}}>Add Server</button>
   <div className="flex gap-2 mt-3">
    <button className="btn-glass glass flex-1 inline-flex justify-center items-center gap-2" onClick={()=>alert('QR scan: native plugin placeholder in v1. Paste the address above for now.')}><QrCode size={18}/> Scan QR</button>
    <button className="btn-glass glass flex-1 inline-flex justify-center items-center gap-2" onClick={async()=>{const n=await seedBundledStreams(true);setMsg(n>0?`Added ${n} missing default links.`:'All default links are already in your list.')}}><RefreshCw size={18}/> Restore defaults</button>
   </div>
   {msg&&<p className="caption mt-2">{msg}</p>}
  </div>
  <div className="mt-4"><input className="input" placeholder="Search saved links…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search saved links"/></div>
  <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
   {(['All','M3U','LiveTV','Jellyfin','FTP'] as const).map(k=><button key={k} className={`chip shrink-0 ${filter===k?'on':''}`} onClick={()=>setFilter(k)}>{k}</button>)}
  </div>
  <p className="caption mt-3">Showing {shown.length} of {servers.length} links. Local ISP/BDIX IPs only work on matching networks.</p>
  {shown.map(s=><div key={s.id} className="card px-4 py-4 mt-3 flex items-center gap-3">
   <span className="w-3 h-3 rounded-full shrink-0" style={{background:s.kind==='M3U'?'var(--accent)':'var(--warning)'}}/>
   <div className="flex-1 min-w-0"><div className="font-bold truncate">{s.name}</div><div className="caption truncate">{s.kind} · {s.url}</div></div>
   {s.kind==='M3U'
    ?<Link className="chip on shrink-0" to={`/live?playlist=${encodeURIComponent(s.url)}`}>Open</Link>
    :<a className="chip shrink-0 inline-flex items-center gap-1" href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open</a>}
   <button aria-label="Delete server" className="w-10 shrink-0 grid place-items-center" onClick={()=>s.id&&db.servers.delete(s.id)}><Trash2 size={18}/></button></div>)}
  <div className="h-28"/></div>}


function AdBanner(){const adsEnabled=useStore(s=>s.adsEnabled);
 useEffect(()=>{if(adsEnabled)showBanner();else hideBanner()},[adsEnabled]);
 if(!adsEnabled)return null;
 const cfg=getAdsConfig();
 return <div aria-label="Advertisement" className="fixed left-3 right-3 z-30 grid place-items-center text-center"
  style={{bottom:'calc(env(safe-area-inset-bottom) + 84px)',height:50,maxWidth:640,margin:'0 auto',borderRadius:12,
   background:'var(--surface-elevated)',border:'1px dashed var(--separator)',color:'var(--label-secondary)',fontSize:13,fontWeight:600}}>
  {cfg.bannerUnitId?'Ad · AppLovin MAX':'Ad placeholder · AppLovin MAX test mode — add SDK key in Settings > Ads'}
 </div>}

function AdsSettings(){const {adsEnabled,setAdsEnabled}=useStore();
 const [cfg,setCfg]=useState(getAdsConfig());
 const save=(patch:Parameters<typeof setAdsConfig>[0])=>{setAdsConfig(patch);setCfg(getAdsConfig())};
 const Field=({label,value,onChange,placeholder}:{label:string;value:string;onChange:(v:string)=>void;placeholder:string})=>(
  <div className="px-4 py-3" style={{borderBottom:'1px solid var(--separator)'}}>
   <label className="font-semibold text-[15px]">{label}</label>
   <input className="input mt-1" value={value} placeholder={placeholder} autoCapitalize="off" autoCorrect="off"
    onChange={e=>onChange(e.target.value)} onBlur={()=>save({sdkKey:cfg.sdkKey,bannerUnitId:cfg.bannerUnitId,interstitialUnitId:cfg.interstitialUnitId,rewardedUnitId:cfg.rewardedUnitId})}/></div>);
 return <div className="card mt-4 overflow-hidden">
  <div className="flex items-center justify-between gap-4 px-4 py-3" style={{minHeight:56,borderBottom:'1px solid var(--separator)'}}>
   <span className="font-semibold text-[17px]">Ads (AppLovin MAX)</span>
   <span className="flex gap-2">
    <button className={`chip ${adsEnabled?'on':''}`} onClick={()=>{setAdsEnabled(true);save({enabled:true})}}>On</button>
    <button className={`chip ${!adsEnabled?'on':''}`} onClick={()=>{setAdsEnabled(false);save({enabled:false})}}>Off</button></span></div>
  <Field label="SDK Key (TODO: from AppLovin dashboard)" value={cfg.sdkKey} placeholder="Paste SDK key"
   onChange={v=>setCfg({...cfg,sdkKey:v})}/>
  <Field label="Banner ad unit ID" value={cfg.bannerUnitId} placeholder="TODO: banner unit ID"
   onChange={v=>setCfg({...cfg,bannerUnitId:v})}/>
  <Field label="Interstitial ad unit ID" value={cfg.interstitialUnitId} placeholder="TODO: interstitial unit ID"
   onChange={v=>setCfg({...cfg,interstitialUnitId:v})}/>
  <Field label="Rewarded ad unit ID" value={cfg.rewardedUnitId} placeholder="TODO: rewarded unit ID"
   onChange={v=>setCfg({...cfg,rewardedUnitId:v})}/>
  <div className="flex items-center justify-between gap-4 px-4 py-3" style={{minHeight:56,borderBottom:'1px solid var(--separator)'}}>
   <span className="font-semibold text-[15px]">Test mode</span>
   <span className="flex gap-2">
    <button className={`chip ${cfg.testMode?'on':''}`} onClick={()=>save({testMode:true})}>On</button>
    <button className={`chip ${!cfg.testMode?'on':''}`} onClick={()=>save({testMode:false})}>Off</button></span></div>
  <div className="px-4 py-4">
   <button className="btn-primary w-full" disabled={!adsEnabled} style={{opacity:adsEnabled?1:.45}}
    onClick={async()=>{const ok=await showRewarded();if(ok)alert('ধন্যবাদ! Thanks for supporting Chokh.')}}>Watch ad to support</button>
   <p className="caption mt-3">Test mode is ON by default. Until a real SDK key + ad unit IDs are added, only placeholder ads show — no revenue, no tracking. Keys are stored only on this device.</p>
  </div>
 </div>}

function UpdateDownload({update}:{update:UpdateInfo}){
 const [prog,setProg]=useState<DownloadProgress|null>(null);
 const busy=prog?.state==='downloading';
 const pct=prog&&prog.fraction>=0?Math.round(prog.fraction*100):null;
 return <div>
  <button className="btn-primary w-full inline-flex justify-center items-center gap-2" disabled={busy}
   style={{opacity:busy?.6:1}}
   onClick={async()=>{setProg({fraction:0,downloadedBytes:0,totalBytes:update.apkSize,state:'downloading'});
    await downloadAndInstall(update,setProg)}}>
   <Download size={20}/> {busy?`Downloading${pct!==null?` ${pct}%`:'…'}`:`Download & Install v${update.version}${update.apkSize?` (${formatBytes(update.apkSize)})`:''}`}
  </button>
  {prog&&<div className="mt-3">
   <div className="rounded-full overflow-hidden" style={{height:8,background:'var(--surface-elevated)'}}>
    <div style={{height:'100%',width:pct!==null?`${pct}%`:'35%',background:'var(--accent)',
     borderRadius:999,transition:'width .3s ease'}}/></div>
   <p className="caption mt-2">
    {prog.state==='downloading'&&`${formatBytes(prog.downloadedBytes)}${prog.totalBytes?` / ${formatBytes(prog.totalBytes)}`:''} downloaded`}
    {prog.state==='installing'&&'Download complete — confirm the install on the system screen.'}
    {(prog.state==='done'||prog.state==='error')&&(prog.message||'')}
   </p></div>}
 </div>}

function UpdatesSettings(){
 const [repo,setRepo]=useState(getRepoSlug());
 const [status,setStatus]=useState('');
 const [checking,setChecking]=useState(false);
 const [update,setUpdate]=useState<UpdateInfo|null>(null);
 const check=async()=>{setChecking(true);setStatus('Checking GitHub…');setUpdate(null);
  const r=await checkForUpdate();setChecking(false);
  if(r.status==='update'){setUpdate(r.update);setStatus(`Update available: v${r.update.version} (you have v${r.currentVersion})`)}
  else if(r.status==='up-to-date')setStatus(`You are up to date (v${r.currentVersion}). Latest release: v${r.latestVersion}.`);
  else if(r.status==='no-apk')setStatus(`v${r.latestVersion} is out, but that release has no .apk asset attached.`);
  else if(r.status==='not-configured')setStatus('Set your GitHub repo (owner/repo) above first, then check.');
  else setStatus(r.message)};
 return <div className="card mt-4 overflow-hidden">
  <div className="flex items-center justify-between gap-4 px-4 py-3" style={{minHeight:56,borderBottom:'1px solid var(--separator)'}}>
   <span className="font-semibold text-[17px]">Updates</span>
   <span className="meta">Current version v{APP_VERSION}</span></div>
  <div className="px-4 py-3" style={{borderBottom:'1px solid var(--separator)'}}>
   <label className="font-semibold text-[15px]">GitHub repo (owner/repo)</label>
   <input className="input mt-1" value={repo} placeholder="owner/repo" autoCapitalize="off" autoCorrect="off"
    onChange={e=>setRepo(e.target.value)}
    onBlur={()=>{setRepoSlug(repo);setRepo(getRepoSlug())}}/>
   <p className="caption mt-2">{isRepoConfigured(repo)
     ?<>Releases are checked from <a href={`https://github.com/${getRepoSlug()}/releases`} target="_blank" rel="noreferrer" className="underline">{getRepoSlug()}</a>. The newest release needs a signed .apk asset.</>
     :'Placeholder repo — replace OWNER/REPO with your real GitHub repo to enable updates.'}</p></div>
  <div className="px-4 py-4">
   <button className="btn-glass glass w-full inline-flex justify-center items-center gap-2" disabled={checking}
    style={{opacity:checking?.6:1}} onClick={check}>
    <RefreshCw size={18}/> {checking?'Checking…':'Check for updates'}</button>
   {status&&<p className="meta mt-3">{status}</p>}
   {update&&<div className="mt-4">
    {update.notes&&<p className="meta whitespace-pre-wrap mb-4" style={{maxHeight:160,overflowY:'auto'}}>{update.notes}</p>}
    <UpdateDownload update={update}/></div>}
  </div>
 </div>}

function UpdateBanner(){
 const [update,setUpdate]=useState<UpdateInfo|null>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{(async()=>{
   const r=await checkForUpdate(); // silent auto-check on app start
   if(r.status==='update'&&getDismissedVersion()!==r.update.version)setUpdate(r.update);
 })()},[]);
 if(!update)return null;
 const later=()=>{dismissVersion(update.version);setUpdate(null);setOpen(false)};
 return <>
  <div className="glass fixed left-3 right-3 z-40 flex items-center gap-3 px-4 py-3"
   style={{bottom:'calc(env(safe-area-inset-bottom) + 148px)',maxWidth:640,margin:'0 auto',borderRadius:20}}>
   <Download size={22} color="var(--accent)"/>
   <div className="flex-1 min-w-0">
    <div className="font-bold text-[15px]">Update available · v{update.version}</div>
    <div className="caption">You have v{APP_VERSION}{update.apkSize?` · ${formatBytes(update.apkSize)}`:''}</div></div>
   <button className="chip on" onClick={()=>setOpen(true)}>Update</button>
   <button aria-label="Dismiss update" className="w-12 h-12 grid place-items-center" onClick={later}><X size={18}/></button>
  </div>
  {open&&<div className="fixed inset-0 z-50" style={{background:'rgba(0,0,0,.45)'}} onClick={()=>setOpen(false)}>
   <div className="sheet glass absolute bottom-0 left-0 right-0 p-5 pb-10" style={{borderRadius:'28px 28px 0 0'}}
    onClick={e=>e.stopPropagation()}>
    <div className="w-10 h-1.5 rounded-full mx-auto mb-4" style={{background:'var(--label-tertiary)'}}/>
    <h3 className="shelf-title mb-1">{update.name}</h3>
    <p className="caption mb-3">v{APP_VERSION} → v{update.version}</p>
    {update.notes&&<p className="meta whitespace-pre-wrap mb-4" style={{maxHeight:200,overflowY:'auto'}}>{update.notes}</p>}
    <UpdateDownload update={update}/>
    <button className="btn-glass glass w-full mt-3" onClick={later}>Later</button>
   </div></div>}
 </>}


function Settings(){const t=useT();const {lang,setLang,accent,setAccent}=useStore();
 const accents=['#0A84FF','#30D158','#FF453A','#BF5AF2','#FF9F0A','#64D2FF'];
 const Row=({label,children}:{label:string;children:React.ReactNode})=>(
  <div className="flex items-center justify-between gap-4 px-4 py-3" style={{minHeight:56,borderBottom:'1px solid var(--separator)'}}>
   <span className="font-semibold text-[17px]">{label}</span><span>{children}</span></div>);
 return <div className="page px-4"><LargeTitle>{t.settings}</LargeTitle>
  <div className="card mt-4 overflow-hidden">
   <Row label="ভাষা / Language"><span className="flex gap-2">
    <button className={`chip ${lang==='bn'?'on':''}`} onClick={()=>setLang('bn')}>বাংলা</button>
    <button className={`chip ${lang==='en'?'on':''}`} onClick={()=>setLang('en')}>English</button></span></Row>
   <Row label="Accent"><span className="flex gap-2">{accents.map(a=>
    <button key={a} aria-label={`Accent ${a}`} className="w-12 h-12 rounded-full grid place-items-center" style={{background:a}} onClick={()=>setAccent(a)}>{accent===a&&<Check color="#fff"/>}</button>)}</span></Row>
   <Row label="Player"><span className="meta">Web (hls.js) · Native Media3 in v2</span></Row>
   <Row label="Subtitles"><span className="meta">বাংলা first</span></Row>
  </div>
  <AdsSettings/>
  <UpdatesSettings/>
  <button className="card w-full px-4 py-4 mt-4 text-left font-semibold" style={{color:'var(--live)'}}
   onClick={async()=>{await Promise.all([db.progress.clear(),db.mylist.clear(),db.favChannels.clear()]);alert('Cache, progress and list cleared. Servers kept.')}}>Clear cache & progress</button>
  <p className="caption mt-6">Chokh v{APP_VERSION} (placeholder name) · Demo catalogue only · Bring your own server · Stores no content.</p>
  <div className="h-28"/></div>}

function More(){const t=useT();
 const Item=({to,icon,label}:{to:string;icon:React.ReactNode;label:string})=>(
  <Link to={to} className="card px-4 py-4 mb-3 flex items-center gap-4 font-semibold text-[17px]">{icon}{label}</Link>);
 return <div className="page px-4"><LargeTitle>{t.more}</LargeTitle><div className="mt-4">
  <Item to="/browse" icon={<Play/>} label={t.browse}/>
  <Item to="/servers" icon={<ServerIcon/>} label={t.servers}/>
  <Item to="/settings" icon={<SettingsIcon/>} label={t.settings}/></div><div className="h-28"/></div>}

function Onboarding(){const {onboarded,setOnboarded}=useStore();if(onboarded)return null;
 return <div className="fixed inset-0 z-[60] grid place-items-end" style={{background:'rgba(0,0,0,.55)'}}>
  <div className="sheet glass w-full p-6 pb-10" style={{borderRadius:'28px 28px 0 0'}}>
   <div className="w-10 h-1.5 rounded-full mx-auto mb-5" style={{background:'var(--label-tertiary)'}}/>
   <h2 className="text-[26px] font-extrabold leading-9">আমার জানালা</h2>
   <p className="meta mt-2 text-[17px] leading-7">লাইভ টিভি প্লেলিস্ট ও স্ট্রিম পোর্টালগুলো আগে থেকেই যোগ করা আছে। চাইলে নিজের সার্ভারও যোগ করতে পারবেন।</p>
   <button className="btn-primary w-full mt-6" onClick={setOnboarded}>শুরু করুন</button>
   <Link to="/servers" onClick={setOnboarded} className="btn-glass glass w-full mt-3 inline-flex justify-center">সার্ভার যোগ করুন</Link>
  </div></div>}

export default function App(){const t=useT();const {accent}=useStore();
 useEffect(()=>{document.documentElement.style.setProperty('--accent',accent)},[accent]);
 useEffect(()=>{initializeAds();seedBundledStreams().catch(()=>{})},[]);
 const tabs=[{to:'/',icon:Home,label:t.home},{to:'/live',icon:Tv,label:t.live},{to:'/search',icon:Search,label:t.search},
  {to:'/mylist',icon:Bookmark,label:t.mylist},{to:'/more',icon:MoreHorizontal,label:t.more}];
 return <div className="mx-auto max-w-[1100px]">
  <Routes>
   <Route path="/" element={<HomePage/>}/><Route path="/browse" element={<Browse/>}/>
   <Route path="/title/:id" element={<TitlePage/>}/><Route path="/play" element={<Player/>}/>
   <Route path="/live" element={<Live/>}/><Route path="/search" element={<SearchPage/>}/>
   <Route path="/mylist" element={<MyList/>}/><Route path="/more" element={<More/>}/>
   <Route path="/servers" element={<Servers/>}/><Route path="/settings" element={<Settings/>}/>
  </Routes>
  <nav aria-label="Main" className="glass fixed left-3 right-3 z-40 flex justify-around px-2 py-1"
   style={{bottom:'calc(env(safe-area-inset-bottom) + 12px)',borderRadius:'var(--r-pill)',maxWidth:640,margin:'0 auto'}}>
   {tabs.map(({to,icon:Icon,label})=><NavLink key={to} to={to} end={to==='/'}
    className="flex flex-col items-center justify-center gap-0.5 px-3 rounded-pill"
    style={({isActive})=>({minHeight:56,minWidth:56,color:isActive?'var(--accent)':'var(--label-secondary)',fontSize:11,fontWeight:600})}>
    {({isActive})=><><Icon size={24} strokeWidth={isActive?2.4:1.8}/>{label}</>}</NavLink>)}
  </nav><AdBanner/><UpdateBanner/><Onboarding/></div>}
