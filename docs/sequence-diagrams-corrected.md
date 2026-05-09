# Corrected Sequence Diagrams

These diagrams correct the flows from `D:\Doc1.pdf` so they match the current implementation.

Important corrections:
- The frontend is a React/Vite SPA, not Angular.
- Frontend API calls use `/api/...`; Nginx forwards them to the API gateway without the `/api` prefix.
- The gateway routes requests to backend services and validates JWTs for protected routes.
- Admin product endpoints are `/admin/products`, not `/products`.
- Cart add is `POST /cart/items`, not `POST /cart/{productId}`.
- Checkout is `POST /orders/checkout`, not `POST /orders`.
- Payment is a separate step after checkout through `POST /payments/pay`.
- Payment is simulated in `payment-service`; there is no Stripe API integration in the code.
- Product logging uses an `@Around` AOP aspect, not explicit `@Before` and `@AfterReturning` audit advice.

## Authentication

```mermaid
sequenceDiagram
    actor User as End User
    participant UI as React/Vite SPA
    participant Nginx as Frontend Nginx Proxy
    participant Gateway as API Gateway
    participant AuthController as Auth Controller
    participant AuthService as Auth Service
    participant PasswordEncoder as Password Encoder
    participant TokenProvider as JWT Token Provider
    participant Repo as UserCredentialRepository
    database DB as auth_db.user_credentials
    participant Store as Redux + localStorage

    rect rgb(238, 246, 255)
        note over User,DB: User Registration Phase
        User->>UI: Submit registration form
        UI->>Nginx: POST /api/auth/register
        Nginx->>Gateway: POST /auth/register
        Gateway->>AuthController: Route public auth request
        AuthController->>AuthService: register(RegisterRequest)
        AuthService->>Repo: existsByEmail(email)
        Repo->>DB: SELECT by email
        DB-->>Repo: exists / not exists
        AuthService->>PasswordEncoder: encode(password)
        PasswordEncoder-->>AuthService: passwordHash
        AuthService->>Repo: save(UserCredential)
        Repo->>DB: INSERT user credential
        DB-->>Repo: saved user id
        AuthService->>TokenProvider: generateAccessToken(userId, email, role)
        TokenProvider-->>AuthService: signed JWT
        AuthService->>TokenProvider: generateRefreshToken()
        TokenProvider-->>AuthService: UUID refresh token
        AuthService->>Repo: save(refreshToken)
        Repo->>DB: UPDATE refresh token
        AuthService-->>AuthController: AuthResponse
        AuthController-->>Gateway: 201 Created
        Gateway-->>Nginx: 201 Created
        Nginx-->>UI: accessToken, refreshToken, user data
        UI->>Store: setCredentials(...)
    end

    rect rgb(244, 255, 244)
        note over User,DB: Login Phase
        User->>UI: Submit login form
        UI->>Nginx: POST /api/auth/login
        Nginx->>Gateway: POST /auth/login
        Gateway->>AuthController: Route public auth request
        AuthController->>AuthService: login(LoginRequest)
        AuthService->>Repo: findByEmail(email)
        Repo->>DB: SELECT credential
        DB-->>Repo: UserCredential
        AuthService->>PasswordEncoder: matches(rawPassword, passwordHash)
        PasswordEncoder-->>AuthService: valid / invalid
        AuthService->>TokenProvider: generateAccessToken(userId, email, role)
        TokenProvider-->>AuthService: signed JWT
        AuthService->>TokenProvider: generateRefreshToken()
        TokenProvider-->>AuthService: UUID refresh token
        AuthService->>Repo: save(refreshToken)
        Repo->>DB: UPDATE refresh token
        AuthService-->>AuthController: AuthResponse
        AuthController-->>Gateway: 200 OK
        Gateway-->>Nginx: 200 OK
        Nginx-->>UI: accessToken, refreshToken, user data
        UI->>Store: Persist auth state in localStorage
    end
```

## Product Management - Admin

