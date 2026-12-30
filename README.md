# Night Shift • Open Agentic Web

Use the standalone HTML for a no-network simulation. For the site, serve this directory over HTTPS with the supplied CORS configuration. For local development use python3 -m http.server 8080. The Python server omits CORS. Production requires it. Run node test.mjs to check the solver and a stubbed model exchange.

## Submission copy

A volunteer dispatcher learns the van is late. Which collection should move to another driver? Night Shift enumerates every feasible sequence of six fictional offers, then reruns the search forcing each omitted offer into the route. The dispatcher sees the cost of honoring that specific request and the alternate route that would do it. A browser-based agent reads the same input records and calls the same solver. It cannot dispatch a driver, take payment or change a donation.

Each round trip starts and ends at one hub. Loads are indivisible. The primary goal is portion count, with earlier return breaking ties. This small planning model deliberately omits traffic prediction, food safety and multi-van dispatch. Real deployment needs live availability and a coordinator's judgment.

## 95-second demo rehearsal

0–15 s. Explain the six offers and read the on-time plan. At a capacity of 60 the van could collect 182 portions.

15–45 s. Click the delay example. Four offers still fit for 146 portions. Canal Bakery is impossible. Show the best alternative that keeps Union Hall and why it costs 12 portions.

45–75 s. With a working credited provider, ask which stop another van could cover. Compare the response against route times and demonstrate the capacity limit.

75–95 s. Show the manifest, the two read-only functions and the independent solver tests. Explain that the chat has no dispatch permission.

## Release gates

The agent calls Otari only on Send with a supplied key. Check provider model availability and credit before use. No real model call was made. Confirm the deployed files, run the organizer's conformance/check_site.mjs against the HTTPS site, capture a screenshot and record the working site with the entrant explaining it. The standalone HTML preview alone does not publish the network. The full site has not passed official conformance yet.

https://github.com/cognizant-ai-labs/agentic-web
https://cognizant-agenticweb.devpost.com/rules

## Is a simpler policy enough?

At 18:25 with 60 spaces, the largest-ready-load policy serves 126 portions. The solver serves 146 using the identical six offers. Across 121 integer delays and five capacities it tied that baseline in 474 cases, beat it in 131, and lost none. The sweep includes very late and undersized vans. It measures this fixture, not volunteer performance. A pilot should measure foods actually accepted, coordinator minutes, late trips and the incremental cost per collected portion.

Paste up to eight anonymous offers in the editor. The assistant is disabled whenever a custom schedule is active. Download the plan to see inputs, cutoffs, slack, deferrals and the baseline together. A second coordinator can reproduce it with the same CSV and controls.

The public deployment should serve the files in this folder unchanged. Run the official checker from the organizer's repository against the actual deployment. A local file fixture cannot verify browser behavior, CORS or live model access.

Code and fictional input data are available under the MIT license.

### 30 December: model output checks

The assistant validates operation schemas before dispatching them to the local planner and allows at most five provider exchanges and six operation calls per question. Returned advice is labelled as model output; the separate deterministic receipt gives each calculated route's actual units, finish times and deferrals. If the model never invokes the solver, a clear notice asks the reader to use the local planner. This is an evidence display, not a guarantee that the model's prose is accurate. Fourteen scripted regression cases include malformed arguments, unknown operations, a misleading final model response and the request budget. No live model calls were made.

To run the organizer's current checker locally (from an official agentic-web checkout):
```sh
python3 serve_local.py
# in a second terminal, from the checker repository:
node conformance/check_site.mjs http://127.0.0.1:8081/ --local-site --scripted-only --json
```
The checker at organizer commit 7d00d2bb923befe3646601a513a8fcd0c816bb74 could not start in the restricted execution environment because Node's network-interface enumeration was unavailable. The hosted and funded model checks remain outstanding. Do not include secrets in reports.
