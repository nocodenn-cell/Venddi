// Demonstração: sem assinatura real (mesmo retorno do app sem Supabase).
import type * as Real from '@/lib/api/subscription'
import { blocked } from './blocked'

export const createTrialSubscription: typeof Real.createTrialSubscription = async () => blocked()
export const getCompanySubscription: typeof Real.getCompanySubscription = async () => null
export const canCompanyAccess: typeof Real.canCompanyAccess = async () => ({ canAccess: true })
export const updateSubscriptionStatus: typeof Real.updateSubscriptionStatus = async () => blocked()
export const convertTrialToPaid: typeof Real.convertTrialToPaid = async () => blocked()
export const cancelSubscription: typeof Real.cancelSubscription = async () => blocked()
export const getRemainingTrialDays: typeof Real.getRemainingTrialDays = async () => 0
export const updateExpiredSubscriptions: typeof Real.updateExpiredSubscriptions = async () => 0
export const createTrialNotification: typeof Real.createTrialNotification = async () => blocked()
export const getTrialNotifications: typeof Real.getTrialNotifications = async () => []
