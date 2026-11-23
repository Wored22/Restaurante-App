package com.example.demo.comun.excepcion;

/** La operación choca con el estado actual de los datos (ej. nombre repetido). -> HTTP 409 */
public class ConflictoException extends RuntimeException {
    public ConflictoException(String mensaje) {
        super(mensaje);
    }
}
