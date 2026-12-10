# Steve's Lobby Tag

A personal modification of MAUL's Lobby Tag Generator.

**Website:** https://iam-steveee.github.io/moddedau/tag  
**Original Project:** https://moddedamong.us/tags.html

## About

This is **not an entirely original project**. The design, concept, and much of the foundational code come from MAUL's Lobby Tag Generator.

I made my own version through vibecoding, modifying the existing code, fixing bugs, and adding features that I personally wanted to have.

This is essentially my personal modification of MAUL's existing work, rather than something built entirely from scratch.

## Here's What I Added and Changed

| Feature | Description |
|---|---|
| Undo & Redo | Revert or restore previous changes while editing. |
| Persistent History | Preserve editing history across page reloads. |
| Autosave & Restoration | Automatically save the current project and restore it when revisiting the page. |
| Reset to Defaults | Restore the default configuration when needed. |
| Gradient Auto Adjust | Automatically adjust gradient settings. |
| Reverse Gradient | Reverse the direction of a gradient. |
| Gradient Search | Search for gradients more conveniently. |
| Improved Gradient Controls | Additional control and customization over gradients. |
| Independent Colored Name | Configure name coloring separately from the tag's main color. |
| Expanded Font Continuation | Additional controls for font continuation settings. |
| Original Name Font | Configure the original name font independently. |
| Dedicated Preview Section | A separate area for viewing the tag preview. |
| Preview Background Options | Switch between black, white, and transparent backgrounds. |
| Preview Toggle | Enable or disable the preview. |
| Copy Tag Only | Copy just the generated tag. |
| Copy Full Configuration | Copy the complete configuration. |
| Improved Preview Customization | Additional control over how the preview is displayed. |
| State & History Management | Improved application state handling and history management. |

These are additions and modifications to the existing project, not claims of originality over MAUL's underlying implementation.

## Latest Update

The biggest changes: a built-in colour picker for every gradient stop, an option that colours your name with the last gradient stop, and new defaults (Remove Font Continuation and Colored Name on, name colour `#00CFFF`).

| Feature | Previous Version | Updated Version |
|---|---|---|
| Gradient Stop Colour Picker | HEX field and the browser's native colour input | Open Colour Picker (🎨) beside ▲ ▼ ✕ with HEX input, saturation/brightness square, hue slider, Select Colour and Close |
| Picker State | — | One picker open at a time; each stop keeps its unapplied draft, which never reaches the tag, outputs, autosave or history until Select Colour |
| Picker Defaults | — | Stop 1's picker opens on load, synced to its current HEX (also after restoring a saved project) |
| Color Name | "Colored name" section, independent name colour | Renamed to "Color Name"; new "Select the Last Stop's HEX as Name Colour" option (on by default) that locks Colored Name on and follows the final stop |
| Defaults | Font Continuation and Colored Name off, name colour `#98FB98` | Remove Font Continuation on, Colored Name on, name colour `#00CFFF` |
| Preview | Preview box | Adds a short note that the preview is approximate |
| Undo/Redo | Checkbox toggles could record two history entries | Each toggle records one entry after dependent settings sync; an applied picker colour is one entry |
| Gradient Collection | 500 presets | Unchanged: verified 500 presets with unique names and palettes |

## Credits

**MAUL deserves credit for the original work.**

- Original website: https://moddedamong.us/tags.html
- Original repository: https://github.com/Sarhadactyl/MAULweb
- My modified version: https://github.com/iam-steveee/moddedau/tree/main/tag

Thanks to MAUL for the inspiration and for helping me learn, experiment, and make cool websites.

I appreciate the work that went into the original project and the foundation it provided for my modifications.

## Disclaimer

This is a personal project intended for my own use and experimentation.

**It is not intended for commercial use, sale, or monetization.**

The original design and foundational implementation belong to their respective creators. My version contains personal modifications, bug fixes, and additional functionality.

Please refer to the original MAUL project for its own licensing and usage terms.

---

*Personal project by Steve. Built through experimentation, modifications, and vibecoding.*
