"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "../../../../context/auth-context";
import { apiClient, extractList } from "../../../../lib/api-client";
import { useActiveInvoiceTheme } from "@/lib/use-active-invoice-theme";
import { DEFAULT_PAYMENT_MODE } from "@/lib/payment-modes";
import { DynamicThemedInvoice } from "@/components/invoice/dynamic-themed-invoice";
import { AddItemsModal, CatalogItem } from "../../../../components/invoice/add-items-modal";
import { SignatureModal } from "../../../../components/invoice/signature-modal";
import {
  DocumentHeaderCard,
  DocumentInfoStrip,
  DocumentItemsCard,
  DocumentNotesAndTermsCard,
  DocumentAdditionalInfoCard,
  DocumentSummaryCard,
  DocumentPaymentCard,
  DocumentBottomBar,
  PartySelectorCompact,
  CleanNumberInput,
} from "@/components/document-studio";
import { INDIAN_STATES, resolvePartyStateCode, getStateDisplayName } from "@/shared-types";
import { AlertTriangle, X, Printer, Package, Coins, Landmark, Handshake } from "lucide-react";
import { CustomSelect } from "@/components/ui/dropdown-system";
import { formatDate } from "@/lib/date-utils";

interface Party {
  id: string;
  name: string;
  phone?: string;
  gstin?: string;
  stateCode?: string;
  type?: string;
  balance?: number;
  billingAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  shippingAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
}

interface SalesInvoiceOption {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  grandTotal: number;
  balanceAmount: number;
  items: Array<{
    id: string;
    itemId: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    taxableAmount: number;
    totalAmount: number;
    item?: {
      id: string;
      name: string;
      sku?: string;
      hsnCode?: string;
    };
  }>;
}

interface ReturnLineItem {
  id: string;
  salesItemId?: string;
  itemId?: string;
  name: string;
  description: string;
  hsn: string;
  quantity: number;
  maxQuantity?: number;
  invoicedQty?: number;
  returnedQty?: number;
  unit: string;
  unitPrice: number;
  discountValue: number;
  discountType: "PERCENT" | "FIXED";
  taxRate: number;
}

const GST_RATES = [
  { label: "0%", value: 0 },
  { label: "2.5%", value: 2.5 },
  { label: "3%", value: 3 },
  { label: "5%", value: 5 },
  { label: "12%", value: 12 },
  { label: "18%", value: 18 },
  { label: "28%", value: 28 },
  { label: "Exempt", value: 0 },
];

