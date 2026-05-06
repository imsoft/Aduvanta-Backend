import { Inject, Injectable, Logger } from '@nestjs/common';
import { REDIS } from '../../redis/redis.module.js';
import type Redis from 'ioredis';
import { createHash } from 'crypto';
import { GeminiService } from './gemini.service.js';
import { TariffClassificationRepository } from '../tariff-classification/tariff-classification.repository.js';

export interface TariffClassificationResult {
  fraction: string;
  description: string;
  confidence: number;
  reasoning: string;
  importTariff: string | null;
  exportTariff: string | null;
  vatRate: string | null;
  alternatives: Array<{ fraction: string; description: string; confidence: number }>;
  cached: boolean;
}

const SYSTEM_PROMPT = `Eres un experto clasificador arancelario del Sistema Armonizado y la TIGIE (Tarifa de la Ley de los Impuestos Generales de Importación y de Exportación) de México.

Tu tarea es clasificar mercancías en la fracción arancelaria correcta de acuerdo con las reglas generales de interpretación del Sistema Armonizado y la TIGIE vigente.

Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta:
{
  "fraction": "8471.30.01",
  "confidence": 0.92,
  "reasoning": "Explicación breve del criterio de clasificación",
  "alternatives": [
    { "fraction": "8471.41.01", "confidence": 0.05 },
    { "fraction": "8471.49.01", "confidence": 0.03 }
  ]
}

Reglas:
- fraction: código exacto de 10 dígitos en formato NNNN.NN.NN seleccionado de los candidatos
- confidence: entre 0 y 1 (certeza de la clasificación)
- reasoning: máximo 3 oraciones, en español, explicando por qué aplica esta fracción
- alternatives: hasta 2 fracciones alternativas con su confianza (pueden ser array vacío)
- Si ningún candidato es apropiado, usa el más cercano e indica confidence bajo`;

@Injectable()
export class TariffClassifierService {
  private readonly logger = new Logger(TariffClassifierService.name);
  private readonly CACHE_TTL = 60 * 60 * 24; // 24h

  constructor(
    private readonly gemini: GeminiService,
    private readonly tariffRepo: TariffClassificationRepository,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  async classify(description: string): Promise<TariffClassificationResult> {
    const cacheKey = `tariff_rag:${createHash('sha256').update(description.toLowerCase().trim()).digest('hex').slice(0, 16)}`;

    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return { ...JSON.parse(cached), cached: true };
      }
    } catch {
      // Redis degraded — continue without cache
    }

    // Fallback stub when Gemini is not configured
    if (!this.gemini.isAvailable()) {
      return this.stubResult(description);
    }

    const candidates = await this.tariffRepo.searchFractionsForRag(description, 15);

    if (candidates.length === 0) {
      return this.stubResult(description);
    }

    const candidateList = candidates
      .map((f, i) => `${i + 1}. Fracción ${f.code}: ${f.description}`)
      .join('\n');

    const prompt = `Mercancía a clasificar: "${description}"

Fracciones candidatas de la TIGIE:
${candidateList}

Selecciona la fracción más apropiada del listado anterior y responde con el JSON requerido.`;

    let raw: string;
    try {
      raw = await this.gemini.generateText('gemini-2.0-flash-exp', prompt, SYSTEM_PROMPT);
    } catch (err) {
      this.logger.error({ err, description }, 'Gemini classification failed');
      return this.stubResult(description);
    }

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      this.logger.warn({ raw }, 'Gemini returned non-JSON response');
      return this.stubResult(description);
    }

    let parsed: { fraction: string; confidence: number; reasoning: string; alternatives: Array<{ fraction: string; confidence: number }> };
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      return this.stubResult(description);
    }

    const matched = candidates.find((f) => f.code === parsed.fraction);
    const alternatives = (parsed.alternatives ?? []).map((alt) => {
      const altFraction = candidates.find((f) => f.code === alt.fraction);
      return {
        fraction: alt.fraction,
        description: altFraction?.description ?? '',
        confidence: alt.confidence,
      };
    });

    const result: TariffClassificationResult = {
      fraction: parsed.fraction,
      description: matched?.description ?? '',
      confidence: parsed.confidence,
      reasoning: parsed.reasoning,
      importTariff: matched?.importTariffRate ?? null,
      exportTariff: matched?.exportTariffRate ?? null,
      vatRate: matched?.vatRate ?? null,
      alternatives,
      cached: false,
    };

    try {
      await this.redis.setex(cacheKey, this.CACHE_TTL, JSON.stringify(result));
    } catch {
      // ignore cache write failure
    }

    return result;
  }

  private stubResult(description: string): TariffClassificationResult {
    return {
      fraction: '0000.00.00',
      description: `Clasificación pendiente para: ${description}`,
      confidence: 0,
      reasoning: 'GEMINI_API_KEY no configurado. Configure la clave para activar clasificación automática.',
      importTariff: null,
      exportTariff: null,
      vatRate: null,
      alternatives: [],
      cached: false,
    };
  }
}
