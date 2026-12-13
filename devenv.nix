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

  env = {
    PLAYWRIGHT_BROWSERS_PATH = "${pkgs.playwright-driver.browsers}";
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
  }
  // lib.optionalAttrs pkgs.stdenv.isLinux { PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "1"; };

  scripts = {
    check = {
      description = "Format, lint, type-check, test and build everything.";
      exec = "pnpm check";
    };
    conformance = {
      description = "Measure the demo pages in a real browser: conformance [chromium|firefox|webkit].";
      exec = ''
        set -euo pipefail
        browser="''${1:-chromium}"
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
