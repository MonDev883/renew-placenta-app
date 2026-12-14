# Renew Placenta — System Flowcharts

## Figure 1: Public Storefront & Inquiry Flow

```mermaid
%%{init: {
  "theme": "base",
  "flowchart": { "curve": "stepAfter", "nodeSpacing": 35, "rankSpacing": 40 },
  "themeVariables": {
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#0038A8",
    "lineColor": "#0038A8",
    "edgeLabelBackground": "#EEF4FF",
    "fontFamily": "Arial, sans-serif",
    "fontSize": "15px"
  }
}}%%
flowchart TD
    Start(["Visitor Opens<br/>renew-placenta.vercel.app"]) --> Fetch["Display Splash Screen &<br/>Fetch GET /api/products"]
    Fetch --> Browse{"Select Storefront<br/>Section"}

    Browse -->|"Heritage &<br/>Videos"| Info["View PHT Clock, Slideshow,<br/>About Flow & Promo Videos"]
    Info --> Done(["Browse Complete"])

    Browse -->|"Product<br/>Catalog"| Filter["Filter by Local/Export Scope,<br/>Category or Keyword"]
    Filter --> Modal["Open Gallery Modal &<br/>Shopee / Lazada Links"]
    Modal --> Done

    Browse -->|"Contact &<br/>Inquiries"| Method{"Contact Channel"}
    Method -->|"Direct Link"| Direct["Open Phone, Gmail, Maps,<br/>Messenger or Socials"]
    Direct --> Done

    Method -->|"Web Form"| Submit["Submit Inquiry Form<br/>(POST /api/messages)"]
    Submit --> Valid{"Valid Input &<br/>Under 5/15m Limit?"}
    Valid -->|"No"| Err(["Show Error & Retry"])
    Valid -->|"Yes"| Save["Save to MongoDB &<br/>Send Brevo Email Alert"]
    Save --> Sent(["Confirmation Displayed"])

    classDef default fill:#ffffff,stroke:#0038A8,stroke-width:2px,color:#111111;
```

## Figure 2: Admin Authentication & Role-Based CMS Flow

```mermaid
%%{init: {
  "theme": "base",
  "flowchart": { "curve": "stepAfter", "nodeSpacing": 40, "rankSpacing": 42, "diagramPadding": 25 },
  "themeVariables": {
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#0038A8",
    "lineColor": "#0038A8",
    "edgeLabelBackground": "#EEF4FF",
    "fontFamily": "Arial, sans-serif",
    "fontSize": "15px"
  }
}}%%
flowchart TD
    Start(["Admin Opens /admin"]) --> HasJWT{"Active JWT<br/>Session?"}
    HasJWT -->|"No"| Creds["Enter Username & Password<br/>(or Reset via Forgot Password)"]
    HasJWT -->|"Yes"| Dash

    Creds --> PassOK{"Valid<br/>Credentials?"}
    PassOK -->|"No"| FailLogin(["Log login.failed & Show Error"])
    PassOK -->|"Yes"| SendOTP["Send 6-Digit Email OTP<br/>(Valid 10 Mins via Brevo)"]

    SendOTP --> VerifyOTP["Submit OTP Code<br/>(POST /api/auth/verify-otp)"]
    VerifyOTP --> OTPOK{"Valid OTP?"}
    OTPOK -->|"No"| FailOTP(["Show OTP Error & Retry"])
    OTPOK -->|"Yes"| IssueJWT["Issue 8h JWT & Log login<br/>in ActivityLog"]

    IssueJWT --> Dash["Load Admin Dashboard<br/>(Check Role & Password Status)"]
    Dash --> Role{"Check Role<br/>(requireRole)"}

    Role -->|"Support / Editor / Owner"| Msg["Messages Module<br/>View & Mark Read (Delete: Owner/Editor)"]
    Role -->|"Editor / Owner"| Prod["Manage Products Module<br/>CRUD, Reorder, Flags & Cloudinary Upload"]
    Role -->|"Owner Only"| Owner["Owner-Only Modules<br/>Site Content, Videos, Users & Activity Log"]

    Msg --> DB[("Save to MongoDB & Record in ActivityLog")]
    Prod --> DB
    Owner --> DB
    DB --> End(["Changes Live on Storefront"])

    classDef default fill:#ffffff,stroke:#0038A8,stroke-width:2px,color:#111111;
```