// Firebase configuration is attached only when the private file exists in the build context.
const fs = require('fs');
const path = require('path');
module.exports = ({ config }) => {
  const firebaseFile = path.join(__dirname, 'google-services.json');
  const hasFirebase = fs.existsSync(firebaseFile);
  if (hasFirebase) config.android = { ...(config.android || {}), googleServicesFile: './google-services.json' };
  config.extra = { ...(config.extra || {}), firebaseConfigured: hasFirebase };
  if (!hasFirebase) console.warn('[Chuini build] google-services.json haipo: native FCM push haitafanya kazi mpaka faili halali la Firebase liwekwe wakati wa build.');
  return config;
};
