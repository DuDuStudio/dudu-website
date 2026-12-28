import { init } from './vendor/plausible-tracker.js';

init({
  domain: 'dudustudio.monster',
  formSubmissions: false,
  fileDownloads: false,
  outboundLinks: false,
});
