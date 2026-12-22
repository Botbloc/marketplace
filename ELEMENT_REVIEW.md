# Element usage review

Reviewed all 32 files in `src/components/elements` against the current Next.js app. Retained 11 used elements and removed 21 unused elements, plus nine unused supporting files.

Usage was traced from app pages and layouts through component imports and actual identifier/JSX references. An unused import or commented JSX was not counted as usage. Source searches also checked dynamic imports, `require`, aliases, and references outside the app directory.

## Retained elements

These files are byte-for-byte unchanged by this cleanup.

| Element | Current usage |
| --- | --- |
| [Accordion.jsx](src/components/elements/Accordion.jsx) | Footer groups, product filters, admin sidebar. |
| [AdminDataTable.tsx](src/components/elements/AdminDataTable.tsx) | Users, products, and orders admin pages; sorting, pagination, and actions. |
| [AdminEntityCreator.tsx](src/components/elements/AdminEntityCreator.tsx) | Create/edit forms on all three admin pages, including image uploads. |
| [Carousel_indicator.jsx](src/components/elements/Carousel_indicator.jsx) | Position indicators in the product display. |
| [ConfirmationButton.tsx](src/components/elements/ConfirmationButton.tsx) | Login, registration, verification, and profile actions. |
| [FilterTag.tsx](src/components/elements/FilterTag.tsx) | Active product-list filters and their removal controls. |
| [InputField.tsx](src/components/elements/InputField.tsx) | Login, registration, and admin entity forms. |
| [Notification.tsx](src/components/elements/Notification.tsx) | Login, registration, and product/cart feedback. |
| [PriceRangeSlider.jsx](src/components/elements/PriceRangeSlider.jsx) | Product filter minimum/maximum price controls. |
| [RadioButtonList.jsx](src/components/elements/RadioButtonList.jsx) | Product availability, condition, and shipping filters. |
| [SlideButton.jsx](src/components/elements/SlideButton.jsx) | Product image navigation and product-display scrolling. |

## Removed elements

Paths below were under `src/components/elements`.

| Element | Evidence for removal |
| --- | --- |
| `AccordionItem.js` | No consumers; current groups render `Accordion` directly. |
| `Button.js` | Unused imports in the product page/section; rendered only by obsolete login/signup sections. Current actions use native buttons or `ConfirmationButton`. |
| `ButtonGroup.js` | No consumers. |
| `Carousel.jsx` | Imported but never referenced in `Product_display`; its scrolling, observers, arrows, and indicators are implemented separately. |
| `CarouselItem.js` | No consumers. |
| `Carousel_new.jsx` | Only referenced in commented home-page code; never mounted. |
| `Checkbox.js` | Used only by the obsolete `LoginForm`. Current admin checkboxes use native inputs. |
| `FormHint.js` | Used only by the unused `Select`. |
| `FormLabel.js` | Used only by the unused `Select`. |
| `Image.jsx` | Used only by unused `FeaturesTiles` and `LogoInvert`. The current logo imports `next/image`. |
| `Modal.js` | No consumers; current admin/profile overlays have separate implementations. |
| `Product_card.jsx` | No consumers; current product cards are rendered directly by their sections/pages. |
| `Radio.js` | No consumers; current radio filters use `RadioButtonList`. |
| `Search.js` | Used only by `Search_bar`, which was imported but never rendered. |
| `Select.js` | No consumers; current admin forms use native selects. |
| `SmoothScroll.js` | No consumers; the root layout uses the separate `ScrollToAnchor` utility. |
| `Switch.js` | No consumers. |
| `Table.tsx` | No consumers; active admin pages use `AdminDataTable`. |
| `Tabs.js` | No consumers. |
| `Timeline.js` | Used only by the unused `Roadmap`. |
| `TimelineItem.js` | Used only by the unused `Roadmap`. |

## Removed supporting files

These files had no active usage and belonged to the removed component chains:

- `src/components/layout/partials/LogoInvert.jsx`
- `src/components/sections/FeaturesTiles.jsx`
- `src/components/sections/LoginForm.jsx`
- `src/components/sections/Roadmap.jsx`
- `src/components/sections/Search_bar.jsx`
- `src/components/sections/SignupForm.js`
- `src/components/sections/Cta.js`
- `src/components/sections/partials/SectionHeader.js`
- `src/utils/SectionProps.js`

Removed their unused imports and commented references from current pages/sections, and removed the unused `TableProps` type. APIs, contexts, hooks, styles, assets, dependencies, and route files remain in place.

## Existing observations

The retained code was also read for maintenance issues. These findings were left unchanged to keep this a removal-only cleanup:

- `PriceRangeSlider` initialises its upper value to `1170` regardless of its `max` prop and does not resynchronise state when bounds change.
- `SlideButton` uses clickable `div` elements without keyboard button semantics.
- `FilterTag` puts its list key on an inner `div` rather than the outer mapped fragment.
- `Notification` declares `onClose` optional but invokes it unconditionally; every current caller supplies it.

## Validation

- All 11 retained elements match their pre-cleanup file hashes.
- Compiled code in edited source files matches the baseline after excluding imports and comments; render logic and event handlers are unchanged.
- No remaining static imports, exports, literal dynamic imports, or `require` calls reference the deleted files.
- TypeScript check: passed.
- Existing API tests: all nine passed.
- Production build: passed; existing image/workspace warnings remain.

Live backend workflows were not exercised; validation used source comparisons, existing mocked API tests, and the production build.
