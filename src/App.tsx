import {useEffect,useMemo,useRef,useState} from 'react';
import {Routes,Route,NavLink,Link,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {useLiveQuery} from 'dexie-react-hooks';
import {Home,Tv,Search,Bookmark,MoreHorizontal,Play,Plus,Check,Heart,ChevronLeft,Server as ServerIcon,Settings as SettingsIcon,Trash2,QrCode,PictureInPicture2,Pause,RotateCcw,RotateCw,Maximize,Star,X,Download,RefreshCw,ExternalLink,FolderOpen,HardDrive} from 'lucide-react';
import {TITLES,CHANNELS,CATEGORIES,posterBg,type Title} from './data/demo';
import {db,seedBundledStreams,type Server} from './data/db';
import {ALL_BUNDLED_STREAMS,type StreamKind} from './data/bundledStreams';
import {type M3uChannel} from './data/m3u';
import {useLiveFeed} from './data/liveFeed';
import {useStore,useT} from './app/store';
import {getAdsConfig,setAdsConfig,initializeAds,showBanner,hideBanner,maybeShowInterstitial,showRewarded} from './ads/applovin';
import {APP_VERSION,checkForUpdate,downloadAndInstall,formatBytes,getRepoSlug,setRepoSlug,isRepoConfigured,getDismissedVersion,dismissVersion,type UpdateInfo,type DownloadProgress} from './update/updater';

const hueOf=(s:string)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h;};
const normKey=(kind:string,url:string)=>`${kind}::${url.trim().toLowerCase().replace(/\/+$/,'')}`;
const joinRootUrl=(base:string,root:string)=>`${base.replace(/\/+$/,'')}/${root.replace(/^\/+/,'')}`;
const rootLabel=(root:string)=>{
 const parts=root.replace(/\/+$/,'').split('/').filter(Boolean);
 return parts[parts.length-1]||root;
};

const Poster=({t,wide}:{t:Title;wide?:boolean})=>{
 const lang=useStore(s=>s.lang);
 const label=lang==='bn'?t.bn:t.name;
 return (
  <Link to={`/title/${t.id}`} className="block shrink-0" style={{width:wide?260:128}} aria-label={label}>
   <div className="poster" style={{background:posterBg(t.hue),aspectRatio:wide?'16/9':'2/3'}}>{label}<span className="absolute top-2 left-2 text-[11px] font-bold px-2 py-1 rounded-md" style={{background:'rgba(0,0,0,.55)'}}>DEMO</span></div>
   <div className="mt-2 font-semibold text-[15px] leading-5 line-clamp-2">{label}</div>
   <div className="caption">{t.year} · {t.genre} · ★ {t.rating}</div>
  </Link>);
};

