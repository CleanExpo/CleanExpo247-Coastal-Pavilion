# Purchase assistance CLI
Dependency-free Node.js CLI for the NRPG Coastal Pavilion. Runs locally with no key or paid subscription.
## Scope
Five tools: catalogue_list, catalogue_search, catalogue_get, catalogue_compare and basket_preview.
The shared catalogue-feed.mjs defines nine bounded CCW references. The CLI reads this local snapshot without network calls. The Expo host revalidates only those official product JSON endpoints and supplies its trusted catalogue to createExecutor. All nine returned valid identity and variant data in the latest check. Failures are explicit; feed currency is absent, so displayed prices and basket totals remain null.
This does not create a remote basket, checkout, reservation, order or payment. It does not size equipment or decide technical suitability.
## Run
From tools/purchases:
```sh
node purchase-cli.mjs --tools
node purchase-cli.mjs --request '{"tool":"catalogue_search","arguments":{"query":"dehumidifier"}}'
node purchase-cli.mjs --request '{"tool":"basket_preview","arguments":{"items":[{"productId":"ccw-lgr-7000xli","quantity":1}]}}'
node --test purchase-cli.test.mjs
```
On Windows PowerShell, pipe the following line to the JSON Lines interface:
```powershell
'{"tool":"basket_preview","arguments":{"items":[{"productId":"ccw-lgr-7000xli","quantity":1}]}}' | node .\purchase-cli.mjs --stdio
```
## Connecting other LLMs
A coding agent with shell access can invoke the CLI directly. No provider login or API key is required by the CLI.
For a hosted LLM, run --tools to export OpenAI-compatible function definitions. The trusted host registers these schemas, maps the selected function name and parsed arguments to execute({tool:name,arguments}), and returns the JSON result as its tool response.
OpenRouter function calling still requires a tool-capable model and host execution. The CLI alone does not establish an authenticated provider connection. Adapt the schemas for other providers as necessary.
--stdio uses one JSON request and one JSON response per line. It is not MCP JSON-RPC; do not register it as an MCP server.
Keep the available Pro/Max agent tools primary. Use dedicated OpenRouter assistants only when helpful. OPENROUTER_API_KEY_VISUALS is for a server-side model adapter, never the browser or catalogue.
GitHub encrypted secrets cannot be retrieved through ordinary read APIs. The DR-NRPG repository secret can be used inside an authorised GitHub Actions job. No authenticated OpenRouter call has yet been run.
## Tool ownership
Catalogue data and prices come from trusted host data, never LLM arguments. Unknown fields, products, malformed quantities, duplicate basket lines and transaction tools are rejected.
The CLI performs no network operations, credential reads or persistent basket writes. A host integrating it must handle customer sessions and output as data.
## Verification
Seven tests pass: unpriced basket; rejected fabricated fields and products; quantity/transaction constraints; comparison category semantics; source failures; request bounds; multiline CLI recovery.
The local Expo visitor interface now uses the shared executor for list, search, comparison and draft baskets. host-adapter.mjs exports createHostAdapter(catalogue), which maps OpenAI-compatible function tool calls to bounded tool responses; four additional host/feed tests pass. Authenticated hosted-model inference remains untested. Payment remains deferred.

Run the integrated preview from the repository root: node tools/coastal/expo-server.mjs. Open http://127.0.0.1:8896/trade-hall/ on Phill_Desktop. This loopback service performs read-only catalogue checks; it has no order/cart/checkout mutation endpoint.
