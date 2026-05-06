import { Injectable, Logger, Optional } from '@nestjs/common';
import { GoogleGenerativeAI, type GenerativeModel, type Part } from '@google/generative-ai';
import { AppConfigService } from '../../config/config.service.js';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly client: GoogleGenerativeAI | null;

  constructor(@Optional() private readonly config: AppConfigService) {
    const apiKey = config?.get('GEMINI_API_KEY');
    this.client = apiKey ? new GoogleGenerativeAI(apiKey) : null;
    if (!this.client) {
      this.logger.warn('GEMINI_API_KEY not set — AI features will return stub responses');
    }
  }

  isAvailable(): boolean {
    return this.client !== null;
  }

  private getModel(modelName: string): GenerativeModel {
    if (!this.client) throw new Error('Gemini API key not configured');
    return this.client.getGenerativeModel({ model: modelName });
  }

  async generateText(
    modelName: string,
    prompt: string,
    systemInstruction?: string,
  ): Promise<string> {
    const model = this.getModel(modelName);
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      ...(systemInstruction ? { systemInstruction } : {}),
    });
    return result.response.text();
  }

  async generateFromParts(
    modelName: string,
    parts: Part[],
    systemInstruction?: string,
  ): Promise<string> {
    const model = this.getModel(modelName);
    const result = await model.generateContent({
      contents: [{ role: 'user', parts }],
      ...(systemInstruction ? { systemInstruction } : {}),
    });
    return result.response.text();
  }

  async *streamText(
    modelName: string,
    prompt: string,
    systemInstruction?: string,
  ): AsyncGenerator<string> {
    const model = this.getModel(modelName);
    const result = await model.generateContentStream({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      ...(systemInstruction ? { systemInstruction } : {}),
    });
    for await (const chunk of result.stream) {
      yield chunk.text();
    }
  }
}
