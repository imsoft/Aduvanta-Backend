import { Injectable, Logger } from '@nestjs/common';

export interface SaaiCredentials {
  username: string;
  password: string;
  patentNumber: string;
  certificatePem?: string;
}

export interface TransmissionResult {
  success: boolean;
  pedimentoNumber?: string;
  errorCode?: string;
  errorMessage?: string;
  simulatedAt?: string;
}

// SIMULATION MODE — real transmission requires SAT FIEL certificate + AGSC access.
// Replace transmit() body with actual HTTP POST to SAAI endpoint when credentials are ready.
@Injectable()
export class SaaiConnectorService {
  private readonly logger = new Logger(SaaiConnectorService.name);

  async transmit(layout: string, credentials: SaaiCredentials): Promise<TransmissionResult> {
    this.logger.warn(
      { patentNumber: credentials.patentNumber },
      'SAAI transmission in SIMULATION mode — real SAT credentials required for production',
    );

    await new Promise((resolve) => setTimeout(resolve, 150));

    const year = new Date().getFullYear().toString().slice(-2);
    const sequential = Math.floor(Math.random() * 9_000_000 + 1_000_000);
    const simulatedPedimento = `${year}  ${credentials.patentNumber}  A1  ${sequential}`;

    return {
      success: true,
      pedimentoNumber: simulatedPedimento,
      simulatedAt: new Date().toISOString(),
    };
  }

  async ping(credentials: SaaiCredentials): Promise<boolean> {
    this.logger.log({ patentNumber: credentials.patentNumber }, 'SAAI ping (simulated)');
    return true;
  }
}
