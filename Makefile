# Every command of this repo. A package's own steps live in its package.json:
# give it a "generate" or "build" script and the targets below run it.
VP := node_modules/.bin/vp
TESTS := pnpm --silent --dir tests run

# What a browser check is given, each of them optional:
#   ENGINE=webkit          one engine, or several with commas; all three if left out
#   SHARD=1/3              one part of the tests
#   WORKERS=2              how many tests run at once
#   BUILT=1                use the apps that make test-packed left, without making them
#                          again: for several runs at once in one clone
#   CONTAINER=name         the container's name; from the clone's folder if left out
# PORT is where make examples serves them. A browser check needs none of the computer's.
export ENGINE SHARD WORKERS CONTAINER PORT
SITE := $(if $(BUILT),,test-packed)

.DEFAULT_GOAL := help
.PHONY: help check-fast check fix generate build test test-pkg test-packed clean-app-lock examples catalogue e2e e2e-spec screenshots screenshots-update release-private

help: ## List the commands
	@sed -n 's/^\([a-z0-9-]*\):.*## \(.*\)/\1|\2/p' $(MAKEFILE_LIST) | awk -F'|' '{ printf "make %-20s %s\n", $$1, $$2 }'

$(VP):
	@echo "Run pnpm install first."; exit 1

check-fast: generate ## Format, lint, types and the repo's own rules, in seconds
	@$(VP) check --deny-warnings
	@node scripts/check-repo.ts

check: check-fast test test-packed ## Run check-fast, every unit test, every build, the packed packages

fix: generate ## Format, and fix what the linter can
	@$(VP) check --fix

generate: $(VP) ## Run every package's generate script
	@pnpm --silent --recursive --if-present run generate

# The React example and the React starter are built in clean copies alone, by test-packed.
build: generate ## Run every package's build script
	@pnpm --silent --recursive --if-present --filter '!inkframe-examples' --filter '!inkframe-starter-react' run build

test: generate ## Run every unit test
	@node --test scripts/delivery.test.mjs
	@$(VP) test run

test-pkg: generate ## Run one package's unit tests: make test-pkg PKG=react, or PKG=docs for apps/docs
	@test -n "$(PKG)" || { echo "Name a package: make test-pkg PKG=react"; exit 1; }
	@test -n "$(wildcard packages/$(PKG)/ apps/$(PKG)/)" || { echo "No package $(PKG)"; exit 1; }
	@$(VP) test run $(wildcard packages/$(PKG)/ apps/$(PKG)/)

test-packed: build ## Install the packed packages into clean apps, and build those
	@$(TESTS) packed

clean-app-lock: build ## Write the lockfile of the clean React app again, after a dependency or the version changed
	@CLEAN_APP_LOCK=update $(TESTS) packed

examples: $(SITE) ## Serve the example apps and the starters on this computer: make examples PORT=4173
	@$(TESTS) serve

catalogue: generate ## Build the component catalogue and serve it on this computer alone: make catalogue PORT=4174
	@pnpm --silent --dir apps/docs run build --logLevel warn
	@pnpm --silent --dir apps/docs run serve --port $(or $(PORT),4174)

e2e: $(SITE) ## Every browser check, in Docker: make e2e ENGINE=webkit SHARD=1/3
	@$(TESTS) e2e

e2e-spec: $(SITE) ## One component's or journey's browser checks: make e2e-spec SPEC=button ENGINE=firefox
	@test -n "$(SPEC)" || { echo "Name a spec: make e2e-spec SPEC=button"; exit 1; }
	@$(TESTS) e2e "$(SPEC)"

screenshots: $(SITE) ## Compare every screenshot, or one component's: make screenshots SPEC=button SHARD=1/2
	@$(TESTS) screenshots "$(SPEC)"

screenshots-update: $(SITE) ## Take the screenshots again: make screenshots-update SPEC=button
	@$(TESTS) screenshots:update "$(SPEC)"

release-private: check-fast test build ## Package the version to try in an app, in dist/releases. Publishes nothing
	@node scripts/release-private.ts

.PHONY: release-candidate rehearse release-check catalogue-check
release-candidate: release-check ## Check a local candidate without publishing

release-check: build ## Verify packed apps, design marks, budgets and Chromium journeys
	@node tests/check-design.ts
	@node scripts/release-private.ts --candidate

catalogue-check: test-packed ## Exercise the presentation with the current metadata
	@ENGINE=chromium $(TESTS) e2e catalogue releases

rehearse: generate ## Exercise release checks and isolated destinations
	@node --test scripts/delivery.test.mjs
	@$(VP) test run scripts/release.test.ts scripts/version-checks.test.ts

.PHONY: prototype
prototype: generate ## Compare three throwaway page navigations on the Beds page
	@node packages/core/src/theme-cli.ts examples/theme/theme.json
	@cd examples && node page-navigation-prototype.mjs
