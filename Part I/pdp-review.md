## Cozey PDP Code Review & Improvement Plan

### 1. Component Responsibilities

- **Expected core components**
  - **`PDPLayout` / `ProductPage`**: Top-level shell that wires data-fetching, layout regions (gallery, configurator, content, upsell) and route params (handle, locale), but contains minimal UI logic.
  - **`Configurator`**: Manages configuration state (size, arms, chaise, fabric, add-ons, bundles). Exposes a serializable selection object and emits changes via callbacks or context, but does not know about Shopify variants directly.
  - **`OptionTray` / `OptionGroups`**: Renders individual choice groups (e.g. Color, Arms, Configuration, Add-ons) based on CMS schema. Responsible for UI behaviour (selection, hover, tooltips, availability labels) and accessibility (keyboard navigation, ARIA), but delegates selection state back to `Configurator`.
  - **`ImageGallery` / `MediaGallery`**: Displays primary product imagery and videos. Listens to configuration state to pick the best matching assets and handles zoom, thumbnails, and media type switching.
  - **`ContentPanel` / `DynamicContentBlocks`**: Renders CMS-driven blocks (feature callouts, icons, copy, FAQs, comparison tables) that can change as configuration changes (e.g. chaise vs. sofa copy).
  - **`UpsellBlock` / `BundleSuggestions`**: Uses CMS rules and current selection to suggest ottomans, pillows, or sleep kits. Emits add-to-bundle actions without handling checkout directly.
  - **`PriceSummary` / `CartActions`**: Shows price, savings, and checkout buttons. Bridges between configuration state and Shopify variant resolution, but remains thin and side-effect focused.

- **Separation of concerns vs. tight coupling**
  - Ideal separation:
    - Configuration state is centralized (React context or a dedicated store) and completely decoupled from all external systems. Components read/write a pure configuration object.
    - Shopify integration lives in a small, well-tested “variant resolver” layer: given a configuration and product catalog, it returns a specific Shopify variant id (or an error for invalid combos).
    - CMS integration is read-only from the PDP’s perspective: components receive normalized merch data (content blocks, option metadata, rules) instead of querying Sanity directly.
  - Signs of tight coupling to watch for:
    - Option components directly building Shopify variant IDs or querying inventory (e.g. `onClick` computing a SKU and firing a network request).
    - CMS rules encoded as hard-coded conditionals in React components instead of being driven by structured data (e.g. `if (config.name === 'Ciello')` scattered across components).
    - Image gallery or upsell code that depends on Shopify variant IDs instead of configuration shape (e.g. gallery selecting media by variant id instead of “fabric + arm style”).
    - A monolithic PDP component that mixes layout, data fetching, configuration logic, and variant resolution, making it hard to extend for future product families.

### 2. CMS & Shopify Integration

- **Current integration risk areas**
  - **CMS as source of truth for display, not fulfillment**:
    - If CMS option groups (e.g. “Bundle with ottoman”) do not map 1:1 to Shopify attributes, there is a risk of showing combinations that do not have real variants or valid bundles.
    - Merch rules like “always show ottoman upsell when a chaise is selected” can accidentally imply specific bundle pricing that is not enforced at checkout if not backed by Shopify.
  - **Variant explosion and invalid combinations**:
    - If each (size × arm style × orientation × fabric × add-on) generates a unique Shopify variant, the resolver may become fragile—especially if some combinations are intentionally missing.
    - Directly storing variant IDs in CMS for each combination (e.g. “Ciello Sofa 3-Seat Ocean Blue with Left Chaise”) is brittle and hard to maintain at scale.
  - **Bundles (Sofa + Ottoman, Sleep Kits)**:
    - If bundles are modeled as separate Shopify products rather than a consistent bundle abstraction, it becomes easy to:
      - Show a “Sofa + Ottoman” bundle on PDP but send only the sofa variant to checkout.
      - Lose synchronicity between inventory or pricing changes on underlying SKUs and the bundle presentation in CMS.

- **Suggested improvements**
  - **Define a stable configuration domain model**
    - Introduce a typed `Configuration` object independent of Shopify: e.g.
      - `productHandle`, `size`, `armStyle`, `orientation`, `fabric`, `legFinish`, `addons: AddonSelection[]`, `bundle: BundleSelection | null`.
    - Components work exclusively with this model; it becomes the boundary between presentation and fulfillment.
  - **Isolate a “variant resolution” service**
    - Implement a pure function (or small module) such as `resolveVariant(configuration, productCatalog) -> VariantResolutionResult`.
    - Responsibilities:
      - Map configuration to one or more Shopify variant IDs (for bundles).
      - Validate combinations and surface user-friendly errors or disabled states (e.g. “this fabric not available for 5-seat”).
      - Expose availability (in stock, backorder, lead times) without leaking shop-specific details into UI components.
    - This service should live in a shared domain or server-side module and be unit-tested extensively.
  - **Clarify CMS vs Shopify responsibilities**
    - CMS (Sanity):
      - Defines which option groups are visible, their ordering, copy, icons, and merchandising rules (e.g. which add-ons to show when a chaise is selected).
      - Provides relationships between configuration states and content blocks (e.g. “for 2-piece chaise configuration, show sleep-kit explainer block”).
      - Provides mapping metadata (“this option group corresponds to Shopify attribute `fabric` with allowed values X, Y, Z”).
    - Shopify:
      - Owns pricing, inventory, and actual purchasable variants.
      - Owns discount or bundle pricing rules (even if configured via metafields or separate bundle apps).
    - PDP:
      - Reads CMS and Shopify data, normalizes them into domain models, and uses the variant resolver to bridge the two without mixing them in components.
  - **Bundle modeling**
    - Introduce a first-class `Bundle`/`Kit` model that:
      - Maps to multiple underlying Shopify SKUs.
      - Encapsulates bundle pricing logic and availability.
      - Is configured via CMS with clear references to underlying products, not raw variant IDs.
    - PDP calls a single “add bundle to cart” action, and back-end logic expands this to the appropriate line items.

