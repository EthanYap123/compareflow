import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SpikeWorkspace } from "./SpikeWorkspace";
import { PrototypeApp } from "./prototype/App";

// #/spike opens the Week 4 spike page; everything else is the screen prototype.
const isSpike = window.location.hash.startsWith("#/spike");

createRoot(document.getElementById("root")!).render(
  <StrictMode>{isSpike ? <SpikeWorkspace /> : <PrototypeApp />}</StrictMode>,
);
