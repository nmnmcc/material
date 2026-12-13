# The development environment, the same on a laptop and in CI: Node, pnpm and
# the commands that check the library. `devenv test` runs the full check.
{ pkgs, lib, ... }:

{
  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_26;
    # pnpm installs on entering the shell; with CI=true it keeps to the lockfile.
    pnpm = {
      enable = true;
      install.enable = true;
    };
  };

  packages = [
    pkgs.git
    pkgs.nixfmt
  ];

  # Playwright's browsers stay in its per-user cache, versioned by the
  # lockfile; installing one must not delete the versions other projects use.
  env = {
    PLAYWRIGHT_SKIP_BROWSER_GC = "1";
  }
  # On Linux the browsers link to the system's libraries (`browsers --with-deps`
  # installs them), but Playwright checks them with the shell's ldd, Nix's,
  # which does not search /usr/lib and reports every one missing.
  // lib.optionalAttrs pkgs.stdenv.isLinux { PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "1"; };

  scripts = {
    check = {
      description = "Format, lint, type-check, test and build everything.";
      exec = "pnpm check";
    };
    browsers = {
      description = "Install Playwright's browsers (default: all three), with --with-deps on Linux CI.";
      exec = ''
        set -euo pipefail
        if [ "$#" -eq 0 ]; then set -- chromium firefox webkit; fi
        pnpm --filter @nmnmcc/material exec playwright install "$@"
      '';
    };
    conformance = {
      description = "Measure the demo pages in a real browser: conformance [chromium|firefox|webkit].";
      exec = ''
        set -euo pipefail
        browser="''${1:-chromium}"
        browsers "$browser"
        pnpm --filter @nmnmcc/material docgen
        GALLERY_BROWSER="$browser" pnpm conformance
      '';
    };
    docs-site = {
      description = "Build the documentation site for GitHub Pages into packages/material/dist/docs.";
      exec = ''
        set -euo pipefail
        DOCS_BASE=/material/ pnpm --filter @nmnmcc/material docs:build
        # Pages answers an unknown path with 404.html: the app, which routes it.
        cp packages/material/dist/docs/index.html packages/material/dist/docs/404.html
      '';
    };
  };

  enterTest = "check";
}
