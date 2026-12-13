import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// Points old localhost image links at the live server, like the rest of the site
function getImageUrl(url) {
  if (!url) return "";
  const relative = url.replace(/^https?:\/\/localhost(:\d+)?/, '');
  return relative.startsWith('http') ? relative : `${API}${relative}`;
}

function ProductSlideshow(){
  const [slides, setSlides] = useState([]);
  const [trackIndex, setTrackIndex] = useState(1);
  const [withTransition, setWithTransition] = useState(true);
  const [paused, setPaused] = useState(false);
  const resetTimeout = useRef(null);

  useEffect(() => {
    fetch(`${API}/api/products`)
      .then(res => { if (!res.ok) throw new Error(); return res.json(); })
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        setSlides(list.filter(p => !p.noSlide && (p.scope ?? "local") === "local"));
      })
      .catch(() => setSlides([]));
  }, []);

  const extended = slides.length > 0 ? [slides[slides.length - 1], ...slides, slides[0]] : [];
  const maxIndex = extended.length - 1;

  // Guard bounds so rapid clicks cannot push trackIndex past the cloned edges
  const goNext = () => setTrackIndex(i => (i >= maxIndex ? i : i + 1));
  const goPrev = () => setTrackIndex(i => (i <= 0 ? i : i - 1));

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const id = setInterval(goNext, 4000);
    return () => clearInterval(id);
  }, [slides.length, paused, maxIndex]);

  useEffect(() => {
    if (slides.length === 0) return;
    if (trackIndex === maxIndex) {
      resetTimeout.current = setTimeout(() => {
        setWithTransition(false);
        setTrackIndex(1);
      }, 700);
    } else if (trackIndex === 0) {
      resetTimeout.current = setTimeout(() => {
        setWithTransition(false);
        setTrackIndex(maxIndex - 1);
      }, 700);
    }
    return () => clearTimeout(resetTimeout.current);
  }, [trackIndex, slides.length, maxIndex]);

  useEffect(() => {
    if (!withTransition) {
      const raf = requestAnimationFrame(() => setWithTransition(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [withTransition]);

  if (slides.length === 0) return null;

  const realIndex = ((trackIndex - 1) % slides.length + slides.length) % slides.length;
  const product = slides[realIndex];
  const multiple = slides.length > 1;

  return (
    <div className="mt-10 lg:mt-0">
      <div className="relative w-full h-48 md:h-64 rounded overflow-hidden bg-brand-paper border border-brand-green py-6">
        <div
          className={`flex h-full ${withTransition ? "transition-transform duration-700 ease-in-out" : ""}`}
          style={{ transform: `translateX(-${trackIndex * 100}%)` }}
        >
          {extended.map((p, i) => (
            <div key={`${p._id || i}-${i}`} className="min-w-full w-full h-full flex-shrink-0 flex items-center justify-center px-10">
              {(p.slideImageUrl || p.imageUrl) && (
                <img
                  src={getImageUrl(p.slideImageUrl || p.imageUrl)}
                  alt={p.name}
                  className="max-w-full max-h-full object-contain object-center"
                  onError={(e) => { e.currentTarget.style.opacity = "0"; }}
                />
              )}
            </div>
          ))}
        </div>

        {multiple && (
          <>
            <button onClick={goPrev} aria-label="Previous product" className="absolute left-2 top-1/2 -translate-y-1/2 bg-brand-green/80 hover:bg-brand-green text-white p-1.5 rounded-full">
              <ChevronLeft size={18}/>
            </button>
            <button onClick={goNext} aria-label="Next product" className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-green/80 hover:bg-brand-green text-white p-1.5 rounded-full">
              <ChevronRight size={18}/>
            </button>
            <button
              onClick={() => setPaused(p => !p)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="absolute bottom-2 right-2 bg-brand-green/80 hover:bg-brand-green text-white p-1.5 rounded-full"
            >
              {paused ? <Play size={14}/> : <Pause size={14}/>}
            </button>
          </>
        )}
      </div>

      <div className="text-center mt-3">
        <h3 className="font-display text-lg font-semibold">{product.name}</h3>
        {product.size && (
          <div className="mt-2">
            <span className="inline-block bg-brand-cream text-brand-green-deep text-sm font-semibold px-3 py-1 rounded-full">
              {product.size}
            </span>
          </div>
        )}
        <p className="text-sm opacity-90 mt-2 text-left sm:text-justify">{product.blurb}</p>
        {multiple && <p className="text-xs opacity-80 mt-1">{realIndex + 1} / {slides.length}</p>}
      </div>
    </div>
  );
}

export default ProductSlideshow