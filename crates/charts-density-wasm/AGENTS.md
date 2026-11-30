# charts-density-wasm agent guidance

Scope-local guidance for this boundary. Parent `AGENTS.md` files still apply; do not repeat them here.

## Boundary

- crate `charts-density-wasm`: [`Cargo.toml`](Cargo.toml)

## Validation

- `cargo build --locked`
- `cargo fmt --check`
- `cargo clippy --all-targets --all-features -- -D warnings`
- `cargo test --locked`
