import { Injectable, Logger } from '@nestjs/common';
import { TariffClassificationRepository } from '../tariff-classification/tariff-classification.repository.js';

export interface GlosadorError {
  code: string;
  field: string;
  message: string;
  severity: 'ERROR' | 'WARNING';
}

export interface GlosadorResult {
  isValid: boolean;
  score: number; // 0-100
  errors: GlosadorError[];
  warnings: GlosadorError[];
}

// Régimen → claves de pedimento permitidas (subset of common values)
const REGIME_ALLOWED_KEYS: Record<string, string[]> = {
  IMP_DEFINITIVA: ['A1', 'A4', 'A6'],
  IMP_TEMPORAL: ['C1', 'C2', 'C3', 'C4'],
  EXP_DEFINITIVA: ['A1'],
  EXP_TEMPORAL: ['C1', 'C2'],
  DEPOSITO_FISCAL: ['D1', 'D2'],
  TRANSITO_INTERNO: ['T1'],
  TRANSITO_INTERNACIONAL: ['T2'],
};

@Injectable()
export class GlosadorService {
  private readonly logger = new Logger(GlosadorService.name);

  constructor(
    private readonly tariffRepo: TariffClassificationRepository,
  ) {}

  async validateEntry(entry: Record<string, unknown>): Promise<GlosadorResult> {
    const errors: GlosadorError[] = [];
    const warnings: GlosadorError[] = [];

    // Rule 1: Fracción arancelaria must exist in TIGIE
    const fraction = entry['tariffFraction'] as string | undefined;
    if (!fraction) {
      errors.push({ code: 'E001', field: 'tariffFraction', message: 'La fracción arancelaria es obligatoria', severity: 'ERROR' });
    } else {
      const fractionRecord = await this.tariffRepo.findFractionByCode(fraction);
      if (!fractionRecord) {
        errors.push({ code: 'E002', field: 'tariffFraction', message: `Fracción ${fraction} no existe en la TIGIE vigente`, severity: 'ERROR' });
      }
    }

    // Rule 2: Customs value must be positive
    const customsValue = Number(entry['customsValueUsd'] ?? entry['taxableValue'] ?? 0);
    if (customsValue <= 0) {
      errors.push({ code: 'E003', field: 'customsValueUsd', message: 'El valor en aduana debe ser mayor a cero', severity: 'ERROR' });
    }

    // Rule 3: Importer RFC required
    if (!entry['importerTaxId'] && !entry['importerId']) {
      errors.push({ code: 'E004', field: 'importerTaxId', message: 'El RFC del importador es obligatorio', severity: 'ERROR' });
    }

    // Rule 4: Regime + key compatibility
    const regime = entry['regime'] as string | undefined;
    const pedimentoKey = entry['pedimentoKey'] as string | undefined;
    if (regime && pedimentoKey && REGIME_ALLOWED_KEYS[regime]) {
      if (!REGIME_ALLOWED_KEYS[regime].includes(pedimentoKey)) {
        errors.push({
          code: 'E005',
          field: 'pedimentoKey',
          message: `La clave ${pedimentoKey} no es compatible con el régimen ${regime}. Claves permitidas: ${REGIME_ALLOWED_KEYS[regime].join(', ')}`,
          severity: 'ERROR',
        });
      }
    }

    // Rule 5: Description required
    if (!entry['goodsDescription'] && !entry['description']) {
      warnings.push({ code: 'W001', field: 'goodsDescription', message: 'Se recomienda incluir descripción detallada de las mercancías', severity: 'WARNING' });
    }

    // Rule 6: Country of origin required for imports
    if (regime?.startsWith('IMP') && !entry['countryOfOrigin'] && !entry['originCountry']) {
      warnings.push({ code: 'W002', field: 'countryOfOrigin', message: 'El país de origen es recomendado para verificación de TLCs', severity: 'WARNING' });
    }

    // Rule 7: Customs office required
    if (!entry['customsOfficeCode'] && !entry['entryPoint']) {
      warnings.push({ code: 'W003', field: 'customsOfficeCode', message: 'Especifica la aduana de despacho para validación completa', severity: 'WARNING' });
    }

    const score = Math.max(0, Math.round(100 - (errors.length * 15) - (warnings.length * 5)));

    return {
      isValid: errors.length === 0,
      score: Math.min(100, score),
      errors,
      warnings,
    };
  }
}
