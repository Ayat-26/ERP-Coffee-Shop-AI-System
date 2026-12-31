"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  RotateCcw,
  Users,
  MessageSquare,
} from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import Pagination from "@/components/dashboard/shared/Pagination";
import Tabs from "@/components/dashboard/shared/Tabs";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import SearchInput from "@/components/dashboard/shared/SearchInput";
import CustomersStats from "@/components/dashboard/customers/CustomersStats";
import CustomersTable from "@/components/dashboard/customers/CustomersTable";
import CustomerDialog from "@/components/dashboard/customers/CustomerDialog";
import CustomerDetailsDialog from "@/components/dashboard/customers/CustomerDetailsDialog";
import CustomerAddressDialog from "@/components/dashboard/customers/CustomerAddressDialog";
import CustomerFeedbackStats from "@/components/dashboard/customers/CustomerFeedbackStats";
import CustomerFeedbackTable from "@/components/dashboard/customers/CustomerFeedbackTable";
import CustomerFeedbackDialog from "@/components/dashboard/customers/CustomerFeedbackDialog";
import CustomerFeedbackDetailsDialog from "@/components/dashboard/customers/CustomerFeedbackDetailsDialog";

import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

import useCustomers from "@/hooks/useCustomers";
import useCustomerFeedback from "@/hooks/useCustomerFeedback";

import { customerService } from "@/services/customer.service";
import { branchService } from "@/services/branch.service";

import type {
  Customer,
  CustomerAddress,
  CustomerAddressPayload,
  CustomerFeedback,
  CustomerFeedbackSentiment,
} from "@/types/customer";

import type { Branch } from "@/types/branch";

type ActiveTab = "customers" | "feedback";
type DialogMode = "create" | "edit";

