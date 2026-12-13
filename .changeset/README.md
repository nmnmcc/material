# Changesets

Each change that users of `@nmnmcc/material` can notice comes with a changeset:
a Markdown file here that names the bump (patch, minor or major) and says what
changed, written for the changelog. `pnpm changeset` writes one.

On `main`, the Release workflow gathers them into a "Version Packages" pull
request that bumps the version and updates `packages/material/CHANGELOG.md`.
Merging that pull request publishes the package to npm, tags it and creates
the GitHub release. See https://changesets.dev.
