import './reminder-adapter.js';
import './push-adapter.js';
import './analytics-adapter.js';
import './file-adapter.js';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';

// The browser and Android flows stay available; these adapters serve iOS.
const isIOS = Capacitor.getPlatform() === 'ios';
const NewsSpeech = registerPlugin('NewsSpeech');
window.GokturkSpeech = Capacitor.isNativePlatform() ? NewsSpeech : null;
window.GokturkNative = Object.freeze({
  isIOS,
  async getCurrentPosition() {
    // Request location only after the reader taps the location action.
    return Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  },
  async share(data) {
    return Share.share({ title: data.title, text: data.text, url: data.url, dialogTitle: 'Haberi paylaş' });
  },
});

if (isIOS) {
  document.documentElement.classList.add('native-ios');
  const updateStatusBar = () => {
    const dark = document.body.classList.contains('dark');
    StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
  };
  new MutationObserver(updateStatusBar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  updateStatusBar();
}
