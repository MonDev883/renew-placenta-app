import { useState } from 'react';
import { useSiteContent } from './useSiteContent.js';

const isCloudinaryVideo = (url) => /^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//.test(url);
const withExt = (url, ext) => url.replace(/\.[a-z0-9]+(\?.*)?$/i, `.${ext}`);

// Lets Cloudinary pick a lighter version of the video, always delivered as MP4
function videoSrc(url) {
  if (!isCloudinaryVideo(url)) return url;
  return withExt(url.replace('/video/upload/', '/video/upload/q_auto/'), 'mp4');
}

// A still picture from the first second, shown before anyone presses play
function posterSrc(url, width = 1280) {
  if (!isCloudinaryVideo(url)) return undefined;
  return withExt(url.replace('/video/upload/', `/video/upload/so_0,w_${width},q_auto/`), 'jpg');
}

function PromoVideo() {
  const { video, videos } = useSiteContent();
  const [activeIndex, setActiveIndex] = useState(0);

  // Uses the new videos array if available; falls back to the existing single video
  const videoList = Array.isArray(videos) && videos.length > 0
    ? videos.filter((item) => item?.url)
    : video?.url
      ? [video]
      : [];

  if (videoList.length === 0) return null;

  const safeIndex = activeIndex < videoList.length ? activeIndex : 0;
  const currentVideo = videoList[safeIndex];

  return (
    <section id="video" className="py-16 border-b border-brand-green">
      <div className="max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-['Playfair_Display',serif] font-bold text-2xl md:text-3xl mb-3">
            {currentVideo.title || 'Watch our video'}
          </h2>
          {currentVideo.description && (
            <p className="text-sm opacity-85 mb-6">{currentVideo.description}</p>
          )}
          <video
            key={currentVideo.url}
            className="w-full aspect-video rounded border border-brand-green bg-black"
            controls
            playsInline
            preload="none"
            poster={posterSrc(currentVideo.url, 1280)}
            src={videoSrc(currentVideo.url)}
          >
            Your browser cannot play this video.
          </video>
        </div>

        {/* Clickable video strip shown when 2 or more videos exist */}
        {videoList.length > 1 && (
          <div className="max-w-3xl mx-auto mt-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-green text-center mb-3">
              More Videos ({videoList.length})
            </p>
            <div className="flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto pb-2 snap-x">
              {videoList.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.id || item.url || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group text-left min-w-[200px] sm:min-w-0 snap-start rounded overflow-hidden border transition-all bg-white/80 ${isActive
                        ? 'border-2 border-brand-green ring-2 ring-brand-green/20 shadow-sm'
                        : 'border-brand-green/40 hover:border-brand-green'
                      }`}
                  >
                    <div className="relative aspect-video bg-black overflow-hidden">
                      {posterSrc(item.url, 480) ? (
                        <img
                          src={posterSrc(item.url, 480)}
                          alt={item.title || `Video ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/70 text-xs">
                          Video {idx + 1}
                        </div>
                      )}

                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isActive
                              ? 'bg-brand-green text-white'
                              : 'bg-white/90 text-stone-900 group-hover:bg-brand-green group-hover:text-white'
                            }`}
                        >
                          ▶
                        </span>
                      </div>

                      {isActive && (
                        <span className="absolute top-1.5 left-1.5 bg-brand-green text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                          Playing
                        </span>
                      )}
                    </div>

                    <div className="p-2.5">
                      {item.locationTag && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-green">
                          {item.locationTag}
                        </p>
                      )}
                      <p className="text-xs font-semibold text-stone-900 line-clamp-1">
                        {item.title || `Video ${idx + 1}`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default PromoVideo;