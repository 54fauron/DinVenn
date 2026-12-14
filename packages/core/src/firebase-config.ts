// Offentlig Firebase-klientkonfigurasjon. Ingen service account eller servernøkler.
export const firebaseConfig = {
  apiKey: "AIzaSyDPLfnt0M23Y9kO_ClFcjRr1R6A01BgfZI",
  authDomain: "din-venn.firebaseapp.com",
  projectId: "din-venn",
  storageBucket: "din-venn.firebasestorage.app",
  messagingSenderId: "274085764422",
  appId: "1:274085764422:web:c7c32f30d49d46fbd35947",
};
declare const __DINVENN_SMS_ENABLED__: boolean;
// Gradvis aktivering: ikke vis en innlogging som mangler serveroppsett.
export const phoneAuthEnabled =
  (typeof __DINVENN_SMS_ENABLED__ !== "undefined" && __DINVENN_SMS_ENABLED__) ||
  (typeof window !== "undefined" &&
    typeof window.location?.search === "string" &&
    new URLSearchParams(window.location.search).get("sms-test") === "1");