```mermaid
sequenceDiagram
    actor Admin as Administrator
    participant UI as React AdminProductsPage
    participant Nginx as Frontend Nginx Proxy
    participant Gateway as API Gateway
    participant JwtFilter as Gateway AuthenticationFilter
    participant ProductController as Product Controller
    participant AOP as LoggingAspect @Around
    participant ProductService as Product Service
    participant CategoryRepo as CategoryRepository
    participant ProductRepo as ProductRepository
    database DB as product_db

    rect rgb(255, 248, 235)
        note over Admin,DB: Create Product
        Admin->>UI: Enter product metadata
        UI->>Nginx: POST /api/admin/products + Bearer token
        Nginx->>Gateway: POST /admin/products + Bearer token
        Gateway->>JwtFilter: Validate JWT
        JwtFilter-->>Gateway: X-User-Id and X-User-Role headers
        Gateway->>ProductController: Route to product-service
        ProductController->>ProductController: @PreAuthorize hasRole('ADMIN')
        ProductController->>AOP: intercepted by @Around advice
        AOP->>ProductService: createProduct(ProductRequest)
        ProductService->>CategoryRepo: findById(categoryId)
        CategoryRepo->>DB: SELECT category
        DB-->>CategoryRepo: Category
        ProductService->>ProductRepo: save(Product)
        ProductRepo->>DB: INSERT product
        DB-->>ProductRepo: Product with generated id
        ProductService-->>AOP: ProductResponse
        AOP-->>ProductController: ProductResponse + log duration
        ProductController-->>Gateway: 201 Created
        Gateway-->>Nginx: 201 Created
        Nginx-->>UI: Product created
    end

    rect rgb(245, 245, 255)
        note over Admin,DB: Update Product, Price, Stock, Category, or Image
        Admin->>UI: Edit product form
        UI->>Nginx: PUT /api/admin/products/{id} + Bearer token
        Nginx->>Gateway: PUT /admin/products/{id} + Bearer token
        Gateway->>JwtFilter: Validate JWT
        JwtFilter-->>Gateway: X-User-Id and X-User-Role headers
        Gateway->>ProductController: Route to product-service
        ProductController->>ProductController: @PreAuthorize hasRole('ADMIN')
        ProductController->>AOP: intercepted by @Around advice
        AOP->>ProductService: updateProduct(id, ProductRequest)
        ProductService->>ProductRepo: findById(id)
        ProductRepo->>DB: SELECT product
        DB-->>ProductRepo: Product
        ProductService->>CategoryRepo: findById(categoryId)
        CategoryRepo->>DB: SELECT category
        DB-->>CategoryRepo: Category
        ProductService->>ProductRepo: save(updatedProduct)
        ProductRepo->>DB: UPDATE products table
        ProductService-->>AOP: ProductResponse
        AOP-->>ProductController: ProductResponse + log duration
        ProductController-->>Gateway: 200 OK
        Gateway-->>Nginx: 200 OK
        Nginx-->>UI: Product updated
    end
```

## Cart, Checkout, and Payment

