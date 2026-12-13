const express = require('express');
const SiteContent = require('../models/SiteContent');
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const { logActivity } = require('../utils/activity');
const cloudinary = require('cloudinary').v2;

const router = express.Router();

const str = (value, max) => String(value ?? '').trim().slice(0, max);

// Keeps only the listed fields of each row, with a maximum length per field
const rows = (arr, fields, maxRows) =>
  (Array.isArray(arr) ? arr : []).slice(0, maxRows).map((row) =>
    Object.fromEntries(Object.entries(fields).map(([key, max]) => [key, str(row?.[key], max)]))
  );

function clean(body) {
  const b = body && typeof body === 'object' ? body : {};
  const out = {};
  const videoPrefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload/`;

  if (b.hero && typeof b.hero === 'object') {
    out.hero = { heading: str(b.hero.heading, 200), paragraph: str(b.hero.paragraph, 600) };
  }
  if (b.about && typeof b.about === 'object') {
    out.about = {
      heading: str(b.about.heading, 200),
      story1: str(b.about.story1, 1200),
      story2: str(b.about.story2, 1200),
      facts: rows(b.about.facts, { label: 60, value: 150 }, 6).filter((r) => r.label && r.value),
      mission: str(b.about.mission, 600),
      vision: str(b.about.vision, 600),
    };
  }
  if (b.contact && typeof b.contact === 'object') {
    out.contact = {
      address: str(b.contact.address, 300),
      phones: str(b.contact.phones, 200),
      emails: str(b.contact.emails, 200),
      hours: rows(b.contact.hours, { day: 60, time: 60 }, 8).filter((r) => r.day && r.time),
    };
  }
  if (Array.isArray(b.services)) {
    out.services = rows(b.services, { title: 60, desc: 300 }, 8).filter((r) => r.title);
  }
  if (Array.isArray(b.testimonials)) {
    out.testimonials = rows(b.testimonials, { quote: 500, who: 100 }, 9).filter((r) => r.quote);
  }
  if (b.footer && typeof b.footer === 'object') {
    out.footer = {
      copyrightName: str(b.footer.copyrightName, 100),
      notice1: str(b.footer.notice1, 600),
      notice2: str(b.footer.notice2, 600),
      notice3: str(b.footer.notice3, 600),
    };
  }

  // Keep single video support so existing data still works during transition
  if (b.video && typeof b.video === 'object') {
    const url = str(b.video.url, 500);
    out.video = {
      url: url.startsWith(videoPrefix) ? url : '',
      title: str(b.video.title, 100),
      description: str(b.video.description, 300),
    };
  }

  // New multi-video array (up to 10 event videos)
  if (Array.isArray(b.videos)) {
    out.videos = rows(
      b.videos,
      { id: 60, locationTag: 60, title: 100, description: 300, url: 500 },
      10
    )
      .map((item) => ({
        ...item,
        url: item.url.startsWith(videoPrefix) ? item.url : '',
      }))
      .filter((item) => item.url);
  }

  return out;
}

// Public: the website reads its text from here
router.get('/site-content', async (req, res) => {
  const doc = await SiteContent.findOne({ key: 'main' }).lean();
  res.json(doc?.data || {});
});

// Owner only: save the edited text
router.put('/admin/site-content', requireAuth, requireRole('owner'), async (req, res) => {
  const incoming = clean(req.body);
  const existing = await SiteContent.findOne({ key: 'main' }).lean();
  const data = { ...(existing?.data || {}), ...incoming };

  await SiteContent.findOneAndUpdate({ key: 'main' }, { $set: { data } }, { upsert: true });

  await logActivity(req, {
    action: 'content.update',
    target: 'Website content',
    details: `sections: ${Object.keys(incoming).join(', ')}`,
  });
  res.json({ success: true });
});

// Owner only: a short-lived signature, so the browser can upload a video straight to Cloudinary
router.post('/admin/video-signature', requireAuth, requireRole('owner'), (req, res) => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return res.status(500).json({ error: 'Video uploads are not set up on the server.' });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'renew/videos';
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, CLOUDINARY_API_SECRET);

  res.json({ cloudName: CLOUDINARY_CLOUD_NAME, apiKey: CLOUDINARY_API_KEY, timestamp, folder, signature });
});

module.exports = router;