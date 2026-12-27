import "@fontsource-variable/geist";
import "@fontsource-variable/nunito-sans";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { site } from "./content";
import { PersonalOS } from "./PersonalOS";
import "./style.css";
import "./motion.css";

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.title = (hash==="#project_library" ? "All projects | " : hash.startsWith("#/project/") || hash.startsWith("#project_library/") ? "Project | " : hash.startsWith("#demo/") ? "Interactive simulation | " : "") + site.brand;
  }, [hash]);
  return <PersonalOS hash={hash} estimate="" />;
}

createRoot(document.getElementById("root")!).render(<App />);
