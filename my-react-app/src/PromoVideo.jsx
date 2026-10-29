import { useSiteContent } from './useSiteContent.js'

const isCloudinaryVideo = (url) => /^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//.test(url);
const withExt = (url, ext) => url.replace(/\.[a-z0-9]+(\?.*)?$/i, `.${ext}`);

// Lets Cloudinary pick a lighter version of the video, always delivered as MP4
function videoSrc(url){
  if (!isCloudinaryVideo(url)) return url;
  return withExt(url.replace('/video/upload/', '/video/upload/q_auto/'), 'mp4');
}

// A still picture from the first second, shown before anyone presses play
function posterSrc(url){
  if (!isCloudinaryVideo(url)) return undefined;
  return withExt(url.replace('/video/upload/', '/video/upload/so_0,w_1280,q_auto/'), 'jpg');
}

function PromoVideo(){
  const { video } = useSiteContent();

  if (!video?.url) return null;

  return (
    <section id="video" className="py-16 border-b border-brand-green">
      <div className="max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-['Playfair_Display',serif] font-bold text-2xl md:text-3xl mb-3">
            {video.title || "Watch our video"}
          </h2>
          {video.description && <p className="text-sm opacity-85 mb-6">{video.description}</p>}
          <video
            className="w-full aspect-video rounded border border-brand-green bg-black"
            controls
            playsInline
            preload="none"
            poster={posterSrc(video.url)}
            src={videoSrc(video.url)}
          >
            Your browser cannot play this video.
          </video>
        </div>
      </div>
    </section>
  );
}

export default PromoVideo