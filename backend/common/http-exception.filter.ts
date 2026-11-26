import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { Response } from 'express';

/**
 * Mantiene el formato de errores del servidor anterior ({ error, detalle }) para
 * que el frontend React no tenga que cambiar el manejo de respuestas.
 */
@Catch()
export class LegacyExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    let status = 500;
    let message = 'Error interno del servidor.';
    let detalle: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();

      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const payload = body as { message?: string | string[]; error?: string; detalle?: string };
        message = Array.isArray(payload.message)
          ? payload.message.join('. ')
          : payload.message || payload.error || message;
        detalle = payload.detalle;
      }
    } else if (exception instanceof Error) {
      detalle = exception.message;
    } else if (exception) {
      detalle = String(exception);
    }

    response.status(status).json({
      error: message,
      ...(detalle ? { detalle } : {})
    });
  }
}
