# Deployed demo verification

## Status: blocked pending hosting approval

No public URL has been created. Deployment requires the project owner to choose
the hosting provider/region, approve any cost, and configure credentials in that
provider's secret store. Do not commit credentials or deploy through an account
that does not belong to the project owner.

## Record after an approved deployment

- Provider / region:
- Frontend URL:
- Backend health URL:
- Deployment revision:
- Verification date:
- Tester:
- Cost / billing plan:

## Acceptance checklist

- [ ] Frontend opens from a clean browser/device.
- [ ] Client-side routes survive direct open and browser refresh.
- [ ] `/health/live` reports live and `/health/ready` reports database/schema ready.
- [ ] Login works and role permissions are enforced server-side.
- [ ] Buyer can add a standalone book to cart and complete an order.
- [ ] Buyer can add a saved bundle to cart and complete an order.
- [ ] Price, coupon, stock, payment, and shipping states match server responses.
- [ ] No secrets are present in the repository or browser bundle.
- [ ] Screenshots/logs and any failed cases are attached to the release record.

Do not mark KHOI-19 complete until the URL is reachable from another machine and
the purchase checks above have been recorded.
