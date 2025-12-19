# Coupon System Documentation

## Overview
The coupon system allows you to offer discounts to users during payment. All validation is done server-side to prevent fraud and race conditions.

## Architecture

### Frontend (PaymentScreen.tsx)
- Displays available coupons
- Allows users to enter/select coupon codes
- Validates coupons via backend API
- Applies discount before Razorpay checkout

### Backend (server.js)
- `/api/coupons/active` - Fetch active coupons
- `/api/coupons/validate` - Validate coupon with all rules
- `/create-order` - Creates Razorpay order with discount applied
- `/verify-payment` - Tracks coupon usage after successful payment

## Firestore Schema

### Collection: `coupons`
Document ID: Coupon code (e.g., "WELCOME20")

```json
{
  "code": "WELCOME20",
  "type": "percent",              // "percent" or "fixed"
  "value": 20,                    // 20% or ₹20
  "max_discount": 200,            // Optional: Max discount cap for percent coupons
  "min_order_amount": 100,        // Optional: Minimum order amount required
  "starts_at": "2025-12-01T00:00:00Z",
  "ends_at": "2026-01-01T23:59:59Z",
  "usage_limit_total": 1000,      // Optional: Global usage limit
  "usage_limit_per_user": 1,      // Optional: Per-user usage limit
  "used_count": 0,                // Current global usage count
  "active": true,
  "metadata": {
    "notes": "Welcome offer for new users"
  }
}
```

### Collection: `coupon_usage`
Document ID: `{couponCode}_{userId}` (e.g., "WELCOME20_user123")

```json
{
  "userId": "user123",
  "couponCode": "WELCOME20",
  "count": 1,
  "first_used": "2025-12-12T10:30:00Z",
  "last_used": "2025-12-12T10:30:00Z"
}
```

## Sample Coupons

### 1. Percentage Discount with Cap
```javascript
// Firestore Console -> coupons collection -> Add document
// Document ID: WELCOME20
{
  "type": "percent",
  "value": 20,
  "max_discount": 300,
  "min_order_amount": 500,
  "starts_at": "2025-12-01T00:00:00Z",
  "ends_at": "2026-01-31T23:59:59Z",
  "usage_limit_total": 500,
  "usage_limit_per_user": 1,
  "used_count": 0,
  "active": true,
  "metadata": {
    "notes": "20% off for new users"
  }
}
```

### 2. Fixed Amount Discount
```javascript
// Document ID: FLAT100
{
  "type": "fixed",
  "value": 100,
  "min_order_amount": 500,
  "starts_at": "2025-12-01T00:00:00Z",
  "ends_at": "2025-12-31T23:59:59Z",
  "usage_limit_total": 1000,
  "usage_limit_per_user": 2,
  "used_count": 0,
  "active": true,
  "metadata": {
    "notes": "₹100 off on all plans"
  }
}
```

### 3. First-Time User Offer
```javascript
// Document ID: FIRST50
{
  "type": "fixed",
  "value": 50,
  "starts_at": "2025-01-01T00:00:00Z",
  "ends_at": "2025-12-31T23:59:59Z",
  "usage_limit_per_user": 1,
  "used_count": 0,
  "active": true,
  "metadata": {
    "notes": "₹50 off for first purchase"
  }
}
```

### 4. Limited Time Flash Sale
```javascript
// Document ID: FLASH25
{
  "type": "percent",
  "value": 25,
  "max_discount": 500,
  "starts_at": "2025-12-25T00:00:00Z",
  "ends_at": "2025-12-26T23:59:59Z",
  "usage_limit_total": 100,
  "usage_limit_per_user": 1,
  "used_count": 0,
  "active": true,
  "metadata": {
    "notes": "Flash Sale - 24 hours only!"
  }
}
```

## Setup Instructions

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Create Test Coupons in Firestore
1. Open Firebase Console
2. Go to Firestore Database
3. Create collection `coupons`
4. Add documents using the sample coupons above

### 3. Test the System
1. Start backend: `npm start`
2. Open PaymentScreen in your app
3. Available coupons should appear below the input field
4. Click on a coupon or enter the code manually
5. Click "Check and Apply Coupon"
6. Discount should be applied to the order amount

## Validation Rules

The backend validates:
1. ✅ Coupon exists in Firestore
2. ✅ Coupon is active (`active: true`)
3. ✅ Current date is between `starts_at` and `ends_at`
4. ✅ Global usage limit not exceeded (`used_count < usage_limit_total`)
5. ✅ Per-user usage limit not exceeded
6. ✅ Minimum order amount requirement met
7. ✅ Discount calculation with max cap applied

## Security Features

- **Server-side validation**: All checks happen in backend, never trust client
- **Atomic transactions**: Firestore transactions prevent race conditions
- **Usage tracking**: Per-user and global usage limits enforced
- **Razorpay integration**: Discount applied before payment creation

## API Endpoints

### GET `/api/coupons/active`
Fetch all active and valid coupons.

**Response:**
```json
{
  "coupons": [
    {
      "code": "WELCOME20",
      "type": "percent",
      "value": 20,
      "max_discount": 300,
      "min_order_amount": 500,
      "metadata": {
        "notes": "20% off for new users"
      }
    }
  ]
}
```

### POST `/api/coupons/validate`
Validate a coupon and calculate discount.

**Request:**
```json
{
  "couponCode": "WELCOME20",
  "orderAmount": 1800,
  "userId": "user123"
}
```

**Response (Success):**
```json
{
  "valid": true,
  "discount": 300,
  "finalAmount": 1500,
  "couponData": {
    "code": "WELCOME20",
    "type": "percent",
    "value": 20
  }
}
```

**Response (Error):**
```json
{
  "error": "Invalid coupon code"
}
```

### POST `/create-order`
Create Razorpay order with optional coupon.

**Request:**
```json
{
  "amount": 180000,
  "userId": "user123",
  "couponCode": "WELCOME20"
}
```

**Response:**
```json
{
  "id": "order_xxx",
  "amount": 150000,
  "currency": "INR",
  "appliedCoupon": "WELCOME20",
  "discount": 300
}
```

## Common Issues

### Coupon not appearing in available list
- Check `active` is `true`
- Verify `starts_at` and `ends_at` dates
- Check `usage_limit_total` hasn't been reached

### "Minimum order amount" error
- Verify order amount meets `min_order_amount` requirement

### "User limit reached" error
- User has already used this coupon `usage_limit_per_user` times
- Check `coupon_usage` collection for user's usage history

### Payment succeeds but coupon usage not tracked
- Check backend logs for errors
- Verify Firebase Admin SDK is initialized correctly
- Ensure webhook or verify-payment endpoint is being called

## Testing Checklist

- [ ] Backend starts without errors
- [ ] Available coupons load on PaymentScreen
- [ ] Clicking a coupon auto-fills and validates it
- [ ] Valid coupon applies discount correctly
- [ ] Invalid/expired coupon shows error
- [ ] Per-user limit prevents reuse
- [ ] Global limit prevents over-usage
- [ ] Minimum order amount is enforced
- [ ] Payment creates order with discounted amount
- [ ] Successful payment increments usage counters

## Monitoring

Check these after deployment:
1. Monitor `used_count` in coupons collection
2. Check `coupon_usage` collection for user patterns
3. Review backend logs for validation errors
4. Track Razorpay orders for discounted amounts

## Future Enhancements

- Admin dashboard to create/manage coupons
- Email-specific coupons (one-time codes)
- Referral code system
- Coupon analytics and reporting
- Auto-expire coupons at midnight
- Bulk coupon generation
