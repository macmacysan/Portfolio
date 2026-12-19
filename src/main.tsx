import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource/instrument-serif/400-italic.css";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { site } from "./content";
import { PersonalOS } from "./PersonalOS";
import "./style.css";

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.title = (hash.startsWith("#/project/") ? "Project | " : hash.startsWith("#demo/") ? "Interactive simulation | " : "") + site.brand;
  }, [hash]);
  return <PersonalOS hash={hash} estimate="" />;
}

createRoot(document.getElementById("root")!).render(<App />);
