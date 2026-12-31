"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  RotateCcw,
  Truck,
  Users,
} from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import Tabs from "@/components/dashboard/shared/Tabs";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

import DeliveriesStats from "@/components/dashboard/deliveries/DeliveriesStats";
import PersonnelStats from "@/components/dashboard/deliveries/PersonnelStats";
import DeliveriesTable from "@/components/dashboard/deliveries/DeliveriesTable";
import PersonnelTable from "@/components/dashboard/deliveries/PersonnelTable";
import DeliveryDialog from "@/components/dashboard/deliveries/DeliveryDialog";
import PersonnelDialog from "@/components/dashboard/deliveries/PersonnelDialog";

import useDeliveries from "@/hooks/useDeliveries";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  Delivery,
  DeliveryPayload,
  DeliveryUpdatePayload,
  DeliveryPersonnel,
  PersonnelPayload,
  DeliveryStatus,
} from "@/types/delivery";

type ActiveTab = "deliveries" | "personnel";
type DialogMode = "create" | "edit" | "view";

const deliveryStatusOptions = [
  { label: "قيد الانتظار", value: "PENDING" },
  { label: "تم تعيين مندوب", value: "ASSIGNED" },
  { label: "تم استلام الطلب", value: "PICKED_UP" },
  { label: "في الطريق", value: "ON_THE_WAY" },
  { label: "تم التوصيل", value: "DELIVERED" },
  { label: "فشل التوصيل", value: "FAILED" },
  { label: "ملغاة", value: "CANCELLED" },
];

const vehicleOptions = [
  { label: "دراجة نارية", value: "MOTORCYCLE" },
  { label: "سيارة", value: "CAR" },
  { label: "دراجة هوائية", value: "BICYCLE" },
  { label: "أخرى", value: "OTHER" },
];

const inputClassName =
  "h-10 w-full min-w-0 sm:w-[180px] sm:flex-none rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

