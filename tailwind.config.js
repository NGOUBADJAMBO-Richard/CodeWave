// Source de vérité des jetons de la charte M.G.N CodeWave.
// Après toute modification ici ou l'ajout de classes dans le HTML/JS : `npm run build:css`.
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./assets/js/**/*.js"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#0B5FFF",
        "primary-dark": "#0A1F44",
        accent: "#00D1FF",
        dark: "#0A1F44",
        light: "#F4F7FB",
        "codewave-blue": "#0B5FFF",
        "blue-bright": "#00D1FF",
        graphite: "#545454",
        "silver-wave": "#B4B4B4",
        "cloud-white": "#F4F7FB",
        "deep-ocean": "#0A1F44",
        "card-dark": "#0F2A5C",
        // Les classes blue-500/600 déjà présentes dans le code sont alignées sur la charte.
        blue: { 500: "#0B5FFF", 600: "#0B5FFF" },
      },
      fontFamily: {
        display: ["Montserrat", "system-ui", "sans-serif"],
        body: ["Poppins", "system-ui", "sans-serif"],
      },
      // Le code emploie font-500 à font-800 ; charte : titres Montserrat 700 / 800 (charte v2).
      fontWeight: { 400: "400", 500: "500", 600: "600", 700: "700", 800: "800" },
    },
  },
};
