import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        accent: "var(--accent)",
        surface: "var(--surface)",
        card: "var(--card)",
        border: "var(--border)",
        text: "var(--text)",
        muted: "var(--muted)",
      },
      maxWidth: {
        page: "1100px",
      },
      boxShadow: {
        card: "var(--shadow-card)",
      },
    },
  },
};

export default config;