function formatInr(val: number | string): string {
  const num = Number(val) || 0;
  return (
    "₹ " +
    num.toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
}

function formatDisplayDate(val?: string): string {
  return formatDate(val, "—");
}

export default function CreateCreditNotePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isDebitNote = pathname.includes("/debit-note");
  const editId = searchParams.get("edit");
  const duplicateId = searchParams.get("duplicate");
  const invoiceParamId = searchParams.get("invoiceId");
  const { lang, tenantContext, currentCompany } = useAuth();
  const { state: activeInvoiceTheme } = useActiveInvoiceTheme(currentCompany?.id);
  const docLabel = isDebitNote ? "Debit Note" : "Credit Note";

  // Mode: Edit vs Preview
  const [activeMode, setActiveMode] = useState<"edit" | "preview">("edit");

  // Party State
  const [parties, setParties] = useState<Party[]>([]);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [partySearchQuery, setPartySearchQuery] = useState("");
  const partyDropdownRef = useRef<HTMLDivElement>(null);
  const partySearchInputRef = useRef<HTMLInputElement>(null);

  // Return Document Details
  const [returnNumber, setReturnNumber] = useState("1");
  const [returnDate, setReturnDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Link to Sales Invoice
  const [invoices, setInvoices] = useState<SalesInvoiceOption[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<SalesInvoiceOption | null>(null);
  const [isInvoiceDropdownOpen, setIsInvoiceDropdownOpen] = useState(false);
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const invoiceDropdownRef = useRef<HTMLDivElement>(null);

  // Items State
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [lineItems, setLineItems] = useState<ReturnLineItem[]>([]);
  const [isAddItemsModalOpen, setIsAddItemsModalOpen] = useState(false);

  // Bottom Fields: Notes, Terms, Additional Charges, Discount
  const [showNotes, setShowNotes] = useState(false);
  const [activeNotesTab, setActiveNotesTab] = useState<"notes" | "terms">("notes");
  const [transportMode, setTransportMode] = useState("Road");
  const [vehicleNo, setVehicleNo] = useState("");
  const [ewayBillNo, setEwayBillNo] = useState("");
  const [dispatchDate, setDispatchDate] = useState("");
  const [notes, setNotes] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [terms, setTerms] = useState("");

  const [showAdditionalCharges, setShowAdditionalCharges] = useState(false);
  const [additionalCharges, setAdditionalCharges] = useState<number>(0);
  const [additionalChargeLabel, setAdditionalChargeLabel] = useState("Shipping & Handling");

  const [showDiscount, setShowDiscount] = useState(false);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const [autoRoundOff, setAutoRoundOff] = useState(true);

  // Refund / Payment Received
  const [amountReceived, setAmountReceived] = useState<string>("");
  const [paymentMode, setPaymentMode] = useState<string>(DEFAULT_PAYMENT_MODE);
  const [isMarkAsFullyPaid, setIsMarkAsFullyPaid] = useState(false);

  // Signature
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  // Credit Note Mode & GST Category
  const [creditNoteType, setCreditNoteType] = useState<"ITEM_BASED" | "AMOUNT_BASED">("ITEM_BASED");
  const [gstCategory, setGstCategory] = useState<"SECTION_34" | "COMMERCIAL">("SECTION_34");
  const [amountBasedAmount, setAmountBasedAmount] = useState<string>("");
  const [amountBasedTaxRate, setAmountBasedTaxRate] = useState<number>(18);
  const [amountBasedReason, setAmountBasedReason] = useState<string>("Volume discount / rebate");
  const [settlementMode, setSettlementMode] = useState<
    "CUSTOMER_CREDIT" | "ADJUST_OUTSTANDING" | "REFUND_CASH" | "REFUND_BANK"
  >("CUSTOMER_CREDIT");

  // Create Customer Modal
  const [isCreatePartyModalOpen, setIsCreatePartyModalOpen] = useState(false);
  const [newPartyName, setNewPartyName] = useState("");
  const [newPartyPhone, setNewPartyPhone] = useState("");
  const [newPartyGstin, setNewPartyGstin] = useState("");
  const [newPartyAddress, setNewPartyAddress] = useState("");
  const [isCreatingParty, setIsCreatingParty] = useState(false);

  // Saving states
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial Load: Parties, Catalog Items, Next Return Number
  useEffect(() => {
    if (!tenantContext.companyId) return;
    let cancelled = false;
    (async () => {
      try {
        const [partyRes, itemRes, returnRes]: any = await Promise.all([
          apiClient.get("/parties", {
            type: isDebitNote ? "SUPPLIER" : "CUSTOMER",
            availableForReturnOnly: true,
            limit: 500,
          }),
          apiClient.get("/items", { limit: 300 }),
          apiClient.get("/sales-returns", { limit: 1 }),
        ]);
        if (cancelled) return;

        const partyList = extractList<Party>(partyRes).filter(
          (p) => !p.type || p.type === (isDebitNote ? "SUPPLIER" : "CUSTOMER") || p.type === "BOTH",
        );
        setParties(partyList);

        const items = extractList<any>(itemRes).map((i) => ({
          id: i.id,
          name: i.name,
          hsnCode: i.hsnCode,
          taxRate: Number(i.taxRate) || 0,
          retailPrice: Number(i.salesPrice || i.retailPrice || 0),
          purchasePrice: Number(i.purchasePrice || 0),
          stockQuantity: Number(i.currentStock || i.stockQuantity || 0),
          category: i.category?.name || "General",
          unit: i.unit?.code || "PCS",
        }));
        setCatalogItems(items);

        if (returnRes?.nextNumber) {
          setReturnNumber(returnRes.nextNumber);
        } else if (returnRes?.total !== undefined) {
          const prefix = isDebitNote ? `DN-${new Date().getFullYear()}-` : `CN-${new Date().getFullYear()}-`;
          setReturnNumber(`${prefix}${String(returnRes.total + 1).padStart(4, "0")}`);
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || "Failed to load reference data.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tenantContext.companyId, isDebitNote]);

  // Prefill when editing, duplicating, or linking specific invoice
  useEffect(() => {
    const idToFetch = editId || duplicateId;
    if (!idToFetch || !tenantContext.companyId) return;
    let cancelled = false;

    (async () => {
      try {
        const ret: any = await apiClient.get(`/sales-returns/${idToFetch}`);
        if (cancelled || !ret) return;

        if (editId) {
          setReturnNumber(ret.returnNumber || "1");
          if (ret.returnDate) {
            setReturnDate(new Date(ret.returnDate).toISOString().slice(0, 10));
          }
        }

        if (ret.party) {
          setSelectedParty({
            id: ret.party.id,
            name: ret.party.name,
            phone: ret.party.phone,
            gstin: ret.party.gstin,
            billingAddress: ret.party.billingAddress,
            stateCode: ret.party.stateCode,
          });
        }

        if (ret.salesInvoice) {
          setSelectedInvoice({
            id: ret.salesInvoice.id,
            invoiceNumber: ret.salesInvoice.invoiceNumber,
            invoiceDate: ret.salesInvoice.invoiceDate,
            grandTotal: Number(ret.salesInvoice.grandTotal) || 0,
            balanceAmount: Number(ret.salesInvoice.balanceAmount) || 0,
            items: (ret.salesInvoice.items || []).map((itm: any) => ({
              id: itm.id,
              itemId: itm.itemId,
              quantity: Number(itm.quantity) || 0,
              unitPrice: Number(itm.unitPrice) || 0,
              taxRate: Number(itm.taxRate) || 0,
              taxableAmount: Number(itm.taxableAmount) || 0,
              totalAmount: Number(itm.totalAmount) || 0,
              item: itm.item,
            })),
          });
        }

        if (ret.reason) {
          setNotes(ret.reason);
          setShowNotes(true);
        }

        if (ret.items && ret.items.length > 0) {
          const mappedLines: ReturnLineItem[] = ret.items.map((i: any) => ({
            id: crypto.randomUUID(),
            salesItemId: i.salesItemId,
            itemId: i.itemId,
            name: i.item?.name || "Item",
            description: "",
            hsn: i.item?.hsnCode || "",
            quantity: Number(i.quantity) || 1,
            unit: i.item?.primaryUom?.symbol || i.item?.primaryUom?.code || (i as any).unit || "PCS",
            unitPrice: Number(i.unitPrice) || 0,
            discountValue: 0,
            discountType: "PERCENT",
            taxRate: Number(i.taxRate) || 0,
          }));
          setLineItems(mappedLines);
        }
      } catch (err: any) {
        console.error("Failed to load sales return for edit/duplicate:", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [editId, duplicateId, tenantContext.companyId]);

  // Click outside listener for dropdowns
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (partyDropdownRef.current && !partyDropdownRef.current.contains(e.target as Node)) {
        setIsPartyDropdownOpen(false);
      }
      if (invoiceDropdownRef.current && !invoiceDropdownRef.current.contains(e.target as Node)) {
        setIsInvoiceDropdownOpen(false);
      }
    }
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  // Fetch party invoices when party is selected
  useEffect(() => {
    if (!selectedParty) {
      setInvoices([]);
      setSelectedInvoice(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res: any = await apiClient.get("/invoices/sales", {
          partyId: selectedParty.id,
          limit: 100,
          availableForReturnOnly: true,
        });
        if (cancelled) return;
        const invList: SalesInvoiceOption[] = extractList<any>(res)
          .filter((inv) => {
            if (inv.status === "CANCELLED" || inv.status === "DRAFT") return false;
            if (inv.isFullyReturned) return false;
            const remaining = (inv.items || []).reduce((acc: number, itm: any) => {
              const r =
                itm.remainingQuantity !== undefined
                  ? Number(itm.remainingQuantity)
                  : Number(itm.quantity || 0);
              return acc + Math.max(0, r);
            }, 0);
            return remaining > 0.0001;
          })
          .map((inv) => ({
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            invoiceDate: inv.invoiceDate,
            grandTotal: Number(inv.grandTotal) || 0,
            balanceAmount: Number(inv.balanceAmount || inv.outstandingBalance || 0),
            items: (inv.items || [])
              .map((itm: any) => ({
                id: itm.id,
                itemId: itm.itemId,
                quantity:
                  itm.remainingQuantity !== undefined
                    ? Number(itm.remainingQuantity)
                    : Number(itm.quantity) || 0,
                unitPrice: Number(itm.unitPrice) || 0,
                taxRate: Number(itm.taxRate) || 0,
                taxableAmount: Number(itm.taxableAmount) || 0,
                totalAmount: Number(itm.totalAmount) || 0,
                item: itm.item,
              }))
              .filter((itm: any) => itm.quantity > 0.0001),
          }));
        setInvoices(invList);
      } catch (err: any) {
        console.error("Failed to load party invoices:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedParty]);

  // Handle invoice linking: fetch full invoice detail and populate returnable items
  async function handleSelectInvoice(inv: SalesInvoiceOption) {
    setSelectedInvoice(inv);
    setIsInvoiceDropdownOpen(false);

    let fullInv: any = inv;
    const needsDetail =
      !inv.items ||
      inv.items.length === 0 ||
      inv.items.some((i: any) => i.unitPrice === undefined || !i.item?.name);
    if (needsDetail && inv.id) {
      try {
        const detailRes: any = await apiClient
          .get<any>(`/sales/invoices/${inv.id}`)
          .catch(() => apiClient.get<any>(`/invoices/${inv.id}`));
        const resolved = detailRes?.data || detailRes;
        if (resolved?.id) {
          fullInv = resolved;
          setSelectedInvoice(resolved);
        }
      } catch {
        // Fallback to list object
      }
    }

    // Compute previously returned quantities from existing returns on this invoice
    const returnedMap = new Map<string, number>();
    (fullInv.returns || []).forEach((ret: any) => {
      (ret.items || []).forEach((ri: any) => {
        if (ri.salesItemId) {
          returnedMap.set(
            ri.salesItemId,
            (returnedMap.get(ri.salesItemId) || 0) + Number(ri.quantity || 0)
          );
        }
      });
    });

    // Populate lines with remaining returnable quantity only
    if (fullInv.items && fullInv.items.length > 0) {
      const returnLines: ReturnLineItem[] = fullInv.items
        .map((i: any) => {
          const origQty = Number(i.quantity || 0);
          const prevReturned = returnedMap.get(i.id) || 0;
          const remainingQty = Math.max(0, origQty - prevReturned);
          const taxableAmt = Number(i.taxableAmount || 0);
          const resolvedRate =
            Number(i.unitPrice ?? i.rate ?? 0) ||
            (origQty > 0 && taxableAmt > 0 ? taxableAmt / origQty : 0);
          return {
            id: crypto.randomUUID(),
            salesItemId: i.id,
            itemId: i.itemId || i.item?.id,
            name: i.item?.name || i.itemName || i.description || "Item",
            description: "",
            hsn: i.item?.hsnCode || i.hsnCode || "",
            quantity: remainingQty,
            maxQuantity: remainingQty,
            invoicedQty: origQty,
            returnedQty: prevReturned,
            unit: i.item?.primaryUom?.symbol || i.item?.primaryUom?.code || (i as any).unit || "PCS",
            unitPrice: resolvedRate,
            discountValue: Number(i.discountRate ?? i.discountPercent ?? 0),
            discountType: "PERCENT" as const,
            taxRate: Number(i.taxRate || 0),
          };
        })
        .filter((line: ReturnLineItem) => line.quantity > 0.0001);
      setLineItems(returnLines);
      if (returnLines.length === 0) {
        setError("All items on this invoice have already been returned.");
      } else {
        setError(null);
      }
    }
  }

  function handleUnlinkInvoice() {
    setSelectedInvoice(null);
    setInvoiceSearchQuery("");
  }

  // Row update handlers
  function updateLineItem(id: string, updates: Partial<ReturnLineItem>) {
    setLineItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );
  }

  function removeLineItem(id: string) {
    setLineItems((current) => current.filter((item) => item.id !== id));
  }

  // Add items from Catalog modal
  function handleAddSelectedCatalogItems(
    selected: Array<{ item: CatalogItem; quantity: number; unitPrice: number }>,
  ) {
    const newLines: ReturnLineItem[] = selected.map((s) => ({
      id: crypto.randomUUID(),
      itemId: s.item.id,
      name: s.item.name,
      description: "",
      hsn: s.item.hsnCode || "",
      quantity: s.quantity || 1,
      unit: s.item.unit || "PCS",
      unitPrice: s.unitPrice || s.item.retailPrice || 0,
      discountValue: 0,
      discountType: "PERCENT",
      taxRate: s.item.taxRate || 18,
    }));
    setLineItems((curr) => [...curr, ...newLines]);
    setIsAddItemsModalOpen(false);
  }

  // Calculations for items
  const itemCalculations = useMemo(() => {
    return lineItems.map((item) => {
      const gross = item.quantity * item.unitPrice;
      const discount =
        item.discountType === "PERCENT"
          ? (gross * item.discountValue) / 100
          : item.discountValue;
      const taxable = Math.max(0, gross - discount);
      const taxAmount = (taxable * item.taxRate) / 100;
      const totalAmount = taxable + taxAmount;
      return {
        ...item,
        gross,
        discount,
        taxable,
        taxAmount,
        totalAmount,
      };
    });
  }, [lineItems]);

  const subtotalGross = itemCalculations.reduce((sum, i) => sum + i.gross, 0);
  const subtotalDiscount = itemCalculations.reduce((sum, i) => sum + i.discount, 0);
  const subtotalTaxable = itemCalculations.reduce((sum, i) => sum + i.taxable, 0);
  const subtotalTax = itemCalculations.reduce((sum, i) => sum + i.taxAmount, 0);
  const totalQuantity = itemCalculations.reduce((sum, i) => sum + i.quantity, 0);

  const effectiveSubtotalTaxable = useMemo(() => {
    if (creditNoteType === "AMOUNT_BASED") {
      return parseFloat(amountBasedAmount) || 0;
    }
    return subtotalTaxable;
  }, [creditNoteType, amountBasedAmount, subtotalTaxable]);

  const effectiveSubtotalTax = useMemo(() => {
    if (gstCategory === "COMMERCIAL") return 0;
    if (creditNoteType === "AMOUNT_BASED") {
      const amt = parseFloat(amountBasedAmount) || 0;
      return (amt * (amountBasedTaxRate || 0)) / 100;
    }
    return subtotalTax;
  }, [creditNoteType, gstCategory, amountBasedAmount, amountBasedTaxRate, subtotalTax]);

  // Grand Total Calculations
  const calculatedGrandTotal = useMemo(() => {
    const base = effectiveSubtotalTaxable + effectiveSubtotalTax;
    const withExtra = base + Number(additionalCharges || 0) - Number(discountAmount || 0);
    if (!autoRoundOff) return withExtra;
    return Math.round(withExtra);
  }, [effectiveSubtotalTaxable, effectiveSubtotalTax, additionalCharges, discountAmount, autoRoundOff]);

  const roundOffAmount = useMemo(() => {
    const base = effectiveSubtotalTaxable + effectiveSubtotalTax + Number(additionalCharges || 0) - Number(discountAmount || 0);
    return calculatedGrandTotal - base;
  }, [effectiveSubtotalTaxable, effectiveSubtotalTax, additionalCharges, discountAmount, calculatedGrandTotal]);

  // Balance calculation
  const balanceAmount = useMemo(() => {
    const rec = Number(amountReceived) || 0;
    return Math.max(0, calculatedGrandTotal - rec);
  }, [calculatedGrandTotal, amountReceived]);

  useEffect(() => {
    if (isMarkAsFullyPaid) {
      setAmountReceived(calculatedGrandTotal.toString());
    }
  }, [isMarkAsFullyPaid, calculatedGrandTotal]);

  // Filtered parties for search dropdown
  const filteredParties = useMemo(() => {
    const q = partySearchQuery.trim().toLowerCase();
    if (!q) return parties;
    return parties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone && p.phone.includes(q)) ||
        (p.gstin && p.gstin.toLowerCase().includes(q)),
    );
  }, [parties, partySearchQuery]);

  // Filtered invoices for linking
  const filteredInvoices = useMemo(() => {
    const q = invoiceSearchQuery.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter((inv) => inv.invoiceNumber.toLowerCase().includes(q));
  }, [invoices, invoiceSearchQuery]);

  // Create party modal submit
  async function handleCreatePartySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newPartyName.trim()) return;

    setIsCreatingParty(true);
    try {
      const res: any = await apiClient.post("/parties", {
        name: newPartyName.trim(),
        phone: newPartyPhone.trim() || undefined,
        gstin: newPartyGstin.trim() || undefined,
        type: "CUSTOMER",
        billingAddress: newPartyAddress.trim() ? { line1: newPartyAddress.trim() } : undefined,
      });

      const newParty: Party = {
        id: res.id,
        name: res.name,
        phone: res.phone,
        gstin: res.gstin,
        type: res.type,
        balance: 0,
        billingAddress: res.billingAddress,
        shippingAddress: res.shippingAddress || res.billingAddress,
      };

      setParties((prev) => [newParty, ...prev]);
      setSelectedParty(newParty);
      setIsCreatePartyModalOpen(false);
      setIsPartyDropdownOpen(false);
      setNewPartyName("");
      setNewPartyPhone("");
      setNewPartyGstin("");
      setNewPartyAddress("");
    } catch (err: any) {
      alert(err.message || "Failed to create party.");
    } finally {
      setIsCreatingParty(false);
    }
  }

  // Save Sales Return / Credit Note
  async function handleSaveReturn(isNew: boolean = false) {
    setError(null);
    if (!selectedParty) {
      setError(lang === "gu" ? "કૃપા કરીને પાર્ટી પસંદ કરો." : "Please select a customer / party.");
      return;
    }

    // Require an invoice to be linked
    if (!selectedInvoice) {
      setError(
        lang === "gu"
          ? "ક્રેડિટ નોટ બનાવવા માટે વેચાણ બિલ (Sales Invoice) લિંક કરો."
          : "Please link a Sales Invoice under 'Link to Invoice' to create this Credit Note.",
      );
      return;
    }

    if (creditNoteType === "AMOUNT_BASED") {
      const amt = parseFloat(amountBasedAmount) || 0;
      if (amt <= 0) {
        setError("Please enter a valid credit adjustment amount greater than zero.");
        return;
      }
    } else {
      if (lineItems.length === 0) {
        setError(lang === "gu" ? "ઓછામાં ઓછી એક આઇટમ ઉમેરો." : "Please add at least one line item to return.");
        return;
      }
      for (const itm of lineItems) {
        if (itm.quantity <= 0) {
          setError(`Quantity for ${itm.name} must be greater than zero.`);
          return;
        }
      }
    }

    setIsSaving(true);
    try {
      // Find or map salesItemId from the linked invoice
      const itemsPayload = lineItems.map((line) => {
        let sId = line.salesItemId;
        if (!sId && selectedInvoice.items) {
          const match = selectedInvoice.items.find((i) => i.itemId === line.itemId);
          if (match) sId = match.id;
        }
        if (!sId) {
          throw new Error(`Item "${line.description || line.itemId}" could not be matched to an item on invoice #${selectedInvoice.invoiceNumber}.`);
        }
        return {
          salesItemId: sId,
          quantity: line.quantity,
          reason: notes || line.description || "Customer Return",
        };
      });

      const isAmount = creditNoteType === "AMOUNT_BASED";
      const payload: any = {
        salesInvoiceId: selectedInvoice.id,
        returnNumber: returnNumber.trim() || undefined,
        returnDate,
        docType: "CREDIT_NOTE",
        creditNoteType,
        gstCategory,
        restoreStock: !isAmount,
        settlementMode,
        reason: notes || (isAmount ? amountBasedReason : "Sales Return / Credit Note"),
      };

      if (isAmount) {
        payload.amount = parseFloat(amountBasedAmount) || 0;
        payload.taxRate = gstCategory === "COMMERCIAL" ? 0 : amountBasedTaxRate;
      } else {
        payload.items = itemsPayload;
      }

      const idempotencyKey = `credit-note-${selectedInvoice.id}-${returnDate}-${Date.now()}`;
      const res: any = await apiClient.post("/sales-returns", payload, undefined, idempotencyKey);

      if (editId) {
        try {
          await apiClient.delete(`/sales-returns/${editId}`);
        } catch (e) {
          console.warn("Could not delete prior return after creating replacement:", e);
        }
      }

      if (isNew) {
        // Reset form
        setSelectedParty(null);
        setSelectedInvoice(null);
        setLineItems([]);
        setNotes("");
        setTerms("");
        setAmountReceived("0");
        setError(null);
        setReturnNumber((prev) => {
          const match = prev.match(/(\d+)$/);
          if (match) {
            const nextNum = parseInt(match[1], 10) + 1;
            const prefix = prev.slice(0, match.index);
            return `${prefix}${String(nextNum).padStart(match[1].length, "0")}`;
          }
          return String(Number(prev) + 1 || "1");
        });
      } else {
        const targetId = res?.id || res?.data?.id;
        if (targetId) {
          router.push(isDebitNote ? `/sales/debit-note` : `/sales/credit-note/view/${targetId}`);
        } else {
          router.push(isDebitNote ? "/sales/debit-note" : "/sales/credit-note");
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to create sales return / credit note.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800 flex flex-col font-sans select-none">
      {/* 1. TOP HEADER BAR: Exit | Title | Mode Tabs | Actions */}
      {/* Top header replaced by unified DocumentHeaderCard */}

      {/* ERROR BANNER */}
      {error && (
        <div className="bg-rose-50 border-b border-rose-200 px-6 py-2.5 text-xs text-rose-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="font-medium">{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700 font-bold">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. MAIN BODY */}
      {activeMode === "preview" ? (
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4 animate-fadeIn">
          {/* Preview Top Control Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveMode("edit")}
                className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[13px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>← {lang === "gu" ? "એડિટ મોડ પર પાછા જાઓ" : "Back to Edit Mode"}</span>
              </button>
              <div>
                <h2 className="text-sm font-semibold text-[#182230] flex items-center gap-2">
                  <span>
                    {isDebitNote
                      ? lang === "gu"
                        ? "ડેબિટ નોટ પ્રિવ્યૂ"
                        : "Debit Note Preview"
                      : lang === "gu"
                        ? "ક્રેડિટ નોટ પ્રિવ્યૂ"
                        : "Credit Note Preview"}
                  </span>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: activeInvoiceTheme.accentColor || "#0F172A" }}
                  >
                    {activeInvoiceTheme.uniqueThemeKey || activeInvoiceTheme.themeId}
                  </span>
                </h2>
                <p className="text-[11px] text-slate-500">
                  {lang === "gu" ? "સેટિંગ્સમાંથી પસંદ કરેલી થીમ મુજબ લાઇવ પ્રિવ્યૂ" : "Live preview rendered with your saved settings theme"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-3 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-[13px] font-medium shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{lang === "gu" ? "પ્રિન્ટ" : `Print ${isDebitNote ? "Debit Note" : "Credit Note"}`}</span>
              </button>
            </div>
          </div>

          {/* Themed Document using DynamicThemedInvoice */}
          <div className="bg-slate-100/70 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto flex justify-center">
            <DynamicThemedInvoice
              invoice={{
                category: isDebitNote ? "DEBIT_NOTE" : "CREDIT_NOTE",
                invoiceNumber: returnNumber || (isDebitNote ? "DN-001" : "CN-001"),
                invoiceDate: returnDate,
                paymentMode: isDebitNote ? "DEBIT NOTE" : "CREDIT NOTE",
                placeOfSupply: selectedParty
                  ? getStateDisplayName(resolvePartyStateCode(selectedParty, currentCompany?.stateCode))
                  : currentCompany?.stateCode
                    ? getStateDisplayName(currentCompany.stateCode)
                    : "—",
                taxableAmount: subtotalTaxable,
                cgstAmount:
                  resolvePartyStateCode(selectedParty, currentCompany?.stateCode) === (currentCompany?.stateCode || "24") && subtotalTax > 0
                    ? subtotalTax / 2
                    : 0,
                sgstAmount:
                  resolvePartyStateCode(selectedParty, currentCompany?.stateCode) === (currentCompany?.stateCode || "24") && subtotalTax > 0
                    ? subtotalTax / 2
                    : 0,
                igstAmount:
                  resolvePartyStateCode(selectedParty, currentCompany?.stateCode) !== (currentCompany?.stateCode || "24") && subtotalTax > 0
                    ? subtotalTax
                    : 0,
                roundOff: autoRoundOff ? roundOffAmount : 0,
                grandTotal: calculatedGrandTotal,
                paidAmount: Number(amountReceived || 0),
                balanceAmount: balanceAmount,
                notes: notes,
                party: {
                  name: selectedParty?.name || "Cash Customer",
                  gstin: selectedParty?.gstin,
                  phone: selectedParty?.phone,
                  billingAddress: selectedParty?.billingAddress,
                },
                items: itemCalculations.map((item, idx) => ({
                  id: item.id || `row-${idx}`,
                  description: item.name || "Item",
                  hsnCode: item.hsn,
                  quantity: item.quantity,
                  unit: item.unit || "PCS",
                  unitPrice: item.unitPrice,
                  taxRate: item.taxRate,
                  taxableAmount: item.taxable,
                  cgstAmount: item.taxAmount / 2,
                  sgstAmount: item.taxAmount / 2,
                  igstAmount: 0,
                  totalAmount: item.totalAmount,
                  item: { name: item.name },
                })),
                eWayBillRecord: {
                  originalInvoiceNumber: selectedInvoice?.invoiceNumber,
                },
              }}
              settings={{
                ...activeInvoiceTheme,
                termsAndConditions: {
                  ...activeInvoiceTheme.termsAndConditions,
                  sales: terms || activeInvoiceTheme.termsAndConditions?.sales,
                },
              }}
              company={{
                tradeName: currentCompany?.tradeName || currentCompany?.legalName || "My Company",
                legalName: currentCompany?.legalName,
                addressLine1: (currentCompany as any)?.address || currentCompany?.city || "Gujarat, India",
                city: currentCompany?.city,
                gstin: currentCompany?.gstin,
                phone: (currentCompany as any)?.phone,
                stateCode: currentCompany?.stateCode || "24",
              }}
              printableId={isDebitNote ? "printable-sales-debit-note" : "printable-sales-credit-note"}
            />
          </div>
        </div>
      ) : (
        <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-28 sm:pb-32 space-y-4">
          {/* DOCUMENT HEADER CARD */}
          <DocumentHeaderCard
            title={lang === "gu" ? (isDebitNote ? "ડેબિટ નોટ" : "ક્રેડિટ નોટ") : (isDebitNote ? "Debit Note" : "Credit Note")}
            subtitle={lang === "gu" ? "ક્રેડિટ / ડેબિટ નોટ બનાવો અને વ્યવસ્થિત કરો" : `Create and manage your ${docLabel.toLowerCase()}`}
            status="Draft"
            onPreview={() => setActiveMode("preview")}
            onPrint={() => window.print()}
            onSave={() => handleSaveReturn(false)}
            onSaveAsDraft={() => handleSaveReturn(true)}
            isSaving={isSaving}
            saveButtonLabel={`Save ${docLabel}`}
            moreMenuItems={[
              { label: "Authorized Signature", onClick: () => setIsSignatureModalOpen(true) },
            ]}
          />

          {/* CREDIT NOTE TYPE & GST CLASSIFICATION SELECTOR */}
          {!isDebitNote && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Credit Note Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCreditNoteType("ITEM_BASED")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${creditNoteType === "ITEM_BASED"
                      ? "border-blue-600 bg-blue-50/70 text-blue-700 shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5"><Package className="w-3.5 h-3.5" /> Item-Based</span>
                    <span className="block text-[10px] font-normal text-slate-500 mt-0.5">Line-item returns & rates</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreditNoteType("AMOUNT_BASED")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${creditNoteType === "AMOUNT_BASED"
                      ? "border-purple-600 bg-purple-50/70 text-purple-700 shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5"><Coins className="w-3.5 h-3.5" /> Amount-Based</span>
                    <span className="block text-[10px] font-normal text-slate-500 mt-0.5">Flat discount / rebate</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  GST Classification
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGstCategory("SECTION_34")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${gstCategory === "SECTION_34"
                      ? "border-emerald-600 bg-emerald-50/70 text-emerald-800 shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5"><Landmark className="w-3.5 h-3.5" /> GST Section 34 Note</span>
                    <span className="block text-[10px] font-normal text-slate-500 mt-0.5">Reverses output GST</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGstCategory("COMMERCIAL")}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${gstCategory === "COMMERCIAL"
                      ? "border-amber-600 bg-amber-50/70 text-amber-800 shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5"><Handshake className="w-3.5 h-3.5" /> Commercial Note</span>
                    <span className="block text-[10px] font-normal text-slate-500 mt-0.5">No tax reduction</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5-COLUMN DOCUMENT INFO STRIP */}
          <DocumentInfoStrip
            fields={[
              {
                id: "party",
                label: isDebitNote ? "Vendor / Supplier" : "Customer",
                required: true,
                type: "custom",
                customRender: (
                  <PartySelectorCompact
                    selectedParty={selectedParty ? {
                      id: selectedParty.id,
                      name: selectedParty.name,
                      phone: selectedParty.phone,
                      gstin: selectedParty.gstin,
                      address: selectedParty.billingAddress?.line1,
                    } : null}
                    searchTerm={partySearchQuery}
                    onSearchChange={setPartySearchQuery}
                    isOpen={isPartyDropdownOpen}
                    onOpenChange={setIsPartyDropdownOpen}
                    filteredParties={filteredParties.map((p) => ({
                      id: p.id,
                      name: p.name,
                      phone: p.phone,
                      gstin: p.gstin,
                      outstandingBalance: p.balance,
                    }))}
                    onSelectParty={(id) => {
                      const p = parties.find((party) => party.id === id);
                      if (p) setSelectedParty(p);
                    }}
                    onClearParty={() => {
                      setSelectedParty(null);
                      setPartySearchQuery("");
                    }}
                    placeholder={`Search ${isDebitNote ? "vendor" : "customer"}...`}
                  />
                ),
              },
              {
                id: "returnNumber",
                label: `${docLabel} No.`,
                type: "text",
                value: returnNumber,
                onChange: setReturnNumber,
                placeholder: isDebitNote ? "DN-001" : "CN-001",
              },
              {
                id: "returnDate",
                label: `${docLabel} Date`,
                type: "date",
                value: returnDate,
                onChange: setReturnDate,
              },
              {
                id: "originalInvoice",
                label: "Original Invoice Ref",
                type: "select",
                value: selectedInvoice?.id || "",
                onChange: (val) => {
                  const inv = invoices.find((i) => i.id === val);
                  if (inv) handleSelectInvoice(inv);
                },
                options: invoices.map((inv) => ({
                  label: `#${inv.invoiceNumber} (${formatDisplayDate(inv.invoiceDate)} - ₹${inv.grandTotal})`,
                  value: inv.id,
                })),
                placeholder:
                  invoices.length > 0
                    ? "-- Select Invoice (Optional) --"
                    : selectedParty
                      ? "-- No Eligible Returnable Invoices --"
                      : "-- Select Customer First --",
              },
              {
                id: "reason",
                label: "Reason for Return",
                type: "text",
                value: notes,
                onChange: setNotes,
                placeholder: "e.g. Sales Return / Defective Goods",
              },
            ]}
          />

          {/* 1. FULL WIDTH ITEMS OR AMOUNT-BASED WORKSPACE */}
          {creditNoteType === "AMOUNT_BASED" ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 mb-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Amount-Based Credit Adjustment
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Flat monetary credit without item-level inventory returns (e.g. Rate difference, Annual turnover rebate, Commercial discount)
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  Amount-Based Mode
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Adjustment Amount (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amountBasedAmount}
                    onChange={(e) => setAmountBasedAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-base font-bold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-600 rounded-xl px-3.5 py-2.5 h-11"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Applicable GST Rate (%)
                  </label>
                  {gstCategory === "COMMERCIAL" ? (
                    <div className="h-11 flex items-center px-3.5 rounded-xl border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500">
                      0% (Commercial Credit Note - No GST Reversal)
                    </div>
                  ) : (
                    <CustomSelect
                      value={String(amountBasedTaxRate)}
                      onChange={(val: any) => setAmountBasedTaxRate(Number(val) || 0)}
                      options={GST_RATES.map((r) => ({
                        value: String(r.value),
                        label: r.label,
                      }))}
                      triggerClassName="rounded-xl border-slate-200 bg-white font-bold text-slate-800"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason / Description for Credit
                </label>
                <input
                  type="text"
                  value={amountBasedReason}
                  onChange={(e) => setAmountBasedReason(e.target.value)}
                  placeholder="e.g. Annual turnover discount, rate difference, goodwill adjustment"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-purple-600 h-11"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Settlement Mode
                </label>
                <CustomSelect
                  value={settlementMode}
                  onChange={(val: any) => setSettlementMode(val as any)}
                  options={[
                    { value: "CUSTOMER_CREDIT", label: "Customer Credit Balance (Hold on Account)" },
                    { value: "ADJUST_OUTSTANDING", label: "Adjust Against Invoice Outstanding" },
                    { value: "REFUND_CASH", label: "Immediate Cash Refund" },
                    { value: "REFUND_BANK", label: "Immediate Bank Refund" },
                  ]}
                  triggerClassName="rounded-xl border-slate-200 bg-white font-medium text-slate-900"
                />
              </div>
            </div>
          ) : (
            <DocumentItemsCard
              title="Return Line Items"
              itemsCount={lineItems.length}
              totalQty={totalQuantity}
              itemsTotal={calculatedGrandTotal}
              onImportItems={() => setIsAddItemsModalOpen(true)}
              onAddItem={() => setIsAddItemsModalOpen(true)}
              onAddBlankRow={() => {
                const newRow: ReturnLineItem = {
                  id: `row-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
                  name: "Return Item",
                  description: "",
                  hsn: "1001",
                  quantity: 1,
                  unit: "PCS",
                  unitPrice: 0,
                  discountValue: 0,
                  discountType: "PERCENT",
                  taxRate: 18,
                };
                setLineItems((curr) => [...curr, newRow]);
              }}
              addItemLabel="+ Add Item"
              emptyState={
                itemCalculations.length === 0 ? (
                  <div className="py-12 px-4 text-center text-slate-400">
                    <div className="max-w-xs mx-auto space-y-2">
                      <Package className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="font-bold text-slate-700">No return items added yet</p>
                      <p className="text-[11px] text-slate-400">Add an item or select an original invoice above</p>
                      <button
                        type="button"
                        onClick={() => setIsAddItemsModalOpen(true)}
                        className="h-9 px-3 bg-[#0F172A] text-white rounded-xl text-[13px] font-medium shadow-2xs cursor-pointer"
                      >
                        + Add Item
                      </button>
                    </div>
                  </div>
                ) : undefined
              }
            >
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#FAFBF7] border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3.5 text-center w-12">#</th>
                    <th className="py-3 px-3.5 min-w-[280px]">Item / Description</th>
                    <th className="py-3 px-3 text-center w-28 min-w-[105px]">HSN/SAC</th>
                    <th className="py-3 px-3 text-right w-24 min-w-[95px]">Qty</th>
                    <th className="py-3 px-3 text-right w-36 min-w-[130px]">Rate (₹)</th>
                    <th className="py-3 px-3 text-right w-28 min-w-[105px]">Discount</th>
                    <th className="py-3 px-3 text-right w-28 min-w-[105px]">Tax (%)</th>
                    <th className="py-3 px-3 text-right w-36 min-w-[130px]">Amount (₹)</th>
                    <th className="py-3 px-3 text-center w-14">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemCalculations.length > 0 &&
                    itemCalculations.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3 text-center text-slate-400 tabular-nums text-[11px]">
                          {idx + 1}
                        </td>

                        <td className="py-3 px-3">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateLineItem(item.id, { name: e.target.value })}
                            placeholder="Item name / description"
                            className="w-full text-[13px] py-1.5 px-2.5 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-[#1677E8] rounded-xl font-normal text-slate-800 h-10"
                          />
                          {item.maxQuantity !== undefined && (
                            <p className="text-[11px] text-slate-500 mt-1 px-0.5">
                              Invoiced: <span className="font-semibold text-slate-700">{item.invoicedQty}</span>
                              {Boolean(item.returnedQty) && (
                                <>
                                  {" • "}Returned: <span className="font-semibold text-amber-600">{item.returnedQty}</span>
                                </>
                              )}
                              {" • "}Returnable: <span className="font-semibold text-emerald-700">{item.maxQuantity}</span>
                            </p>
                          )}
                        </td>

                        <td className="py-3 px-3">
                          <input
                            type="text"
                            value={item.hsn}
                            onChange={(e) => updateLineItem(item.id, { hsn: e.target.value })}
                            className="w-full text-[13px] py-1.5 px-2 text-center tabular-nums bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white h-10"
                            placeholder="HSN"
                          />
                        </td>

                        <td className="py-3 px-3">
                          <CleanNumberInput
                            value={item.quantity}
                            onChange={(val) => {
                              const clamped =
                                item.maxQuantity !== undefined
                                  ? Math.min(Math.max(0, val), item.maxQuantity)
                                  : Math.max(0, val);
                              updateLineItem(item.id, { quantity: clamped });
                            }}
                            placeholder="1"
                            className="w-full text-[13px] py-1.5 px-2 text-center tabular-nums font-normal bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white h-10 focus:border-[#1677E8] focus:ring-2 focus:ring-[#1677E8]/10"
                          />
                        </td>

                        <td className="py-3 px-3">
                          <CleanNumberInput
                            value={item.unitPrice}
                            onChange={(val) => updateLineItem(item.id, { unitPrice: val })}
                            placeholder="0.00"
                            className="w-full text-[13px] py-1.5 px-2 text-right tabular-nums font-normal bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white h-10 focus:border-[#1677E8] focus:ring-2 focus:ring-[#1677E8]/10"
                          />
                        </td>

                        <td className="py-3 px-3">
                          <CleanNumberInput
                            value={item.discountValue}
                            onChange={(val) => updateLineItem(item.id, { discountValue: val })}
                            placeholder="0"
                            suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                            className="w-full text-[13px] text-right tabular-nums bg-transparent"
                            containerClassName="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 h-10"
                          />
                        </td>

                        <td className="py-3 px-3">
                          <CustomSelect
                            size="sm"
                            value={String(item.taxRate)}
                            onChange={(val: any) => updateLineItem(item.id, { taxRate: Number(val) || 0 })}
                            options={GST_RATES.map((r) => ({
                              value: String(r.value),
                              label: r.label,
                            }))}
                            triggerClassName="rounded-xl border-slate-200 bg-slate-50 text-slate-800 tabular-nums"
                          />
                        </td>

                        <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-900 text-[13px]">
                          {formatInr(item.totalAmount)}
                        </td>

                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeLineItem(item.id)}
                            className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete row"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </DocumentItemsCard>
          )}

          {/* 2. BOTTOM WORKSPACE: NOTES & ADDITIONAL INFO (7 cols) + SUMMARY & PAYMENT (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column (7 cols): Notes, Terms & Additional Information */}
            <div className="lg:col-span-7 space-y-5">
              <DocumentNotesAndTermsCard
                activeTab={activeNotesTab}
                onTabChange={setActiveNotesTab}
                notes={notes}
                onNotesChange={setNotes}
                terms={terms}
                onTermsChange={setTerms}
              />

              <DocumentAdditionalInfoCard
                transportMode={transportMode}
                onTransportModeChange={setTransportMode}
                vehicleNo={vehicleNo}
                onVehicleNoChange={setVehicleNo}
                ewayBillNo={ewayBillNo}
                onEwayBillNoChange={setEwayBillNo}
                dispatchDate={dispatchDate}
                onDispatchDateChange={setDispatchDate}
                freightAmount={additionalCharges}
                onFreightAmountChange={(val) => setAdditionalCharges(Number(val) || 0)}
              />
            </div>

            {/* Right Column (5 cols): Summary Card + Payment/Adjustment Card */}
            <div className="lg:col-span-5 space-y-5">
              <DocumentSummaryCard
                title={`${docLabel} Valuation`}
                subtotal={subtotalTaxable}
                discount={Number(discountAmount) > 0 ? Number(discountAmount) : undefined}
                preTaxRows={
                  Number(additionalCharges) > 0
                    ? [
                        { label: "Freight", value: Number(additionalCharges) },
                        {
                          label: "Taxable Amount",
                          value: subtotalTaxable + Number(additionalCharges),
                          className: "font-semibold pt-1 border-t border-slate-100",
                        },
                      ]
                    : []
                }
                customRows={[]}
                roundOff={autoRoundOff ? roundOffAmount : undefined}
                grandTotal={calculatedGrandTotal}
              />

              <DocumentPaymentCard
                amountLabel={isDebitNote ? "Amount Paid" : "Refund Paid"}
                amountReceived={isMarkAsFullyPaid ? calculatedGrandTotal : amountReceived}
                onAmountReceivedChange={(val) => {
                  setIsMarkAsFullyPaid(false);
                  setAmountReceived(val === "" ? "" : String(val));
                }}
                paymentMode={paymentMode}
                onPaymentModeChange={setPaymentMode}
                balanceDue={balanceAmount}
                onPaidInFull={() => {
                  setIsMarkAsFullyPaid(true);
                  setAmountReceived(String(calculatedGrandTotal));
                }}
              />
            </div>
          </div>

          {/* STICKY BOTTOM ACTION BAR */}
          <DocumentBottomBar
            totalItems={lineItems.length}
            totalAmount={calculatedGrandTotal}
            onSaveAsDraft={() => handleSaveReturn(true)}
            onSave={() => handleSaveReturn(false)}
            isSaving={isSaving}
            saveButtonLabel={`Save ${docLabel}`}
            backHref={isDebitNote ? "/sales/debit-note" : "/sales/credit-note"}
          />
        </main>

      )}

      {/* Add Items Modal */}
      <AddItemsModal
        isOpen={isAddItemsModalOpen}
        enforceStockLimit={false}
        onClose={() => setIsAddItemsModalOpen(false)}
        items={catalogItems}
        onAddSelectedItems={handleAddSelectedCatalogItems}
      />

      {/* Signature Modal */}
      <SignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        onSaveSignature={(data) => {
          setSignatureData(data);
          setIsSignatureModalOpen(false);
        }}
        existingSignature={signatureData}
      />

      {/* Create Party / Customer Modal */}
      {isCreatePartyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900 text-[15px]">Create New Customer</h3>
              <button
                type="button"
                onClick={() => setIsCreatePartyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePartySubmit} className="space-y-3 pt-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Customer / Business Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newPartyName}
                  onChange={(e) => setNewPartyName(e.target.value)}
                  placeholder="e.g. NIRAJBHAI"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mobile No.</label>
                  <input
                    type="tel"
                    value={newPartyPhone}
                    onChange={(e) => setNewPartyPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none tabular-nums text-[13px] font-normal h-10"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={newPartyGstin}
                    onChange={(e) => setNewPartyGstin(e.target.value.toUpperCase())}
                    placeholder="24AAAAA0000A1Z5"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none tabular-nums uppercase text-[13px] font-normal h-10"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={newPartyAddress}
                  onChange={(e) => setNewPartyAddress(e.target.value)}
                  placeholder="Address..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreatePartyModalOpen(false)}
                  className="h-9 px-3 border border-slate-200 rounded-lg text-slate-600 font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingParty || !newPartyName.trim()}
                  className="h-9 px-3.5 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-lg font-medium shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isCreatingParty ? "Saving..." : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
