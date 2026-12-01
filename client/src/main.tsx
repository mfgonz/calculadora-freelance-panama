import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/acida/tokens.css";
import "./styles/acida/components/bundle.css";
import "./styles/motion.css";
import "./styles/app.css";

createRoot(document.getElementById("root")!).render(<App />);
