package com.ecommerce.auth.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Aspect
@Component
@Slf4j
public class LoggingAspect {

    // paths aspect work in [controller - service]
    @Pointcut("within(com.ecommerce.auth.controller..*) || within(com.ecommerce.auth.service..*)")
    public void applicationPackagePointcut() {}

    @Around("applicationPackagePointcut()")
    public Object logAround(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        String methodName = joinPoint.getSignature().toShortString();
        log.info("➡ Entering: {} with args: {}", methodName, Arrays.toString(joinPoint.getArgs()));

        try {
            // run basic method
            Object result = joinPoint.proceed();
            long elapsed = System.currentTimeMillis() - start;
            log.info("✅ Exiting: {} | Execution time: {}ms", methodName, elapsed);
            return result;
        } catch (Throwable ex) {
            log.error("❌ Exception in: {} | Message: {}", methodName, ex.getMessage());
            throw ex;
        }
    }

    // runs after register
    @AfterReturning(pointcut = "execution(* com.ecommerce.auth.service.AuthService.register(..))", returning = "result")
    public void auditRegister(JoinPoint joinPoint, Object result) {
        log.info("AUDIT: New user registration completed via {}", joinPoint.getSignature().getName());
    }

    // runs after login
    @AfterReturning(pointcut = "execution(* com.ecommerce.auth.service.AuthService.login(..))", returning = "result")
    public void auditLogin(JoinPoint joinPoint, Object result) {
        log.info("AUDIT: User login event recorded via {}", joinPoint.getSignature().getName());
    }
}
