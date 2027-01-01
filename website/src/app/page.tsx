"use client";
import { useState, useEffect, useMemo } from "react";
import { supabase } from '../lib/supabase';

type Item = { id:number; title:string; type:"movie"|"series"|"music"; musicKind?:"video"|"mp3"; year:string; rating:string; quality:string; genre:string; region:string; url:string; name:string; cover:string; date:string; };

const DEMO: Item[] = [
  { id:1, title:"My Movie 1", type:"movie", year:"2026", rating:"6.7", quality:"HD", genre:"Action", region:"", url:"", name:"", cover:"", date:"Dec 31, 2026" },
  { id:2, title:"My Movie 2", type:"movie", year:"2026", rating:"5.7", quality:"HD", genre:"Drama", region:"", url:"", name:"", cover:"", date:"Dec 30, 2026" },
  { id:3, title:"My Series 1 - S01", type:"series", year:"2026", rating:"8.8", quality:"HD", genre:"Drama", region:"", url:"", name:"", cover:"", date:"Dec 31, 2026" },
  { id:4, title:"My Series 2 - S01", type:"series", year:"2025", rating:"7.9", quality:"HD", genre:"Comedy", region:"", url:"", name:"", cover:"", date:"Dec 29, 2026" },
  { id:5, title:"My Zambian Song - Video", type:"music", musicKind:"video", year:"2026", rating:"9.0", quality:"HD", genre:"Afrobeat", region:"Zambian", url:"", name:"", cover:"", date:"Dec 31, 2026" },
  { id:6, title:"My Zambian Song - Audio", type:"music", musicKind:"mp3", year:"2026", rating:"8.5", quality:"320kbps", genre:"Gospel", region:"Zambian", url:"", name:"", cover:"", date:"Dec 30, 2026" },
  { id:7, title:"My African Song - Video", type:"music", musicKind:"video", year:"2025", rating:"8.2", quality:"HD", genre:"Amapiano", region:"African", url:"", name:"", cover:"", date:"Dec 29, 2026" },
  { id:8, title:"My American Song - Audio", type:"music", musicKind:"mp3", year:"2025", rating:"7.8", quality:"320kbps", genre:"Hip Hop", region:"American", url:"", name:"", cover:"", date:"Dec 28, 2026" },
];
const YEARS = Array.from({length:51},(_,i)=>String(2027-i));
const MOVIE_GENRES = ["Action","Adventure","Animation","Crime","Drama","Fantasy","Comedy","Horror","Sci-Fi","Family","Documentary","Old"];
const SERIES_GENRES = ["Drama","Comedy","Action","Crime","Reality","Documentary","Family"];
const MUSIC_GENRES = ["Zambian","African","American","Gospel","Afrobeat","Amapiano","Hip Hop","R&B","Pop","Kalindula"];
export default function Home(){
  const [items,setItems]=useState<Item[]>(DEMO);
  useEffect(()=>{ (async()=>{
    const {data} = await supabase.from('items').select('*').order('id',{ascending:false});
    if(data && data.length>0){ setItems(data.map((r:any)=>({id:r.id,title:r.title,type:r.type,year:r.year,rating:r.rating,quality:r.quality,genre:r.genre,region:r.region||"",musicKind:r.musicKind,url:r.url,name:r.name,cover:r.cover,date:r.date}))); }
  })(); },[]);
  const deleteItem=async(id:number)=>{ if(!confirm("Delete this item?")) return; await supabase.from('items').delete().eq('id', id); setItems(items.filter(x=>x.id!==id)); if(selected && selected.id===id) setSelected(null); };
  const [view,setView]=useState<"home"|"movie"|"series"|"music">("home");
  const [musicTab,setMusicTab]=useState<"all"|"video"|"mp3">("all");
  const [q,setQ]=useState(""); const [genreFilter,setGenreFilter]=useState("All"); const [yearFilter,setYearFilter]=useState("all");
  const [taps,setTaps]=useState(0); const [showLogin,setShowLogin]=useState(false); const [isAdmin,setIsAdmin]=useState(false); const [pass,setPass]=useState("");
  const [title,setTitle]=useState(""); const [year,setYear]=useState("2026"); const [type,setType]=useState<Item["type"]>("movie"); const [musicKind,setMusicKind]=useState<"video"|"mp3">("video"); const [genre,setGenre]=useState("Action"); const [region,setRegion]=useState("Zambian"); const [file,setFile]=useState<File|null>(null); const [coverFile,setCoverFile]=useState<File|null>(null);
  const [selected,setSelected]=useState<Item|null>(null);

  const genresForView = view==="movie"?MOVIE_GENRES : view==="series"?SERIES_GENRES : view==="music"?MUSIC_GENRES : [];
  const currentType = view==="home"?"all":view;
  const filtered=useMemo(()=>items.filter(i=>
    (currentType==="all"||i.type===currentType) &&
    (view!=="music"||musicTab==="all"||i.musicKind===musicTab) &&
    (genreFilter==="All"||i.genre===genreFilter||i.region===genreFilter) &&
    (yearFilter==="all"||i.year===yearFilter) &&
    i.title.toLowerCase().includes(q.toLowerCase())
  ),[items,currentType,view,musicTab,genreFilter,yearFilter,q]);

  const sidebar=useMemo(()=>[...items].sort((a,b)=>b.id-a.id).slice(0,5),[items]);
  const onLogoTap=()=>{const n=taps+1;setTaps(n);if(n>=5){setShowLogin(true);setTaps(0);}setTimeout(()=>setTaps(0),2000);};
  const login=async()=>{
    const res = await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:pass})});
    if(res.ok){ setIsAdmin(true); setShowLogin(false); setPass(""); }
    else { const d=await res.json().catch(()=>({})); alert(d.error||"Wrong password"); }
  };
  const addItem=async()=>{
    if(!file) return alert("Choose file");
    let url=""; let cover="";
    try{
      const fname = Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9.-]/g,"_");
      const {error:upErr} = await supabase.storage.from('media').upload(fname, file);
      if(upErr) throw upErr;
      const {data:pub} = supabase.storage.from('media').getPublicUrl(fname); url = pub.publicUrl;
      if(coverFile){
        const cfname = "cover-"+Date.now()+"-"+coverFile.name.replace(/[^a-zA-Z0-9.-]/g,"_");
        await supabase.storage.from('media').upload(cfname, coverFile);
        cover = supabase.storage.from('media').getPublicUrl(cfname).data.publicUrl;
      }
      const newRow = {title:title||file.name, type, year, rating:"-", quality:type==="music"&&musicKind==="mp3"?"320kbps":"HD", genre, region:type==="music"?region:"", musicKind:type==="music"?musicKind:undefined, url, name:file.name, cover, date:new Date().toLocaleDateString()};
      const {data, error} = await supabase.from('items').insert([newRow]).select().single();
      if(error) throw error;
      const saved = {...newRow, id:data.id};
      setItems([saved, ...items]);
      setTitle(""); setFile(null); setCoverFile(null); alert("Saved - now live for everyone!");
    }catch(e:any){ alert("Upload failed: "+(e.message||e)); }
  };
  const go=(v:any)=>{setView(v); setGenreFilter("All"); setMusicTab("all"); setSelected(null); window.scrollTo({top:0,behavior:"smooth"});};
  const pageTitle = view==="home"?"Recently Added":view==="movie"?"Movie":view==="series"?"Series":"Music";

  return(
  <div style={{fontFamily:"Arial",background:"#F2F5F9",color:"#0A1628",minHeight:"100vh"}}>
    <header style={{background:"#082A66",color:"#fff",position:"sticky",top:0,zIndex:50}}>
      <div style={{maxWidth:1180,margin:"0 auto",padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
        <div onClick={onLogoTap} style={{fontSize:26,fontWeight:900,cursor:"pointer"}}>KM <span style={{color:"#FFC107"}}>Movies</span> & Music</div>
        <nav style={{display:"flex",gap:16,fontWeight:800,fontSize:14,flexWrap:"wrap"}}>
          <a href="#" onClick={e=>{e.preventDefault();go("home")}} style={{color:view==="home"?"#FFC107":"#fff",textDecoration:"none"}}>HOME</a>
          <a href="#" onClick={e=>{e.preventDefault();go("movie")}} style={{color:view==="movie"?"#FFC107":"#fff",textDecoration:"none"}}>MOVIES</a>
          <a href="#" onClick={e=>{e.preventDefault();go("series")}} style={{color:view==="series"?"#FFC107":"#fff",textDecoration:"none"}}>SERIES</a>
          <a href="#" onClick={e=>{e.preventDefault();go("music")}} style={{color:view==="music"?"#FFC107":"#fff",textDecoration:"none"}}>MUSIC</a>
          <a href="#" onClick={e=>e.preventDefault()} style={{color:"#fff",textDecoration:"none"}}>REQUEST</a>
          <a href="#" onClick={e=>e.preventDefault()} style={{color:"#fff",textDecoration:"none"}}>FEATURED</a>
        </nav>
        <div style={{fontSize:11,background:"#005FCC",padding:"6px 10px",borderRadius:20,fontWeight:800}}>PRIVATE • FAMILY</div>
      </div>
    </header>

    {view==="home" && <section style={{background:"linear-gradient(90deg, rgba(8,42,102,0.97), rgba(0,95,204,0.85)), url(/kelvin-bg.jpg)",backgroundSize:"cover",backgroundPosition:"center",color:"#fff"}}><div style={{maxWidth:1180,margin:"0 auto",padding:"36px 16px"}}><h1 style={{fontSize:38,margin:0}}>Entertainment Without Boundaries.</h1><p style={{maxWidth:560}}>Your private family library. Movies, Series, Music Videos & MP3s 1977-2027. Free download, no account.</p><div style={{display:"flex",gap:8}}><button onClick={()=>go("movie")} style={{background:"#FFC107",border:0,padding:"12px 20px",borderRadius:10,fontWeight:900}}>▶ Movies</button><button onClick={()=>go("music")} style={{background:"#fff",border:0,padding:"12px 20px",borderRadius:10,fontWeight:900}}>🎧 Music</button></div></div></section>}

    <div style={{maxWidth:1180,margin:"14px auto",padding:"0 16px"}}><div style={{background:"#fff",borderRadius:12,padding:12,boxShadow:"0 6px 20px rgba(0,0,0,0.08)",display:"flex",gap:8,flexWrap:"wrap"}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍 Search..." style={{flex:1,minWidth:200,padding:12,border:"2px solid #D9E2EC",borderRadius:8}} /><select value={yearFilter} onChange={e=>setYearFilter(e.target.value)} style={{padding:11,borderRadius:8}}><option value="all">All Years 1977-2027</option>{YEARS.map(y=><option key={y}>{y}</option>)}</select></div></div>

    {showLogin && !isAdmin && <div style={{maxWidth:1180,margin:"0 auto",padding:"0 16px"}}><div style={{background:"#fff",padding:16,borderRadius:12}}><b>🔒 Login</b><br/><input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Password" style={{padding:11,marginTop:8,width:280,borderRadius:8}} /><button onClick={login} style={{marginLeft:8,padding:"11px 18px",background:"#005FCC",color:"#fff",border:0,borderRadius:8,fontWeight:800}}>Login</button></div></div>}
    {isAdmin && <div style={{maxWidth:1180,margin:"12px auto",padding:"0 16px"}}><div style={{background:"#fff",padding:16,borderRadius:12}}><b>Admin — Upload From PC</b><div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:8}}><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" style={{padding:11,flex:1}} /><select value={type} onChange={e=>{setType(e.target.value as any); if(e.target.value==="music")setGenre("Afrobeat"); if(e.target.value==="movie")setGenre("Action");}} style={{padding:11}}><option value="movie">🎬 Movie</option><option value="series">📺 Series</option><option value="music">🎧 Music</option></select>{type==="music" && <select value={musicKind} onChange={e=>setMusicKind(e.target.value as any)} style={{padding:11}}><option value="video">🎵 Music Video</option><option value="mp3">🎧 Audio MP3</option></select>}{type==="music" && <select value={region} onChange={e=>setRegion(e.target.value)} style={{padding:11}}><option>Zambian</option><option>African</option><option>American</option></select>}<select value={year} onChange={e=>setYear(e.target.value)} style={{padding:11}}>{YEARS.map(y=><option key={y}>{y}</option>)}</select><select value={genre} onChange={e=>setGenre(e.target.value)} style={{padding:11}}>{(type==="movie"?MOVIE_GENRES:type==="series"?SERIES_GENRES:["Afrobeat","Gospel","Amapiano","Hip Hop","R&B","Pop","Kalindula"]).map(g=><option key={g}>{g}</option>)}</select></div><div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}><input type="file" accept="video/*,audio/*" onChange={e=>setFile(e.target.files?.[0]||null)} /><input type="file" accept="image/*" onChange={e=>setCoverFile(e.target.files?.[0]||null)} /></div><button onClick={addItem} style={{marginTop:10,padding:"12px 22px",background:"#005FCC",color:"#fff",border:0,borderRadius:8,fontWeight:800}}>Save</button><button onClick={()=>setIsAdmin(false)} style={{marginLeft:8,padding:"12px 18px",borderRadius:8}}>Logout</button><p style={{fontSize:12}}>Only upload files you own / have permission for.</p></div></div>}

    <div style={{maxWidth:1180,margin:"0 auto",padding:"0 16px 30px",display:"flex",gap:16,alignItems:"flex-start",flexWrap:"wrap"}}>
      <div style={{flex:"1 1 640px",minWidth:300}}>
        <div style={{background:"#082A66",color:"#fff",textAlign:"center",padding:12,fontWeight:900,fontSize:18,borderRadius:"8px 8px 0 0"}}>{view==="music"?"Music":pageTitle}</div>
        {view==="music" && <div style={{background:"#fff",padding:12,display:"flex",gap:8,justifyContent:"center",border:"1px solid #D9E2EC"}}>{([["all","🎧 All Music"],["video","🎵 Music Videos"],["mp3","🎧 Audio MP3"]] as any).map(([v,label]:any)=><button key={v} onClick={()=>setMusicTab(v)} style={{padding:"9px 16px",borderRadius:20,border:musicTab===v?"2px solid #082A66":"1px solid #ccc",background:musicTab===v?"#082A66":"#fff",color:musicTab===v?"#fff":"#000",fontWeight:800}}>{label}</button>)}</div>}
        {view!=="home" && <div style={{background:"#fff",padding:12,display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",border:"1px solid #D9E2EC"}}>{["All",...genresForView].map(g=><button key={g} onClick={()=>setGenreFilter(g)} style={{padding:"7px 12px",borderRadius:6,border:genreFilter===g?"2px solid #082A66":"1px solid #000",background:genreFilter===g?"#082A66":"#fff",color:genreFilter===g?"#fff":"#000",fontWeight:700,fontSize:13}}>{g}</button>)}</div>}
        {selected ? <div style={{background:"#fff",padding:16,marginTop:12,borderRadius:12}}><button onClick={()=>setSelected(null)} style={{marginBottom:10}}>← Back</button><h2>{selected.title} ({selected.year})</h2><p>{selected.genre} {selected.region?`• ${selected.region} Music`:``} • {selected.quality} • ★ {selected.rating}/10 • {selected.date}</p>{selected.url && (selected.type==="music"&&selected.musicKind==="mp3"?<audio controls src={selected.url} style={{width:"100%"}}/>:<video controls src={selected.url} style={{width:"100%",maxHeight:380,background:"#000",borderRadius:10}}/>)}<div style={{display:"flex",gap:8,marginTop:12}}>{isAdmin && <button onClick={()=>deleteItem(selected.id)} style={{background:"#D32F2F",color:"#fff",padding:"13px 18px",borderRadius:10,fontWeight:900,border:0}}>🗑 Delete This</button>}{selected.url && <a href={selected.url} download={selected.name} style={{background:"#005FCC",color:"#fff",padding:"13px 22px",borderRadius:10,fontWeight:900,textDecoration:"none"}}>⬇ DOWNLOAD FREE</a>}</div></div> : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:14,marginTop:14}}>
          {filtered.map(i=>(
            <div key={i.id} onClick={()=>setSelected(i)} style={{background:"#fff",borderRadius:12,overflow:"hidden",cursor:"pointer",boxShadow:"0 4px 12px rgba(0,0,0,0.08)"}}>
              <div style={{aspectRatio:"2/3",background:i.cover?`url(${i.cover})`:"#082A66",backgroundSize:"cover",backgroundPosition:"center",position:"relative",display:"flex",alignItems:"center",justifyContent:"center",fontSize:48}}>{!i.cover && <span>{i.type==="music"?"🎧":"🎬"}</span>}<span style={{position:"absolute",top:8,left:8,background:"#FFC107",padding:"3px 7px",borderRadius:5,fontSize:11,fontWeight:900}}>★ {i.rating}/10</span>{i.type==="music" && <span style={{position:"absolute",bottom:8,left:8,background:"#fff",padding:"3px 7px",borderRadius:5,fontSize:11,fontWeight:800}}>{i.musicKind==="mp3"?"🎧 MP3":"🎵 VIDEO"}</span>}</div>
              <div style={{padding:10}}><b style={{fontSize:14,display:"block"}}>{i.title} ({i.year})</b><span style={{fontSize:12,color:"#666"}}>📅 {i.date} • {i.region||i.genre}</span><br/><span style={{fontSize:11,background:"#082A66",color:"#fff",padding:"3px 7px",borderRadius:4,fontWeight:700}}>{i.type==="music"?(i.musicKind==="mp3"?"MP3":"MUSIC VIDEO"):i.type.toUpperCase()}</span>{isAdmin && <button onClick={(e)=>{e.stopPropagation(); deleteItem(i.id);}} style={{marginTop:8,padding:"6px 10px",background:"#D32F2F",color:"#fff",border:0,borderRadius:6,fontWeight:800,fontSize:12}}>🗑 Delete</button>}</div>
            </div>
          ))}
        </div>)}
        {filtered.length===0 && <p style={{background:"#fff",padding:18,borderRadius:10,marginTop:12}}>No items yet for this filter.</p>}
      </div>
      <aside style={{flex:"0 0 320px",width:"100%",maxWidth:360}}>
        <div style={{background:"#000",color:"#fff",padding:12,fontWeight:900,textAlign:"center"}}>🎧 {pageTitle} • Latest</div>
        {sidebar.filter(s=>currentType==="all"||s.type===currentType).map(s=>(
          <div key={s.id} onClick={()=>setSelected(s)} style={{display:"flex",gap:10,background:"#fff",padding:10,marginTop:8,borderRadius:10,cursor:"pointer"}}>
            <div style={{width:70,height:100,background:s.cover?`url(${s.cover})`:"#005FCC",backgroundSize:"cover",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0}}>🎧</div>
            <div><span style={{fontSize:11,background:"#000",color:"#fff",padding:"2px 6px",borderRadius:4}}>{s.type==="music"?(s.musicKind==="mp3"?"MP3":"MUSIC VIDEO"):s.type.toUpperCase()}</span><div style={{fontWeight:800,marginTop:4}}>{s.title} ({s.year})</div><div style={{fontSize:12,color:"#666"}}>📅 {s.date} • {s.region||s.genre}</div>{isAdmin && <button onClick={(e)=>{e.stopPropagation(); deleteItem(s.id);}} style={{marginTop:6,padding:"5px 9px",background:"#D32F2F",color:"#fff",border:0,borderRadius:6,fontWeight:800,fontSize:11}}>🗑 Delete</button>}</div>
          </div>
        ))}
      </aside>
    </div>
    <footer style={{background:"#082A66",color:"#fff",padding:20,textAlign:"center"}}><b>KM Movies & Music</b> • KelvinMwape • Private Family Library • © 2027</footer>
  </div>);
}
