import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SpikeWorkspace } from "./SpikeWorkspace";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SpikeWorkspace />
  </StrictMode>,
);
