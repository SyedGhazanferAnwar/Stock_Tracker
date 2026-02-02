# API Keys Needed for Stock Tracker App

## Required API Keys

### 1. **Finnhub** (Primary - Real-time Data)
- **Purpose**: Real-time stock quotes, company info
- **Free Tier**: 60 API calls/minute
- **Sign up**: https://finnhub.io/register
- **What to get**: API Key
- **Add to**: `apps/backend/.env` as `FINNHUB_API_KEY=your_key_here`

### 2. **Alpha Vantage** (Historical Data)
- **Purpose**: Historical prices, technical indicators
- **Free Tier**: 25 requests/day (500/day with email)
- **Sign up**: https://www.alphavantage.co/support/#api-key
- **What to get**: API Key
- **Add to**: `apps/backend/.env` as `ALPHA_VANTAGE_API_KEY=your_key_here`

## Optional (Fallback/Enhancement)

### 3. **Marketstack** (Global Coverage)
- **Purpose**: International stocks, fallback
- **Free Tier**: 100 requests/month
- **Sign up**: https://marketstack.com/signup/free
- **What to get**: API Key
- **Add to**: `apps/backend/.env` as `MARKETSTACK_API_KEY=your_key_here`

### 4. **IEX Cloud** (Alternative)
- **Purpose**: US stocks, company data
- **Free Tier**: 50,000 messages/month
- **Sign up**: https://iexcloud.io/cloud-login#/register
- **What to get**: Publishable Token
- **Add to**: `apps/backend/.env` as `IEX_API_KEY=your_key_here`

## Current Setup

The app currently has:
- ✅ Mock data fallback (works without API keys)
- ✅ FMP API integration (needs valid key)
- ⏳ Finnhub integration (to be added)
- ⏳ Alpha Vantage integration (to be added)

## Recommended Priority

1. **Get Finnhub key first** - Best free tier for real-time data
2. **Get Alpha Vantage key** - For historical data
3. **Optional**: Marketstack for international stocks

## After Getting Keys

Add them to `apps/backend/.env`:
```bash
# Stock Market APIs
FINNHUB_API_KEY=your_finnhub_key_here
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key_here
MARKETSTACK_API_KEY=your_marketstack_key_here  # Optional
IEX_API_KEY=your_iex_key_here  # Optional

# Keep existing
MONGODB_URI=mongodb://localhost:27017/stock-tracker
JWT_SECRET=your-secret-key-change-in-production
```

Then restart the backend:
```bash
cd apps/backend
npm run start:dev
```
