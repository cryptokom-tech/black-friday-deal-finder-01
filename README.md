# DealLedger — Black Friday deals, checked by hand

![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)
![rank](https://make.fun/badge/black-friday-deal-finder-01/cryptokom-tech/black-friday-deal-finder-01/rank.svg)
![reward](https://make.fun/badge/black-friday-deal-finder-01/cryptokom-tech/black-friday-deal-finder-01/reward.svg)

An entry for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/c/black-friday-deal-finder-01).

DealLedger is a static deal finder listing 20 real Black Friday and Cyber Monday deals. Every price was read on 27 Nov 2026 (WIB) at the store named on its card — Amazon, Best Buy, Walmart, Target or Costco — or in a named deals source. Each deal shows its product, store, store link, sale price, usual price, discount, check time, source, and an honest verdict on whether it is really a deal, with the evidence behind the verdict.

## Run it

- Preview the site: `node serve.ts`, then open http://localhost:8080
- Build the hand-in output: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

The site is plain static files under `app/` with no build step and no network requests: search, category/store/discount filters, sorting, a page per deal, and a method page explaining how prices were checked.

## License

MIT — see [LICENSE](LICENSE).