export default function CustomersPage() {
  const customersHook = useCustomers();
  const feedbackHook = useCustomerFeedback();

  const [activeTab, setActiveTab] = useState<ActiveTab>("customers");

  const [branches, setBranches] = useState<Branch[]>([]);

  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [customerDialogMode, setCustomerDialogMode] =
    useState<DialogMode>("create");
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  const [customerDetailsOpen, setCustomerDetailsOpen] = useState(false);

  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] =
    useState<CustomerAddress | null>(null);

  const [addressSubmitting, setAddressSubmitting] = useState(false);
  const [addressDeleteOpen, setAddressDeleteOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] =
    useState<CustomerAddress | null>(null);

  const [customerDeleteOpen, setCustomerDeleteOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] =
    useState<Customer | null>(null);

  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [feedbackDialogMode, setFeedbackDialogMode] =
    useState<DialogMode>("create");
  const [selectedFeedback, setSelectedFeedback] =
    useState<CustomerFeedback | null>(null);

  const [feedbackDetailsOpen, setFeedbackDetailsOpen] = useState(false);
  const [feedbackDeleteOpen, setFeedbackDeleteOpen] = useState(false);
  const [feedbackToDelete, setFeedbackToDelete] =
    useState<CustomerFeedback | null>(null);

  const [feedbackDeleteSubmitting, setFeedbackDeleteSubmitting] =
    useState(false);

  const [customerDeleteSubmitting, setCustomerDeleteSubmitting] =
    useState(false);

  const [addressDeleteSubmitting, setAddressDeleteSubmitting] =
    useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadBranches() {
      try {
        const response = await branchService.getAvailableForTransactions();

        if (mounted) {
          setBranches(response.data.items);
        }
      } catch (error) {
        console.error("تعذر تحميل الفروع:", error);
      }
    }

    void loadBranches();

    return () => {
      mounted = false;
    };
  }, []);

  const branchOptions = useMemo(
    () => [
      { value: "", label: "جميع الفروع" },
      ...branches.map((branch) => ({
        value: String(branch.branch_id),
        label: branch.branch_name,
      })),
    ],
    [branches]
  );

  const customerTabs = [
    {
      id: "customers",
      label: "العملاء",
      icon: <Users size={16} />,
      count: customersHook.pagination.total,
    },
    {
      id: "feedback",
      label: "آراء العملاء",
      icon: <MessageSquare size={16} />,
      count: feedbackHook.pagination.total,
    },
  ];

  function openCreateCustomer() {
    setCustomerDialogMode("create");
    setSelectedCustomer(null);
    setCustomerDialogOpen(true);
  }

  function openEditCustomer(customer: Customer) {
    setCustomerDialogMode("edit");
    setSelectedCustomer(customer);
    setCustomerDialogOpen(true);
  }

  function openCustomerDetails(customer: Customer) {
    setSelectedCustomer(customer);
    setCustomerDetailsOpen(true);
  }

  function openDeleteCustomer(customer: Customer) {
    setCustomerToDelete(customer);
    setCustomerDeleteOpen(true);
  }

  async function saveCustomer(
    values: Parameters<typeof customersHook.createCustomer>[0]
  ) {
    if (customerDialogMode === "create") {
      await customersHook.createCustomer(values);
    } else if (selectedCustomer) {
      await customersHook.updateCustomer(
        selectedCustomer.customer_id,
        values
      );
    }

    setCustomerDialogOpen(false);
    setSelectedCustomer(null);
  }

  async function confirmDeleteCustomer() {
    if (!customerToDelete) return;

    try {
      setCustomerDeleteSubmitting(true);

      await customersHook.deleteCustomer(
        customerToDelete.customer_id
      );

      setCustomerDeleteOpen(false);
      setCustomerToDelete(null);
    } finally {
      setCustomerDeleteSubmitting(false);
    }
  }

  function openCreateAddress() {
    setSelectedAddress(null);
    setAddressDialogOpen(true);
  }

  function openEditAddress(address: CustomerAddress) {
    setSelectedAddress(address);
    setAddressDialogOpen(true);
  }

  // ✅ فتح نافذة إضافة عنوان مباشرة من قائمة إجراءات الجدول
  function openAddAddressForCustomer(customer: Customer) {
    setSelectedCustomer(customer);
    setSelectedAddress(null);
    setAddressDialogOpen(true);
  }

  async function saveAddress(values: CustomerAddressPayload) {
    if (!selectedCustomer) return;

    const wasDetailsOpen = customerDetailsOpen;

    try {
      setAddressSubmitting(true);

      if (selectedAddress) {
        await customerService.updateAddress(
          selectedCustomer.customer_id,
          selectedAddress.address_id,
          values
        );
      } else {
        await customerService.createAddress(
          selectedCustomer.customer_id,
          values
        );
      }

      setAddressDialogOpen(false);
      setSelectedAddress(null);

      await customersHook.refresh();

      // ✅ نعيد فتح نافذة التفاصيل فقط إذا كانت مفتوحة أصلاً
      if (wasDetailsOpen) {
        setCustomerDetailsOpen(false);
        setCustomerDetailsOpen(true);
      }
    } finally {
      setAddressSubmitting(false);
    }
  }

  function openDeleteAddress(address: CustomerAddress) {
    setAddressToDelete(address);
    setAddressDeleteOpen(true);
  }

  async function confirmDeleteAddress() {
    if (!selectedCustomer || !addressToDelete) return;

    const wasDetailsOpen = customerDetailsOpen;

    try {
      setAddressDeleteSubmitting(true);

      await customerService.deleteAddress(
        selectedCustomer.customer_id,
        addressToDelete.address_id
      );

      setAddressDeleteOpen(false);
      setAddressToDelete(null);

      // ✅ نعيد فتح نافذة التفاصيل فقط إذا كانت مفتوحة أصلاً
      if (wasDetailsOpen) {
        setCustomerDetailsOpen(false);
        setCustomerDetailsOpen(true);
      }
    } finally {
      setAddressDeleteSubmitting(false);
    }
  }

  function openCreateFeedback() {
    setFeedbackDialogMode("create");
    setSelectedFeedback(null);
    setFeedbackDialogOpen(true);
  }

  function openEditFeedback(item: CustomerFeedback) {
    setFeedbackDialogMode("edit");
    setSelectedFeedback(item);
    setFeedbackDialogOpen(true);
  }

  function openFeedbackDetails(item: CustomerFeedback) {
    setSelectedFeedback(item);
    setFeedbackDetailsOpen(true);
  }

  function openDeleteFeedback(item: CustomerFeedback) {
    setFeedbackToDelete(item);
    setFeedbackDeleteOpen(true);
  }

  async function confirmDeleteFeedback() {
    if (!feedbackToDelete) return;

    try {
      setFeedbackDeleteSubmitting(true);

      await feedbackHook.deleteFeedback(
        feedbackToDelete.feedback_id
      );

      setFeedbackDeleteOpen(false);
      setFeedbackToDelete(null);
    } finally {
      setFeedbackDeleteSubmitting(false);
    }
  }

  async function saveFeedback(
    values: Parameters<typeof feedbackHook.createFeedback>[0]
  ) {
    if (feedbackDialogMode === "create") {
      await feedbackHook.createFeedback(values);
    } else if (selectedFeedback) {
      await feedbackHook.updateFeedback(
        selectedFeedback.feedback_id,
        values
      );
    }

    setFeedbackDialogOpen(false);
    setSelectedFeedback(null);
  }

  function resetCustomerFilters() {
    customersHook.updateFilters({
      search: "",
      customer_type: "",
      is_active: "",
      page: 1,
    });
  }

  function resetFeedbackFilters() {
    feedbackHook.updateFilters({
      search: "",
      rating: "",
      sentiment: "",
      branch_id: "",
      page: 1,
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة العملاء"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={
              activeTab === "customers"
                ? openCreateCustomer
                : openCreateFeedback
            }
          >
            <Plus size={17} />
            {activeTab === "customers"
              ? "إضافة عميل"
              : "إضافة رأي"}
          </Button>
        }
      />

      <Tabs
        tabs={customerTabs}
        activeTab={activeTab}
        onChange={(tab) => setActiveTab(tab as ActiveTab)}
        ariaLabel="أقسام إدارة العملاء"
      />

      {activeTab === "customers" && (
        <div className="space-y-5">
          <CustomersStats stats={customersHook.stats} />

          {customersHook.error && (
            <div className="rounded-lg bg-danger-light p-3 text-sm text-danger">
              {customersHook.error}
            </div>
          )}

          <TableFilters
            title="تصفية العملاء"
            description="ابحث عن العملاء وحدد نوع العميل وحالته"
          >
            <div className="w-full min-w-[200px] flex-1">
              <SearchInput
                value={customersHook.filters.search}
                onChange={(value) =>
                  customersHook.updateFilters({
                    search: value,
                    page: 1,
                  })
                }
                placeholder="ابحث بالاسم أو رقم العميل أو الهاتف..."
              />
            </div>

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              name="customer_type"
              value={customersHook.filters.customer_type}
              onChange={(event) =>
                customersHook.updateFilters({
                  customer_type: event.target.value as
                    | ""
                    | "INDIVIDUAL"
                    | "CORPORATE",
                  page: 1,
                })
              }
              options={[
                { value: "", label: "جميع الأنواع" },
                { value: "INDIVIDUAL", label: "فرد" },
                { value: "CORPORATE", label: "شركة" },
              ]}
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              name="is_active"
              value={customersHook.filters.is_active}
              onChange={(event) =>
                customersHook.updateFilters({
                  is_active: event.target.value,
                  page: 1,
                })
              }
              options={[
                { value: "", label: "جميع الحالات" },
                { value: "true", label: "نشط" },
                { value: "false", label: "غير نشط" },
              ]}
            />

            <Button
              type="button"
              variant="filter"
              onClick={resetCustomerFilters}
              className="h-10 px-4"
            >
              <RotateCcw size={16} />
              إعادة تعيين الفلاتر
            </Button>
          </TableFilters>

          <CustomersTable
            customers={customersHook.customers}
            loading={customersHook.loading}
            onView={openCustomerDetails}
            onEdit={openEditCustomer}
            onDelete={openDeleteCustomer}
            onAddAddress={openAddAddressForCustomer}
          />

          <Pagination
            currentPage={customersHook.pagination.current_page}
            totalPages={customersHook.pagination.last_page}
            totalItems={customersHook.pagination.total}
            perPage={customersHook.pagination.per_page}
            onPageChange={(page) =>
              customersHook.updateFilters({ page })
            }
            disabled={customersHook.loading}
          />
        </div>
      )}

      {activeTab === "feedback" && (
        <div className="space-y-5">
          <CustomerFeedbackStats stats={feedbackHook.stats} />

          {feedbackHook.error && (
            <div className="rounded-lg bg-danger-light p-3 text-sm text-danger">
              {feedbackHook.error}
            </div>
          )}

          <TableFilters
            title="تصفية آراء العملاء"
            description="ابحث وحدد التقييم وتحليل المشاعر والفرع"
          >
            <div className="w-full min-w-[200px] flex-1">
              <SearchInput
                value={feedbackHook.filters.search}
                onChange={(value) =>
                  feedbackHook.updateFilters({
                    search: value,
                    page: 1,
                  })
                }
                placeholder="ابحث في آراء العملاء..."
              />
            </div>

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              name="rating"
              value={
                feedbackHook.filters.rating === ""
                  ? ""
                  : String(feedbackHook.filters.rating)
              }
              onChange={(event) =>
                feedbackHook.updateFilters({
                  rating:
                    event.target.value === ""
                      ? ""
                      : Number(event.target.value),
                  page: 1,
                })
              }
              options={[
                { value: "", label: "جميع التقييمات" },
                { value: "5", label: "5 نجوم" },
                { value: "4", label: "4 نجوم" },
                { value: "3", label: "3 نجوم" },
                { value: "2", label: "نجمتان" },
                { value: "1", label: "نجمة واحدة" },
              ]}
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              name="sentiment"
              value={feedbackHook.filters.sentiment}
              onChange={(event) =>
                feedbackHook.updateFilters({
                  sentiment: event.target.value as
                    | ""
                    | CustomerFeedbackSentiment,
                  page: 1,
                })
              }
              options={[
                { value: "", label: "جميع المشاعر" },
                { value: "POSITIVE", label: "إيجابي" },
                { value: "NEGATIVE", label: "سلبي" },
                { value: "NEUTRAL", label: "محايد" },
                { value: "MIXED", label: "مختلط" },
              ]}
            />

            <Select
              wrapperClassName="w-full sm:w-[170px] sm:flex-none"
              name="branch_id"
              value={feedbackHook.filters.branch_id}
              onChange={(event) =>
                feedbackHook.updateFilters({
                  branch_id: event.target.value,
                  page: 1,
                })
              }
              options={branchOptions}
            />

            <Button
              type="button"
              variant="filter"
              onClick={resetFeedbackFilters}
              className="h-10 px-4"
            >
              <RotateCcw size={16} />
              إعادة تعيين الفلاتر
            </Button>
          </TableFilters>

          <CustomerFeedbackTable
            feedback={feedbackHook.feedback}
            loading={feedbackHook.loading}
            onView={openFeedbackDetails}
            onEdit={openEditFeedback}
            onDelete={openDeleteFeedback}
          />

          <Pagination
            currentPage={feedbackHook.pagination.current_page}
            totalPages={feedbackHook.pagination.last_page}
            totalItems={feedbackHook.pagination.total}
            perPage={feedbackHook.pagination.per_page}
            onPageChange={(page) =>
              feedbackHook.updateFilters({ page })
            }
            disabled={feedbackHook.loading}
          />
        </div>
      )}

      <CustomerDialog
        open={customerDialogOpen}
        onClose={() => {
          setCustomerDialogOpen(false);
          setSelectedCustomer(null);
        }}
        customer={
          customerDialogMode === "edit"
            ? selectedCustomer
            : null
        }
        submitting={customersHook.submitting}
        onSubmit={saveCustomer}
      />

      <CustomerDetailsDialog
        open={customerDetailsOpen}
        onClose={() => setCustomerDetailsOpen(false)}
        customer={selectedCustomer}
        onAddAddress={openCreateAddress}
        onEditAddress={openEditAddress}
        onDeleteAddress={openDeleteAddress}
      />

      <CustomerAddressDialog
        open={addressDialogOpen}
        onClose={() => {
          setAddressDialogOpen(false);
          setSelectedAddress(null);
        }}
        address={selectedAddress}
        submitting={addressSubmitting}
        onSubmit={saveAddress}
      />

      <CustomerFeedbackDialog
        open={feedbackDialogOpen}
        onClose={() => {
          setFeedbackDialogOpen(false);
          setSelectedFeedback(null);
        }}
        feedback={
          feedbackDialogMode === "edit"
            ? selectedFeedback
            : null
        }
        submitting={feedbackHook.submitting}
        onSubmit={saveFeedback}
      />

      <CustomerFeedbackDetailsDialog
        open={feedbackDetailsOpen}
        onClose={() => setFeedbackDetailsOpen(false)}
        feedback={selectedFeedback}
      />

      <ConfirmDialog
        open={customerDeleteOpen}
        onClose={() => {
          setCustomerDeleteOpen(false);
          setCustomerToDelete(null);
        }}
        onConfirm={confirmDeleteCustomer}
        title="حذف العميل"
        message={`هل أنت متأكد من حذف العميل "${customerToDelete?.full_name ?? ""}"؟`}
        confirmLabel="حذف العميل"
        loading={customerDeleteSubmitting}
        variant="danger"
      />

      <ConfirmDialog
        open={feedbackDeleteOpen}
        onClose={() => {
          setFeedbackDeleteOpen(false);
          setFeedbackToDelete(null);
        }}
        onConfirm={confirmDeleteFeedback}
        title="حذف رأي العميل"
        message="هل أنت متأكد من حذف هذا الرأي؟ لا يمكن التراجع عن هذه العملية."
        confirmLabel="حذف الرأي"
        loading={feedbackDeleteSubmitting}
        variant="danger"
      />

      <ConfirmDialog
        open={addressDeleteOpen}
        onClose={() => {
          setAddressDeleteOpen(false);
          setAddressToDelete(null);
        }}
        onConfirm={confirmDeleteAddress}
        title="حذف عنوان العميل"
        message={`هل أنت متأكد من حذف العنوان "${addressToDelete?.label ?? addressToDelete?.address_text ?? ""}"؟`}
        confirmLabel="حذف العنوان"
        loading={addressDeleteSubmitting}
        variant="danger"
      />
    </div>
  );
}