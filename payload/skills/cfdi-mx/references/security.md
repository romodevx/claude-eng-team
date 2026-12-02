# CFDI credential, invoice and provider security
Verified: 2026-12-01 against SAT Anexo 20, CFF, service research and sources below.

CFDI records contain personal and commercial data. CSD enables invoice sealing; e.firma/FIEL enables sensitive SAT actions such as descarga masiva. A provider/MCP can receive credentials or full invoices. Threat-model before a feature stores taxpayer data, signs invoices, cancels, downloads, or transmits to providers. Apply OWASP ASVS level 2 by default; raise assurance where the product domain requires it.

## Credential model

- Keep CSD `.cer`, encrypted `.key`, password, e.firma/FIEL and provider tokens out of source control, container images, logs, client bundles, crash reports and analytics.
- The CSD seals CFDI. e.firma/FIEL is used to request CSD and for SAT download/authentication workflows; do not use e.firma to seal a CFDI.
- Store the encrypted private key with per-tenant envelope encryption; keep the password separately in a secrets manager. Bind certificate records to tenant and issuer RFC. Prefer an HSM/KMS asymmetric signing key where compatible; compatibility of importing the SAT key into a specific KMS is **UNVERIFIED**.
- Decrypt only in memory for the signing operation; avoid writing decrypted PEM to disk. Clear working buffers where runtime permits. Anexo 20 says to remove private key material from memory after use.
- Treat FIEL as especially sensitive. Prefer the taxpayer-operated descarga masiva workflow or explicit consent and HSM-backed custody.
- Certificate upload checks: parse DER/X.509 and encrypted PKCS#8, verify password, key match, issuer RFC, certificate validity/status and that it is the expected CSD rather than FIEL. Research suggests CSD subject OU is non-empty; verify against certificate semantics. Exact key-usage distinction is **UNVERIFIED**.
- Support multiple CSDs per tenant, activation/rotation and expiry/revocation alerts. CSD max validity is four years under CFF 17-D. Restriction/revocation is possible; surface PAC certificate errors such as revoked/expired certificate and `CFDI40102` seal mismatch.
- Never return private key/password after upload. Restrict support access, use least privilege and log access events without secret values. Delete or revoke stored keys according to offboarding contract.

## STRIDE threat table

| Threat | CFDI-specific failure | Controls and evidence |
|---|---|---|
| Spoofing | Attacker submits invoices as another RFC or changes tenant context | Bind authenticated tenant to issuer RFC and CSD; verify cert/RFC before signing; MFA for privileged key actions; tenant-scoped authorization tests. |
| Tampering | XML changes after seal or a provider response is swapped | Make stamped XML immutable; retain hash and raw response; verify issuer seal and TFD; use related replacement/cancellation instead of editing. |
| Repudiation | Dispute over who issued, cancelled or used certificate | Append-only audit events with actor, tenant, CFDI ID/UUID, NoCertificado, provider request ID, operation and timestamps; never log private data. |
| Information disclosure | XML, RFC/name, chain, CSD/FIEL, password, token or cancellation data leaks | Encrypt storage and transport; redact logs/traces; restrict download access; apply retention/deletion policy; review PAC/MCP/subprocessor data flow. |
| Denial of service | Large XML, repeated stamp requests, provider outage or CSD lockout | Size/rate limits per tenant; bounded retries with deadlines; queue controls; idempotency and reconciliation; health monitoring and provider failover. |
| Elevation of privilege | Cross-tenant key access, support impersonation, compromised PAC/MCP | RLS on tenant tables; transaction-scoped tenant context; least-privilege service roles; KMS context separation; admin audit; tool scope review. |

## Data boundaries and tenant isolation

- Keep RFC, customer name, receiver fiscal postal code, XML, tax data, sello, UUID and provider response scoped to a tenant. RFC/name can be personal data under LFPDPPP.
- For PostgreSQL tenant tables, enable and force RLS from the first migration; app role must not own tables or bypass RLS. Set tenant session variables with `SET LOCAL` within every transaction and test that tenant A cannot read/write tenant B.
- Separate provider account credentials from customer CSD custody. Do not let a provider token authorize arbitrary issuer access; bind integration config to tenant and allowed issuer RFCs.
- Validate uploaded content by parsing expected DER/X.509 or PKCS#8 structures and size/type constraints; never execute uploaded content.
- Keep the XML and CSD flows server-side; do not place keys or internal provider URLs in browser/mobile bundles.

