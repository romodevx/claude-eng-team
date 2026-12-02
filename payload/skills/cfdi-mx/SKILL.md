---
name: cfdi-mx
description: >
  In-house guidance for CFDI, factura/facturación, timbrado/timbrar, sellado, PAC,
  nómina, REP/complemento de pagos, carta porte, cancelación and SAT workflows.
  Use for any project that issues, stamps, cancels, receives or downloads Mexican invoices.
---

# Mexican e-invoicing (CFDI)

Tax rules, catalogs, complements and PAC authorization change. Check each reference's `Verified:` date; re-check older material and all **UNVERIFIED** facts against its official source before relying on it. Treat this as engineering guidance, not tax advice.

## 1. Intake

Ask the owner in one batch and record the answers:

- Which document types: I (Ingreso), E (Egreso), T (Traslado), N (Nómina), P (Pago/REP), Retenciones or factura global?
- Which complements and versions: Pagos, Nómina, Carta Porte, Comercio Exterior, Donatarias or others?
- One issuer or multi-issuer product? Who owns each RFC and certificate?
- Which project language and existing architecture? Expected stamps, peak volume, batch needs and SLA?
- Who builds XML, who seals it, where does CSD live, and who can authorize rotation?
- Which cancellation, acceptance tracking, SAT status, incoming CFDI or descarga masiva workflows are needed?
- Is printed representation/PDF or email required? What is the budget and failover expectation?

## 2. Talking to a provider

Ask these three questions before comparing plans:

1. **Who builds the XML?**
2. **Who seals it with the issuer's CSD?**
3. **Do you want sealed XML, unsealed XML, or your own JSON?**

Map the answers to [integration-modes.md](references/integration-modes.md):

- We build XML and seal it; provider receives **sealed XML** → **Mode 1**, stamp-only.
- We build XML without the seal; provider uses a stored/received CSD → **Mode 2**, unsealed XML; PAC seals and stamps.
- Provider receives **proprietary JSON**, builds XML, seals and stamps → **Mode 3**, JSON API. Ask for its exact schema and identify the underlying PAC.
- Retenciones, cancellation and descarga masiva are distinct workflows: review Modes 4–6 even when invoice issuance uses another mode.

Record the actual certifying legal entity/RFC, CSD custody, request/response schema, errors, idempotency/timeouts, sandbox, complement coverage, status polling, price, failover and export/exit path. API layer and PAC are not necessarily the same company.

## 3. Decision tree

1. Decide whether this is a multi-emisor product, internal finance integration or rapid MVP; include volume, complement scope, data custody and support needs.
2. If XML portability and provider switching matter, evaluate local build + seal with stamp-only provider and tested backup. If key custody is intentionally outsourced, evaluate provider-sealed XML. If speed is primary, evaluate proprietary JSON and record its migration cost.
3. Validate mode support and legal authorization from [pacs.md](references/pacs.md); do not infer capabilities from marketing. Choose project-language tooling from [libraries.md](references/libraries.md), and review license and maintenance.
4. Model issuance, cancellation, acceptance, status and download as separate lifecycle operations. Do not retry an uncertain stamp until provider/SAT status is reconciled.
5. Compare alternatives and unresolved facts, then record the decision in an `/adr` ADR. No integration mode is assumed by default.

| Mode | Control | Lock-in | CSD custody | Typical fit |
|---|---|---|---|---|
| Build + seal; stamp-only PAC | Highest | Lower | Our vault/HSM | Portable CFDI and multiple PACs |
| Unsealed XML; provider seals | Medium | Medium | Provider or per-call | Own XML model, delegate crypto |
| Proprietary JSON API | Provider-dependent | Higher | Usually provider | Fast integration / MVP |

ADR checklist: issuer/document/complement scope; volume; chosen mode and alternatives; exact PAC legal entity and current authorization; CSD/FIEL custody and tenant isolation; language/library/license; costs/SLA/sandbox; request/response/error contract; idempotency and timeout reconciliation; cancellation/acceptance and SAT download needs; failover; retention; unresolved **UNVERIFIED** items.

## 4. Architecture and operational invariants

- Keep invoicing rules in a billing bounded context. Put provider-specific behavior behind a PAC port/adapter; UI collects data and renders state.
- Model state transitions explicitly: `draft → sealed → stamped → cancel-requested → cancelled` or rejected/pending. Preserve UUID, original XML and transition history.
- Persist intent and idempotency identity before a provider call. On timeout, query request/UUID/status before retry or failover. Never double-stamp an uncertain outcome.
- Deliver PDF/email through a separate outbox; their failure does not undo a successful stamp.
- Version SAT catalogs and effective dates. Use decimal arithmetic and Anexo 20 tolerances; never mutate an issued XML.
- Retain XML/accounting support for at least five years from related return filing under CFF art. 30. Use tenant isolation and transaction-scoped tenant context.

## 5. Non-negotiables

- Protect CSD/FIEL and provider credentials; test certificates only in nonproduction. See [security.md](references/security.md).
- Re-verify PAC authorization before contract and go-live; actual PAC legal entity may differ from API provider.
- Threat-model taxpayer data and signing/cancellation flows before release.
- Validate XML, cadena, seal, complements, catalog dates and provider response. Complete [go-live-checklist.md](references/go-live-checklist.md).
- Keep **UNVERIFIED** legal or provider claims visible; do not turn them into defaults.

## 6. References

- [legal.md](references/legal.md) — obligations, deadlines, cancellation, 2026 codes, penalties and open legal questions.
- [technical.md](references/technical.md) — XML, cadena, OpenSSL seal pipeline, TFD, cancellation XML, SAT status and QR.
- [integration-modes.md](references/integration-modes.md) — six workflows, request/response examples, provider matrix and questions.
- [complementos.md](references/complementos.md) — Pagos PPD/REP, payroll, Carta Porte, exports, Retenciones and global invoices.
- [catalogs-taxes.md](references/catalogs-taxes.md) — full UsoCFDI/regime compatibility, catalog keys and tax notes.
- [libraries.md](references/libraries.md) — per-language libraries, install syntax, PAC SDKs, decisions and licenses.
- [pacs.md](references/pacs.md) — authorization snapshot, provider capabilities, procurement, failover and MCP notes.
- [testing.md](references/testing.md) — public test fixtures, sandboxes, golden files and lifecycle tests.
- [security.md](references/security.md) — key custody, STRIDE, tenant separation and provider risks.
- [go-live-checklist.md](references/go-live-checklist.md) — release, tax, security and operational readiness.
