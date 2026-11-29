// Demonstração: a gestão de funcionários (convites por e-mail) fica fora da demo.
import type * as Real from '@/lib/api/employees'
import { blocked } from './blocked'

export type Employee = Real.Employee
export type CommissionRow = Real.CommissionRow
export type InviteStatus = Real.InviteStatus

export const listEmployees: typeof Real.listEmployees = async () => []
export const setCommissionPercent: typeof Real.setCommissionPercent = async () => blocked()
export const getCommissionReport: typeof Real.getCommissionReport = async () => []
export const inviteEmployee: typeof Real.inviteEmployee = async () => blocked()
export const listInviteStatus: typeof Real.listInviteStatus = async () => []
export const resendInvite: typeof Real.resendInvite = async () => blocked()
export const cancelInvite: typeof Real.cancelInvite = async () => blocked()
