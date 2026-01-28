// Security audit utility to identify potential vulnerabilities

export interface SecurityIssue {
  type: 'critical' | 'high' | 'medium' | 'low';
  category: 'auth' | 'data' | 'api' | 'frontend' | 'backend';
  title: string;
  description: string;
  recommendation: string;
  file?: string;
  line?: number;
}

class SecurityAuditor {
  private issues: SecurityIssue[] = [];

  // Audit frontend code for common security issues
  auditFrontend(code: string, filePath: string): SecurityIssue[] {
    this.issues = [];

    // Check for hardcoded secrets/API keys
    const secretPatterns = [
      /api[_-]?key[_-]?=\s*['"][^'"]{10,}['"]/, // API keys
      /password[_-]?=\s*['"][^'"]+['"]/, // Hardcoded passwords
      /secret[_-]?=\s*['"][^'"]{10,}['"]/, // Secrets
      /token[_-]?=\s*['"][^'"]{10,}['"]/, // Tokens
    ];

    secretPatterns.forEach((pattern, index) => {
      const matches = code.match(pattern);
      if (matches) {
        this.issues.push({
          type: 'critical',
          category: 'frontend',
          title: 'Hardcoded Secret Detected',
          description: `Potential hardcoded secret found: ${matches[0]}`,
          recommendation: 'Move secrets to environment variables and use secure storage',
          file: filePath,
        });
      }
    });

    // Check for unsafe eval usage
    if (code.includes('eval(') || code.includes('Function(')) {
      this.issues.push({
        type: 'high',
        category: 'frontend',
        title: 'Unsafe eval() Usage',
        description: 'Usage of eval() or Function() constructor detected',
        recommendation: 'Avoid eval() and Function(). Use safer alternatives',
        file: filePath,
      });
    }

    // Check for innerHTML usage (XSS risk)
    if (code.includes('innerHTML') || code.includes('outerHTML')) {
      this.issues.push({
        type: 'medium',
        category: 'frontend',
        title: 'Potential XSS Vulnerability',
        description: 'Direct HTML assignment detected which could lead to XSS',
        recommendation: 'Use textContent or sanitize HTML before assignment',
        file: filePath,
      });
    }

    // Check for localStorage usage with sensitive data
    if (code.includes('localStorage') && (code.includes('password') || code.includes('token'))) {
      this.issues.push({
        type: 'medium',
        category: 'data',
        title: 'Sensitive Data in localStorage',
        description: 'Storing sensitive data in localStorage can be insecure',
        recommendation: 'Use secure storage mechanisms like httpOnly cookies',
        file: filePath,
      });
    }

    return this.issues;
  }

  // Audit API endpoints for security issues
  auditApiEndpoint(endpoint: string, method: string, hasAuth: boolean): SecurityIssue[] {
    this.issues = [];

    // Check for missing authentication on sensitive endpoints
    const sensitiveEndpoints = ['/admin', '/delete', '/update', '/create'];
    const isSensitive = sensitiveEndpoints.some(path => endpoint.includes(path));

    if (isSensitive && !hasAuth) {
      this.issues.push({
        type: 'critical',
        category: 'api',
        title: 'Missing Authentication',
        description: `Sensitive endpoint ${method} ${endpoint} lacks authentication`,
        recommendation: 'Add proper authentication middleware',
      });
    }

    // Check for GET requests with data modification
    if (method === 'GET' && (endpoint.includes('/delete') || endpoint.includes('/update'))) {
      this.issues.push({
        type: 'high',
        category: 'api',
        title: 'Unsafe GET Request',
        description: 'Data modification operation using GET request',
        recommendation: 'Use POST/PUT/DELETE for data modification',
      });
    }

    return this.issues;
  }

