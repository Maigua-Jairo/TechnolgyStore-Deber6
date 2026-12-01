export interface ResumenSala {
  id: string;
  productoId: string;
  productoNombre: string;
  clienteNombre: string;
  ultimoTexto?: string;
  ultimoEn?: Date;
}