package com.ecommerce.payment.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect @Component @Slf4j
public class LoggingAspect {
    @Around("within(com.ecommerce.payment.controller..*) || within(com.ecommerce.payment.service..*)")
    public Object logAround(ProceedingJoinPoint jp) throws Throwable {
        long start = System.currentTimeMillis();
        log.info("➡ {}", jp.getSignature().toShortString());
        try {
            Object result = jp.proceed();
            log.info("✅ {} | {}ms", jp.getSignature().toShortString(), System.currentTimeMillis() - start);
            return result;
        } catch (Throwable ex) {
            log.error("❌ {} | {}", jp.getSignature().toShortString(), ex.getMessage());
            throw ex;
        }
    }
}
