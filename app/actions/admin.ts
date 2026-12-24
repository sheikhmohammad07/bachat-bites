"use server";

import { updateTag } from "next/cache";
import type {
  AdminAlert,
  AdminCustomer,
  AdminOrder,
  AdminPartner,
  AdminSettlement,
} from "@/lib/admin-data";
import {
  applyAdminOrderAction,
  applyAlertAction,
  applyCustomerAction,
  applyPartnerAction,
  applySettlementAction,
  settleAllSettlements,
  type AdminMutationResult,
  type AdminOrderAction,
  type AlertAction,
  type CustomerAction,
  type PartnerAction,
  type SettlementAction,
} from "@/lib/server/admin";
import { DEALS_CACHE_TAG } from "@/lib/server/deals";

const GENERIC_ERROR =
  "We couldn’t save that change just now. Please try again.";

export async function adminPartnerAction(
  partnerId: string,
  action: PartnerAction,
  note?: string,
): Promise<AdminMutationResult<AdminPartner[]>> {
  try {
    const result = await applyPartnerAction(partnerId, action, note);
    if (result.ok) updateTag(DEALS_CACHE_TAG);
    return result;
  } catch (error) {
    console.error("[action:adminPartnerAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function adminOrderAction(
  orderId: string,
  action: AdminOrderAction,
): Promise<AdminMutationResult<AdminOrder[]>> {
  try {
    const result = await applyAdminOrderAction(orderId, action);
    if (result.ok) updateTag(DEALS_CACHE_TAG);
    return result;
  } catch (error) {
    console.error("[action:adminOrderAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function adminSettlementAction(
  settlementId: string,
  action: SettlementAction,
): Promise<AdminMutationResult<AdminSettlement[]>> {
  try {
    return await applySettlementAction(settlementId, action);
  } catch (error) {
    console.error("[action:adminSettlementAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function adminSettleAllSettlementsAction(): Promise<
  AdminMutationResult<AdminSettlement[]>
> {
  try {
    return await settleAllSettlements();
  } catch (error) {
    console.error("[action:adminSettleAllSettlementsAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function adminAlertAction(
  alertId: string,
  action: AlertAction,
  note?: string,
): Promise<AdminMutationResult<AdminAlert[]>> {
  try {
    return await applyAlertAction(alertId, action, note);
  } catch (error) {
    console.error("[action:adminAlertAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function adminCustomerAction(
  customerId: string,
  action: CustomerAction,
): Promise<AdminMutationResult<AdminCustomer[]>> {
  try {
    return await applyCustomerAction(customerId, action);
  } catch (error) {
    console.error("[action:adminCustomerAction]", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
