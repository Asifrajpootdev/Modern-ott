
import React, { useEffect, useState } from "react";

const API_KEY = "b6e5a62a541476e4b63d4fc4d3842570";
const TMDB_IMG = (p, size = "w500") => p ? `https://image.tmdb.org/t/p/${size}${p}` : `https://via.placeholder.com/500x750?text=No+Image`;

export default function App(){
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [trending, setTrending] = useState({day:[], week:[]});
  const [companies, setCompanies] = useState([]);
  const [personCredits, setPersonCredits] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,setError] = useState("");

  useEffect(()=>{ loadTrending(); loadCompanies(); }, []);

  async function loadTrending(){
    try{
      const [dayRes, weekRes] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/trending/all/day?api_key=${API_KEY}`),
        fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${API_KEY}`)
      ]);
      const day = await dayRes.json();
      const week = await weekRes.json();
      setTrending({day: day.results||[], week: week.results||[]});
    }catch(e){
      console.warn(e);
    }
  }

  async function loadCompanies(){
    try{
      const ids = [2,3,420,6194,513,56];
      const promises = ids.map(id => fetch(`https://api.themoviedb.org/3/company/${id}?api_key=${API_KEY}`).then(r=> r.ok? r.json(): null).catch(()=>null));
      const res = await Promise.all(promises);
      setCompanies(res.filter(Boolean));
    }catch(e){ console.warn(e); }
  }

  async function handleSearch(e){
    e && e.preventDefault();
    if(!query) return;
    setLoading(true);
    setError("");
    try{
      const r = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=1&include_adult=false`);
      if(!r.ok) throw new Error("Search failed");
      const j = await r.json();
      setSearchResults(j.results || []);
      setActiveTab("search");
    }catch(e){
      setError(e.message);
    }finally{ setLoading(false); }
  }

  async function openPerson(person){
    if(!person || !person.id) return;
    setLoading(true);
    try{
      const r = await fetch(`https://api.themoviedb.org/3/person/${person.id}/combined_credits?api_key=${API_KEY}`);
      const j = await r.json();
      const merged = [...(j.cast||[]), ...(j.crew||[])].sort((a,b)=>{
        const da = (a.release_date||a.first_air_date||"").slice(0,4) || "0000";
        const db = (b.release_date||b.first_air_date||"").slice(0,4) || "0000";
        return db.localeCompare(da);
      });
      setPersonCredits(merged);
      setSelectedPerson(person);
      setActiveTab("person");
    }catch(e){ console.warn(e); }
    setLoading(false);
  }

  function Poster({item}){
    const title = item.title || item.name;
    const media = item.media_type ? item.media_type.toUpperCase() : "";
    const img = TMDB_IMG(item.poster_path || item.backdrop_path, "w300");
    return (
      <div className="poster" onClick={()=> item.media_type==='person' ? openPerson(item) : window.open(`https://www.themoviedb.org/${item.media_type}/${item.id}`, '_blank')}>
        <img src={img} alt={title} />
        <div className="poster-title">{title}</div>
        <div className="poster-meta">{media}</div>
      </div>
    );
  }

  return (
    <div className="app dark">
      <header className="header">
        <div className="logo">MyStream</div>
        <form className="searchForm" onSubmit={handleSearch}>
          <input className="searchInput" placeholder="Search movies, TV shows or actors..." value={query} onChange={e=>setQuery(e.target.value)} />
          <button className="btn" type="submit">Search</button>
        </form>
      </header>

      <main className="container">
        {activeTab==='home' && (
          <>
            <section className="companies">
              <h3>Popular Companies</h3>
              <div className="row">
                {companies.map(c=>(
                  <div key={c.id} className="companyCard">
                    {c.logo_path ? <img src={TMDB_IMG(c.logo_path,'w300')} alt={c.name} /> : <div className="companyName">{c.name}</div>}
                    <div className="companyName">{c.name}</div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3>Trending Today</h3>
              <div className="row scroll">
                {trending.day.map(item=> <Poster key={String(item.id)+item.media_type} item={item} />)}
              </div>
            </section>

            <section>
              <h3>Trending This Week</h3>
              <div className="row scroll">
                {trending.week.map(item=> <Poster key={String(item.id)+item.media_type} item={item} />)}
              </div>
            </section>
          </>
        )}

        {activeTab==='search' && (
          <section>
            <h3>Search Results {loading && ' — Loading...'}</h3>
            {error && <div className="error">{error}</div>}
            <div className="row scroll">
              {searchResults.map(r => <Poster key={String(r.id)+(r.media_type||'')} item={r} />)}
            </div>
          </section>
        )}

        {activeTab==='person' && selectedPerson && (
          <section>
            <h3>{selectedPerson.name} — Filmography</h3>
            <div className="grid">
              {personCredits.map(pc => (
                <div key={pc.credit_id || pc.id} className="creditCard">
                  <img src={TMDB_IMG(pc.poster_path || pc.backdrop_path,'w300')} alt={pc.title || pc.name} />
                  <div className="creditTitle">{pc.title || pc.name}</div>
                  <div className="creditMeta">{pc.character || pc.job || ''}</div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      <footer className="bottomNav">
        <button onClick={()=>{ setActiveTab('home'); setQuery('');}}>Home</button>
        <button onClick={()=>setActiveTab('search')}>Search</button>
        <button onClick={()=>alert('Settings placeholder')}>Settings</button>
      </footer>
    </div>
  );
}
