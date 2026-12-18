# Steve's Lobby Tag

A personal modification of MAUL's Lobby Tag Generator.

**Website:** https://iam-steveee.github.io/moddedau/tag  
**Original Project:** https://moddedamong.us/tags.html

## About

This is **not an entirely original project**. The design, concept, and much of the foundational code come from MAUL's Lobby Tag Generator.

I made my own version through vibecoding, modifying the existing code, fixing bugs, improving the interface, and adding features that I personally wanted to have.

This is essentially my personal modification of MAUL's existing work, rather than something built entirely from scratch.

## Features & Changes

The following table covers the major improvements, additions, and customizations made to Steve's Lobby Tag.

| Feature | Steve's Lobby Tag |
|---|---|
| User Interface (UI) | Redesigned interface with a simpler, more organized layout for both mobile phones and desktop devices. |
| Visual Theme | Custom pure-black theme with silver and grey accents. |
| Animated Background | Customized starfield background featuring continuous upward-moving white stars on a pure-black background. |
| Category Organization | Settings organized into dedicated sections, including Setup, Tag, Formatting, Gradients, Font Continuation, Color Name, Preview, and Output. |
| Friend Code Guide | Added a dedicated Friend Code help section with step-by-step instructions and screenshots explaining how to find and copy an Among Us Friend Code. |
| Friend Code Validation | Added strict validation requiring lowercase letters before `#` and exactly four digits after it, with dynamic inline feedback and error notifications. |
| Gradient Collection | Expanded the gradient library to **1,000 unique presets**, including the original collection and 923 additional gradients. |
| Gradient Search | Added a search system to find gradient presets quickly, with matching results and an updated result count. |
| Gradient Navigation | Added improved preset browsing controls and smoother navigation through search results. |
| Gradient Auto Adjust | Added Auto Adjust to automatically improve the distribution of gradient colours. |
| Reverse Gradient | Added an option to reverse the gradient's colour order. |
| Gradient Stop Colour Picker | Added a custom colour picker for every gradient stop, featuring a saturation/brightness selector, hue slider, HEX input, and Select Colour / Close controls. |
| Colour Picker State | Only one custom picker can be open at a time. Each stop keeps its unapplied colour draft separate until the user selects Select Colour. |
| Colour Picker Defaults | Stop 1's colour picker opens automatically and synchronizes with its current HEX value, including after restoring a saved project. |
| Font Continuation | Added dedicated Font Continuation controls, including Remove Font Continuation and Change Original Name Font. |
| Original Name Font | Added an independent option to customize the original name font. |
| Color Name | Added a dedicated Color Name section with more control over in-game name colouring. |
| Last Gradient Stop as Name Colour | Added Select the Last Stop's HEX as Name Colour, allowing the in-game name colour to follow the final gradient stop automatically. Manual name-colour selection is also available when this option is disabled. |
| Default Settings | Updated default settings: Remove Font Continuation enabled, Colored Name enabled, and name colour set to `#00CFFF`. |
| Lotus Gradient Search | Added a searchable Lotus gradient palette to find available colour presets by name or HEX value. |
| Preview Background | Added selectable black, white, and transparent preview backgrounds. |
| Preview Controls | Added a dedicated preview toggle and improved preview customization. |
| Preview Information | Added a note explaining that the generated preview is approximate and may not perfectly represent the final in-game appearance. |
| Undo & Redo | Added Undo and Redo controls to reverse and restore editing changes. |
| Persistent Editing History | Editing history is saved and restored across page reloads. |
| Autosave & Restoration | Automatically saves the current configuration and restores it when the user revisits the website. |
| Reset to Defaults | Added a Reset to Defaults option, with the reset action included in the undo history. |
| Settings Synchronization | Improved synchronization between related controls, including name-colour settings, gradient stops, and colour-picker state. |
| History Accuracy | Improved history handling so related checkbox changes and applied colour-picker changes are recorded as individual editing actions. |
| Output Actions | Added dedicated Copy Tag Only and Copy Full Configuration actions, with clearer output status and character-count feedback. |
| Category Reveal Animation | Categories appear progressively as the user scrolls, using slide-and-fade animations. Each category reveals only once per page load. |
| Category Animation Direction | Alternating left-to-right and right-to-left entrance animations give category sections a more dynamic appearance. |
| Description Typewriter Effect | Category descriptions appear with a typewriter effect after their category is revealed. Dynamic descriptions can erase and retype when their content changes. |
| Help Text Animation | Friend Code instructions and help text use a sequential typewriter effect when they enter the viewport. |
| Image Reveal Animation | Images fade in when they approach the viewport instead of appearing all at once during initial page loading. |
| Animation Performance | Added animation handling using IntersectionObserver, animation cancellation, and reduced-motion support to avoid unnecessary repeated animations. |
| Responsive & Accessibility Refinements | Further refined the layout and controls, with clearer validation feedback, accessible status messages, and reduced-motion support. |
| Code Organization | Separated the main page structure, styling, functionality, and animation system into dedicated HTML, CSS, and JavaScript files for easier maintenance and future development. |

## Credits

- **Original Project:** [MAUL's Lobby Tag Generator](https://moddedamong.us/tags.html)
- **Original Repository:** [Sarhadactyl/MAULweb](https://github.com/Sarhadactyl/MAULweb)

## Disclaimer

Steve's Lobby Tag is a personal modification of the original project. Credit for the original concept, design, and foundational implementation belongs to its original creator.

This project is maintained independently and is not an official MAUL project.