const searchClassName =
  "h-10 w-full min-w-[220px] flex-1 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export default function DeliveriesPage() {
  const {
    deliveries,
    deliveryPagination,
    deliveryStats,
    deliveryFilters,
    deliveryLoading,
    deliveryError,

    personnel,
    personnelPagination,
    personnelStats,
    personnelFilters,
    personnelLoading,
    personnelError,

    submitting,

    updateDeliveryFilters,
    updatePersonnelFilters,

    refreshDeliveries,
    refreshPersonnel,

    createDelivery,
    updateDelivery,

    createPersonnel,
    updatePersonnel,
    deletePersonnel,

    getDeliveryById,
    getPersonnelById,
  } = useDeliveries();

  const [activeTab, setActiveTab] =
    useState<ActiveTab>("deliveries");

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);

  const [deliveryDialogOpen, setDeliveryDialogOpen] =
    useState(false);

  const [personnelDialogOpen, setPersonnelDialogOpen] =
    useState(false);

  const [dialogMode, setDialogMode] =
    useState<DialogMode>("create");

  const [selectedDelivery, setSelectedDelivery] =
    useState<Delivery | null>(null);

  const [selectedPersonnel, setSelectedPersonnel] =
    useState<DeliveryPersonnel | null>(null);

  useEffect(() => {
    const loadBranches = async () => {
      try {
        setBranchesLoading(true);

        const response =
          await branchService.getAvailableForTransactions();

        setBranches(response.data.items);
      } catch {
        setBranches([]);
      } finally {
        setBranchesLoading(false);
      }
    };

    void loadBranches();
  }, []);

  const branchOptions = branches.map((branch) => ({
    label: branch.branch_name,
    value: String(branch.branch_id),
  }));

  // فتح حوار إنشاء عملية توصيل
  const handleCreateDelivery = () => {
    setSelectedDelivery(null);
    setDialogMode("create");
    setDeliveryDialogOpen(true);
  };

  // عرض تفاصيل عملية توصيل
  const handleViewDelivery = async (delivery: Delivery) => {
    try {
      const response = await getDeliveryById(delivery.delivery_id);

      setSelectedDelivery(response.data);
      setDialogMode("view");
      setDeliveryDialogOpen(true);
    } catch (error) {
      console.error("تعذر تحميل تفاصيل التوصيل:", error);
    }
  };

  // تعديل عملية توصيل
  const handleEditDelivery = async (delivery: Delivery) => {
    try {
      const response = await getDeliveryById(delivery.delivery_id);

      setSelectedDelivery(response.data);
      setDialogMode("edit");
      setDeliveryDialogOpen(true);
    } catch (error) {
      console.error("تعذر تحميل تفاصيل التوصيل:", error);
    }
  };

  // حفظ عملية التوصيل
  const handleDeliverySubmit = async (
    payload: DeliveryPayload | DeliveryUpdatePayload
  ) => {
    if (dialogMode === "edit" && selectedDelivery) {
      await updateDelivery(
        selectedDelivery.delivery_id,
        payload as DeliveryUpdatePayload
      );
    } else {
      await createDelivery(payload as DeliveryPayload);
    }

    setDeliveryDialogOpen(false);
    setSelectedDelivery(null);
  };

  // فتح حوار إنشاء مندوب
  const handleCreatePersonnel = () => {
    setSelectedPersonnel(null);
    setDialogMode("create");
    setPersonnelDialogOpen(true);
  };

  // عرض تفاصيل المندوب
  const handleViewPersonnel = async (
    person: DeliveryPersonnel
  ) => {
    try {
      const response = await getPersonnelById(
        person.delivery_person_id
      );

      setSelectedPersonnel(response.data);
      setDialogMode("view");
      setPersonnelDialogOpen(true);
    } catch (error) {
      console.error("تعذر تحميل بيانات المندوب:", error);
    }
  };

  // تعديل بيانات المندوب
  const handleEditPersonnel = async (
    person: DeliveryPersonnel
  ) => {
    try {
      const response = await getPersonnelById(
        person.delivery_person_id
      );

      setSelectedPersonnel(response.data);
      setDialogMode("edit");
      setPersonnelDialogOpen(true);
    } catch (error) {
      console.error("تعذر تحميل بيانات المندوب:", error);
    }
  };

  // حفظ بيانات المندوب
  const handlePersonnelSubmit = async (
    payload: PersonnelPayload
  ) => {
    if (dialogMode === "edit" && selectedPersonnel) {
      await updatePersonnel(
        selectedPersonnel.delivery_person_id,
        payload
      );
    } else {
      await createPersonnel(payload);
    }

    setPersonnelDialogOpen(false);
    setSelectedPersonnel(null);
  };

  // تفعيل أو تعطيل المندوب
  const handleTogglePersonnelStatus = async (
    person: DeliveryPersonnel
  ) => {
    try {
      if (person.is_active) {
        await deletePersonnel(person.delivery_person_id);
      } else {
        await updatePersonnel(person.delivery_person_id, {
          is_active: true,
        });
      }
    } catch (error) {
      console.error("تعذر تحديث حالة المندوب:", error);
    }
  };

  // إعادة تعيين فلاتر عمليات التوصيل
  const resetDeliveryFilters = () => {
    updateDeliveryFilters({
      search: "",
      branch_id: "",
      delivery_person_id: "",
      status: "",
      date_from: "",
      date_to: "",
      page: 1,
    });
  };

  // إعادة تعيين فلاتر مناديب التوصيل
  const resetPersonnelFilters = () => {
    updatePersonnelFilters({
      search: "",
      is_active: "",
      vehicle_type: "",
      page: 1,
    });
  };

  const tabs = [
    {
      id: "deliveries",
      label: "التوصيل",
      icon: <Truck size={17} />,
      count: deliveryPagination.total,
    },
    {
      id: "personnel",
      label: "مناديب التوصيل",
      icon: <Users size={17} />,
      count: personnelPagination.total,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة التوصيل"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={
              activeTab === "deliveries"
                ? handleCreateDelivery
                : handleCreatePersonnel
            }
            className="h-10 px-4"
          >
            <Plus size={18} />
            {activeTab === "deliveries"
              ? "إضافة عملية توصيل"
              : "إضافة مندوب"}
          </Button>
        }
      />

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tabId) =>
          setActiveTab(tabId as ActiveTab)
        }
        ariaLabel="أقسام إدارة التوصيل"
      />

      {activeTab === "deliveries" && (
        <div className="space-y-6">
          <DeliveriesStats stats={deliveryStats} />

          {deliveryError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-light p-3 text-sm text-danger"
            >
              {deliveryError}
            </div>
          )}

          <TableFilters
            title="تصفية عمليات التوصيل"
            description="ابحث وفلتر عمليات التوصيل حسب البيانات المطلوبة"
          >
            <input
              type="text"
              placeholder="بحث برقم الطلب أو العميل..."
              value={deliveryFilters.search}
              onChange={(event) =>
                updateDeliveryFilters({
                  search: event.target.value,
                  page: 1,
                })
              }
              className={searchClassName}
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              options={branchOptions}
              value={deliveryFilters.branch_id}
              onChange={(event) =>
                updateDeliveryFilters({
                  branch_id: event.target.value,
                  page: 1,
                })
              }
              placeholder={
                branchesLoading
                  ? "جاري تحميل الفروع..."
                  : "كل الفروع"
              }
              disabled={branchesLoading}
              selectSize="md"
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              options={deliveryStatusOptions}
              value={deliveryFilters.status}
              onChange={(event) =>
                updateDeliveryFilters({
                  status: event.target.value as DeliveryStatus | "",
                  page: 1,
                })
              }
              placeholder="كل الحالات"
              selectSize="md"
            />

            <input
              type="date"
              aria-label="من تاريخ"
              value={deliveryFilters.date_from}
              onChange={(event) =>
                updateDeliveryFilters({
                  date_from: event.target.value,
                  page: 1,
                })
              }
              className={inputClassName}
            />

            <input
              type="date"
              aria-label="إلى تاريخ"
              value={deliveryFilters.date_to}
              onChange={(event) =>
                updateDeliveryFilters({
                  date_to: event.target.value,
                  page: 1,
                })
              }
              className={inputClassName}
            />

            <Button
              type="button"
              variant="filter"
              onClick={resetDeliveryFilters}
              className="h-10 px-4"
            >
              <RotateCcw size={16} />
              إعادة تعيين الفلاتر
            </Button>
          </TableFilters>

          <DeliveriesTable
            deliveries={deliveries}
            pagination={deliveryPagination}
            onView={handleViewDelivery}
            onEdit={handleEditDelivery}
            onPageChange={(page) =>
              updateDeliveryFilters({ page })
            }
            submitting={submitting}
            loading={deliveryLoading}
          />
        </div>
      )}

      {activeTab === "personnel" && (
        <div className="space-y-6">
          <PersonnelStats stats={personnelStats} />

          {personnelError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-light p-3 text-sm text-danger"
            >
              {personnelError}
            </div>
          )}

          <TableFilters
            title="تصفية مناديب التوصيل"
            description="ابحث عن المناديب وفلتر حسب الحالة ونوع المركبة"
          >
            <input
              type="text"
              placeholder="بحث باسم المندوب أو رقم الهاتف..."
              value={personnelFilters.search}
              onChange={(event) =>
                updatePersonnelFilters({
                  search: event.target.value,
                  page: 1,
                })
              }
              className={searchClassName}
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              options={[
                { label: "نشط", value: "true" },
                { label: "غير نشط", value: "false" },
              ]}
              value={personnelFilters.is_active}
              onChange={(event) =>
                updatePersonnelFilters({
                  is_active: event.target.value,
                  page: 1,
                })
              }
              placeholder="كل الحالات"
              selectSize="md"
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              options={vehicleOptions}
              value={personnelFilters.vehicle_type}
              onChange={(event) =>
                updatePersonnelFilters({
                  vehicle_type: event.target.value,
                  page: 1,
                })
              }
              placeholder="كل أنواع المركبات"
              selectSize="md"
            />

            <Button
              type="button"
              variant="filter"
              onClick={resetPersonnelFilters}
              className="h-10 px-4"
            >
              <RotateCcw size={16} />
              إعادة تعيين الفلاتر
            </Button>
          </TableFilters>

          <PersonnelTable
            personnel={personnel}
            pagination={personnelPagination}
            onView={handleViewPersonnel}
            onEdit={handleEditPersonnel}
            onToggleStatus={handleTogglePersonnelStatus}
            onPageChange={(page) =>
              updatePersonnelFilters({ page })
            }
            submitting={submitting}
            loading={personnelLoading}
          />
        </div>
      )}

      <DeliveryDialog
        open={deliveryDialogOpen}
        delivery={selectedDelivery}
        submitting={submitting}
        mode={dialogMode}
        onClose={() => {
          setDeliveryDialogOpen(false);
          setSelectedDelivery(null);
        }}
        onSubmit={handleDeliverySubmit}
      />

      <PersonnelDialog
        open={personnelDialogOpen}
        personnel={selectedPersonnel}
        submitting={submitting}
        mode={dialogMode}
        onClose={() => {
          setPersonnelDialogOpen(false);
          setSelectedPersonnel(null);
        }}
        onSubmit={handlePersonnelSubmit}
      />
    </div>
  );
}