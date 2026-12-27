import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { installBackTracking } from "./lib/back-nav";

installBackTracking();

createRoot(document.getElementById("root")!).render(<App />);