```mermaid
sequenceDiagram
    actor Customer as Customer
    participant UI as React Storefront
    participant Nginx as Frontend Nginx Proxy
    participant Gateway as API Gateway
    participant JwtFilter as Gateway AuthenticationFilter
    participant OrderController as Order Controller
    participant OrderService as Order Service
    participant ProductClient as Product Feign Client
    participant ProductService as Product Service
    participant OrderRepo as Order and Cart Repositories
    participant PaymentController as Payment Controller
    participant PaymentService as Payment Service
    participant OrderClient as Order Feign Client
    participant PaymentRepo as PaymentRepository
    participant NotificationClient as Notification Feign Client
    participant NotificationService as Notification Service
    database OrderDB as order_db
    database PaymentDB as payment_db
    database ProductDB as product_db
    database NotificationDB as notification_db

    rect rgb(240, 250, 255)
        note over Customer,ProductDB: Add Product to Cart
        Customer->>UI: Click Add to Cart
        UI->>Nginx: POST /api/cart/items {productId, quantity}
        Nginx->>Gateway: POST /cart/items
        Gateway->>JwtFilter: Validate JWT
        JwtFilter-->>Gateway: X-User-Id and X-User-Role headers
        Gateway->>OrderController: Route to order-service
        OrderController->>OrderService: addItem(userId, CartItemRequest)
        OrderService->>ProductClient: GET /products/{id}
        ProductClient->>ProductService: getProduct(id)
        ProductService->>ProductDB: SELECT product
        ProductDB-->>ProductService: Product data and stock
        ProductService-->>ProductClient: ProductDto
        ProductClient-->>OrderService: ProductDto
        OrderService->>OrderRepo: getOrCreateCart(userId)
        OrderRepo->>OrderDB: SELECT or INSERT cart
        OrderService->>OrderRepo: save or update CartItem
        OrderRepo->>OrderDB: INSERT or UPDATE cart item
        OrderService-->>OrderController: CartResponse
        OrderController-->>Gateway: 200 OK
        Gateway-->>Nginx: 200 OK
        Nginx-->>UI: Cart synchronized
    end

    rect rgb(245, 255, 245)
        note over Customer,NotificationDB: Checkout Creates Pending Order
        Customer->>UI: Place order from checkout page
        UI->>Nginx: POST /api/orders/checkout
        Nginx->>Gateway: POST /orders/checkout
        Gateway->>JwtFilter: Validate JWT
        JwtFilter-->>Gateway: X-User-Id and X-User-Role headers
        Gateway->>OrderController: Route to order-service
        OrderController->>OrderService: checkout(userId)
        OrderService->>OrderRepo: find cart items
        OrderRepo->>OrderDB: SELECT cart items
        OrderService->>ProductClient: PUT /products/{id}/reduce-stock for each item
        ProductClient->>ProductService: reduceStock(productId, quantity)
        ProductService->>ProductDB: UPDATE product stock
        OrderService->>OrderRepo: save Order(status=PENDING)
        OrderRepo->>OrderDB: INSERT order
        OrderService->>OrderRepo: save OrderItems
        OrderRepo->>OrderDB: INSERT order items
        OrderService->>OrderRepo: deleteByCartId(cartId)
        OrderRepo->>OrderDB: DELETE cart items
        OrderService->>NotificationClient: POST /notifications/internal
        NotificationClient->>NotificationService: createNotification(ORDER_PLACED)
        NotificationService->>NotificationDB: INSERT notification
        OrderService-->>OrderController: OrderResponse
        OrderController-->>Gateway: 200 OK
        Gateway-->>Nginx: 200 OK
        Nginx-->>UI: Order placed
        UI->>UI: Navigate to /payment/{orderId}
    end

    rect rgb(255, 246, 245)
        note over Customer,NotificationDB: Payment Is Simulated, Then Order Status Updates
        Customer->>UI: Submit payment method
        UI->>Nginx: POST /api/payments/pay {orderId, method}
        Nginx->>Gateway: POST /payments/pay
        Gateway->>JwtFilter: Validate JWT
        JwtFilter-->>Gateway: X-User-Id and X-User-Role headers
        Gateway->>PaymentController: Route to payment-service
        PaymentController->>PaymentService: processPayment(userId, PaymentRequest)
        PaymentService->>OrderClient: GET /orders/{id}
        OrderClient->>OrderService: getOrder(orderId, userId)
        OrderService->>OrderDB: SELECT order and order items
        OrderService-->>OrderClient: OrderDto
        OrderClient-->>PaymentService: OrderDto
        PaymentService->>PaymentService: Validate owner, PENDING status, and no prior payment
        PaymentService->>PaymentService: Simulate successful payment
        PaymentService->>PaymentRepo: save(Payment status=COMPLETED)
        PaymentRepo->>PaymentDB: INSERT payment
        PaymentService->>OrderClient: PUT /admin/orders/{id}/status {PROCESSING}
        OrderClient->>OrderService: updateStatus(orderId, PROCESSING)
        OrderService->>OrderDB: UPDATE order status
        PaymentService->>NotificationClient: POST /notifications/internal
        NotificationClient->>NotificationService: createNotification(PAYMENT_COMPLETED)
        NotificationService->>NotificationDB: INSERT notification
        PaymentService-->>PaymentController: Payment
        PaymentController-->>Gateway: 200 OK
        Gateway-->>Nginx: 200 OK
        Nginx-->>UI: Payment processed
        UI->>UI: Navigate to order history
    end
```

## Additional Flows Present in the Project

The original PDF does not show these implemented flows. Add them if the documentation must describe the full project:

- User profile: `GET /api/users/me`, `PUT /api/users/me`.
- Address management: `GET /api/users/addresses`, `POST /api/users/addresses`, `DELETE /api/users/addresses/{id}`.
- Categories: `GET /api/categories`, `POST /api/admin/categories`, `PUT /api/admin/categories/{id}`, `DELETE /api/admin/categories/{id}`.
- Reviews: `GET /api/products/{id}/reviews`, `POST /api/products/{id}/reviews`.
- Notifications: `GET /api/notifications/my`, `PUT /api/notifications/{id}/read`, `GET /api/notifications/unread-count`.
- Admin users: `GET /api/admin/users`, `PUT /api/admin/users/{id}/ban`, `PUT /api/admin/users/{id}/unban`.
- Admin orders: `GET /api/admin/orders`, `PUT /api/admin/orders/{id}/status`.
- Admin payments: `GET /api/admin/payments`.
- Infrastructure: config server, discovery service, API gateway, MySQL, and service registration.
