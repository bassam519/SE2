package com.ecommerce.payment.ocl;

public class OclConstraintViolationException extends RuntimeException {
    public OclConstraintViolationException(String message) {
        super(message);
    }
}
