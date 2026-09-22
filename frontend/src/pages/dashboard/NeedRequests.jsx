import React, { useState, useEffect } from "react";
import { HelpCircle } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import NeedRequestToolbar from "../../components/reservations/needs/NeedRequestToolbar";
import NeedRequestTable from "../../components/reservations/needs/NeedRequestTable";
import NeedRequestDetails from "../../components/reservations/needs/NeedRequestDetails";
import {
  getNeedRequests,
  deleteNeedRequest,
  updateNeedRequest,
} from "../../services/needRequestService";
import Swal from "sweetalert2";

function NeedRequests() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [requestType, setRequestType] = useState("");
  const [needRequests, setNeedRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadNeedRequests = async () => {
    try {
      setLoading(true);
      const data = await getNeedRequests();
      setNeedRequests(data || []);
    } catch (error) {
      console.error("فشل تحميل طلبات البحث:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNeedRequests();
  }, []);

  const filteredRequests = needRequests.filter((request) => {
    const matchSearch =
      request.name?.toLowerCase().includes(search.toLowerCase()) ||
      request.phone?.includes(search) ||
      request.location?.toLowerCase().includes(search.toLowerCase());

    const matchStatus = !status || request.status === status;
    const matchType = !requestType || request.listing_type === requestType;

    return matchSearch && matchStatus && matchType;
  });

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن تتمكن من استرجاع هذا الطلب!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    });

    if (result.isConfirmed) {
      try {
        await deleteNeedRequest(id);
        setNeedRequests((prev) => prev.filter((item) => item.id !== id));
        if (selectedRequest?.id === id) setSelectedRequest(null);
        Swal.fire("تم الحذف!", "تم حذف الطلب بنجاح.", "success");
      } catch (error) {
        Swal.fire("خطأ", "تعذر حذف الطلب.", "error");
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateNeedRequest(id, { status: newStatus });
      setNeedRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
      if (selectedRequest?.id === id) {
        setSelectedRequest((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
              style={{ backgroundColor: COFFEE.gold }}
            >
              <HelpCircle className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold" style={{ color: COFFEE.dark }}>
              طلبات البحث (محتاج إيه؟)
            </h1>
          </div>
          <p className="text-stone-500 mt-2">
            متابعة طلبات العقارات والبحث المرسلة من قبل عملاء الموقع
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <NeedRequestToolbar
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        requestType={requestType}
        setRequestType={setRequestType}
      />

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-stone-400">
          جاري تحميل الطلبات...
        </div>
      ) : (
        <NeedRequestTable
          requests={filteredRequests}
          onSelect={(req) => setSelectedRequest(req)}
          onDelete={handleDelete}
        />
      )}

      {/* Details Drawer */}
      {selectedRequest && (
        <NeedRequestDetails
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}

export default NeedRequests;
