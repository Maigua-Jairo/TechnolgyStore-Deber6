export class MensajeVacioError extends Error {
  constructor() {
    super('El mensaje no puede estar vacío');
    this.name = 'MensajeVacioError';
    Object.setPrototypeOf(this, MensajeVacioError.prototype);
  }
}

export class NoAutorizadoError extends Error {
  constructor() {
    super('No tienes permiso para realizar esta acción');
    this.name = 'NoAutorizadoError';
    Object.setPrototypeOf(this, NoAutorizadoError.prototype);
  }
}

export class ProductoNoEncontradoError extends Error {
  constructor() {
    super('El producto no existe');
    this.name = 'ProductoNoEncontradoError';
    Object.setPrototypeOf(this, ProductoNoEncontradoError.prototype);
  }
}

export class ProductoInvalidoError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ProductoInvalidoError';
    Object.setPrototypeOf(this, ProductoInvalidoError.prototype);
  }
}

export class MediaInvalidaError extends Error {
  constructor() {
    super('El archivo adjunto no es válido');
    this.name = 'MediaInvalidaError';
    Object.setPrototypeOf(this, MediaInvalidaError.prototype);
  }
}