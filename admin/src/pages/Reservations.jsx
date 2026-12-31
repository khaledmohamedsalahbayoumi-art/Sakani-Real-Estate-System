import { useState } from "react";
import ReservationHeader from "../components/reservations/ReservationHeader";
import ReservationsPanel from "../components/reservations/ReservationsPanel";
import ReservationTabs from "../components/reservations/ReservationTabs";
import NeedRequestsPanel from "../components/reservations/needs/NeedRequestsPanel";
import { PERMISSIONS } from "../constants/permissions";
import { useCan } from "../hooks/useCurrentUser";

function Reservations() {
  const canSeeNeeds = useCan()(PERMISSIONS.needsManage);
  const [activeTab, setActiveTab] = useState("reservations");

  return (
    <div className="p-8">
      <ReservationHeader />
      {canSeeNeeds && <ReservationTabs activeTab={activeTab} setActiveTab={setActiveTab} />}
      {activeTab === "reservations" ? <ReservationsPanel /> : <NeedRequestsPanel />}
    </div>
  );
}

export default Reservations;
