import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { AppConfigService } from '../../config/config.service.js';
import { escapeHtml } from './email-html.util.js';
import {
  renderPrimaryButton,
  renderTransactionalShell,
} from './transactional-email.layout.js';

/**
 * Transactional email sender backed by Resend. If `RESEND_API_KEY` is not
 * configured the service logs instead of sending so local dev and previews
 * don't need a real API key. Production should always set the key.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly client: Resend | null;
  private readonly from: string;

  constructor(private readonly config: AppConfigService) {
    const apiKey = this.config.get('RESEND_API_KEY');
    this.from = this.config.get('EMAIL_FROM');
    this.client = apiKey ? new Resend(apiKey) : null;

    if (!this.client) {
      this.logger.warn(
        'RESEND_API_KEY is not set. Transactional emails will be logged instead of sent.',
      );
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  private siteUrl(): string {
    return this.config.get('FRONTEND_URL').replace(/\/$/, '');
  }

  /**
   * Logo shown in email header; must load over HTTPS in production so inbox clients display it.
   */
  private brandLogoUrl(): string {
    const override = this.config.get('EMAIL_BRAND_LOGO_URL');
    if (override) return override;
    return `${this.siteUrl()}/brand/aduvanta-light.png`;
  }

  async send(params: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }): Promise<void> {
    if (!this.client) {
      this.logger.log(
        { to: params.to, subject: params.subject },
        '[email:dev] would send email (Resend not configured)',
      );
      return;
    }

    try {
      const { error } = await this.client.emails.send({
        from: this.from,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text ?? stripHtml(params.html),
      });

      if (error) {
        this.logger.error({ error, to: params.to }, 'Failed to send email');
        throw new Error(`Email delivery failed: ${error.message}`);
      }
    } catch (error: unknown) {
      this.logger.error({ err: error, to: params.to }, 'Failed to send email');
      throw error;
    }
  }

  async sendPasswordReset(params: {
    to: string;
    userName: string;
    resetUrl: string;
  }): Promise<void> {
    const siteUrl = this.siteUrl();
    const inner = `
      <h1 style="margin:0 0 18px;font-size:22px;font-weight:700;color:#03035e;letter-spacing:-0.02em;">
        Restablecer contraseña
      </h1>
      <p style="margin:0 0 12px;">Hola ${escapeHtml(params.userName)},</p>
      <p style="margin:0 0 8px;">
        Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>Aduvanta</strong>.
      </p>
      <p style="margin:0 0 8px;">Usa el botón para crear una contraseña nueva:</p>
      ${renderPrimaryButton(params.resetUrl, 'Restablecer contraseña')}
      <p style="margin:16px 0 0;color:#635d69;font-size:14px;line-height:1.55;">
        Si no fuiste tú, puedes ignorar este correo. El enlace caduca en 1 hora.
      </p>
    `;
    const html = renderTransactionalShell({
      preheader: 'Restablece tu contraseña de Aduvanta',
      logoUrl: this.brandLogoUrl(),
      siteUrl,
      innerHtml: inner,
    });
    await this.send({
      to: params.to,
      subject: 'Restablece tu contraseña de Aduvanta',
      html,
    });
  }

  async sendVerification(params: {
    to: string;
    userName: string;
    verifyUrl: string;
  }): Promise<void> {
    const siteUrl = this.siteUrl();
    const inner = `
      <h1 style="margin:0 0 18px;font-size:22px;font-weight:700;color:#03035e;letter-spacing:-0.02em;">
        Verifica tu correo
      </h1>
      <p style="margin:0 0 12px;">Hola ${escapeHtml(params.userName)}, bienvenido a <strong>Aduvanta</strong>.</p>
      <p style="margin:0 0 8px;">Para activar tu cuenta, confirma tu correo electrónico:</p>
      ${renderPrimaryButton(params.verifyUrl, 'Verificar correo')}
      <p style="margin:16px 0 0;color:#635d69;font-size:14px;line-height:1.55;">
        Si no creaste esta cuenta, ignora este mensaje.
      </p>
    `;
    const html = renderTransactionalShell({
      preheader: 'Verifica tu correo en Aduvanta',
      logoUrl: this.brandLogoUrl(),
      siteUrl,
      innerHtml: inner,
    });
    await this.send({
      to: params.to,
      subject: 'Verifica tu correo en Aduvanta',
      html,
    });
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
