# Socket.IO Security Considerations & Implementation Guide

## 🔒 Critical Security Concerns

### 1. **Authentication & Authorization**

#### Current Implementation:

- Socket connects with JWT token from localStorage
- Token is passed in connection `auth` property
- Server-side validation required (verify token before processing events)

#### ⚠️ **SECURITY ISSUES TO WATCH:**

```javascript
// ✗ VULNERABLE: No server-side validation
socket.on('join-table', (tableNumber) => {
  // Should NOT trust this without validation!
  socket.join(`table-${tableNumber}`);
});

// ✓ SECURE: Always validate on server
socket.on('join-table', (tableNumber) => {
  const user = await verifyTokenAndGetUser(socket.auth.token);

  // Only allow joining if authorized
  if (!user || !isAuthorizedForTable(user, tableNumber)) {
    socket.emit('error', { message: 'Unauthorized' });
    socket.disconnect();
    return;
  }

  socket.join(`table-${tableNumber}`);
});
```

#### **Recommended Actions:**

- ✅ Always validate JWT token on backend before processing socket events
- ✅ Check user role/permissions against requested resources
- ✅ Implement rate limiting on socket events
- ✅ Add timeout and max connection per user limits
- ✅ Use HTTPS/WSS (WebSocket Secure) in production

---

### 2. **Data Validation & Sanitization**

#### Current Risk:

- Order data sent via socket is not validated before database insertion
- User inputs in item quantities/prices could be manipulated

#### ⚠️ **VULNERABLE SCENARIOS:**

```javascript
// ✗ VULNERABLE: Client sends order directly
const order = await submitOrder({
  tableNumber: 1,
  items: [
    { menuItemId: 1, quantity: -100 }, // Negative quantity
    { menuItemId: 999, quantity: 1 }, // Non-existent item
  ],
});

// ✓ SECURE: Always validate on backend
async function createOrder(req, res) {
  const { items, tableNumber } = req.body;

  // Validate table
  const table = await Table.findById(tableNumber);
  if (!table) return res.status(400).json({ error: "Invalid table" });

  // Validate each item
  for (const item of items) {
    if (item.quantity < 1 || item.quantity > 100) {
      return res.status(400).json({ error: "Invalid quantity" });
    }

    const menuItem = await MenuItem.findById(item.menuItemId);
    if (!menuItem) {
      return res.status(400).json({ error: "Invalid menu item" });
    }

    // Verify price (prevent manipulation)
    item.price = menuItem.price; // Use server price, not client price
  }

  // Create order with validated data
  const order = await Order.create({ ...req.body });
  // ...
}
```

#### **Recommended Actions:**

- ✅ Never trust client-submitted prices/totals - recalculate on server
- ✅ Validate all quantities (positive, max limits)
- ✅ Verify all menu items exist before creating order
- ✅ Sanitize all text inputs (item names, descriptions)
- ✅ Use parameterized queries to prevent SQL injection
- ✅ Implement input validation with libraries like `joi` or `zod`

---

### 3. **Socket.IO Namespace & Room Isolation**

#### Current Implementation:

- Uses `table-{tableNumber}` rooms for customer isolation
- Uses `kitchen` room for staff updates

#### ⚠️ **POTENTIAL BREACH:**

```javascript
// ✗ VULNERABLE: Client can join ANY room
socket.emit("join-table", 5); // User on table 1 can spy on table 5!

// ✓ SECURE: Validate room access on backend
socket.on("join-table", async (tableNumber) => {
  const user = await verifyTokenAndGetUser(socket.auth.token);

  // Verify this user is seated at this table
  const seating = await Seating.findOne({
    userId: user.id,
    tableNumber,
  });

  if (!seating) {
    socket.disconnect(true);
    return;
  }

  socket.leave("table-*"); // Leave previous rooms
  socket.join(`table-${tableNumber}`);
});
```

#### **Recommended Actions:**

- ✅ Always verify user has permission to join a room
- ✅ Disconnect unauthorized connection attempts
- ✅ Implement unique room names (not just `table-number`)
- ✅ Use namespaces to separate customer/staff/admin channels
- ✅ Add logging for suspicious join attempts

---

### 4. **Man-in-the-Middle (MITM) Attacks**

#### Current Risk:

- Socket connects via HTTP in development
- localStorage stores JWT unencrypted

#### ⚠️ **PRODUCTION REQUIREMENTS:**

```javascript
// ✗ Development Only
const socketURL = "http://localhost:3000";

// ✓ Production Secure
const socketURL = import.meta.env.VITE_SOCKET_URL;
// Make sure VITE_SOCKET_URL = 'https://yourdomain.com' in production
```

#### **Recommended Actions:**

