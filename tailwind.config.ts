import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#101828", brand: "#2457D6", mist: "#F4F7FB" } } },
  plugins: []
};
export default config;