## Provider and MCP risk

- Confirm the SAT-authorized stamping legal entity/RFC, downstream PAC, subcontractors, CSD location, storage encryption, access logs, breach notification, data retention and deletion/export on exit.
- Verify OAuth scopes and whether a remote MCP uses live by default. Research says Facturapi MCP defaults to production unless told test; use test key and explicit scope/environment. A remote MCP sends records to vendor infrastructure.
- Review source, dependency pinning, network access and tool allowlists before using community MCP. One local CFDI MCP handles CSD private keys; a read-only server still makes SAT network requests. Do not install MCP or package as part of this skill.
- **SW Sapien authorization revoked 13/11/2026:** its stated route is through Digital Factura/SIFEI; reassess legal entity, custody and subprocessors before continued integration.
- **Finkok revoked since 2019:** research confirms current legal basis is **UNVERIFIED**; do not send production CSD until authorization and processing basis are resolved.
- **Comercio Digital revoked 20/10/2026:** do not direct production CFDI or secrets there.

## Logging, retention and incident handling

Never log full XML, cadena original, CSD, FIEL, passwords, bearer tokens, provider secrets, or unnecessary receiver/issuer data. Prefer event IDs, UUID, NoCertificado, provider correlation ID and normalized error code; access to these identifiers should still be controlled. Avoid putting raw PAC responses with PII in traces.

Retain XML and accounting support for at least five years from filing of the related return under CFF art. 30; legal situations can extend retention. Define immutable storage/access and backup restoration. On suspected secret exposure, revoke/replace certificate or token, suspend signing, review audit events and provider access, notify the owner and document incident response. Do not destroy evidence or customer data without the authorized retention/deletion workflow.

## Security review checklist

- [ ] STRIDE threat model names assets, trust boundaries, actors, misuse cases and owners.
- [ ] Cert and key are matched and bound to issuer RFC/tenant before signing; certificate status/expiry monitored.
- [ ] RLS is enabled/forced, app role is not owner/BYPASSRLS, and isolation tests cover reads and writes.
- [ ] Key/password/token handling has no persistent plaintext, source-control, build artifact or log path.
- [ ] PAC/MCP route, authorization, data processor, retention and exit behavior are verified.
- [ ] Timeouts/retries are idempotent and reconcile unknown stamp/cancel outcomes before retry.
- [ ] API boundary validates XML, amount/catalog fields, request size, auth, CSRF for cookie-auth state changes and per-user/tenant rate limits.
- [ ] TLS is enforced; secrets are in vault/encrypted environment; cookies, if used, are Secure, HttpOnly and SameSite.
- [ ] SAST, dependency scan and secret scan run in CI; production builds contain no source maps or secrets.
- [ ] Audit and incident runbooks cover CSD restriction, revocation, leaked credentials and provider outage.

## Sources

- [SAT Anexo 20](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm)
- [CFF compiled text](https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf)
- [SAT test CSD portal](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/certificado_sello_digital.htm)
- [SAT download service reference](https://developers.sw.com.mx/knowledge-base/consumo-webservice-descarga-masiva-sat/)
- [SAT authorization list](https://www.sat.gob.mx/portal/public/tramites/lista-de-proveedores-autorizados-de-certificacion-de-cfdi)
- [SAT revoked PAC list](http://omawww.sat.gob.mx/tramitesyservicios/Paginas/proveedores_revocados.htm)
- [Facturapi MCP docs](https://github.com/FacturAPI/facturapi-docs/blob/main/website/docs/guides/mcp-server.mdx)
- [Community CFDI MCP security research](https://github.com/cmendezs/mcp-cfdi-mx)
- [SAT CFDI cancellation scheme 2026](https://www.sat.gob.mx/minisitio/Factura/documentos/Esquema_de_cancelacion_de_CFDI_2026.pdf)
- [CSD certificate handling](https://cfdiutils.readthedocs.io/es/latest/componentes/certificado.html)
