// Tailwind's entry stylesheet is consumed by the NativeWind Metro transformer, not by
// TypeScript. Without this, the side-effect `import "./global.css"` fails with TS2882.
declare module "*.css";
