# Steve's Lobby Tag

A personal modification of MAUL's Lobby Tag Generator.

**Website:** https://iam-steveee.github.io/moddedau/tag  
**Original Project:** https://moddedamong.us/tags.html

## About

This is **not an entirely original project**. The design, concept, and much of the foundational code come from MAUL's Lobby Tag Generator.

I made my own version through vibecoding, modifying the existing code, fixing bugs, improving the interface, and adding features that I personally wanted to have.

This is essentially my personal modification of MAUL's existing work, rather than something built entirely from scratch.

## Comparison: What I Added and Changed

The following table lists the meaningful differences between MAUL's original Lobby Tag Generator and Steve's Lobby Tag. Features that already exist in both versions are intentionally excluded.

| Feature | MAUL's Lobby Tag | Steve's Lobby Tag |
|---|---|---|
| User Interface (UI) | Original MAUL layout and styling. | Redesigned interface with reorganized settings, dedicated categories, refined spacing, and a more structured layout. |
| Visual Theme | Dark red and burgundy-based theme. | Custom black theme with silver and grey accents, replacing the original red visual style. |
| Animated Background | Original background styling with shooting-star effects. | Continuous upward-moving white starfield on a pure black background. |
| Category Organization | Original generator layout. | Settings organized into separate sections, including Setup, Tag, Formatting, Gradients, Font Continuation, Color Name, Preview, and Output. |
| Friend Code Guide | Friend Code input field without the dedicated visual guide. | Added a dedicated Friend Code help section with step-by-step instructions and screenshots explaining how to find and copy an Among Us Friend Code. |
| Friend Code Validation | More permissive validation, accepting alphanumeric characters and certain symbols before `#`, followed by 4–10 digits. | Stricter validation requiring lowercase letters before `#` and exactly four digits after it, with dynamic inline feedback and error notifications. |
| Gradient Collection | Original collection of 77 gradient presets. | Expanded collection of 500 presets, retaining the original 77 and adding 423 more. |
| Gradient Search | No dedicated gradient search. | Added gradient search to find presets more easily, with matching results and an updated result count. |
| Gradient Navigation | Original preset browsing controls. | Improved preset browsing with additional navigation controls and smoother search-result handling. |
| Gradient Auto Adjust | Original gradient controls. | Added Auto Adjust to automatically improve the distribution of gradient colours. |
| Reverse Gradient | Original gradient controls. | Added an option to reverse the gradient's colour order. |
| Gradient Stop Colour Picker | HEX field and the browser's native colour input. | Added a custom colour picker for every gradient stop, featuring a saturation/brightness selector, hue slider, HEX input, and Select Colour / Close controls. |
| Colour Picker State | Native colour input behaviour. | Only one custom picker can be open at a time. Each stop keeps its unapplied colour draft separate until the user selects Select Colour. Unapplied changes do not affect the generated tag, output, autosave, or editing history. |
| Colour Picker Defaults | No equivalent custom picker initialization. | Stop 1's colour picker opens automatically and synchronizes with its current HEX value, including after restoring a saved project. |
| Font Continuation | Original trailing-colour and name-colouring controls. | Added more specific Font Continuation controls, including Remove Font Continuation and Change Original Name Font. |
| Colour Name | Original coloured-name controls. | Added a dedicated Color Name section with more control over name colouring. |
| Last Gradient Stop as Name Colour | No equivalent automatic last-stop linking option. | Added Select the Last Stop's HEX as Name Colour, allowing the in-game name colour to follow the final gradient stop automatically. Manual name-colour selection is also available when this option is disabled. |
| Default Settings | Original default configuration. | Updated defaults: Remove Font Continuation enabled, Colored Name enabled, and name colour set to `#00CFFF`. |
| Lotus Gradient Search | Original Lotus preset controls. | Added a searchable Lotus gradient palette section to find available Lotus colour presets by name or HEX value. |
| Preview Background | Original preview presentation. | Added selectable black, white, and transparent preview backgrounds. |
| Preview Controls | Original preview display. | Added a dedicated preview toggle and improved preview customization. |
| Preview Information | Original preview display. | Added a note explaining that the generated preview is approximate and may not perfectly represent the final in-game appearance. |
| Undo & Redo | No dedicated generator-wide undo and redo history. | Added Undo and Redo controls to reverse and restore editing changes. |
| Persistent Editing History | No equivalent persistent generator history. | Editing history is saved and restored across page reloads. |
| Autosave & Restoration | No equivalent project autosave and restoration system. | Automatically saves the current configuration and restores it when the user revisits the website. |
| Reset to Defaults | No equivalent dedicated generator reset control. | Added Reset to Defaults, with the reset action included in the undo history. |
| Settings Synchronization | Original settings behaviour. | Improved synchronization between related controls, including name-colour settings, gradient stops, and colour-picker state. |
| History Accuracy | Original editing behaviour. | Improved history handling so related checkbox changes and applied colour-picker changes are recorded as individual editing actions. |
| Output Actions | Original output and copy controls. | Added dedicated Copy Tag Only and Copy Full Configuration actions, with clearer output status and character-count feedback. |
| Category Reveal Animation | No equivalent progressive category-reveal system. | Categories appear progressively as the user scrolls, alternating between left-to-right and right-to-left slide-and-fade animations. Each category reveals only once per page load. |
| Description Typewriter Effect | Static descriptions. | Category descriptions appear with a typewriter effect after their category is revealed. Dynamic descriptions can erase and retype when their content changes. |
| Help Text Animation | Static help instructions. | Friend Code instructions and help text use a sequential typewriter effect when they enter the viewport. |
| Image Reveal Animation | Original image display behaviour. | Images fade in when they approach the viewport, rather than appearing all at once during initial page loading. |
| Animation Performance | Original animation implementation. | Added a separate animation system using IntersectionObserver, animation cancellation, and reduced-motion handling to avoid unnecessary repeated animations. |
| Code Organization | Main page styling and functionality are largely contained in the original HTML file, alongside its existing shared stylesheets. | Separated the main page structure, styling, functionality, and animation system into dedicated files for easier maintenance and future development. |
| Responsive & Accessibility Refinements | Original responsive and accessibility implementation. | Further refined the layout and controls, with clearer validation feedback, accessible status messages, and reduced-motion support for the added animations. |

These are additions and modifications to the existing project, not claims of originality over MAUL's underlying implementation.
