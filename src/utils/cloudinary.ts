// src/utils/cloudinary.ts

export interface CloudinaryUploadResult {
  url: string;           // URL pública de la imagen
  secureUrl: string;     // URL con HTTPS (usar siempre esta)
  publicId: string;      // ID interno de Cloudinary (para borrar después)
  format: string;        // jpg, png, pdf, etc.
  bytes: number;         // tamaño en bytes
}

export interface UploadOptions {
  folder?: string;        // subcarpeta dentro de la configurada en el preset
  maxSizeMB?: number;     // validación antes de subir (default: 5MB)
}

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string;

if (!CLOUD_NAME || !UPLOAD_PRESET) {
  console.warn(
    '[Cloudinary] Faltan variables de entorno: ' +
    'VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET'
  );
}

/**
 * Sube un archivo a Cloudinary usando un Upload Preset sin firma (unsigned).
 * No requiere backend ni API Secret — es seguro porque el preset está
 * configurado con restricciones de formato y tamaño en Cloudinary.
 *
 * @param file     Archivo a subir (imagen o PDF)
 * @param options  Opciones opcionales (folder, maxSizeMB)
 * @returns        Datos de la imagen subida
 * @throws         Error con mensaje amigable si falla
 */
export async function uploadToCloudinary(
  file: File,
  options: UploadOptions = {}
): Promise<CloudinaryUploadResult> {
  const { maxSizeMB = 5 } = options;

  // Validar tamaño antes de subir
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      `El archivo es demasiado grande. Máximo permitido: ${maxSizeMB}MB.`
    );
  }

  // Validar formato
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Formato no permitido. Usa JPG, PNG, WEBP o PDF.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error?.error?.message ?? 'Error al subir el archivo. Intenta nuevamente.'
    );
  }

  const data = await response.json();

  return {
    url: data.url,
    secureUrl: data.secure_url,
    publicId: data.public_id,
    format: data.format,
    bytes: data.bytes,
  };
}

/**
 * Genera la URL de transformación de Cloudinary.
 * Útil para mostrar thumbnails o versiones reducidas de las imágenes.
 *
 * @example
 * // Thumbnail 200x200
 * getCloudinaryUrl(publicId, { width: 200, height: 200, crop: 'fill' })
 */
export function getCloudinaryUrl(
  publicId: string,
  transformations: {
    width?: number;
    height?: number;
    crop?: 'fill' | 'fit' | 'scale' | 'thumb';
    quality?: number | 'auto';
    format?: 'auto' | 'webp' | 'jpg' | 'png';
  } = {}
): string {
  const { width, height, crop = 'fill', quality = 'auto', format = 'auto' } = transformations;

  const parts: string[] = [`f_${format}`, `q_${quality}`];
  if (width) parts.push(`w_${width}`);
  if (height) parts.push(`h_${height}`);
  if (width || height) parts.push(`c_${crop}`);

  const transform = parts.join(',');
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transform}/${publicId}`;

}

console.log('Cloud:', import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
console.log('Preset:', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);