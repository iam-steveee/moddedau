# Steve's Lobby Tag

A personal modification of MAUL's Lobby Tag Generator.

**Website:** https://iam-steveee.github.io/moddedau/tag  
**Original Project:** https://moddedamong.us/tags.html

## About

This is **not an entirely original project**. The design, concept, and much of the foundational code come from MAUL's Lobby Tag Generator.

I made my own version through vibecoding, modifying the existing code, fixing bugs, improving the interface, and adding features that I personally wanted to have.

This is essentially my personal modification of MAUL's existing work, rather than something built entirely from scratch.

## Features & Changes

The following table covers the major improvements, additional tools, smaller refinements, and customizations made to Steve's Lobby Tag.

| Feature | Steve's Lobby Tag |
|---|---|
| User Interface (UI) | Redesigned the interface with a simpler, cleaner, and more organized layout for both mobile phones and desktop devices. |
| Visual Theme | Introduced a custom pure-black theme with silver and grey accents throughout the website. |
| Animated Background | Added a customized starfield featuring continuous upward-moving white stars on a pure-black background. |
| Responsive Layout | Improved the arrangement of controls, input fields, buttons, and sections to make the website easier to navigate on different screen sizes. |
| Category Organization | Organized settings into dedicated sections, making different customization tools easier to find and use. |
| Mod Compatibility | Added support for EHR, TONE / TOHE:E, TOHO, and Project Lotus within the tag generator. |
| Mod-Specific Settings | Controls and configuration sections adapt according to the selected mod and its available features. |
| Tag Name Editor | Added a dedicated Name / Icons input with a recommended length of 10–15 characters. |
| Character Counter | Added a live character count to help users keep track of their tag name length. |
| Reset Name / Icons | Added a separate reset button to restore the default tag name without resetting the entire configuration. |
| Friend Code Guide | Added a dedicated guide explaining what an Among Us Friend Code is and how to find it. |
| Friend Code Screenshots | Included screenshots for the Friend Code instructions, showing the relevant steps visually. |
| Friend Code Validation | Added strict validation requiring lowercase letters before `#` and exactly four digits after it. |
| Dynamic Validation Messages | Added different messages for optional, valid, and invalid Friend Codes, with immediate feedback while typing. |
| Friend Code Error Popup | Added a dedicated error notification that can guide users back to the Friend Code field when correction is required. |
| Guided Setup Tutorial | Added an interactive six-step tutorial that guides users through the main tag creation process. |
| Tutorial Progress | Added step indicators, Back and Continue controls, and a completion screen. |
| Tutorial Highlighting | Highlights the relevant controls during each tutorial step to make instructions easier to follow. |
| Tutorial Interaction Control | Temporarily restricts unrelated page interactions while the guided tutorial is active. |
| Mod-Adaptive Tutorial | Tutorial instructions and highlighted sections adjust according to the selected mod. |
| Gradient Collection | Expanded the gradient library to **1,000 unique presets**, including the original collection and 923 additional gradients. |
| Gradient Search | Added a searchable gradient collection to help users find specific presets quickly. |
| Search Result Feedback | Added matching-result information and an empty-state message when no gradients match the search. |
| Gradient Navigation | Added improved browsing controls for navigating through the available gradient presets. |
| Gradient Stop Management | Added controls to increase or decrease the number of gradient colour stops. |
| Random Gradient | Added an option to generate a random gradient. |
| Gradient Auto Adjust | Added Auto Adjust to automatically improve the distribution of gradient colours. |
| Reverse Gradient | Added an option to reverse the order of gradient colours. |
| Gradient Stop Colour Picker | Added a custom colour picker with saturation/brightness selection, a hue slider, HEX input, and selection controls. |
| Colour Picker State | Only one custom colour picker can be open at a time, keeping the interface organized. |
| Colour Picker Drafts | Unapplied colour changes remain separate until the user confirms the selection. |
| Colour Picker Synchronization | Improved synchronization between colour controls and their corresponding HEX values. |
| Solid Colour Mode | Added a dedicated solid-colour mode alongside gradient customization. |
| Custom Tag Presets | Added tools for working with custom tag presets instead of relying exclusively on the built-in collection. |
| Custom Preset Creation | Added an input and action for creating custom presets from user-provided text. |
| Preset Application | Added options to apply preset text or use the current tag's styling. |
| Random Preset Styling | Added a randomization option for preset styling. |
| Font Selection | Added multiple font choices for customizing the appearance of tag text. |
| Font Size | Added selectable tag text sizes, ranging from 50% to 100%. |
| Material Selection | Added a material selection control for supported tag text effects. |
| Font Continuation | Added dedicated Font Continuation controls, including Remove Font Continuation. |
| Original Name Font | Added an independent option to customize the original name font. |
| Color Name | Added a dedicated Color Name section with additional control over in-game name colouring. |
| Last Gradient Stop as Name Colour | Added Select the Last Stop's HEX as Name Colour, allowing the name colour to follow the final gradient stop automatically. |
| Manual Name Colour | Retained manual name-colour selection when automatic last-stop colouring is disabled. |
| Default Settings | Updated the default configuration, including the default tag text, name colour, and Font Continuation preferences. |
| Lotus Gradient Collection | Added a dedicated collection of named colour palettes for Project Lotus. |
| Lotus Gradient Search | Added search functionality for Lotus palettes using palette names and HEX colour values. |
| Project Lotus Customization | Added separate controls for the upper text, name, lower text, prefix, and related formatting options. |
| Project Lotus Preview | Added a dedicated preview for the Project Lotus tag layout. |
| Advanced TMP Effects | Added an advanced editor for applying TextMeshPro-style formatting effects to selected tag text. |
| Text Selection Tools | Added selection-based editing so users can apply advanced effects to specific portions of their tag. |
| Highlight Effects | Added customizable text highlighting with colour and opacity controls. |
| Text Position | Added controls for raising or lowering selected text. |
| Text Size & Rotation | Added controls for changing the size and tilt of selected text. |
| Letter Spacing | Added character-spacing and fixed-spacing controls for more detailed text formatting. |
| Text Stretch & Squash | Added independent horizontal stretch and squash adjustments. |
| Advanced Effect Management | Added controls to copy generated effect markup, clear a selection, or remove all advanced effects. |
| Advanced Effect Preview | Added a browser preview for advanced formatting, with a note explaining that in-game rendering may differ. |
| Icon Picker | Added a dedicated icon browser for inserting symbols into tag names. |
| Icon Search | Added search functionality to find icons, combinations, and arrows without manually browsing the entire collection. |
| Icon Empty State | Added feedback when an icon search does not return matching results. |
| Preview Background | Added selectable black, white, and transparent preview backgrounds. |
| Preview Controls | Added dedicated preview controls and improved preview customization. |
| Font Preview | Added browser-side font styling to make the generated preview more representative of the selected font. |
| Preview Information | Added a note explaining that browser previews may differ from the final in-game appearance. |
| Undo & Redo | Added Undo and Redo controls to reverse and restore editing changes. |
| Keyboard Shortcuts | Added Ctrl+Z for Undo, Ctrl+Y or Ctrl+Shift+Z for Redo, and Ctrl+S for saving. |
| Persistent Editing History | Added saved editing history so previous changes can remain available after reopening the website. |
| Autosave & Restoration | Automatically saves the current configuration and restores it when the user revisits the website. |
| Save Status | Added a visible autosave status indicator. |
| Reset to Defaults | Added a dedicated reset action to restore the default tag configuration. |
| Undoable Reset | Reset actions are included in the editing history, allowing users to undo a reset. |
| Settings Synchronization | Improved synchronization between related controls, including gradient stops, name colours, and other configuration settings. |
| History Accuracy | Improved editing-history handling so changes to related controls are recorded more consistently. |
| Output Generation | Added mod-specific output generation for the supported tag formats. |
| Copy Tag Only | Added a dedicated action for copying the generated tag without the full configuration. |
| Copy Full Configuration | Added an option to copy the complete generated configuration. |
| Download Options | Added downloadable output for supported formats, including text and Project Lotus YAML. |
| Output Feedback | Added clearer status messages and character-count information around generated output. |
| Tag Help | Added a dedicated help button to make the guided tutorial accessible from the main interface. |
| Bulk Tag Converter | Added a separate tool for converting multiple tag files between EHR, TONE / TOHE:E, and Project Lotus. |
| ZIP File Import | Added ZIP file importing for bulk tag conversion. |
| ZIP File Validation | Added checks for supported ZIP files, file size, tag count, and supported friend-code file formats. |
| Conversion Settings | Added separate source-mod and target-mod selectors. |
| Permission Mapping | Added configurable permission mapping when converting between supported mod formats. |
| EHR Permission Controls | Added controls for configuring EHR role permissions and their corresponding output settings. |
| TOHE:E Permission Levels | Added a permission guide covering levels 0–5 and their associated capabilities. |
| Reverse Permission Mapping | Added an option to map TOHE:E permission levels back to EHR roles. |
| Lotus Conversion Handling | Added specific handling for Project Lotus limitations, including a notice explaining which tag elements can and cannot be transferred. |
| Conversion Preview | Added a preview table so users can inspect imported tags and their conversion settings before downloading. |
| Conversion Summary | Added a summary of the tags being processed. |
| Conversion Warnings | Added warnings to help identify files or configurations that need attention before conversion. |
| File Error Reports | Added a dedicated section listing files that could not be processed successfully. |
| Error Pagination | Added Previous and Next controls for navigating through large lists of file errors. |
| Filename Preservation | Preserves original filenames during bulk conversion. |
| Local ZIP Processing | Processes imported ZIP files locally in the browser rather than uploading them to a separate conversion server. |
| Repeat Download | Added a download link that allows users to download the converted ZIP again if the initial download does not start. |
| Conversion Status | Added processing feedback for ZIP inspection and conversion progress. |
| Category Reveal Animation | Added progressive category reveal animations as users scroll through the page. |
| Category Animation Direction | Added alternating left-to-right and right-to-left entrance animations. |
| Description Typewriter Effect | Added typewriter animations to category descriptions and selected help text. |
| Dynamic Text Animation | Added handling for changing descriptions, including erasing and retyping updated content. |
| Help Text Animation | Added sequential typewriter effects to the Friend Code instructions. |
| Image Reveal Animation | Added fade-in animations for images as they approach the viewport. |
| Animation Performance | Used IntersectionObserver to trigger animations when relevant elements enter the viewport instead of running every animation immediately. |
| Animation Cancellation | Added handling for interrupted animations to prevent overlapping animation states. |
| Reduced Motion Support | Added support for the system's reduced-motion preference, disabling non-essential animations when requested. |
| Accessibility Improvements | Added labels, accessible status messages, keyboard-friendly controls, and clearer validation feedback across important sections. |
| Metadata & Link Previews | Added website metadata, Open Graph information, and a custom preview image for link sharing. |
| Code Organization | Separated the page structure, styling, functionality, and animation system into dedicated HTML, CSS, and JavaScript files. |
| Maintainability | Organized the code into separate modules for the main interface, core functionality, and animation handling, making future updates easier to manage. |

## Credits

- **Original Project:** [MAUL's Lobby Tag Generator](https://moddedamong.us/tags.html)
- **Original Repository:** [Sarhadactyl/MAULweb](https://github.com/Sarhadactyl/MAULweb)

## Disclaimer

Steve's Lobby Tag is a personal modification of the original project. Credit for the original concept, design, and foundational implementation belongs to its original creator.

This project is maintained independently and is not an official MAUL project.