### 3. Performance & Scalability

- **Challenges with large variant sets**
  - **Payload size and over-fetching**:
    - Naively fetching all variants and their metafields for a modular sofa can produce large JSON payloads and slow Time-to-Interactive, especially on mobile.
    - Hydrating a giant in-memory variants matrix on the client can cause heavy initial JS cost and sluggish state updates.
  - **Client-side filtering and layout thrash**:
    - If availability, pricing, and media selection are computed entirely client-side from the full variants list, React re-renders may cascade across gallery, configurator, upsell, and pricing components.
    - This can lead to jank and layout shifts when images or content blocks load asynchronously.

- **Leveraging Next.js features**
  - **Server Components for data-heavy sections**
    - Make the PDP route a Server Component by default.
    - Perform:
      - CMS queries (Sanity),
      - Shopify product/variants queries,
      - normalization and variant pre-computation
      on the server, returning only the minimal state needed by interactive client components.
    - Move non-interactive content blocks, static copy, and precomputed option groups into server components to eliminate unnecessary client JS.
  - **Streaming and Suspense**
    - Use React Suspense boundaries to stream essential UI first:
      - Above-the-fold shell (title, starting price, hero media background),
      - Initial set of options sufficient to interact.
    - Defer secondary blocks (rich content, reviews, large comparison tables) to later chunks.
  - **Caching and revalidation**
    - Cache:
      - CMS content per product handle with `revalidate` intervals or on-demand revalidation when merch changes.
      - Shopify product and variant metadata using Next’s `fetch` cache options and/or an application-level cache (e.g. Redis) for variant matrices.
    - Consider caching a precomputed "valid configuration graph" per product family, so the client only receives a compact representation suitable for fast lookups.
  - **Lazy hydration & progressive enhancement**
    - Hydrate only the components that require interactivity:
      - Configurator controls,
      - Media gallery interactions (zoom, video controls),
      - Cart / checkout actions.
    - Keep content blocks and static imagery as server-rendered HTML without client bundles where possible.
    - For heavy widgets (e.g. AR view, advanced comparison), use dynamic imports (`next/dynamic`) with `ssr: false` and load them only when needed.
  - **Media performance**
    - Use responsive images and `next/image` for gallery assets, with prioritized hero media and lazy-loaded secondary thumbnails.
    - For videos, use poster images, lazy loading, and intersection observers to delay playback/initialization until near viewport.

### 4. Code Quality & Maintainability

- **Potential maintainability issues**
  - **Leaky abstractions between domains**
    - If configuration types, CMS schemas, and Shopify metafields are mirrored in multiple places, small changes (e.g. adding a new arm style) can require edits across many components.
    - Embedding product-family-specific logic (Ciello vs. Gaia vs. Neptune) directly in generic components will quickly lead to branching and duplication.
  - **Monolithic components and tangled state**
    - A single `ProductPage` or `Configurator` component that:
      - fetches data,
      - owns complex state,
      - formats CMS content,
      - and triggers checkout
      will be hard to reason about and test.
  - **Ad-hoc data transformations**
    - Inline mapping from CMS documents / Shopify responses to UI props in many components leads to inconsistent behaviours and makes refactors dangerous.

- **Recommended improvements**
  - **Clear domain modules**
    - Introduce domain-specific modules such as:
      - `configuration` (types and utilities),
      - `variantResolution`,
      - `cmsMapping`,
      - `bundleModel`.
    - Ensure PDP components depend on these modules rather than raw CMS/Shopify data.
  - **Component boundaries and data flow**
    - Use a unidirectional data flow:
      - Top-level PDP (server) composes data models.
      - A `ConfiguratorProvider` exposes configuration state and actions via context.
      - Presentational components read from context and emit simple events (e.g. “user selected fabric X”).
    - Keep side effects (analytics, network calls, cart mutations) in a small number of dedicated hooks or actions, not embedded in leaf components.
  - **Extensibility for new families (Gaia, Neptune)**
    - Define a product-family-agnostic configuration schema with extension points:
      - e.g. generic `OptionGroup` definitions, plus optional product-specific constraints or UX rules.
    - Let CMS drive which option groups and rules apply per product family instead of branching by product name in code.
    - Ensure new product families only require:
      - CMS configuration,
      - limited additions to the variant resolver,
      - and possibly small style extensions, not a rewrite of PDP components.
  - **Testing strategy**
    - Add unit tests for variant resolution, configuration validation, and key merchandising rules.
    - Add integration tests around critical flows (selecting configurations, validating bundles, adding to cart) to guard against regressions as new families are introduced.

