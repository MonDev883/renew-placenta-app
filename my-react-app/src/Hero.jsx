import ProductSlideshow from './ProductSlideshow.jsx'
import { useSiteContent } from './useSiteContent.js'

// Space between the bottom of the sticky header and the form heading (in pixels).
// Make it smaller to land closer to the header, larger to leave more room.
const GAP = 48;

function headerHeight(){
  const header = document.querySelector('header');
  return header ? header.getBoundingClientRect().height : 0;
}

function scrollToForm(form, behavior){
  const top = form.getBoundingClientRect().top + window.scrollY - headerHeight() - GAP;
  window.scrollTo({ top: Math.max(top, 0), behavior });
}

// Scrolls to the contact form, then corrects itself if the page grew while scrolling
function goToForm(e){
  const form = document.getElementById('contact-form');
  if (!form) return; // falls back to the normal link
  e.preventDefault();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduceMotion ? 'auto' : 'smooth';
  scrollToForm(form, behavior);

  // Images and products above the form may finish loading after the click
  [900, 1800].forEach((delay) => {
    setTimeout(() => {
      const gap = form.getBoundingClientRect().top - headerHeight();
      if (Math.abs(gap - GAP) > 8) scrollToForm(form, behavior);
    }, delay);
  });
}

function Hero(){
  const { hero } = useSiteContent();

  return (
    <div className="bg-brand-green text-brand-cream">
      <div className="max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-6 py-14 md:py-16 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div className="animate-fade-up min-w-0">
          <h1 className="font-['Playfair_Display',serif] italic font-bold text-4xl md:text-5xl 2xl:text-6xl leading-tight">
            {hero.heading}
          </h1>
          <p className="mt-4 max-w-md text-lg opacity-90">
            {hero.paragraph}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#products" className="bg-brand-red hover:bg-brand-red-dark text-white font-semibold px-6 py-3 rounded-sm">
              View products
            </a>
            <a href="#contact-form" onClick={goToForm} className="border border-brand-cream hover:bg-white/10 font-semibold px-6 py-3 rounded-sm">
              Contact Us
            </a>
          </div>
        </div>

        <div className="min-w-0">
          <ProductSlideshow/>
        </div>
      </div>
    </div>
  );
}

export default Hero