const Shelf=({title,items,wide}:{title:string;items:Title[];wide?:boolean})=>(
 <section className="mt-8"><h2 className="shelf-title px-4 mb-3">{title}</h2>
 <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">{items.map(t=><Poster key={t.id} t={t} wide={wide}/>)}</div></section>);

const ChannelTile=({c,fav,onToggleFav,compact}:{c:M3uChannel;fav:boolean;onToggleFav:()=>void;compact?:boolean})=>{
 const nav=useNavigate();
 const [imgOk,setImgOk]=useState(!!c.logo);
 return (
  <div className={`card p-2.5 relative shrink-0 ${compact?'w-[152px]':''}`}>
   <button className="w-full text-left" style={{minHeight:0}}
    onClick={async()=>{await maybeShowInterstitial();nav(`/play?url=${encodeURIComponent(c.url)}&name=${encodeURIComponent(c.name)}`)}}>
    <div className="rounded-md grid place-items-center overflow-hidden font-bold text-[13px] px-2 text-center" style={{background:posterBg(hueOf(c.name)),aspectRatio:'16/10'}}>
     {c.logo&&imgOk
      ?<img src={c.logo} alt={c.name} className="w-full h-full object-contain p-1.5" loading="lazy" onError={()=>setImgOk(false)}/>
      :<span className="line-clamp-2 leading-tight">{c.name}</span>}
    </div>
    <div className="font-semibold text-[14px] mt-2 leading-5 line-clamp-1">{c.name}</div>
    <div className="caption truncate">{c.group}{c.sourceName&&!compact?` · ${c.sourceName}`:''}</div>
   </button>
   <button aria-label="Favourite" className="absolute top-0.5 right-0.5 w-9 h-9 grid place-items-center"
    onClick={onToggleFav}>
    <Heart size={16} fill={fav?'var(--live)':'none'} color={fav?'var(--live)':'currentColor'}/>
   </button>
  </div>);
};

const FtpCard=({s,compact}:{s:Server;compact?:boolean})=>{
 const badge=s.cat||(s.group==='bundled-ftp'?'Featured':'FTP');
 return (
  <div className={`card p-3.5 flex flex-col gap-2.5 ${compact?'w-[296px] shrink-0':''}`}>
   <div className="flex items-start gap-2.5">
    <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0" style={{background:posterBg(hueOf(s.name))}}>
     <FolderOpen size={17}/>
    </div>
    <div className="flex-1 min-w-0">
     <div className="font-bold text-[15px] leading-5 line-clamp-1">{s.name}</div>
     <div className="caption truncate">{badge} · {s.url.replace(/^https?:\/\//i,'')}</div>
    </div>
    <a href={s.url} target="_blank" rel="noreferrer" aria-label={`Open ${s.name}`}
     className="chip on shrink-0 inline-flex items-center gap-1" style={{minHeight:32,padding:'4px 9px',fontSize:12}}>
     <ExternalLink size={13}/>
    </a>
   </div>
   {s.roots&&s.roots.length>0&&(
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 flex-wrap">
     {(compact?s.roots.slice(0,3):s.roots).map(r=>(
      <a key={r} href={joinRootUrl(s.url,r)} target="_blank" rel="noreferrer"
       className="rounded-pill px-2.5 py-1 text-[12px] font-semibold shrink-0"
       style={{background:'var(--surface-elevated)',border:'1px solid var(--separator)',color:'var(--label-secondary)'}}>
       {rootLabel(r)}
      </a>
     ))}
    </div>
   )}
  </div>);
};

const LargeTitle=({children}:{children:string})=>{
 const [small,setSmall]=useState(false);
 useEffect(()=>{const f=()=>setSmall(scrollY>40);addEventListener('scroll',f,{passive:true});return()=>removeEventListener('scroll',f)},[]);
 return <header className="sticky top-0 z-30 px-4 pt-[env(safe-area-inset-top)]">
  <div className={small?'glass rounded-pill px-5 py-2 mt-2 inline-block font-bold text-[17px]':'pt-4'} style={{transition:'all var(--dur-base) var(--spring)'}}>
   <h1 className={small?'text-[17px] font-bold':'large-title'}>{children}</h1></div></header>};

function useDedupedCatalog(){
 const savedServers=useLiveQuery(()=>db.servers.orderBy('addedAt').reverse().toArray(),[])||[];
 return useMemo(()=>{
  const raw:Server[]=savedServers.length>0
   ?savedServers
   :ALL_BUNDLED_STREAMS.map((s,i)=>({...s,id:-(i+1),addedAt:0,isBundled:true}));
  const seen=new Set<string>();
  const all=raw.filter(s=>{
   const key=normKey(s.kind,s.url);
   if(seen.has(key))return false;
   seen.add(key);
   return true;
  });
  const ftp=all.filter(s=>s.kind==='FTP');
  const featuredFtp=ftp.filter(s=>s.group==='bundled-ftp');
  const livePortals=all.filter(s=>s.kind==='LiveTV');
  const jellyfin=all.filter(s=>s.kind==='Jellyfin'||s.isJellyfin);
  return {all,ftp,featuredFtp,livePortals,jellyfin};
 },[savedServers]);
}

function HomePage(){
 const t=useT();
 const lang=useStore(s=>s.lang);
 const nav=useNavigate();
 const {playlists,allChannels,isLoading,bootstrap}=useLiveFeed();
 const {ftp,featuredFtp,livePortals,jellyfin}=useDedupedCatalog();
 const prog=useLiveQuery(()=>db.progress.orderBy('updatedAt').reverse().toArray(),[])||[];
 const favs=useLiveQuery(()=>db.favChannels.toArray(),[])||[];
 const favSet=useMemo(()=>new Set(favs.map(f=>f.channelId)),[favs]);
 const [showAllPortals,setShowAllPortals]=useState(false);

 const cont=prog.map(p=>TITLES.find(x=>x.id===p.titleId)).filter(Boolean) as Title[];
 const loadedPlaylists=playlists.filter(p=>p.status==='loaded'&&p.channels.length>0);
 const errorPlaylists=playlists.filter(p=>p.status==='error');
 const totalReported=loadedPlaylists.reduce((sum,p)=>sum+Math.max(p.totalFound,p.channels.length),0);
 const primaryPortals=useMemo(()=>livePortals.filter(s=>s.group==='bundled-live'),[livePortals]);
 const shownPortals=showAllPortals?livePortals:livePortals.slice(0,12);

 // Prioritize recognizable FTP/BDIX servers right on Home
 const topHomeFtp=useMemo(()=>{
  const order=['Dhaka Flix','CircleFTP','FTPBD','Discovery','CTGFun','Media'];
  const src=featuredFtp.length>0?featuredFtp:ftp;
  return [...src].sort((a,b)=>{
   const ra=a.roots?.length?0:1;
   const rb=b.roots?.length?0:1;
   if(ra!==rb)return ra-rb;
   const ca=order.indexOf(a.cat||'Media');
   const cb=order.indexOf(b.cat||'Media');
   return (ca===-1?99:ca)-(cb===-1?99:cb);
  }).slice(0,16);
 },[featuredFtp,ftp]);

 const featured=useMemo(()=>{
  const bd=loadedPlaylists.find(p=>p.name.toLowerCase().includes('bangladesh'));
  const pool=bd?.channels||allChannels;
  return pool.find(c=>c.logo)||pool[0]||null;
 },[loadedPlaylists,allChannels]);

 const toggleFav=(id:string)=>favSet.has(id)?db.favChannels.delete(id):db.favChannels.put({channelId:id});

 return <div className="page">
  <LargeTitle>{t.home}</LargeTitle>

  {/* Live Hero Banner */}
  <div className="mx-4 mt-4 rounded-xl overflow-hidden relative" style={{background:posterBg(featured?hueOf(featured.name):210),minHeight:220,maxHeight:320,aspectRatio:'16/9',width:'calc(100% - 2rem)'}}>
   {featured?.logo&&<img src={featured.logo} alt="" aria-hidden="true" className="absolute right-6 top-1/2 -translate-y-1/2 max-h-[65%] max-w-[36%] object-contain opacity-90 pointer-events-none hidden sm:block" onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none'}}/>}
   <div className="absolute inset-0" style={{background:'linear-gradient(180deg,rgba(0,0,0,.20) 0%,rgba(0,0,0,.84) 100%)'}}/>
   <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
    <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-md text-white" style={{background:allChannels.length>0?'var(--live)':'rgba(0,0,0,.55)'}}>
     {allChannels.length>0?`● LIVE · ${loadedPlaylists.length}/${playlists.length} PLAYLISTS`:(isLoading?'● LOADING STREAMS…':'● CHOKH LIVE')}
    </span>
    <button aria-label="Refresh streams" className="glass rounded-full w-10 h-10 grid place-items-center" onClick={()=>bootstrap(true)}>
     <RefreshCw size={16} className={isLoading?'animate-spin':''}/>
    </button>
   </div>
   <div className="absolute bottom-0 left-0 right-0 p-5">
    <div className="text-[24px] font-extrabold leading-7">
     {featured?featured.name:(lang==='bn'?'আপনার চ্যানেল লোড হচ্ছে…':'Loading your channels…')}
    </div>
    <div className="meta mt-1" style={{color:'rgba(255,255,255,.82)'}}>
     {allChannels.length>0
      ?`${allChannels.length} live channels (${totalReported.toLocaleString()} total) · ${ftp.length} FTP · ${livePortals.length} Live TV · ${jellyfin.length} Jellyfin`
      :`Auto-loading ${playlists.length} playlists · ${ftp.length} FTP servers · ${livePortals.length} Live TV portals · ${jellyfin.length} Jellyfin`}
    </div>
    <div className="flex gap-2.5 mt-3 flex-wrap">
     {featured
      ?<button className="btn-primary inline-flex items-center gap-2" onClick={async()=>{await maybeShowInterstitial();nav(`/play?url=${encodeURIComponent(featured.url)}&name=${encodeURIComponent(featured.name)}`)}}>
        <Play size={18}/> {t.play}
       </button>
      :<Link to="/live" className="btn-primary inline-flex items-center gap-2"><Tv size={18}/> {t.live}</Link>}
     <Link to="/ftp" className="btn-glass glass inline-flex items-center gap-2"><HardDrive size={18}/> FTP ({ftp.length})</Link>
     <Link to="/live" className="btn-glass glass inline-flex items-center gap-2"><Tv size={18}/> {t.live}</Link>
    </div>
   </div>
  </div>

  {/* Playlist Status Chips */}
  <section className="mt-5">
   <div className="flex items-center justify-between px-4 mb-2">
    <h2 className="shelf-title">{lang==='bn'?'আপনার প্লেলিস্টসমূহ':'Your Playlists'} ({loadedPlaylists.length}/{playlists.length})</h2>
    <Link to="/servers" className="caption font-semibold" style={{color:'var(--accent)'}}>Manage</Link>
   </div>
   <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 pb-1">
    {playlists.map(p=>(
     <Link key={p.url} to={`/live?playlist=${encodeURIComponent(p.url)}`}
      className={`chip shrink-0 inline-flex items-center gap-2 ${p.status==='loaded'?'on':''}`}
      style={{opacity:p.status==='error'?.62:1}}>
      <span>{p.name}</span>
      <span className="text-[12px] opacity-85">
       {p.status==='loading'?'…':p.status==='loaded'?(p.totalFound>p.channels.length?`${p.channels.length}/${p.totalFound}`:p.channels.length):'offline'}
      </span>
     </Link>
    ))}
   </div>
   {!isLoading&&errorPlaylists.length>0&&<p className="caption px-4 mt-2">
    {errorPlaylists.length} playlist{errorPlaylists.length>1?'s':''} unavailable on this network ({errorPlaylists.map(p=>p.name).join(', ')}). Local ISP links work on their matching network.
   </p>}
  </section>

  {cont.length>0&&<Shelf title={t.continue} items={cont} wide/>}

  {/* Default FTP & BDIX Media Servers Shelf right on Home */}
  {ftp.length>0&&(
   <section className="mt-7">
    <div className="flex items-center justify-between px-4 mb-2.5">
     <div className="min-w-0">
      <h2 className="shelf-title">{lang==='bn'?'FTP ও BDIX মিডিয়া সার্ভার':'FTP & BDIX Media Servers'} ({ftp.length})</h2>
      <p className="caption">Dhaka Flix, CircleFTP, FTPBD, DiscoveryFTP, CTGFun & more (BDIX/ISP network required for most)</p>
     </div>
     <Link to="/ftp" className="chip shrink-0" style={{minHeight:36,padding:'4px 12px',fontSize:13}}>See all</Link>
    </div>
    <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">
     {topHomeFtp.map(s=><FtpCard key={normKey(s.kind,s.url)} s={s} compact/>)}
    </div>
   </section>
  )}

  {/* Auto-loaded Real Channel Shelves (one per loaded playlist) */}
  {loadedPlaylists.map(p=>(
   <section key={p.url} className="mt-7">
    <div className="flex items-center justify-between px-4 mb-2.5">
     <div className="min-w-0">
      <h2 className="shelf-title truncate">{p.name}</h2>
      <p className="caption">{p.totalFound>p.channels.length?`Showing first 20 of ${p.totalFound.toLocaleString()} channels`:`${p.channels.length} channels loaded`}</p>
     </div>
     <Link to={`/live?playlist=${encodeURIComponent(p.url)}`} className="chip shrink-0" style={{minHeight:36,padding:'4px 12px',fontSize:13}}>See all</Link>
    </div>
    <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">
     {p.channels.slice(0,20).map(c=>(
      <ChannelTile key={c.id+p.url} c={c} fav={favSet.has(c.id)} onToggleFav={()=>toggleFav(c.id)} compact/>
     ))}
    </div>
   </section>
  ))}

  {isLoading&&loadedPlaylists.length===0&&(
   <div className="px-4 mt-6">
    <div className="card p-5 text-center">
     <RefreshCw size={24} className="mx-auto mb-2 animate-spin" style={{color:'var(--accent)'}}/>
     <p className="font-semibold">Loading your playlists automatically…</p>
     <p className="caption mt-1">Channels appear here as soon as each playlist responds.</p>
    </div>
   </div>
  )}

  {/* Jellyfin / Emby Media Servers */}
  {jellyfin.length>0&&(
   <section className="mt-8 px-4">
    <h2 className="shelf-title mb-3">Jellyfin & Emby Servers ({jellyfin.length})</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
     {jellyfin.map(s=>(
      <a key={s.id||s.url} href={s.url} target="_blank" rel="noreferrer" className="card px-4 py-3.5 flex items-center gap-3">
       <div className="w-10 h-10 rounded-lg grid place-items-center shrink-0 font-bold" style={{background:posterBg(hueOf(s.name))}}>JF</div>
       <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{s.name}</div>
        <div className="caption truncate">{s.url}</div>
       </div>
       <ExternalLink size={18}/>
      </a>
     ))}
    </div>
   </section>
  )}

  {/* Bundled & Known Live TV Portals */}
  {livePortals.length>0&&(
   <section className="mt-8 px-4">
    <div className="flex items-center justify-between mb-3">
     <h2 className="shelf-title">Live TV & Stream Portals ({livePortals.length})</h2>
     <button className="caption font-semibold" style={{color:'var(--accent)',minHeight:32}} onClick={()=>setShowAllPortals(v=>!v)}>
      {showAllPortals?'Show less':`Show all (${livePortals.length})`}
     </button>
    </div>
    {!showAllPortals&&primaryPortals.length>0&&(
     <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-2">
      {primaryPortals.map(p=>(
       <a key={p.id||p.url} href={p.url} target="_blank" rel="noreferrer" className="chip shrink-0 inline-flex items-center gap-1.5">
        <span>{p.name}</span><ExternalLink size={13}/>
       </a>
      ))}
     </div>
    )}
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
     {shownPortals.map(p=>(
      <a key={p.id||p.url} href={p.url} target="_blank" rel="noreferrer" className="card px-3 py-3 flex items-center gap-2 min-w-0">
       <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{background:'var(--warning)'}}/>
       <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13px] truncate">{p.name}</div>
        <div className="caption truncate">{p.url.replace(/^https?:\/\//i,'')}</div>
       </div>
       <ExternalLink size={14} className="shrink-0 opacity-70"/>
      </a>
     ))}
    </div>
    {!showAllPortals&&livePortals.length>12&&(
     <button className="btn-glass glass w-full mt-3" onClick={()=>setShowAllPortals(true)}>
      Show all {livePortals.length} Live TV portals
     </button>
    )}
   </section>
  )}

  {/* Demo Catalogue tucked neatly at the bottom */}
  <div className="mt-10 pt-2" style={{borderTop:'1px solid var(--separator)'}}>
   <p className="caption px-4 mt-4 uppercase tracking-wider font-bold">Demo Catalogue</p>
   <Shelf title={t.trending} items={TITLES.slice(0,8)}/>
  </div>
  <div className="h-28"/>
 </div>;
}

function FtpPage(){
 const {ftp}=useDedupedCatalog();
 const [cat,setCat]=useState('All');
 const [q,setQ]=useState('');
 const cats=['All','Featured','Dhaka Flix','CircleFTP','FTPBD','Discovery','CTGFun','Media'];
 const shown=useMemo(()=>{
  const ql=q.trim().toLowerCase();
  return ftp.filter(s=>{
   const matchCat=cat==='All'||(cat==='Featured'?s.group==='bundled-ftp':(s.cat||'Media')===cat);
   if(!matchCat)return false;
   if(!ql)return true;
   const hay=`${s.name} ${s.url} ${s.cat||''} ${(s.roots||[]).join(' ')}`.toLowerCase();
   return hay.includes(ql);
  });
 },[ftp,cat,q]);
 return <div className="page px-4">
  <div className="flex items-center justify-between">
   <LargeTitle>FTP Servers</LargeTitle>
   <Link to="/servers?kind=FTP" className="chip shrink-0 mt-4" style={{minHeight:38,padding:'4px 12px',fontSize:13}}>Manage</Link>
  </div>
  <p className="meta mt-2">{ftp.length} default FTP & BDIX media servers included (with direct folder shortcuts). Most BDIX servers only open on a matching ISP network.</p>
  <div className="mt-4"><input className="input" placeholder="Search CircleFTP, Dhaka Flix, FTPBD, Hindi, Games…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search FTP servers"/></div>
  <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
   {cats.map(c=><button key={c} className={`chip shrink-0 ${cat===c?'on':''}`} onClick={()=>setCat(c)}>{c}</button>)}
  </div>
  <p className="caption mt-3">Showing {shown.length} of {ftp.length} FTP servers.</p>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
   {shown.map(s=><FtpCard key={normKey(s.kind,s.url)} s={s}/>)}
  </div>
  {shown.length===0&&<p className="meta mt-6">No FTP servers match your search.</p>}
  <div className="h-28"/>
 </div>;
}

function Browse(){
 const t=useT();
 const lang=useStore(s=>s.lang);
 const [kind,setKind]=useState<'all'|'movie'|'series'>('all');
 const items=TITLES.filter(x=>kind==='all'||x.type===kind);
 return <div className="page"><LargeTitle>{t.browse}</LargeTitle>
 <div className="flex gap-2 px-4 mt-3 overflow-x-auto no-scrollbar">
  {(['all','movie','series'] as const).map(k=><button key={k} className={`chip ${kind===k?'on':''}`} onClick={()=>setKind(k)}>{k==='all'?(lang==='bn'?'সব':'All'):k==='movie'?t.movies:t.series}</button>)}</div>
 <div className="grid gap-3 px-4 mt-5" style={{gridTemplateColumns:'repeat(auto-fill,minmax(128px,1fr))'}}>
  {items.map(x=><div key={x.id} className="[&>a]:!w-full"><Poster t={x}/></div>)}</div><div className="h-28"/></div>;
}

function TitlePage(){
 const {id}=useParams();
 const t=useT();
 const lang=useStore(s=>s.lang);
 const nav=useNavigate();
 const item=TITLES.find(x=>x.id===id)||TITLES[0];
 const displayTitle=lang==='bn'?item.bn:item.name;
 const secondaryTitle=lang==='bn'?item.name:item.bn;
 const inList=useLiveQuery(()=>db.mylist.get(item.id),[item.id]);
 const [srcIdx,setSrcIdx]=useState(0);const [sheet,setSheet]=useState(false);
 return <div className="page">
  <div className="relative" style={{background:posterBg(item.hue),aspectRatio:'16/10'}}>
   <button aria-label="Back" onClick={()=>nav(-1)} className="glass absolute top-4 left-4 rounded-full w-12 h-12 grid place-items-center"><ChevronLeft/></button>
   <div className="absolute inset-0" style={{background:'linear-gradient(transparent 40%,var(--bg))'}}/></div>
  <div className="px-4 -mt-10 relative"><h1 className="text-[26px] font-extrabold leading-8">{displayTitle}</h1>
   <div className="meta mt-1">{secondaryTitle} · {item.year} · {item.runtime} · {item.genre}</div>
   <div className="flex items-center gap-1 mt-1 font-semibold"><Star size={16} fill="var(--warning)" color="var(--warning)"/> {item.rating}</div>
   <div className="flex gap-3 mt-4">
    <button className="btn-primary flex-1 inline-flex justify-center items-center gap-2" onClick={()=>setSheet(true)}><Play size={20}/> {t.play}</button>
    <button className="btn-glass glass inline-flex items-center gap-2" aria-label={t.addList}
     onClick={async()=>inList?db.mylist.delete(item.id):db.mylist.put({titleId:item.id,addedAt:Date.now()})}>
     {inList?<Check size={20}/>:<Plus size={20}/>} {inList?t.inList:t.addList}</button></div>
   <p className="mt-5 text-[17px] leading-7" style={{color:'var(--label-secondary)'}}>
    {lang==='bn'
     ?'ডেমো বিবরণ। এই টাইটেলটি ডেমো ক্যাটালগের। নিজের সার্ভার যোগ করলে আপনার কনটেন্ট এখানে আসবে।'
     :'Demo synopsis. This title is part of the demo catalogue. Add your own server to stream your own media here.'}
   </p>
   {item.episodes&&<><h2 className="shelf-title mt-7 mb-2">{t.episodes}</h2>
    {item.episodes.map((e)=><button key={e} className="card w-full text-left px-4 py-4 mb-2 flex justify-between items-center" onClick={()=>setSheet(true)}><span className="font-semibold">{e}</span><Play size={18}/></button>)}</>}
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
 </div>;
}

function Player(){
 const [sp]=useSearchParams();
 const lang=useStore(s=>s.lang);
 const nav=useNavigate();
 const titleId=sp.get('title')||'t1';
 const item=TITLES.find(x=>x.id===titleId);
 const initialUrl=sp.get('url')||'';
 const displayName=sp.get('name')||(item?(lang==='bn'?item.bn:item.name):'Player');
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
    <Play size={44} className="mx-auto mb-2"/><p className="meta">{lang==='bn'?'নিজের সার্ভারের স্ট্রিম URL নিচে দিন।':'Demo title — paste your own stream URL below to play.'}</p></div></div>}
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
  <div className="h-28"/></div>;
}

function Live(){
 const t=useT();
 const lang=useStore(s=>s.lang);
 const [sp]=useSearchParams();
 const {playlists,allChannels,isLoading,bootstrap,refreshOne}=useLiveFeed();
 const {livePortals,jellyfin}=useDedupedCatalog();
 const portals=useMemo(()=>[...jellyfin,...livePortals],[jellyfin,livePortals]);
 const urlPlaylist=sp.get('playlist')||'';
 const [activePlaylist,setActivePlaylist]=useState(urlPlaylist||'__ALL__');
 const [cat,setCat]=useState('All');const [q,setQ]=useState('');
 const [showPortals,setShowPortals]=useState(false);
 const favs=useLiveQuery(()=>db.favChannels.toArray(),[])||[];
 const favSet=useMemo(()=>new Set(favs.map(f=>f.channelId)),[favs]);

 useEffect(()=>{
  if(urlPlaylist){setActivePlaylist(urlPlaylist);setCat('All');}
 },[urlPlaylist]);

 const selectedPlaylistObj=activePlaylist==='__ALL__'?null:playlists.find(p=>p.url===activePlaylist)||null;
 const sourceChannels=useMemo(()=>{
  if(activePlaylist==='__ALL__')return allChannels;
  return selectedPlaylistObj?.channels||[];
 },[activePlaylist,allChannels,selectedPlaylistObj]);

 const realMode=sourceChannels.length>0;
 const dynCategories=useMemo(()=>{
  if(!realMode)return CATEGORIES;
  const g=Array.from(new Set(sourceChannels.map(c=>c.group))).filter(Boolean).slice(0,20);
  return ['All',...g];
 },[realMode,sourceChannels]);
 const filteredReal=useMemo(()=>{
  const ql=q.toLowerCase();
  return sourceChannels.filter(c=>(cat==='All'||c.group===cat)&&(c.name+' '+c.group+' '+(c.sourceName||'')).toLowerCase().includes(ql));
 },[sourceChannels,cat,q]);
 const shownReal=filteredReal.slice(0,150);
 const demoItems=CHANNELS.filter(c=>(cat==='All'||c.category===cat)&&(c.name+c.bn).toLowerCase().includes(q.toLowerCase()));
 const filteredPortals=useMemo(()=>{
  const ql=q.toLowerCase();
  return portals.filter(p=>(p.name+' '+p.url).toLowerCase().includes(ql));
 },[portals,q]);
 const toggleFav=(id:string)=>favSet.has(id)?db.favChannels.delete(id):db.favChannels.put({channelId:id});

 return <div className="page">
  <div className="flex items-center justify-between pr-4">
   <LargeTitle>{t.live}</LargeTitle>
   <button aria-label="Refresh playlists" className="glass rounded-full w-11 h-11 grid place-items-center mt-4 shrink-0"
    onClick={()=>selectedPlaylistObj?refreshOne(selectedPlaylistObj.url,selectedPlaylistObj.name):bootstrap(true)}>
    <RefreshCw size={18} className={isLoading?'animate-spin':''}/>
   </button>
  </div>

  <h2 className="shelf-title px-4 mt-4 mb-2">Playlists ({playlists.filter(p=>p.status==='loaded').length}/{playlists.length})</h2>
  <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar pb-1">
   <button className={`chip shrink-0 ${activePlaylist==='__ALL__'?'on':''}`}
    onClick={()=>{setActivePlaylist('__ALL__');setCat('All');}}>
    All Channels ({allChannels.length})
   </button>
   {playlists.map(p=>(
    <button key={p.url} className={`chip shrink-0 ${activePlaylist===p.url?'on':''}`}
     style={{opacity:p.status==='error'?.62:1}}
     onClick={()=>{setActivePlaylist(p.url);setCat('All');}}>
     {p.name} ({p.status==='loading'?'…':p.status==='loaded'?p.channels.length:'offline'})
    </button>
   ))}
  </div>

  {selectedPlaylistObj?.status==='loading'&&<p className="meta px-4 mt-3">Loading channels from {selectedPlaylistObj.name}…</p>}
  {selectedPlaylistObj?.status==='error'&&<p className="mt-3 px-4 font-semibold" style={{color:'var(--live)'}}>
   Could not load {selectedPlaylistObj.name}: {selectedPlaylistObj.error||'Unavailable'}
  </p>}
  {activePlaylist==='__ALL__'&&isLoading&&<p className="meta px-4 mt-3">Auto-loading playlists in the background…</p>}

  <div className="px-4 mt-4"><input className="input" placeholder={t.searchPh} value={q} onChange={e=>setQ(e.target.value)} aria-label={t.search}/></div>
  <div className="flex gap-2 px-4 mt-3 overflow-x-auto no-scrollbar">{dynCategories.map(c=><button key={c} className={`chip shrink-0 ${cat===c?'on':''}`} onClick={()=>setCat(c)}>{c}</button>)}</div>

  {realMode?<>
   <p className="caption px-4 mt-3">{filteredReal.length} channels{filteredReal.length>150?' (showing first 150, search to narrow)':''}.</p>
   <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-4 mt-3">
    {shownReal.map(c=>(
     <ChannelTile key={c.id+(c.sourceUrl||'')} c={c} fav={favSet.has(c.id)} onToggleFav={()=>toggleFav(c.id)}/>
    ))}
   </div>
   {filteredReal.length===0&&<p className="meta px-4 mt-6">No channels match your search.</p>}
  </>:<div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-4 mt-5">
   {demoItems.map(c=><div key={c.id} className="card p-3 relative">
    <div className="rounded-md grid place-items-center font-extrabold text-[16px]" style={{background:posterBg(c.hue),aspectRatio:'16/10'}}>{lang==='bn'?c.bn.slice(0,8):c.name}</div>
    <div className="font-semibold text-[14px] mt-2 leading-5">{lang==='bn'?c.bn:c.name}</div><div className="caption">{c.category} · Demo</div>
   </div>)}
  </div>}

  <div className="px-4 mt-8">
   <button className="card w-full px-4 py-4 flex items-center justify-between font-semibold"
    onClick={()=>setShowPortals(v=>!v)}>
    <span>Live TV & Jellyfin Portals ({filteredPortals.length})</span>
    <span className="caption">{showPortals?'Hide':'Show'}</span>
   </button>
   {showPortals&&<div className="mt-3 flex flex-col gap-2">
    {filteredPortals.map(p=><a key={normKey(p.kind,p.url)} href={p.url} target="_blank" rel="noreferrer" className="card px-4 py-3 flex items-center gap-3">
     <div className="flex-1 min-w-0"><div className="font-semibold truncate">{p.name}</div><div className="caption truncate">{p.kind} · {p.url}</div></div>
     <ExternalLink size={18}/>
    </a>)}
   </div>}
  </div>
  <div className="h-28"/></div>;
}

function SearchPage(){
 const t=useT();
 const lang=useStore(s=>s.lang);
 const {allChannels}=useLiveFeed();
 const {all:savedServers}=useDedupedCatalog();
 const favs=useLiveQuery(()=>db.favChannels.toArray(),[])||[];
 const favSet=useMemo(()=>new Set(favs.map(f=>f.channelId)),[favs]);
 const [q,setQ]=useState('');
 const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF ]/g,'');
 const liveMatches=useMemo(()=>{
  if(!q.trim())return [];
  const nq=norm(q);
  return allChannels.filter(c=>norm(c.name+' '+c.group+' '+(c.sourceName||'')).includes(nq)).slice(0,60);
 },[q,allChannels]);
 const serverMatches=useMemo(()=>{
  if(!q.trim())return [];
  const nq=norm(q);
  return savedServers.filter(s=>norm(`${s.name} ${s.url} ${s.kind} ${s.cat||''} ${(s.roots||[]).join(' ')}`).includes(nq)).slice(0,40);
 },[q,savedServers]);
 const titles=useMemo(()=>q?TITLES.filter(x=>norm(x.name+x.bn+x.genre).includes(norm(q))):[],[q]);
 const chips=lang==='bn'?['CircleFTP','Dhaka Flix','News','Sports','বাংলা']:['CircleFTP','Dhaka Flix','FTPBD','News','Sports','Bangla'];
 const toggleFav=(id:string)=>favSet.has(id)?db.favChannels.delete(id):db.favChannels.put({channelId:id});

 return <div className="page"><LargeTitle>{t.search}</LargeTitle>
  <div className="px-4 mt-3"><input autoFocus className="input" placeholder={t.searchPh} value={q} onChange={e=>setQ(e.target.value)} aria-label={t.search}/></div>
  {!q&&<>
   <div className="flex gap-2 px-4 mt-4 flex-wrap">{chips.map(c=><button key={c} className="chip" onClick={()=>setQ(c)}>{c}</button>)}</div>
   {allChannels.length>0&&<section className="mt-6">
    <h2 className="shelf-title px-4 mb-3">Popular Live Channels</h2>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-4">
     {allChannels.slice(0,12).map(c=><ChannelTile key={c.id+(c.sourceUrl||'')} c={c} fav={favSet.has(c.id)} onToggleFav={()=>toggleFav(c.id)}/>)}
    </div>
   </section>}
   <Shelf title={t.trending} items={TITLES.slice(2,9)}/>
  </>}
  {q&&<>
   {serverMatches.length>0&&<section className="mt-6 px-4">
    <h2 className="shelf-title mb-2">FTP, Servers & Portals ({serverMatches.length})</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
     {serverMatches.map(p=>p.kind==='M3U'
      ?<Link key={normKey(p.kind,p.url)} to={`/live?playlist=${encodeURIComponent(p.url)}`} className="card px-4 py-3 flex justify-between items-center"><span className="font-semibold truncate">{p.name}</span><span className="caption shrink-0 ml-2">{p.kind}</span></Link>
      :p.kind==='FTP'
       ?<FtpCard key={normKey(p.kind,p.url)} s={p}/>
       :<a key={normKey(p.kind,p.url)} href={p.url} target="_blank" rel="noreferrer" className="card px-4 py-3 flex justify-between items-center"><span className="font-semibold truncate">{p.name}</span><ExternalLink size={16} className="shrink-0 ml-2"/></a>)}
    </div>
   </section>}
   {liveMatches.length>0&&<section className="mt-6">
    <h2 className="shelf-title px-4 mb-3">{t.live} ({liveMatches.length})</h2>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-4">
     {liveMatches.map(c=><ChannelTile key={c.id+(c.sourceUrl||'')} c={c} fav={favSet.has(c.id)} onToggleFav={()=>toggleFav(c.id)}/>)}
    </div>
   </section>}
   {titles.length>0&&<>
    <h2 className="shelf-title px-4 mt-6 mb-3">Demo {t.movies} / {t.series} ({titles.length})</h2>
    <div className="grid gap-3 px-4" style={{gridTemplateColumns:'repeat(auto-fill,minmax(128px,1fr))'}}>{titles.map(x=><div key={x.id} className="[&>a]:!w-full"><Poster t={x}/></div>)}</div>
   </>}
   {liveMatches.length+serverMatches.length+titles.length===0&&<p className="meta px-4 mt-6">{lang==='bn'?'কিছু পাওয়া যায়নি। অন্য বানানে চেষ্টা করুন।':'No results found. Try a different spelling.'}</p>}
  </>}
  <div className="h-28"/></div>;
}

function MyList(){
 const t=useT();
 const lang=useStore(s=>s.lang);
 const items=useLiveQuery(()=>db.mylist.orderBy('addedAt').reverse().toArray(),[])||[];
 const titles=items.map(i=>TITLES.find(x=>x.id===i.titleId)).filter(Boolean) as Title[];
 return <div className="page"><LargeTitle>{t.mylist}</LargeTitle>
  {titles.length===0?<div className="px-4 mt-10 text-center"><Bookmark size={44} className="mx-auto mb-3"/>
   <p className="meta">{lang==='bn'?`তালিকা খালি। টাইটেল পেজ থেকে “${t.addList}” চাপুন।`:`Your list is empty. Tap "${t.addList}" on any title.`}</p>
   <Link to="/browse" className="btn-primary inline-flex mt-4">{t.browse}</Link></div>
  :<div className="grid gap-3 px-4 mt-5" style={{gridTemplateColumns:'repeat(auto-fill,minmax(128px,1fr))'}}>
   {titles.map(x=><div key={x.id} className="relative [&>a]:!w-full"><Poster t={x}/>
    <button aria-label="Remove" className="glass absolute top-2 right-2 w-12 h-12 rounded-full grid place-items-center" onClick={()=>db.mylist.delete(x.id)}><X size={18}/></button></div>)}</div>}
  <div className="h-28"/></div>;
}

function Servers(){
 const t=useT();
 const [sp]=useSearchParams();
 const {bootstrap,refreshOne}=useLiveFeed();
 const {all:servers}=useDedupedCatalog();
 const initialFilter=(sp.get('kind') as 'All'|StreamKind)||'All';
 const [name,setName]=useState('');const [url,setUrl]=useState('');const [kind,setKind]=useState<StreamKind>('M3U');
 const [filter,setFilter]=useState<'All'|StreamKind>(initialFilter);const [q,setQ]=useState('');const [msg,setMsg]=useState('');
 useEffect(()=>{
  const k=sp.get('kind') as 'All'|StreamKind|null;
  if(k)setFilter(k);
 },[sp]);
 const shown=useMemo(()=>{
  const ql=q.toLowerCase();
  return servers.filter(s=>(filter==='All'||s.kind===filter)&&(s.name+' '+s.url+' '+(s.cat||'')).toLowerCase().includes(ql));
 },[servers,filter,q]);
 return <div className="page px-4"><LargeTitle>{t.servers}</LargeTitle>
  <p className="meta mt-2">Bundled IPTV playlists, FTP / BDIX media servers, Live TV portals, and Jellyfin servers are pre-loaded ({servers.length} saved). Add your own servers below — everything stays on this device.</p>
  <div className="card p-4 mt-4">
   <label className="font-semibold">Name</label><input className="input mt-1 mb-3" value={name} onChange={e=>setName(e.target.value)} placeholder="My ISP Server"/>
   <label className="font-semibold">URL / Address</label><input className="input mt-1 mb-3" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…/playlist.m3u8"/>
   <div className="flex gap-2 mb-4 flex-wrap">{(['M3U','FTP','LiveTV','Jellyfin'] as const).map(k=><button key={k} className={`chip ${kind===k?'on':''}`} onClick={()=>setKind(k)}>{k}</button>)}</div>
   <button className="btn-primary w-full" disabled={!url.trim()} style={{opacity:url.trim()?1:.45}}
    onClick={async()=>{
     const cleanUrl=url.trim();
     const label=name.trim()||cleanUrl;
     await db.servers.add({name:label,url:cleanUrl,kind,group:'user',isBundled:false,addedAt:Date.now()});
     setName('');setUrl('');
     if(kind==='M3U'){refreshOne(cleanUrl,label);setMsg('Server added and loading now on Home & Live TV.');}
     else{setMsg('Server added.');}
    }}>Add Server</button>
   <div className="flex gap-2 mt-3">
    <button className="btn-glass glass flex-1 inline-flex justify-center items-center gap-2" onClick={()=>alert('QR scan: native plugin placeholder in v1. Paste the address above for now.')}><QrCode size={18}/> Scan QR</button>
    <button className="btn-glass glass flex-1 inline-flex justify-center items-center gap-2" onClick={async()=>{const n=await seedBundledStreams(true);await bootstrap(true);setMsg(n>0?`Added ${n} missing default links and refreshed.`:'All default links are already in your list. Refreshed.')}}><RefreshCw size={18}/> Restore defaults</button>
   </div>
   {msg&&<p className="caption mt-2">{msg}</p>}
  </div>
  <div className="mt-4"><input className="input" placeholder="Search saved links…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search saved links"/></div>
  <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
   {(['All','M3U','FTP','LiveTV','Jellyfin'] as const).map(k=><button key={k} className={`chip shrink-0 ${filter===k?'on':''}`} onClick={()=>setFilter(k)}>{k}</button>)}
  </div>
  <p className="caption mt-3">Showing {shown.length} of {servers.length} links. Local ISP/BDIX IPs only work on matching networks.</p>
  {shown.map(s=><div key={normKey(s.kind,s.url)} className="card px-4 py-4 mt-3 flex items-center gap-3">
   <span className="w-3 h-3 rounded-full shrink-0" style={{background:s.kind==='M3U'?'var(--accent)':s.kind==='FTP'?'var(--success)':'var(--warning)'}}/>
   <div className="flex-1 min-w-0"><div className="font-bold truncate">{s.name}</div><div className="caption truncate">{s.kind}{s.cat?` · ${s.cat}`:''} · {s.url}</div></div>
   {s.kind==='M3U'
    ?<Link className="chip on shrink-0" to={`/live?playlist=${encodeURIComponent(s.url)}`}>Open</Link>
    :<a className="chip shrink-0 inline-flex items-center gap-1" href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open</a>}
   <button aria-label="Delete server" className="w-10 shrink-0 grid place-items-center" onClick={()=>s.id&&s.id>0&&db.servers.delete(s.id)}><Trash2 size={18}/></button></div>)}
  <div className="h-28"/></div>;
}

function AdBanner(){const adsEnabled=useStore(s=>s.adsEnabled);
 useEffect(()=>{if(adsEnabled)showBanner();else hideBanner()},[adsEnabled]);
 if(!adsEnabled)return null;
 const cfg=getAdsConfig();
 return <div aria-label="Advertisement" className="fixed left-3 right-3 z-30 grid place-items-center text-center"
  style={{bottom:'calc(env(safe-area-inset-bottom) + 84px)',height:50,maxWidth:640,margin:'0 auto',borderRadius:12,
   background:'var(--surface-elevated)',border:'1px dashed var(--separator)',color:'var(--label-secondary)',fontSize:13,fontWeight:600}}>
  {cfg.bannerUnitId?'Ad · AppLovin MAX':'Ad placeholder · AppLovin MAX test mode — add SDK key in Settings > Ads'}
 </div>}

function AdsSettings(){const {adsEnabled,setAdsEnabled,lang}=useStore();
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
    onClick={async()=>{const ok=await showRewarded();if(ok)alert(lang==='bn'?'ধন্যবাদ! Chokh-কে সাপোর্ট করার জন্য।':'Thanks for supporting Chokh.')}}>Watch ad to support</button>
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
   const r=await checkForUpdate();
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
   <Row label="Language"><span className="flex gap-2">
    <button className={`chip ${lang==='bn'?'on':''}`} onClick={()=>setLang('bn')}>Bangla</button>
    <button className={`chip ${lang==='en'?'on':''}`} onClick={()=>setLang('en')}>English</button></span></Row>
   <Row label="Accent"><span className="flex gap-2">{accents.map(a=>
    <button key={a} aria-label={`Accent ${a}`} className="w-12 h-12 rounded-full grid place-items-center" style={{background:a}} onClick={()=>setAccent(a)}>{accent===a&&<Check color="#fff"/>}</button>)}</span></Row>
   <Row label="Player"><span className="meta">Web (hls.js) · Native Media3 in v2</span></Row>
   <Row label="Subtitles"><span className="meta">{lang==='bn'?'বাংলা first':'English first'}</span></Row>
  </div>
  <AdsSettings/>
  <UpdatesSettings/>
  <button className="card w-full px-4 py-4 mt-4 text-left font-semibold" style={{color:'var(--live)'}}
   onClick={async()=>{await Promise.all([db.progress.clear(),db.mylist.clear(),db.favChannels.clear()]);alert('Cache, progress and list cleared. Servers kept.')}}>Clear cache & progress</button>
  <p className="caption mt-6">Chokh v{APP_VERSION} · Auto-loads bundled IPTV playlists, FTP/BDIX servers & portals · Bring your own server.</p>
  <div className="h-28"/></div>}

function More(){const t=useT();
 const Item=({to,icon,label}:{to:string;icon:React.ReactNode;label:string})=>(
  <Link to={to} className="card px-4 py-4 mb-3 flex items-center gap-4 font-semibold text-[17px]">{icon}{label}</Link>);
 return <div className="page px-4"><LargeTitle>{t.more}</LargeTitle><div className="mt-4">
  <Item to="/mylist" icon={<Bookmark/>} label={t.mylist}/>
  <Item to="/browse" icon={<Play/>} label={t.browse}/>
  <Item to="/servers" icon={<ServerIcon/>} label={t.servers}/>
  <Item to="/settings" icon={<SettingsIcon/>} label={t.settings}/></div><div className="h-28"/></div>}

function Onboarding(){
 const {onboarded,setOnboarded,lang}=useStore();
 if(onboarded)return null;
 return <div className="fixed inset-0 z-[60] grid place-items-end" style={{background:'rgba(0,0,0,.55)'}}>
  <div className="sheet glass w-full p-6 pb-10" style={{borderRadius:'28px 28px 0 0'}}>
   <div className="w-10 h-1.5 rounded-full mx-auto mb-5" style={{background:'var(--label-tertiary)'}}/>
   <h2 className="text-[26px] font-extrabold leading-9">Chokh</h2>
   <p className="meta mt-2 text-[17px] leading-7">
    {lang==='bn'
     ?'আপনার সব লাইভ টিভি প্লেলিস্ট, FTP ও BDIX সার্ভার অটো-লোড হচ্ছে। চাইলে নিজের সার্ভারও যোগ করতে পারবেন।'
     :'Your live TV playlists, FTP & BDIX servers, and stream portals auto-load right on Home. You can add your own server anytime.'}
   </p>
   <button className="btn-primary w-full mt-6" onClick={setOnboarded}>{lang==='bn'?'শুরু করুন':'Get Started'}</button>
   <Link to="/servers" onClick={setOnboarded} className="btn-glass glass w-full mt-3 inline-flex justify-center">{lang==='bn'?'সার্ভার যোগ করুন':'Add Server'}</Link>
  </div></div>;
}

export default function App(){
 const t=useT();
 const {accent}=useStore();
 const bootstrap=useLiveFeed(s=>s.bootstrap);
 useEffect(()=>{document.documentElement.style.setProperty('--accent',accent)},[accent]);
 useEffect(()=>{
  initializeAds();
  seedBundledStreams().catch(()=>{}).finally(()=>bootstrap());
 },[bootstrap]);
 const tabs=[
  {to:'/',icon:Home,label:t.home},
  {to:'/live',icon:Tv,label:t.live},
  {to:'/ftp',icon:HardDrive,label:t.ftp},
  {to:'/search',icon:Search,label:t.search},
  {to:'/more',icon:MoreHorizontal,label:t.more},
 ];
 return <div className="mx-auto max-w-[1100px]">
  <Routes>
   <Route path="/" element={<HomePage/>}/><Route path="/browse" element={<Browse/>}/>
   <Route path="/title/:id" element={<TitlePage/>}/><Route path="/play" element={<Player/>}/>
   <Route path="/live" element={<Live/>}/><Route path="/ftp" element={<FtpPage/>}/>
   <Route path="/search" element={<SearchPage/>}/>
   <Route path="/mylist" element={<MyList/>}/><Route path="/more" element={<More/>}/>
   <Route path="/servers" element={<Servers/>}/><Route path="/settings" element={<Settings/>}/>
  </Routes>
  <nav aria-label="Main" className="glass fixed left-3 right-3 z-40 flex justify-around px-2 py-1"
   style={{bottom:'calc(env(safe-area-inset-bottom) + 12px)',borderRadius:'var(--r-pill)',maxWidth:640,margin:'0 auto'}}>
   {tabs.map(({to,icon:Icon,label})=><NavLink key={to} to={to} end={to==='/'}
    className="flex flex-col items-center justify-center gap-0.5 px-3 rounded-pill"
    style={({isActive})=>({minHeight:56,minWidth:56,color:isActive?'var(--accent)':'var(--label-secondary)',fontSize:11,fontWeight:600})}>
    {({isActive})=><><Icon size={24} strokeWidth={isActive?2.4:1.8}/>{label}</>}</NavLink>)}
  </nav><AdBanner/><UpdateBanner/><Onboarding/></div>;
}
