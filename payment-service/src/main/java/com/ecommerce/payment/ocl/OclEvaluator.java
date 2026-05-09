package com.ecommerce.payment.ocl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@Slf4j
public class OclEvaluator {

    private final ExpressionParser parser = new SpelExpressionParser();
    private final List<OclRule> rules = new ArrayList<>();

    public OclEvaluator() {
        loadRules();
    }

    private void loadRules() {
        try {
            InputStream is = getClass().getResourceAsStream("/ocl/payment.ocl");
            if (is == null) {
                log.warn("payment.ocl file not found in classpath");
                return;
            }
            BufferedReader reader = new BufferedReader(new InputStreamReader(is));
            String line;
            Pattern invPattern = Pattern.compile("inv\\s+(\\w+):\\s+(.*)");
            while ((line = reader.readLine()) != null) {
                Matcher m = invPattern.matcher(line.trim());
                if (m.matches()) {
                    rules.add(new OclRule(m.group(1), m.group(2)));
                }
            }
        } catch (Exception e) {
            log.error("Failed to load OCL rules", e);
        }
    }

    public void evaluate(Object contextObject) {
        StandardEvaluationContext context = new StandardEvaluationContext(contextObject);
        for (OclRule rule : rules) {
            Boolean result = parser.parseExpression(rule.expression).getValue(context, Boolean.class);
            if (Boolean.FALSE.equals(result)) {
                throw new OclConstraintViolationException(
                        "OCL Constraint '" + rule.name + "' violated! Rule: " + rule.expression);
            }
        }
    }

    private static class OclRule {
        String name;
        String expression;

        OclRule(String name, String expression) {
            this.name = name;
            // Translate basic OCL 'self.' notation to SpEL implicitly
            this.expression = expression.replace("self.", "");
        }
    }
}
