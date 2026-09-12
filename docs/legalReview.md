# NEW-46 policy publication review

Source: [NEW-46](https://linear.app/new-casa/issue/NEW-46/create-newcasa-ai-privacy-policy-and-terms-and-conditions).

This change adds public `/privacy` and `/terms` routes and homepage footer links. The pages contain draft copy, not approved launch policies. Keep the PR in draft until the questions below are resolved. This does not complete NEW-46 or its broader parent NEW-12.

## Confirmed by Harrison

- NewCasa AI operates under Htech, a registered sole trader name based in New Zealand.
- Planned launch markets are the USA and New Zealand.
- Use `harrison@newcasaai.com` for support and privacy requests for now.

## Required before publication

- Supply the operator identity/address details needed for the final notice. Do not publish a personal address from account metadata. The shared contact email is set in `src/features/legal/legalPolicy.ts`; confirm the mailbox receives requests before publication.
- Confirm the proposed 18+ eligibility rule and permitted personal/professional use. No age gate is added by this change.
- Confirm free/paid launch access, credits, renewals, cancellation/refunds and any affiliate relationships. The draft does not invent prices or refund restrictions.
- Verify live hosting/authentication/AI providers and routing, processing locations, contracts and overseas safeguards. Clerk, Convex and gateway-mediated AI are visible in code, but deployment settings and provider agreements have not been audited.
- Confirm any provider or Htech use for training, product improvement, human review, marketing and public examples, including the notice and choice required. A limited processing licence is proposed; no provider-wide no-training or zero-retention promise is made.
- Specify retention periods/criteria for accounts, jobs, uploads, generated media, logs, backups and provider copies. Verify failed/orphaned-upload cleanup and a working account-wide deletion request process. Individual design deletion in code is not proof of complete account/provider deletion. Coordinate with NEW-11.
- Audit deployed cookies, analytics, advertising, telemetry and browser privacy-signal handling (including Do Not Track and Global Privacy Control where applicable). Determine US state notice/right/opt-out requirements based on actual activities and applicability. Coordinate with NEW-28; do not describe roadmap tools as deployed.
- Check the final copy against applicable US/NZ requirements and actual service behavior, including indirect collection from authentication providers and consumer rights. This is an implementation draft, not a determination of legal compliance.
- Confirm how terms are presented and accepted and whether acceptance/version records are needed. Footer links alone do not establish acceptance. Sign-up/upload acceptance is outside this route-and-footer change.
- Once resolved, update the policy copy, contact details and publication date; remove draft notices and draft-specific sentences in both policies. Verify the email works and perform signed-out mobile/desktop navigation checks before publishing.

## Drafting references

Official guidance reviewed on 12 September 2026:

- [NZ Privacy Commissioner: privacy statements](https://www.privacy.org.nz/resources-and-learning/knowledge-base/view/312/) — information collected, purposes, recipients, access/correction and identifying the collecting/holding agency.
- [NZ Privacy Commissioner: retention](https://www.privacy.org.nz/privacy-principles/9/) — retention must be tied to lawful purposes.
- [NZ Privacy Commissioner: overseas disclosure](https://www.privacy.org.nz/privacy-principles/12/) — assess overseas arrangements and safeguards.
- [NZ Consumer Protection: Consumer Guarantees Act](https://www.consumerprotection.govt.nz/general-help/consumer-laws/consumer-guarantees-act) — preserve applicable consumer guarantees and remedies.
- [FTC: AI privacy commitments](https://www.ftc.gov/policy/advocacy-research/tech-at-ftc/2024/01/ai-companies-uphold-your-privacy-confidentiality-commitments) — privacy statements must match actual data use and provider arrangements.
- [California Attorney General: CCPA](https://oag.ca.gov/privacy/ccpa) — assess applicability and required disclosures/rights; do not assume every US state has the same rules or that Htech meets CCPA thresholds.
