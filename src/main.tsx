import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// StrictMode intentionally double-invokes effects in development, which would
// fire two /sounds/search requests per instrument click. The API contract
// expects exactly one request, so it is omitted here.
createRoot(document.getElementById("root")!).render(<App />);
