// Demonstração: nenhum documento fiscal é emitido ou consultado.
import type * as Real from '@/lib/api/fiscal'
import { blocked } from './blocked'

export const getFiscalConfiguration: typeof Real.getFiscalConfiguration = async () => null
export const saveFiscalConfiguration: typeof Real.saveFiscalConfiguration = async () => blocked()
export const getProductFiscalData: typeof Real.getProductFiscalData = async () => null
export const emitNfceForSale: typeof Real.emitNfceForSale = async () => blocked()
export const cancelNfce: typeof Real.cancelNfce = async () => blocked()
export const getFiscalDocumentsBySale: typeof Real.getFiscalDocumentsBySale = async () => []
