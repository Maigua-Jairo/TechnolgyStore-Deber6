export type TipoMensaje = 'texto' | 'sticker' | 'imagen';

interface MessageBase {
  id: string;
  roomId: string;
  autorId: string;
  creadoEn: Date;
}

export type Message = MessageBase &
  (
    | { tipo: 'texto'; texto: string; mediaUrl?: never }
    | { tipo: 'sticker' | 'imagen'; mediaUrl: string; texto?: never }
  );

// Unión discriminada: el tipo determina qué campos existen
export type ContenidoMensaje =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'sticker' | 'imagen'; mediaUrl: string };