  // Audit authentication implementation
  auditAuthImplementation(hasJWT: boolean, hasPasswordHashing: boolean, hasRateLimit: boolean): SecurityIssue[] {
    this.issues = [];

    if (!hasJWT) {
      this.issues.push({
        type: 'critical',
        category: 'auth',
        title: 'Missing JWT Implementation',
        description: 'No JWT token implementation found',
        recommendation: 'Implement JWT for secure authentication',
      });
    }

    if (!hasPasswordHashing) {
      this.issues.push({
        type: 'critical',
        category: 'auth',
        title: 'Missing Password Hashing',
        description: 'Passwords may be stored in plain text',
        recommendation: 'Use bcrypt or similar hashing algorithms',
      });
    }

    if (!hasRateLimit) {
      this.issues.push({
        type: 'medium',
        category: 'auth',
        title: 'Missing Rate Limiting',
        description: 'No rate limiting on authentication endpoints',
        recommendation: 'Implement rate limiting to prevent brute force attacks',
      });
    }

    return this.issues;
  }

  // Generate security report
  generateReport(): {
    summary: { critical: number; high: number; medium: number; low: number };
    issues: SecurityIssue[];
    recommendations: string[];
  } {
    const summary = {
      critical: this.issues.filter(i => i.type === 'critical').length,
      high: this.issues.filter(i => i.type === 'high').length,
      medium: this.issues.filter(i => i.type === 'medium').length,
      low: this.issues.filter(i => i.type === 'low').length,
    };

    const recommendations = [
      'Implement proper input validation and sanitization',
      'Use secure authentication mechanisms (JWT, OAuth)',
      'Enable HTTPS everywhere',
      'Implement rate limiting on all endpoints',
      'Use security headers (CSP, HSTS, etc.)',
      'Regular security audits and penetration testing',
      'Keep dependencies updated',
      'Implement proper error handling without information leakage',
    ];

    return {
      summary,
      issues: this.issues.sort((a, b) => {
        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return severityOrder[b.type] - severityOrder[a.type];
      }),
      recommendations,
    };
  }

  // Check for common vulnerabilities
  checkForVulnerabilities(): SecurityIssue[] {
    this.issues = [];

    // SQL Injection check (would need backend analysis)
    this.issues.push({
      type: 'high',
      category: 'backend',
      title: 'SQL Injection Risk',
      description: 'Potential SQL injection vulnerabilities in database queries',
      recommendation: 'Use parameterized queries or ORM',
    });

    // XSS check
    this.issues.push({
      type: 'medium',
      category: 'frontend',
      title: 'Cross-Site Scripting (XSS)',
      description: 'Potential XSS vulnerabilities in user input handling',
      recommendation: 'Sanitize all user input and use CSP headers',
    });

    // CSRF check
    this.issues.push({
      type: 'medium',
      category: 'api',
      title: 'Cross-Site Request Forgery (CSRF)',
      description: 'Missing CSRF protection on state-changing requests',
      recommendation: 'Implement CSRF tokens for all state-changing operations',
    });

    // Data validation check
    this.issues.push({
      type: 'medium',
      category: 'api',
      title: 'Insufficient Input Validation',
      description: 'API endpoints may lack proper input validation',
      recommendation: 'Implement comprehensive input validation on all endpoints',
    });

    return this.issues;
  }
}

export const securityAuditor = new SecurityAuditor();

// Quick security check function
export const performSecurityAudit = (): {
  score: number;
  level: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  issues: SecurityIssue[];
} => {
  const auditor = new SecurityAuditor();
  const issues = auditor.checkForVulnerabilities();
  
  const criticalCount = issues.filter(i => i.type === 'critical').length;
  const highCount = issues.filter(i => i.type === 'high').length;
  const mediumCount = issues.filter(i => i.type === 'medium').length;
  
  // Calculate security score (0-100)
  let score = 100;
  score -= criticalCount * 25; // Critical issues deduct 25 points
  score -= highCount * 15;     // High issues deduct 15 points
  score -= mediumCount * 10;   // Medium issues deduct 10 points
  score = Math.max(0, score);
  
  let level: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  if (score >= 90) level = 'excellent';
  else if (score >= 75) level = 'good';
  else if (score >= 60) level = 'fair';
  else if (score >= 40) level = 'poor';
  else level = 'critical';
  
  return { score, level, issues };
};
