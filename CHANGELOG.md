# Changelog

## 2025-11-14

### Added
- `LPTransfer` entity plus `Pair.lpTransfers` derived field in `schema.graphql` to persist every peer-to-peer LP token movement.
- New tracking branch in `handleTransfer` (`src/mappings/core.ts`) that emits immutable `LPTransfer` records for transfers that are neither mint nor burn events.

### Changed
- Removed the unsupported `indexerHints` section from `subgraph.yaml` so the manifest validates with the latest `graph-cli`.
- Updated the `codegen` npm script to run `graph codegen` without a custom output directory, ensuring generated types stay under `generated/` and match mapping import paths.

### Build
- Ran `npm run build` (codegen + graph build) to confirm the schema/mapping updates compile cleanly before deployment.
