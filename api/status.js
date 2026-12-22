'use strict';

// Vercel functions do not provide persistent local storage or shared sessions.
// Fail closed until a durable gallery backend is configured; never accept
// uploads that would disappear or pretend that the admin is operational.
module.exports = function status(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET' && req.query.route === 'session') {
    return res.status(200).json({ authenticated: false, configured: false, storageUnavailable: true });
  }
  return res.status(503).json({
    error: 'गैलरी अभी उपलब्ध नहीं है। स्थायी स्टोरेज की व्यवस्था की जा रही है।',
    storageUnavailable: true
  });
};
