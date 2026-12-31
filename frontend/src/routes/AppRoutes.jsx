import { lazy, Suspense } from "react";
import { Navigate, Routes, Route } from "react-router-dom";

// Home renders the LCP, so it ships in the main bundle; every other page is
// split into its own chunk and loaded on first visit.
import Home from "../pages/Home";

const Need = lazy(() => import("../pages/Need"));
const Sell = lazy(() => import("../pages/Sell"));
const Buy = lazy(() => import("../pages/Buy"));
const Rent = lazy(() => import("../pages/Rent"));
const PropertyDetails = lazy(() => import("../pages/PropertyDetails"));
const Compare = lazy(() => import("../pages/Compare"));
const ListProperty = lazy(() => import("../pages/ListProperty"));
const Contact = lazy(() => import("../pages/Contact"));

/** Reserves the page height while a route chunk loads (no layout jump). */
function PageFallback() {
  return <div className="page" aria-busy="true" />;
}

/** Public site routes. The admin panel is a separate app (see /admin). */
function AppRoutes({ properties, favorites, onToggleFav, onOpen }) {
  const listProps = { properties, favorites, onToggleFav, onOpen };

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Home {...listProps} />} />
        <Route path="/need" element={<Need />} />
        <Route path="/sell" element={<Sell {...listProps} />} />
        <Route path="/buy" element={<Buy {...listProps} />} />
        <Route path="/rent" element={<Rent {...listProps} />} />
        <Route path="/property/:id" element={<PropertyDetails favorites={favorites} onToggleFav={onToggleFav} />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/list-property" element={<ListProperty />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
