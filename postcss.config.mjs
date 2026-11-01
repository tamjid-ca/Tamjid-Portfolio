// Tailwind CSS v4 is used exclusively by the isolated Admin CMS stylesheet
// (`src/app/admin/admin.css`). The public `globals.css` contains no Tailwind
// directives, so it passes through this plugin untouched.
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
