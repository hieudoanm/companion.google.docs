# companion.google.docs — Product Specification

Product strategy · Functional requirements · Architecture · Data model ·
Delivery roadmap

> This document is the product-strategy source. The normative implementation set
> is [`00`–`12`](#normative-documents). Where this document and the numbered
> documents disagree on implementation detail, the numbered documents govern.
> Detailed spec: [`spec.md`](spec.md).

## Normative documents

| #   | Document                                                 | Governs                                           |
| --- | -------------------------------------------------------- | ------------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                          |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements            |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                            |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios               |
| 04  | [`04-architecture.md`](04-architecture.md)               | Extension structure, DOI-to-citation pipeline     |
| 05  | [`05-data-model.md`](05-data-model.md)                   | DOI parsing, Crossref work, citation model        |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | Crossref API, WebExtension APIs, message contract |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Floating widget UX, branding                      |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy        |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, fixtures, acceptance criteria        |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                              |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, install scripts                     |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: monitoring, security, rollback        |

---

## 1. Product vision

Google Docs Companion: a browser extension that improves Google Docs —
currently one feature: turn a pasted DOI into a complete citation source in
the Google Docs citations tool, using public Crossref metadata.

## 2. Target users

| Persona          | Primary need                          | Desired outcome             |
| ---------------- | ------------------------------------- | --------------------------- |
| Student/academic | Cite papers without manual formatting | DOI in, citation source out |
| Researcher       | Accurate metadata for many references | Crossref-verified fields    |
| Visitor          | Install the extension                 | `scripts/install*.sh`       |

## 3. Scope and priorities

- **P0** — DOI parsing, Crossref lookup, citations-sidebar automation for
  MLA/APA/Chicago, MV2+MV3 dual build, branding assets, install scripts.
- **P1** — Additional Google Docs improvements.

## 4. Functional requirements

See [`01-requirements.md`](01-requirements.md).

## 5. User journeys

### Journey A — Cite a DOI

1. Open a Google Doc → paste a DOI in the companion panel → submit.
2. The extension resolves metadata via `api.crossref.org`, opens
   Tools → Citations, fills the _Add citation source_ form, and waits.
3. User reviews and presses _Add citation source_.

### Journey B — Install

1. Run `scripts/install.sh` (release artifact) or `scripts/install-local.sh`
   (source build) → load unpacked in the browser's developer mode.

## 6. Application surface

| Surface                        | Purpose                                                   |
| ------------------------------ | --------------------------------------------------------- |
| `packages/extensions/browsers` | Extension workspace: `typescript/` WebExtension + `swift/` Safari wrapper |
| `packages/landing`             | `@companion.google.docs/landing` — Next.js static site    |
| `assets/`                      | Branding SVG sources + sync scripts                       |
| `scripts/`                     | `install.sh` / `install-local.sh`                         |
| `docs/`                        | This specification set                                    |

## 7. Technical architecture

See [`04-architecture.md`](04-architecture.md).

## 8. Current implementation status

Extension implemented: DOI input floating widget, Crossref client with
normalisation, GM3/Wiz citations-sidebar automation validated live against
Google Docs for MLA, APA, and Chicago forms. Landing site, branding, and
documentation complete.
