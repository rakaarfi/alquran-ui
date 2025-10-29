import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import translationEN from './locales/en/translation.json';
import translationID from './locales/id/translation.json';

const resources = {
  en: {
    translation: translationEN,
  },
  id: {
    translation: translationID,
  },
};

i18n
  .use(LanguageDetector) // Mendeteksi bahasa pengguna
  .use(initReactI18next) // Mengikat i18next dengan react
  .init({
    resources,
    fallbackLng: 'en', // Bahasa default jika deteksi gagal
    interpolation: {
      escapeValue: false, // React sudah melakukan escaping
    },
    detection: {
      // Opsi untuk language detector
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;