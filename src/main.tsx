import { createRoot } from "react-dom/client";
import App from "./bulle.canvas";
import {isStaticPreview} from "./checkout";
createRoot(document.getElementById("root")!).render(<App />);
if (!isStaticPreview() && 'serviceWorker' in navigator) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
}