- ✅ Always use WSS (WebSocket Secure) in production
- ✅ Enforce HTTPS/TLS across the entire application
- ✅ Use secure, HttpOnly cookies for tokens (instead of localStorage)
- ✅ Enable CORS properly - don't use `*`
- ✅ Implement Certificate Pinning (mobile apps)

---

### 5. **Payment Security**

#### Current Risk:

- Payment processing via socket (non-standard, high-risk)
- No PCI compliance measures

#### ⚠️ **VULNERABLE PAYMENT FLOW:**

```javascript
// ✗ NEVER do this with payment
socketService.emit("process-payment", {
  amount: 1000,
  cardNumber: "4111-1111-1111-1111", // NEVER send card data to socket!
});

// ✓ SECURE: Use separate payment service
async function acceptPayment(req, res) {
  const { orderId, amount, method } = req.body;

  if (method === "card") {
    // Use Stripe, PayPal, or other PCI-compliant service
    const payment = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "usd",
      metadata: { orderId },
    });

    // Return client secret to frontend
    res.json({ clientSecret: payment.client_secret });
  } else if (method === "cash") {
    // Only record cash payment, don't handle card data
    const record = await Payment.create({
      orderId,
      amount,
      method,
      status: "PENDING",
    });
    res.json(record);
  }
}
```

#### **Recommended Actions:**

- ✅ NEVER send card data through Socket.IO
- ✅ Use PCI-compliant payment processors (Stripe, PayPal, Square)
- ✅ Implement 3D Secure for card payments
- ✅ Never store card data on your server
- ✅ Implement PCI DSS compliance
- ✅ Log payment attempts for audit trails
- ✅ Implement payment amount verification to prevent tampering

---

### 6. **Replay Attacks & Order Duplication**

#### Current Risk:

- Socket events not idempotent
- No nonce or timestamp validation

#### ⚠️ **VULNERABLE SCENARIO:**

```javascript
// ✗ VULNERABLE: Same order could be submitted twice
const submitOrder = async (items, tableNumber) => {
  return await submitOrder(items, tableNumber);
  // If this is called twice rapidly, creates two orders
};

// ✓ SECURE: Use idempotency keys
const submitOrder = async (items, tableNumber) => {
  const idempotencyKey = generateUUID();

  // Store this key temporarily
  const existing = await Order.findOne({ idempotencyKey });
  if (existing) {
    return existing; // Already processed
  }

  const order = await api.createOrder({
    items,
    tableNumber,
    idempotencyKey,
  });

  return order;
};
```

#### **Recommended Actions:**

- ✅ Implement idempotency keys for critical operations
- ✅ Add timestamp validation (reject old events)
- ✅ Prevent event duplication with duplicate detection
- ✅ Use unique order IDs generated on server
- ✅ Implement database constraints to prevent duplicate orders

---

### 7. **Denial of Service (DoS) Attacks**

#### Current Risk:

- No rate limiting on socket events
- No max payload size limits
- No connection pooling limits

#### ⚠️ **DOS ATTACK SCENARIOS:**

```javascript
// ✗ VULNERABLE: Can flood with events
for (let i = 0; i < 10000; i++) {
  socketService.emit("update-order-status", { orderId: i, status: "READY" });
}

// ✓ SECURE: Implement rate limiting on backend
const rateLimit = require("express-rate-limit");

io.on("connection", (socket) => {
  let eventCount = 0;
  let lastReset = Date.now();

  socket.on("update-order-status", (data) => {
    const now = Date.now();

    // Reset counter every minute
    if (now - lastReset > 60000) {
      eventCount = 0;
      lastReset = now;
    }

    eventCount++;

    // Max 10 status updates per minute
    if (eventCount > 10) {
      socket.emit("error", { message: "Rate limit exceeded" });
      return;
    }

    // Process event
    handleStatusUpdate(data);
  });
});
```

#### **Recommended Actions:**

- ✅ Implement rate limiting per user/socket
- ✅ Set max payload size (default is 100KB)
- ✅ Implement connection limits per user
- ✅ Add timeout on socket connections
- ✅ Monitor for suspicious patterns (many connections from same IP)
- ✅ Implement CAPTCHA for repeated failed attempts

---

### 8. **Information Disclosure**

#### Current Risk:

- Error messages might leak sensitive information
- Server logs might contain sensitive data

#### ⚠️ **VULNERABLE ERROR HANDLING:**

```javascript
// ✗ VULNERABLE: Leaks database details
socket.on("error", (error) => {
  console.error(error.stack); // Full stack trace
  socket.emit("error", {
    message: error.message, // Could reveal schema
    stack: error.stack, // NEVER send to client!
  });
});

// ✓ SECURE: Generic error messages
socket.on("error", (error) => {
  console.error("Socket error:", error); // Log full details
  socket.emit("error", {
    message: "An error occurred. Please try again.", // Generic
    errorCode: "ERR_001", // Use error codes for logging
  });
});
```

