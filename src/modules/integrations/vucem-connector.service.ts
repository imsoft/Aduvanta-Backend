import { Injectable, Logger } from '@nestjs/common';

export interface VucemCredentials {
  rfc: string;
  fiel?: { certificate: string; privateKey: string };
}

export interface CoveTransmissionResult {
  success: boolean;
  coveNumber?: string;
  errorCode?: string;
  errorMessage?: string;
  simulatedAt?: string;
}

// SIMULATION MODE — real transmission requires SAT FIEL and VUCEM access.
// Replace transmitCove() body with HTTP POST to ws01.ventanillaunica.gob.mx when ready.
@Injectable()
export class VucemConnectorService {
  private readonly logger = new Logger(VucemConnectorService.name);

  async transmitCove(
    payload: Record<string, unknown>,
    credentials: VucemCredentials,
  ): Promise<CoveTransmissionResult> {
    this.logger.warn(
      { rfc: credentials.rfc },
      'VUCEM COVE transmission in SIMULATION mode — SAT FIEL required for production',
    );

    await new Promise((resolve) => setTimeout(resolve, 100));

    const sequential = Math.floor(Math.random() * 900_000 + 100_000);
    return {
      success: true,
      coveNumber: `COVE${new Date().getFullYear()}${sequential}`,
      simulatedAt: new Date().toISOString(),
    };
  }

  async ping(credentials: VucemCredentials): Promise<boolean> {
    this.logger.log({ rfc: credentials.rfc }, 'VUCEM ping (simulated)');
    return true;
  }
}
