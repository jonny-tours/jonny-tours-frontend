import { useEffect, useState } from "react";
import Home from "./pages/Home";
import Destinations from "./pages/Destinations";
import DestinationDetails from "./pages/DestinationDetails";
import TourPackages from "./pages/TourPackages";
import TourPackageDetails from "./pages/TourPackageDetails";
import PreviousTravelExperiences from "./pages/PreviousTravelExperiences";
import CustomTourBuilder from "./pages/CustomTourBuilder";

export default function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  if (path === "/destinations") return <Destinations />;
  if (path.startsWith("/destinations/")) {
    const slug = decodeURIComponent(path.split("/")[2] || "");
    return <DestinationDetails slug={slug} />;
  }
  if (path === "/tour-packages") return <TourPackages />;
  if (path.startsWith("/tour-packages/")) {
    const slug = decodeURIComponent(path.split("/")[2] || "");
    return <TourPackageDetails slug={slug} />;
  }
  if (path === "/previous-experiences") return <PreviousTravelExperiences />;
  if (path.startsWith("/previous-experiences/")) {
    const slug = decodeURIComponent(path.split("/")[2] || "");
    return <PreviousTravelExperiences slug={slug} />;
  }
  if (path === "/build-your-own-tour") return <CustomTourBuilder />;
  return <Home />;
}
