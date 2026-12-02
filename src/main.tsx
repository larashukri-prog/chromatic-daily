import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initPostHog } from "./lib/posthog";
import { initReferralTracking } from "./lib/analytics";

initPostHog();
initReferralTracking();

createRoot(document.getElementById("root")!).render(<App />);
