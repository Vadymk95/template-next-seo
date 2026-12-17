# Changelog

## [1.3.0](https://github.com/Vadymk95/template-next-seo/compare/v1.2.11...v1.3.0) (2026-12-17)


### Features

* **gate:** a push that changes no harness file leaves out the pure harness tests ([#151](https://github.com/Vadymk95/template-next-seo/issues/151)) ([a7d0513](https://github.com/Vadymk95/template-next-seo/commit/a7d0513750fa2a4c7d1323813bd3457c04ac4d69))
* **gate:** iterate runs the commit hook's checks; phase 0 names every skipped stage ([#143](https://github.com/Vadymk95/template-next-seo/issues/143)) ([be834ab](https://github.com/Vadymk95/template-next-seo/commit/be834ab207bbb04471f365beb91e018b576a6a39))
* **gate:** list the last pushes in trace:report, guard the moments map ([#164](https://github.com/Vadymk95/template-next-seo/issues/164)) ([92f0529](https://github.com/Vadymk95/template-next-seo/commit/92f05298e2ffedbb10179ffa1bb632c51260e06a))
* **gate:** log the commit and the red step in every gate trace row ([#163](https://github.com/Vadymk95/template-next-seo/issues/163)) ([de03490](https://github.com/Vadymk95/template-next-seo/commit/de034908bc003c58234e60a8ae0a4440492fadb9))
* **gate:** run the push through a step runner, ACT lines, text-summary coverage ([#162](https://github.com/Vadymk95/template-next-seo/issues/162)) ([e10a848](https://github.com/Vadymk95/template-next-seo/commit/e10a8483128ad4ee416d8c7b0c2ee1fa48656fba))
* **gate:** take the harness from gatelaw and keep the repository halves of split tests ([#168](https://github.com/Vadymk95/template-next-seo/issues/168)) ([c32a717](https://github.com/Vadymk95/template-next-seo/commit/c32a717b12eaf0d50c49e13d1337e8007e52c327))
* **gate:** take the vendor-neutral law and the test-one and lint-cache guards from gatelaw ([#172](https://github.com/Vadymk95/template-next-seo/issues/172)) ([67a1d94](https://github.com/Vadymk95/template-next-seo/commit/67a1d94049d62ddd0e4efcc5f11012ecac3714cf))
* **lint:** fail on leaking effects, fix two in providers, format .mjs, .cjs, .css at commit ([#138](https://github.com/Vadymk95/template-next-seo/issues/138)) ([ee0cc84](https://github.com/Vadymk95/template-next-seo/commit/ee0cc84cfb28aea15b6fced4516f8bd4b7d7755f))
* **scripts:** add fork:init, the local part of fork day in one command ([#148](https://github.com/Vadymk95/template-next-seo/issues/148)) ([656ae22](https://github.com/Vadymk95/template-next-seo/commit/656ae22585395ce38b002fc7c0fb2cc279e0ab1c))


### Bug fixes

* **deps:** allow the unfixable picomatch advisory until 2026-12-02 ([#158](https://github.com/Vadymk95/template-next-seo/issues/158)) ([8d40ed5](https://github.com/Vadymk95/template-next-seo/commit/8d40ed5c3ba98d923a5ffaa28939e9c15a26d461))
* **deps:** drop the picomatch allowance, GitHub withdrew the advisory ([#160](https://github.com/Vadymk95/template-next-seo/issues/160)) ([bd2b28a](https://github.com/Vadymk95/template-next-seo/commit/bd2b28a66fc93de42864d1e766565e4a3c6ae2d2))
* **deps:** take cross-spawn 7.1.2 and ws 7.5.14 for new advisories ([#178](https://github.com/Vadymk95/template-next-seo/issues/178)) ([3c13bb6](https://github.com/Vadymk95/template-next-seo/commit/3c13bb66e5ecec647e76a8fc6b93ce00e38d29ee))
* **deps:** take vite 8.4.3, which closes the dev-server RCE advisory ([#184](https://github.com/Vadymk95/template-next-seo/issues/184)) ([4b9aff1](https://github.com/Vadymk95/template-next-seo/commit/4b9aff11f53e2b207b12f2293469732eb031bc27))
* **fork-day:** scaffolding rules point at the registry; the stress page owns its copy ([#150](https://github.com/Vadymk95/template-next-seo/issues/150)) ([49a2a93](https://github.com/Vadymk95/template-next-seo/commit/49a2a93cd3eb1abb23169298074ca2859ba359bd))
* **gate:** read a child's whole output and run the push lint without its cache ([#161](https://github.com/Vadymk95/template-next-seo/issues/161)) ([78abefb](https://github.com/Vadymk95/template-next-seo/commit/78abefb41a59af1a9fb9fe43377b12c26eb6d83b))
* **hooks,ci:** pass commits of linter-ignored files; read gate labels when the job runs ([#140](https://github.com/Vadymk95/template-next-seo/issues/140)) ([c921f6f](https://github.com/Vadymk95/template-next-seo/commit/c921f6fa1dffd222eba516134eadf30adf2bb100))
* **hooks:** the hooks check refuses when a hook file is missing or not executable ([#155](https://github.com/Vadymk95/template-next-seo/issues/155)) ([ca520b5](https://github.com/Vadymk95/template-next-seo/commit/ca520b50143230386b93c747ac74846668f7f4c3))
* **mutation:** run Stryker in the forks pool so a native addon loads as under vitest run ([#142](https://github.com/Vadymk95/template-next-seo/issues/142)) ([2f1fb98](https://github.com/Vadymk95/template-next-seo/commit/2f1fb98d6820dc601f2780c86deb0f75abbf3a21))
* **template:** close five test and doc gaps ([#173](https://github.com/Vadymk95/template-next-seo/issues/173)) ([c047865](https://github.com/Vadymk95/template-next-seo/commit/c047865a52bc26060cb4fc75205daafc3bcd025e))
* **template:** set zod jitless before hydration to stop the CSP eval report ([#179](https://github.com/Vadymk95/template-next-seo/issues/179)) ([4111a4c](https://github.com/Vadymk95/template-next-seo/commit/4111a4c31333be09045f9c4469d7cb41c6844740))


### Build and dependencies

* **deps:** move oxlint and eslint-plugin-oxlint together to 1.93.0 ([#153](https://github.com/Vadymk95/template-next-seo/issues/153)) ([f5031b7](https://github.com/Vadymk95/template-next-seo/commit/f5031b7f6cf8758d93378b32e70e29b21c6d44fe))


### Maintenance

* **config:** state Firefox 128 in browserslist and date the zstd reopen check ([#157](https://github.com/Vadymk95/template-next-seo/issues/157)) ([b032635](https://github.com/Vadymk95/template-next-seo/commit/b032635e44f5e65622a048a70569892b5dca7eca))
* **deps:** bump the minor-and-patch group across 1 directory with 10 updates ([#154](https://github.com/Vadymk95/template-next-seo/issues/154)) ([c1798b1](https://github.com/Vadymk95/template-next-seo/commit/c1798b15111b182d8ba160dd1d960d391eb96ea8))
* **deps:** bump the minor-and-patch group with 10 updates ([#170](https://github.com/Vadymk95/template-next-seo/issues/170)) ([edef06c](https://github.com/Vadymk95/template-next-seo/commit/edef06cd8a1aec7d2626fb222db88b2232f23f48))
* **deps:** bump the minor-and-patch group with 18 updates ([#165](https://github.com/Vadymk95/template-next-seo/issues/165)) ([7a80c9a](https://github.com/Vadymk95/template-next-seo/commit/7a80c9afd57fb1c938caf186c66019f710e5663a))
* **review:** run /review in a fresh subagent context ([#159](https://github.com/Vadymk95/template-next-seo/issues/159)) ([2f3259f](https://github.com/Vadymk95/template-next-seo/commit/2f3259f359952a77b9ada591659280f6c5fcd98a))


### Documentation

* **agents:** spec and plan from two slices; one slice carries its criteria in the PR ([#144](https://github.com/Vadymk95/template-next-seo/issues/144)) ([1dd1f54](https://github.com/Vadymk95/template-next-seo/commit/1dd1f54da087878e858ad26afcbb55a0a5bfa154))
* **rules:** correct Baseline tier labels and replace the deprecated image priority prop ([#156](https://github.com/Vadymk95/template-next-seo/issues/156)) ([10fe1ee](https://github.com/Vadymk95/template-next-seo/commit/10fe1eefcc5629ffdba4b3eec39b123d396266fb))


### Tests

* **gate:** take the full chain from the push plan in the repo push test ([#185](https://github.com/Vadymk95/template-next-seo/issues/185)) ([cf2b249](https://github.com/Vadymk95/template-next-seo/commit/cf2b24900f6e45ab2d227341ed32646a4640e148))
* **scripts:** give the auto-merge script cases their own time budget ([#152](https://github.com/Vadymk95/template-next-seo/issues/152)) ([985833d](https://github.com/Vadymk95/template-next-seo/commit/985833d3a766c6f9482c449d58d7a75222b54e34))
* **scripts:** give the lock-age command-line cases their own time budget ([#149](https://github.com/Vadymk95/template-next-seo/issues/149)) ([180b77c](https://github.com/Vadymk95/template-next-seo/commit/180b77c6115fa34388341e5f9a8d9e34051e174a))


### CI

* **cross-browser:** run in the official Playwright image, its tag read from the lock file ([#141](https://github.com/Vadymk95/template-next-seo/issues/141)) ([c9ac843](https://github.com/Vadymk95/template-next-seo/commit/c9ac843924791cbc90d2c0b8a4ac5c4f4f67aaec))
* **deps:** auto-merge Dependabot patch and minor updates after the required checks ([#145](https://github.com/Vadymk95/template-next-seo/issues/145)) ([3db4b1e](https://github.com/Vadymk95/template-next-seo/commit/3db4b1e9998bbb9b20e270a78d5daa184ddeb4b9))

## [1.2.11](https://github.com/Vadymk95/template-next-seo/compare/v1.2.10...v1.2.11) (2026-11-07)


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 25 updates ([#131](https://github.com/Vadymk95/template-next-seo/issues/131)) ([7bea106](https://github.com/Vadymk95/template-next-seo/commit/7bea106728e4ad1d5da206a6a95ecce30efb6b0b))


### Refactoring

* **i18n:** read the locale from next/root-params, locale layout is the root layout ([#136](https://github.com/Vadymk95/template-next-seo/issues/136)) ([7cfefa3](https://github.com/Vadymk95/template-next-seo/commit/7cfefa3fa20410b9fab400bd36461e78d13696ed))

## [1.2.10](https://github.com/Vadymk95/template-next-seo/compare/v1.2.9...v1.2.10) (2026-11-07)


### CI

* **deps:** bump the actions group across 1 directory with 3 updates ([#115](https://github.com/Vadymk95/template-next-seo/issues/115)) ([3e09fff](https://github.com/Vadymk95/template-next-seo/commit/3e09fffea3f8367176880335807602a467864eed))
* **workflows:** key the Playwright browser cache by the Ubuntu release ([#134](https://github.com/Vadymk95/template-next-seo/issues/134)) ([69d190f](https://github.com/Vadymk95/template-next-seo/commit/69d190fdf7bbd7868e6da5eee22cff1a589f7cb4))

## [1.2.9](https://github.com/Vadymk95/template-next-seo/compare/v1.2.8...v1.2.9) (2026-11-07)


### Bug fixes

* **gate:** audit severity, intent-to-add siblings, dev-smoke cap, unjudgeable gate inputs ([#132](https://github.com/Vadymk95/template-next-seo/issues/132)) ([dcdd93f](https://github.com/Vadymk95/template-next-seo/commit/dcdd93f963246d375ed1b0f3e41411b631beff83))

## [1.2.8](https://github.com/Vadymk95/template-next-seo/compare/v1.2.7...v1.2.8) (2026-10-29)


### Bug fixes

* **gate:** lessons from a fork build: vitals page path, probe stop, Tailwind, docs rules ([#129](https://github.com/Vadymk95/template-next-seo/issues/129)) ([5c0f7f9](https://github.com/Vadymk95/template-next-seo/commit/5c0f7f973a4ce3871fc2089bcd92d832c906f202))

## [1.2.7](https://github.com/Vadymk95/template-next-seo/compare/v1.2.6...v1.2.7) (2026-10-29)


### Bug fixes

* **gate:** truthful iterate chain, safe gate scripts, production logs and rate limits ([#126](https://github.com/Vadymk95/template-next-seo/issues/126)) ([4be95a5](https://github.com/Vadymk95/template-next-seo/commit/4be95a59e0c13bc52afe82ab5668d751abe5eddd))

## [1.2.6](https://github.com/Vadymk95/template-next-seo/compare/v1.2.5...v1.2.6) (2026-10-24)


### Documentation

* name the Actions switch a fork needs for release pull requests ([#123](https://github.com/Vadymk95/template-next-seo/issues/123)) ([0a98d05](https://github.com/Vadymk95/template-next-seo/commit/0a98d05a76e62335db7c5ad4e6e6c42c74135bfc))

## [1.2.5](https://github.com/Vadymk95/template-next-seo/compare/v1.2.4...v1.2.5) (2026-10-24)


### Bug fixes

* **deps:** bump zod and the undici floor for two high advisories ([#120](https://github.com/Vadymk95/template-next-seo/issues/120)) ([6bb1b57](https://github.com/Vadymk95/template-next-seo/commit/6bb1b57a53def20976f6c0cc37137dc0f91bddb6))

## [1.2.4](https://github.com/Vadymk95/template-next-seo/compare/v1.2.3...v1.2.4) (2026-10-23)


### Bug fixes

* **deps:** bump next to 16.4.3 for three critical advisories ([#117](https://github.com/Vadymk95/template-next-seo/issues/117)) ([a38170d](https://github.com/Vadymk95/template-next-seo/commit/a38170d4e827cb1fc6c80b8d71dce218db5d4d53))

## [1.2.3](https://github.com/Vadymk95/template-next-seo/compare/v1.2.2...v1.2.3) (2026-10-17)


### Bug fixes

* **gate:** self-tests keep expected failures quiet; gate files cite no sample code ([#113](https://github.com/Vadymk95/template-next-seo/issues/113)) ([2fb53e5](https://github.com/Vadymk95/template-next-seo/commit/2fb53e5106de02e0f772a475f76c98994f0e817a))

## [1.2.2](https://github.com/Vadymk95/template-next-seo/compare/v1.2.1...v1.2.2) (2026-10-16)


### Bug fixes

* **gate:** verify:iter checks git hooks first, so a hookless clone cannot push ungated ([#111](https://github.com/Vadymk95/template-next-seo/issues/111)) ([7d65243](https://github.com/Vadymk95/template-next-seo/commit/7d65243eed6bcc6a1371e0551f08da8bcfa8f6a7))

## [1.2.1](https://github.com/Vadymk95/template-next-seo/compare/v1.2.0...v1.2.1) (2026-10-16)


### Bug fixes

* **build:** no CSS chunk loaded as a script; lock-age, Node floor, per-page OG ([#104](https://github.com/Vadymk95/template-next-seo/issues/104)) ([93c1059](https://github.com/Vadymk95/template-next-seo/commit/93c105954d56cb7a432cc08ded52d6e74d4c8201))
* **ci:** audit workflows with zizmor, fail CI on flaky tests, scan pages with axe ([#97](https://github.com/Vadymk95/template-next-seo/issues/97)) ([ec503f4](https://github.com/Vadymk95/template-next-seo/commit/ec503f440fb86183a10892531a7a07bb3ca20abe))
* **docs:** docs-check refuses agent-memory imports in CLAUDE.md and AGENTS.md ([#99](https://github.com/Vadymk95/template-next-seo/issues/99)) ([c783f82](https://github.com/Vadymk95/template-next-seo/commit/c783f82fd492eb609a9b5144efc85a0dd4a54415))
* **gate:** docs-check runs inside verify; hook edits trigger it at pre-commit ([#109](https://github.com/Vadymk95/template-next-seo/issues/109)) ([f8b4a66](https://github.com/Vadymk95/template-next-seo/commit/f8b4a668df009977cf42c878c9ae5e50127db949))
* **gate:** docs:check flags CI steps that bypass the gate and ruleset drift ([#93](https://github.com/Vadymk95/template-next-seo/issues/93)) ([380e6c1](https://github.com/Vadymk95/template-next-seo/commit/380e6c15e7a7f1d839d5800b2ca4b27748de8b5f))
* **harness:** gate edits need a gate-change label; sibling, marker and date guards tightened ([#105](https://github.com/Vadymk95/template-next-seo/issues/105)) ([7fb1702](https://github.com/Vadymk95/template-next-seo/commit/7fb1702107edfccd6717bd55465c658049bb44e5))
* **lint:** type-aware rules and no [@ts-ignore](https://github.com/ts-ignore); suppressions need a reason ([#101](https://github.com/Vadymk95/template-next-seo/issues/101)) ([e82a0a1](https://github.com/Vadymk95/template-next-seo/commit/e82a0a138d0ccac367670bfbbb404e54a7a1fb1e))
* **security:** send X-Content-Type-Options; quick start sets the build env ([#103](https://github.com/Vadymk95/template-next-seo/issues/103)) ([0f55faa](https://github.com/Vadymk95/template-next-seo/commit/0f55faa1cb560e69fc617481a8327086a49ebf36))
* **seo:** live a11y and Next lint rules, first-load JS budget, header and CSP tests ([#96](https://github.com/Vadymk95/template-next-seo/issues/96)) ([656ccd3](https://github.com/Vadymk95/template-next-seo/commit/656ccd318419d0b2218e6b76593ced6ca37095cc))
* **seo:** sitemap covers every page, warn on first-hop rate limiting, scrollbar guard ([#95](https://github.com/Vadymk95/template-next-seo/issues/95)) ([ab50035](https://github.com/Vadymk95/template-next-seo/commit/ab50035ae8709e4c843f476e1200f5a42de5e241))


### Performance

* **gate:** split the slowest test suite; re-date audit allowances after a fresh check ([#110](https://github.com/Vadymk95/template-next-seo/issues/110)) ([7d6f8a0](https://github.com/Vadymk95/template-next-seo/commit/7d6f8a0bbb51ab9aed35509e578c467962535259))


### Maintenance

* **deps:** bump the minor-and-patch group with 2 updates ([#106](https://github.com/Vadymk95/template-next-seo/issues/106)) ([51d201c](https://github.com/Vadymk95/template-next-seo/commit/51d201ca3ed9e1cf4077b7e9a146bfb9ec53f75f))
* **deps:** newest compatible versions, next 16.4; stop next dev writing AGENTS.md ([#100](https://github.com/Vadymk95/template-next-seo/issues/100)) ([c6488ed](https://github.com/Vadymk95/template-next-seo/commit/c6488edc41a4db8fff2e4aaa5bafbc0454d5a7fb))


### Documentation

* **brain:** integration recipes; doc pointers no longer @-import the brain ([#98](https://github.com/Vadymk95/template-next-seo/issues/98)) ([5c77299](https://github.com/Vadymk95/template-next-seo/commit/5c77299edcf82349b09a1cdd22d706be3df6285a))
* **harness:** one readable home for the gate chain; docs-check flags retold chains ([#108](https://github.com/Vadymk95/template-next-seo/issues/108)) ([8a0d597](https://github.com/Vadymk95/template-next-seo/commit/8a0d5975b0909f817e4f2eb29c2f68dc872bfc5a))
* **harness:** slim agent docs, enforce version holds, resolve section pointers ([#102](https://github.com/Vadymk95/template-next-seo/issues/102)) ([f4b317f](https://github.com/Vadymk95/template-next-seo/commit/f4b317f692c4cd0d3af2f22a3cc5ba795cb249e3))


### CI

* **deps:** bump the actions group with 4 updates ([#107](https://github.com/Vadymk95/template-next-seo/issues/107)) ([cd00de3](https://github.com/Vadymk95/template-next-seo/commit/cd00de3d671e76250ac49e0288cffb0376fd3d03))

## [1.2.0](https://github.com/Vadymk95/template-next-seo/compare/v1.1.3...v1.2.0) (2026-10-02)


### Features

* **agents:** committed limits deny force pushes, skipped hooks and env reads in every mode ([c32df99](https://github.com/Vadymk95/template-next-seo/commit/c32df9941992a0440aca2adc89b6feac1c0ee184))


### Bug fixes

* **deps:** next 16.3.6+ for GHSA-vcvr-r3jv-pc5j and a raised brace-expansion floor ([9cf441c](https://github.com/Vadymk95/template-next-seo/commit/9cf441c2920fd5029a723ad605c4723afe1a37ec))


### Maintenance

* **deps:** bump the minor-and-patch group across 1 directory with 15 updates ([#91](https://github.com/Vadymk95/template-next-seo/issues/91)) ([98c5271](https://github.com/Vadymk95/template-next-seo/commit/98c527159c839e2acf9fe969c8b18455c0fffc0b))
* **gate:** cap e2e failures on the gate run and keep one last-run record per suite ([3bdfc64](https://github.com/Vadymk95/template-next-seo/commit/3bdfc649a6a6164b6910415b66565913b04112bb))


### Documentation

* **brain:** the sibling templates' vitest 5 mutation runs were red, not killing mutants ([48f68a5](https://github.com/Vadymk95/template-next-seo/commit/48f68a58674974b2e738b10e7aac65144ccfc6fb))


### CI

* **deps:** one weekly Dependabot PR for minor and patch, so the lock file stops conflicting ([9d1aeef](https://github.com/Vadymk95/template-next-seo/commit/9d1aeefd7a26e6f4098fa442d36a0cc814b62617))
* **release:** release-please prefers a RELEASE_PLEASE_TOKEN secret when one is set ([a05de4b](https://github.com/Vadymk95/template-next-seo/commit/a05de4ba0a6bdbb9b405d36befbef6e51a2a5cea))

## [1.1.3](https://github.com/Vadymk95/template-next-seo/compare/v1.1.2...v1.1.3) (2026-09-27)


### Maintenance

* **deps:** bump the development-dependencies group with 6 updates ([#83](https://github.com/Vadymk95/template-next-seo/issues/83)) ([084b588](https://github.com/Vadymk95/template-next-seo/commit/084b588d1e0a57e850ed0ba60e74aee6176316da))
* **deps:** bump the production-dependencies group with 5 updates ([#82](https://github.com/Vadymk95/template-next-seo/issues/82)) ([1379907](https://github.com/Vadymk95/template-next-seo/commit/1379907c3e6f8357a2ab3a9780f4f516014c84e0))


### Documentation

* **agents:** trim the stack table and the incident stories told twice ([#84](https://github.com/Vadymk95/template-next-seo/issues/84)) ([d6383eb](https://github.com/Vadymk95/template-next-seo/commit/d6383eb00c113a04427ca61c67dd6b6724dd1333))


### CI

* **deps:** bump googleapis/release-please-action in the actions group ([#81](https://github.com/Vadymk95/template-next-seo/issues/81)) ([ccadb9c](https://github.com/Vadymk95/template-next-seo/commit/ccadb9c302df101ff0c0f03f34a09fc0e769d574))

## [1.1.2](https://github.com/Vadymk95/template-next-seo/compare/v1.1.1...v1.1.2) (2026-09-13)


### Bug fixes

* **ci:** a fork that renames its default branch no longer loses CI and protection ([#79](https://github.com/Vadymk95/template-next-seo/issues/79)) ([44517a1](https://github.com/Vadymk95/template-next-seo/commit/44517a1354fd7c90294803477492260026c9d0c2))

## [1.1.1](https://github.com/Vadymk95/template-next-seo/compare/v1.1.0...v1.1.1) (2026-09-13)


### Bug fixes

* **docs:** restore two sections a careless span edit deleted from AGENTS.md ([#78](https://github.com/Vadymk95/template-next-seo/issues/78)) ([9f44ef2](https://github.com/Vadymk95/template-next-seo/commit/9f44ef2472ad9990aef8be456f1423817e4e8a55))
* **gate:** give the push budget a recency window so it can recover ([ff32dc3](https://github.com/Vadymk95/template-next-seo/commit/ff32dc32736bb85dbea6f4d76f03b00dbb0c79b0))
* **gate:** let release-please own the changelog format instead of the checker ([21691ba](https://github.com/Vadymk95/template-next-seo/commit/21691ba29a8cc9ecbe2efe7986de021eb6dc1578))
* **gate:** make vitest and eslint blind to an agent worktree inside the repo ([5ed74f4](https://github.com/Vadymk95/template-next-seo/commit/5ed74f47c50affe06e29999ce493b0bf08f6f8b3))
* **gate:** the push budget calibrates to the machine it runs on, not to mine ([#77](https://github.com/Vadymk95/template-next-seo/issues/77)) ([d1fc901](https://github.com/Vadymk95/template-next-seo/commit/d1fc901fdee3fd1c806ec6813c3a2a4fe1c476fa))


### Documentation

* **gate:** record why the push budget is not raised on today's window reading ([cfe602d](https://github.com/Vadymk95/template-next-seo/commit/cfe602d4c1098b1299f99e2cf75f54bc7d5971bf))

## [1.1.0](https://github.com/Vadymk95/template-next-seo/compare/v1.0.0...v1.1.0) (2026-09-13)


### Features

* **docs-check:** focused tests never land; an unconditional skip carries a dated quarantine ([544671d](https://github.com/Vadymk95/template-next-seo/commit/544671d206d38e51737b3d6511b300abc1f71a3b))
* **gate:** docs:check in a docs class; the tracer records the phase ([1db84a6](https://github.com/Vadymk95/template-next-seo/commit/1db84a6bfb26887ed51572939db3d3d6b7dfb544))
* **gate:** the browser suite has a ceiling in the tier data; push budgets are per phase ([a07dc5c](https://github.com/Vadymk95/template-next-seo/commit/a07dc5c80b0cda966d29eb24d342d82157c2a94c))
* **home:** the start page shows what is inside, how work flows and the agent commands ([d619d2f](https://github.com/Vadymk95/template-next-seo/commit/d619d2f330d487298feda6debfbfb7358cb1863c))


### Bug fixes

* **docs-check:** module references, attached rules, script families; verify:* in the law ([bfa4206](https://github.com/Vadymk95/template-next-seo/commit/bfa4206f46fb24a869991c4fdb0dbe51ec13c258))
* **home:** code chips keep their own foreground, contrast inside muted copy ([307f861](https://github.com/Vadymk95/template-next-seo/commit/307f86161558473199670bb8f02f3714f3576d92))
* **layout:** the scrollbar keeps its gutter, no shift between scrolling and short routes ([1598563](https://github.com/Vadymk95/template-next-seo/commit/15985634094872928dfa3238a90655c9149ba0a8))
* **ports:** the probe answers what its callers ask, IPv6 loopback included ([83d6661](https://github.com/Vadymk95/template-next-seo/commit/83d66619150b03eff68ccd0184f458648fa91151))


### Maintenance

* **deps:** in-range update; the 3-day cooldown lifted once by operator decision ([dc7b03e](https://github.com/Vadymk95/template-next-seo/commit/dc7b03e6cff87afe2696e89fa97530835f3e284d))
* **hooks:** the pre-push remedy no longer tells a human to run heavy stages by hand ([c95a413](https://github.com/Vadymk95/template-next-seo/commit/c95a41391d678601b2b530e41de1d3b1a845d26e))


### Tests

* **gate:** run-on-free-port reads the announced port; the base+1 case was flaky ([d3dace3](https://github.com/Vadymk95/template-next-seo/commit/d3dace3060d463470abdb31ad6de649e91926390))


### CI

* **release:** release-please keeps a release PR with the version, changelog and tag ([a0d7930](https://github.com/Vadymk95/template-next-seo/commit/a0d793077330d15b9cb87d709b2f6df717f5e7a9))