#### **Recommended Actions:**

- ✅ Never send stack traces to clients
- ✅ Use generic error messages in production
- ✅ Log full errors on server side
- ✅ Implement structured logging
- ✅ Sanitize all socket event logs
- ✅ Implement log rotation and retention policies

---

### 9. **JWT Token Security**

#### Current Implementation:

```javascript
const token = localStorage.getItem("access_token");
socketService.connect(tableNumber, token);
```

#### ⚠️ **TOKEN THEFT RISKS:**

```javascript
// ✗ VULNERABLE: XSS can steal token
localStorage.setItem("access_token", token); // Accessible to XSS

// ✓ SECURE: Use HttpOnly cookies
// Server sets: Set-Cookie: access_token=...; HttpOnly; Secure; SameSite=Strict
// Frontend doesn't have direct access, but cookies sent automatically

// For socket.io, extract from cookies server-side:
const io = require("socket.io")(server, {
  cookie: true,
});

io.use((socket, next) => {
  const token = socket.request.cookies.access_token;
  if (!token) return next(new Error("Invalid token"));

  try {
    socket.user = jwt.verify(token, SECRET);
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
});
```

#### **Recommended Actions:**

- ✅ Store JWT in HttpOnly, Secure cookies (not localStorage)
- ✅ Set SameSite=Strict flag
- ✅ Implement short token expiration (15-30 minutes)
- ✅ Implement refresh token rotation
- ✅ Add CORS protection against token theft
- ✅ Implement Content Security Policy (CSP)

---

### 10. **Audit Logging & Monitoring**

#### Current Risk:

- No audit trail for socket operations
- No monitoring for suspicious activity

#### ⚠️ **IMPLEMENT COMPREHENSIVE LOGGING:**

```javascript
// ✓ SECURE: Audit all critical operations
io.on("connection", (socket) => {
  const userId = socket.user?.id;

  socket.on("update-order-status", async (data) => {
    // Log the event
    await AuditLog.create({
      userId,
      action: "UPDATE_ORDER_STATUS",
      orderId: data.orderId,
      newStatus: data.status,
      socketId: socket.id,
      ipAddress: socket.handshake.address,
      timestamp: new Date(),
      success: null, // Update after processing
    });

    try {
      await updateOrderStatus(data.orderId, data.status);
      // Update audit log with success
    } catch (error) {
      // Log failure
    }
  });
});

// Monitor for suspicious patterns
setInterval(async () => {
  const recentFails = await AuditLog.find({
    success: false,
    timestamp: { $gte: new Date(Date.now() - 300000) }, // Last 5 minutes
  });

  if (recentFails.length > 10) {
    // Alert admin - possible attack
    sendSecurityAlert("High rate of failed operations detected");
  }
}, 60000);
```

#### **Recommended Actions:**

- ✅ Log all socket connections/disconnections
- ✅ Log all order modifications with user info
- ✅ Log all payment attempts
- ✅ Monitor for brute-force patterns
- ✅ Implement alerts for suspicious activity
- ✅ Regular security audit log review

---

## 🛡️ Security Checklist

- [ ] JWT tokens validated on every socket event
- [ ] All inputs validated and sanitized
- [ ] Room access verified before joining
- [ ] WSS/HTTPS enforced in production
- [ ] Rate limiting implemented
- [ ] Payment processed through PCI-compliant service
- [ ] Error messages don't leak information
- [ ] Tokens stored in HttpOnly cookies
- [ ] CORS properly configured
- [ ] Comprehensive audit logging
- [ ] Regular security testing/pen testing
- [ ] SQL injection protection (parameterized queries)
- [ ] XSS protection (Content Security Policy)
- [ ] CSRF protection (SameSite cookies)
- [ ] Environment variables used for secrets
- [ ] Dependencies regularly updated
- [ ] Security headers implemented
- [ ] DDoS protection in place

---

## 📋 Implementation Priority

1. **CRITICAL** (Do immediately):
   - Server-side JWT validation
   - Input validation & sanitization
   - Room authorization checks
   - Use WSS in production
   - Secure payment integration

2. **HIGH** (Do before production):
   - Rate limiting
   - Audit logging
   - Error handling
   - HttpOnly cookies
   - CORS configuration

3. **MEDIUM** (Do soon):
   - Idempotency keys
   - Enhanced monitoring
   - CSP headers
   - Regular updates
   - Penetration testing

4. **LOW** (Ongoing):
   - Security awareness training
   - Code reviews
   - Dependency scanning
   - Log analysis

---

## 🔗 Resources

- [Socket.IO Security Guide](https://socket.io/docs/v4/security/)
- [OWASP WebSocket Security](https://cheatsheetseries.owasp.org/cheatsheets/Web_Socket_Security_Cheat_Sheet.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE/SANS Top 25](https://cwe.mitre.org/top25/)
