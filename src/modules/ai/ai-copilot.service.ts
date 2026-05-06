import { Inject, Injectable, Logger } from '@nestjs/common';
import { REDIS } from '../../redis/redis.module.js';
import type Redis from 'ioredis';
import { GeminiService } from './gemini.service.js';

export interface CopilotMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface CopilotResponse {
  sessionId: string;
  text: string;
  history: CopilotMessage[];
}

const SYSTEM_PROMPT = `Eres un asistente experto en comercio exterior y aduanas de México.
Tienes conocimiento profundo de: TIGIE, Reglas de Carácter General en Materia de Comercio Exterior (RGCE),
Ley Aduanera, Ley de Comercio Exterior, Incoterms 2020, regímenes aduaneros, VUCEM, SAAI,
tratados de libre comercio (TLCAN/USMCA, TLCUE, etc.), NOM aplicables a importación/exportación,
regulaciones COFEPRIS, SEMARNAT, SENASICA.

Responde siempre en español, de forma concisa y precisa.
Si el usuario pregunta algo fuera del ámbito de comercio exterior y aduanas, redirige amablemente la conversación.
No inventes fracciones arancelarias ni reglas que no existan.`;

@Injectable()
export class AiCopilotService {
  private readonly logger = new Logger(AiCopilotService.name);
  private readonly SESSION_TTL = 60 * 60 * 2; // 2h

  constructor(
    private readonly gemini: GeminiService,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  private sessionKey(sessionId: string, orgId: string): string {
    return `copilot:${orgId}:${sessionId}`;
  }

  async sendMessage(
    orgId: string,
    sessionId: string,
    userMessage: string,
  ): Promise<CopilotResponse> {
    if (!this.gemini.isAvailable()) {
      return {
        sessionId,
        text: 'El AI Copilot requiere GEMINI_API_KEY. Contacta al administrador para activarlo.',
        history: [],
      };
    }

    const key = this.sessionKey(sessionId, orgId);
    let history: CopilotMessage[] = [];

    try {
      const stored = await this.redis.get(key);
      if (stored) history = JSON.parse(stored);
    } catch {
      // ignore
    }

    const userEntry: CopilotMessage = { role: 'user', text: userMessage, timestamp: new Date().toISOString() };
    history.push(userEntry);

    const conversationPrompt = history
      .slice(-10) // last 10 messages for context
      .map((m) => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.text}`)
      .join('\n');

    let responseText: string;
    try {
      responseText = await this.gemini.generateText(
        'gemini-2.0-flash-exp',
        conversationPrompt,
        SYSTEM_PROMPT,
      );
    } catch (err) {
      this.logger.error({ err }, 'Copilot Gemini call failed');
      responseText = 'Lo siento, ocurrió un error al procesar tu consulta. Intenta de nuevo.';
    }

    const modelEntry: CopilotMessage = { role: 'model', text: responseText, timestamp: new Date().toISOString() };
    history.push(modelEntry);

    try {
      await this.redis.setex(key, this.SESSION_TTL, JSON.stringify(history));
    } catch {
      // ignore
    }

    return { sessionId, text: responseText, history };
  }

  async getHistory(orgId: string, sessionId: string): Promise<CopilotMessage[]> {
    try {
      const stored = await this.redis.get(this.sessionKey(sessionId, orgId));
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  async clearSession(orgId: string, sessionId: string): Promise<void> {
    try {
      await this.redis.del(this.sessionKey(sessionId, orgId));
    } catch {
      // ignore
    }
  }
}
