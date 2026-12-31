import { useState, useEffect, useCallback } from "react";

import "./styles/global.css";
import "./styles/animations.css";

import { COFFEE } from "./constants/constants";

import { getProperties } from "./services/propertyService";
import Footer from "./components/Footer";
import {
  loadFavorites,
  saveFavorites,
} from "./utils/storage";

import Navbar from "./components/Navbar";
import PropertyModal from "./components/PropertyModal";
import ReservationModal from "./components/ReservationModal";
import FavoritesDrawer from "./components/FavoritesDrawer";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import ScrollToTop from "./components/ScrollToTop";
import AppRoutes from "./routes/AppRoutes";
import CompareBar from "./components/CompareBar";
import { CompareContext, useCompareState } from "./hooks/useCompare";
import { t } from "./i18n";

/* -------------------------------------------------------------------- */
/*  المكون الرئيسي                                                       */
/* -------------------------------------------------------------------- */
export default function App() {
  const [properties, setProperties] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [activeProperty, setActiveProperty] = useState(null);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [transitioning] = useState(false);
  const compare = useCompareState();

  const refreshProperties = useCallback(async () => {
    try {
      const data = await getProperties();
      if (Array.isArray(data)) {
        setProperties(data);
      }
    } catch (err) {
      console.error(t("فشل تحميل العقارات من السيرفر:"), err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await refreshProperties();
      const favs = await loadFavorites();
      if (Array.isArray(favs)) setFavorites(new Set(favs));
      setLoaded(true);
    })();

    const handlePropertiesUpdated = () => {
      refreshProperties();
    };
    window.addEventListener("sakani:properties-updated", handlePropertiesUpdated);
    return () => {
      window.removeEventListener("sakani:properties-updated", handlePropertiesUpdated);
    };
  }, [refreshProperties]);



  const toggleFav = useCallback((id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveFavorites(Array.from(next));
      return next;
    });
  }, []);

  const openProperty = useCallback((p) => setActiveProperty(p), []);
  const closeProperty = useCallback(() => setActiveProperty(null), []);



  return (
    <CompareContext.Provider value={compare}>
    <div style={{ backgroundColor: COFFEE.creamSoft, minHeight: "100vh" }}>
      {/* شريط تحميل علوي عند تبديل الصفحات */}
      <div
        className="fixed top-0 start-0 end-0 h-[3px] z-[200] transition-all duration-300 rtl:origin-right ltr:origin-left"
        style={{
          backgroundColor: COFFEE.gold,
          transform: transitioning ? "scaleX(1)" : "scaleX(0)",
          opacity: transitioning ? 1 : 0,
          boxShadow: transitioning ? `0 0 8px ${COFFEE.gold}` : "none",
        }}
      />
     
      <Navbar
    favoritesCount={favorites.size}
    onOpenFavorites={() => setFavoritesOpen(true)}
/>
      <div className="animate-pageIn">
    {loaded && (
      <AppRoutes
    properties={properties}
    favorites={favorites}
    onToggleFav={toggleFav}
    onOpen={openProperty}
/>
    )}
</div>

      <PropertyModal
  property={activeProperty}
  isFav={activeProperty ? favorites.has(activeProperty.id) : false}
  onToggleFav={toggleFav}
  onClose={closeProperty}
  onReserve={() => setReservationOpen(true)}
/>

<ReservationModal
  open={reservationOpen}
  property={activeProperty}
  onClose={() => setReservationOpen(false)}
/>
      <FavoritesDrawer
        open={favoritesOpen}
        properties={properties}
        favorites={favorites}
        onToggleFav={toggleFav}
        onOpenProperty={openProperty}
        onClose={() => setFavoritesOpen(false)}
      />
 <Footer />
      <FloatingWhatsApp />
      <ScrollToTop />
      <CompareBar />
    </div>
    </CompareContext.Provider>
  );
}
