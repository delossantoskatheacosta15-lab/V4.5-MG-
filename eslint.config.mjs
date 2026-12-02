// Configuración de ESLint (formato "flat" requerido por Next 16 / ESLint 9+).
// Reemplaza al antiguo .eslintrc.json.
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextCoreWebVitals,
  {
    ignores: [".next/**", "out/**", "node_modules/**", "**/*.respaldo", "src/fonts/**"],
  },
  {
    // Reglas nuevas de React 19 (React Compiler). Marcan patrones que la app
    // ya tenía y que no fallan al ejecutar; se dejan como aviso para
    // corregirlos poco a poco sin bloquear el lint.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
    },
  },
];

export default config;
