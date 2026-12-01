// Entrada do criador SW no artefato: monta o componente original (criador.tsx) na página.
import { createRoot } from "react-dom/client";
import App from "./criador.tsx";

createRoot(document.getElementById("app")!).render(<App />);
