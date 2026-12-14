# CI/CD

The GitHub Actions workflows use Node.js 24 and npm:

- CI: pushes to `main`, `dev`, `feature/**`, `feat/**` and `release/**`,
  and pull requests targeting `main` or `dev`.
- Gates: `npm ci`, `npm test` (includes build), `npm pack --dry-run`.
- Release: `v*` tags; verify tag matches package version, run the same gates,
  then publish using npm Trusted Publishing (OIDC). The trusted publisher
  must be configured for this exact repository and `release.yml` workflow.

## Release procedure

1. Start feature branches from `dev`. Commit and push the intended files,
   create a PR to `dev` using `gh pr create`, and require successful CI
   (`gh pr checks --watch`) before merging with `gh pr merge --merge`.
2. From updated `dev`, create `release/<version>` and set the stable version
   with `npm version <version> --no-git-tag-version`. Update existing release
   documentation, run the gates and validate the installed candidate.
3. Push the release branch and open a PR to `main`. Resolve any divergence
   without discarding changes; require successful CI before merge.
4. Check out and fast-forward local `main`, verify the final version and
   post-merge CI, then create and push the annotated `v<version>` tag.
5. Verify the Release workflow, the npm version and dist-tag, and the
   installed published package. Do not publish manually in parallel.
6. Synchronise `main` back into `dev` before starting the next snapshot.
   Use a fast-forward where possible; otherwise review and merge explicitly.
   Verify the new development snapshot and CI.

Keep cache data and temporary scripts out of release commits and npm packages.
