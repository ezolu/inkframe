# Every command of this repo. A package's own steps live in its package.json:
# give it a "generate" or "build" script and the targets below run it.
VP := node_modules/.bin/vp
TESTS := pnpm --silent --dir tests run

.DEFAULT_GOAL := help
.PHONY: help check-fast check fix generate build test test-pkg test-packed e2e e2e-spec screenshots screenshots-update release-private

help: ## List the commands
	@sed -n 's/^\([a-z0-9-]*\):.*## \(.*\)/\1|\2/p' $(MAKEFILE_LIST) | awk -F'|' '{ printf "make %-20s %s\n", $$1, $$2 }'

$(VP):
	@echo "Run pnpm install first."; exit 1

check-fast: generate ## Format, lint, types and the repo's own rules, in seconds
	@$(VP) check --deny-warnings
	@node scripts/check-repo.ts

check: check-fast test build ## Everything CI runs: check-fast, every unit test, every build

fix: $(VP) ## Format, and fix what the linter can
	@$(VP) check --fix

generate: $(VP) ## Run every package's generate script
	@pnpm --silent --recursive --if-present run generate

build: generate ## Run every package's build script
	@pnpm --silent --recursive --if-present run build

test: generate ## Run every unit test
	@$(VP) test run

test-pkg: generate ## Run one package's unit tests: make test-pkg PKG=react
	@test -n "$(PKG)" || { echo "Name a package: make test-pkg PKG=react"; exit 1; }
	@$(VP) test run packages/$(PKG)/

test-packed: build ## Install the packed packages into clean apps (not here yet)
	@$(TESTS) packed

e2e: build ## Every browser check (not here yet)
	@$(TESTS) e2e

e2e-spec: build ## One component's or journey's browser checks: make e2e-spec SPEC=button (not here yet)
	@test -n "$(SPEC)" || { echo "Name a spec: make e2e-spec SPEC=button"; exit 1; }
	@$(TESTS) e2e "$(SPEC)"

screenshots: build ## Compare every screenshot (not here yet)
	@$(TESTS) screenshots

screenshots-update: build ## Take the screenshots again (not here yet)
	@$(TESTS) screenshots:update

release-private: ## Package a version to try in an app (not here yet)
	@node scripts/release-private.ts
