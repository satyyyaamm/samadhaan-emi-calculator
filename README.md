# Samadhaan EMI calculator

Reducing-balance loan EMI calculator for Samadhaan Credit Consultancy Pvt. Ltd. It is a React web component, `<samadhaan-emi-calculator>`, with the monthly instalment and total interest calculated in the browser.

This is an illustration, not a loan offer or financial advice.

## Try it

https://satyyyaamm.github.io/samadhaan-emi-calculator/

## Run locally

```bash
npm install
npm test
npm run dev
```

Production build: `npm run build`. The static site is in `dist/`.

Use Node 22, 24, or 26. Vitest does not support Node 25.

## Calculation

For a principal `P`, annual rate, and `n` months:

`r = annual rate / 12 / 100`

`EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`

A zero rate uses `P / n`. Amounts use decimal arithmetic and are rounded half-up to the paise. If equal instalments would repay less than the principal, the final instalment makes up the difference. Fees, GST, insurance, and broken repayment periods are not included.

Accepted input:

- Amount: whole rupees from ₹1,000 to ₹10,00,00,000
- Annual interest: 0% to 36%, at most 2 decimal places
- Tenure: 1 to 360 months, or 1 to 30 years

## Security

Loan figures stay in component memory. They are not written to storage, put in the URL, or sent anywhere. Inputs are sanitized before they reach state, then checked with Zod, and the formula rejects anything outside the same bounds. Text fields have no `name` and are detached from any parent form, so a host page cannot submit them. The production build has no source maps.

Deploy the headers in `vercel.json` (or `public/_headers` on Netlify). They set a strict Content-Security-Policy, deny framing, and send `Referrer-Policy: no-referrer`. The page itself cannot be embedded in an iframe. The element can be used on a page you control by loading this app's script.

## Layout

`src/domain` calculates. `src/validation` sanitizes and checks input. `src/state` holds one reducer per calculator instance. `src/features/emi` is the interface. `src/main.tsx` registers the custom element.
