# Modded AU

<p align="center">
<img src="assets/steve-logo.png" alt="Steve Logo" width="120">
</p>
<h3 align="center">
Custom Among Us Regions, Modding Resources & Tools
</h3>
<p align="center">
An independent project by Steve, bringing together custom Among Us
regions, installation guides, modding information, and useful tools.
</p>
<p align="center">
<a href="https://github.com/iam-steveee/moddedau"><img src="https://img.shields.io/badge/GitHub-Repository-24292e?style=flat-square&logo=github&logoColor=white" alt="GitHub Repository"></a>
<a href="https://iam-steveee.github.io/moddedau/"><img src="https://img.shields.io/badge/Home%20Page-Live-2f855a?style=flat-square&logo=googlechrome&logoColor=white" alt="Home Page"></a>
<a href="https://iam-steveee.github.io/moddedau/regions/"><img src="https://img.shields.io/badge/Custom%20Regions-Live-5865F2?style=flat-square&logo=googlechrome&logoColor=white" alt="Regions Website"></a>
<a href="https://iam-steveee.github.io/moddedau/tag/"><img src="https://img.shields.io/badge/Lobby%20Tag-Live-9B59B6?style=flat-square&logo=googlechrome&logoColor=white" alt="Steve's Lobby Tag"></a>
</p>

------------------------------------------------------------------------

## Contents

- [About](#about)
- [Project Overview](#project-overview)
- [Features](#features)
- [Main Website](#main-website)
- [Custom Regions](#custom-regions)
- [Region Ownership](#region-ownership)
- [Mobile Installation](#mobile-installation)
- [Windows Installation](#windows-installation)
- [How the Windows Installer Works](#how-the-windows-installer-works)
- [Region Configuration](#region-configuration)
- [Steve’s Lobby Tag](#steves-lobby-tag)
- [Repository Structure](#repository-structure)
- [Technology & Implementation](#technology--implementation)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Official Resources](#official-resources)
- [Credits & Disclaimer](#credits--disclaimer)
- [Others](#others)

------------------------------------------------------------------------

## About

**Modded AU** is an independent website project created and maintained
by Steve.

The project brings together custom Among Us region information,
installation instructions, modding documentation, and personal tools in
one place.

The repository contains three main sections:

1.  **Main Website:** A homepage featuring project information, Among Us
    modding topics, and useful resources.
2.  **Modded AU Regions:** A directory of custom Among Us regions with
    installation guides for mobile devices and Windows.
3.  **Steve’s Lobby Tag:** A customized lobby tag generator with
    editing, formatting, gradient, preview, and conversion features.

## Project Overview

| Section           | Description                                                 | Website                                                         |
|-------------------|-------------------------------------------------------------|-----------------------------------------------------------------|
| Main Website      | Project homepage and Among Us modding information.          | [Open Website](https://iam-steveee.github.io/moddedau/)         |
| Custom Regions    | Browse custom regions and follow installation instructions. | [Open Regions](https://iam-steveee.github.io/moddedau/regions/) |
| Steve’s Lobby Tag | Create, customize, preview, and convert lobby tags.         | [Open Generator](https://iam-steveee.github.io/moddedau/tag/)   |

## Features

| Feature                    | Description                                                                     |
|----------------------------|---------------------------------------------------------------------------------|
| Modding Information        | Organized information about Among Us modding concepts and resources.            |
| Custom Region Directory    | A dedicated directory for discovering custom Among Us regions.                  |
| Region Installation Guides | Separate installation instructions for mobile devices and Windows.              |
| Windows Batch Installer    | An automated installer for downloading and placing the region configuration.    |
| Manual Installation        | Instructions for installing the region configuration manually.                  |
| Region Configuration       | A hosted JSON configuration containing custom region definitions.               |
| Lobby Tag Generator        | A customized generator with formatting, gradients, fonts, and preview controls. |
| Bulk Tag Converter         | Convert supported tag configuration formats in batches.                         |
| Responsive Layout          | Interfaces designed to work on desktop and mobile screens.                      |
| Custom Animations          | Website animations and visual effects implemented in separate files.            |

------------------------------------------------------------------------

## Main Website

**Website:** https://iam-steveee.github.io/moddedau/

The main homepage serves as the central information page for the
project.

It includes project information, expandable content sections, and
resources related to Among Us modding.

### Modding Information

The website covers various concepts and technical topics related to
Among Us modding, including:

- Host-only and all-client modifications.
- Host flags and modded lobby identification.
- AU MCI and related modding concepts.
- GUID and UUID information.
- Mod registration.
- Matchmaking.
- Networking fundamentals.
- GameData and packed data structures.
- RPC queues and packet handling.
- Data flags and packet sizes.
- Packet send rates.

The homepage also provides access to relevant documentation and external
resources.

### Website Interface

- Expandable information sections.
- Navigation through the website menu.
- Custom typography and visual styling.
- Responsive layouts for desktop and mobile browsers.
- Animated elements and page transitions.
- Dedicated links to the Regions website and Lobby Tag generator.

------------------------------------------------------------------------

## Custom Regions

**Regions Website:** https://iam-steveee.github.io/moddedau/regions/

The Regions website provides a centralized directory of custom Among Us
regions.

Each region entry provides relevant connection information and, where
available, instructions for connecting through mobile devices or
Windows.

### Listed Regions

| Region      | Operator / Group    |
|-------------|---------------------|
| GG US       | Gurge (EHR)         |
| GG HU       | Gurge (EHR)         |
| Modded AS   | Miniduikboot and GD |
| Modded EU   | Miniduikboot and GD |
| Modded NA   | Miniduikboot and GD |
| MAUL EU     | MAUL                |
| MAUL NA     | MAUL                |
| MAUL AS     | MAUL                |
| Niko AS     | NikoCat233          |
| Niko NA     | NikoCat233          |
| Niko EU     | NikoCat233          |
| AOU EU      | All Of Us           |
| Jarne’s MEU | JarneDEVsys         |

**Availability:** Not every listed region is necessarily available. Some
entries may be marked as coming soon or shut down. Check the live
directory for the latest status.

### Region Directory Features

| Feature              | Description                                                      |
|----------------------|------------------------------------------------------------------|
| Region Cards         | Browse the custom region entries.                                |
| Region Information   | View relevant information for each listed region.                |
| Expandable Guides    | Open installation instructions within the directory.             |
| Mobile Instructions  | Follow the mobile region-selection process.                      |
| Windows Instructions | Access automatic and manual installation methods.                |
| Connection Pages     | Open dedicated pages for supported individual regions.           |
| Region Configuration | Access the JSON configuration used by the website and installer. |

### Individual Region Pages

| Region      | Page                                                                     |
|-------------|--------------------------------------------------------------------------|
| AOU EU      | [Open Page](https://iam-steveee.github.io/moddedau/regions/aou-eu/)      |
| GG HU       | [Open Page](https://iam-steveee.github.io/moddedau/regions/gg-hu/)       |
| GG US       | [Open Page](https://iam-steveee.github.io/moddedau/regions/gg-us/)       |
| Jarne’s MEU | [Open Page](https://iam-steveee.github.io/moddedau/regions/jarne's-meu/) |
| MAUL EU     | [Open Page](https://iam-steveee.github.io/moddedau/regions/maul-eu/)     |
| MAUL NA     | [Open Page](https://iam-steveee.github.io/moddedau/regions/maul-na/)     |
| Modded AS   | [Open Page](https://iam-steveee.github.io/moddedau/regions/modded-as/)   |
| Modded EU   | [Open Page](https://iam-steveee.github.io/moddedau/regions/modded-eu/)   |
| Modded NA   | [Open Page](https://iam-steveee.github.io/moddedau/regions/modded-na/)   |
| Niko AS     | [Open Page](https://iam-steveee.github.io/moddedau/regions/niko233-as/)  |
| Niko NA     | [Open Page](https://iam-steveee.github.io/moddedau/regions/niko233-na/)  |

------------------------------------------------------------------------

## Region Ownership

The custom regions listed on this website are operated or maintained by
independent community members and groups.

Modded AU provides a directory and installation resources. Listing a
region does not mean this project owns, operates, or controls its
servers.

### Gurge (EHR)

- **Regions:** GG US, GG HU
- **GitHub:**
  [EndlessHostRoles](https://github.com/Gurge44/EndlessHostRoles)
- **Support:** [Patreon](https://patreon.com/EndlessHostRoles)

### Miniduikboot and GD

- **Regions:** Modded NA, Modded EU, Modded Asia
- **GitHub:**
  [Mini.RegionInstall](https://github.com/miniduikboot/Mini.RegionInstall)
- **Sponsor:** [GitHub
  Sponsors](https://github.com/sponsors/miniduikboot)
- **Website:** [duikbo.at](https://duikbo.at/)

### MAUL

- **Regions:** MAUL NA, MAUL EU
- **Support:** [Ko-fi](https://ko-fi.com/moddeau)

### NikoCat233

- **Regions:** Niko NA, Niko Asia
- **GitHub:** [NikoCat233](https://github.com/NikoCat233)

### All Of Us: Among Us Mods

- **Region:** AOU Europe
- **GitHub:** [All-Of-Us-Mods](https://github.com/All-Of-Us-Mods)
- **Support:** [Ko-fi](https://ko-fi.com/allofusmods)

### JarneDEVsys

- **Region:** Jarne’s MEU
- **GitHub:** [JarneDEVsys](https://github.com/JarneDEVsys)
- **Support:** [Ko-fi](https://ko-fi.com/jarnemm)

------------------------------------------------------------------------

## Mobile Installation

The mobile installation method uses the region connection links provided
by the Regions website.

### Instructions

1.  Open **Among Us** on your device.
2.  Go to **Create Lobby**.
3.  Minimize the game without closing it.
4.  Open the [Regions
    website](https://iam-steveee.github.io/moddedau/regions/) in your
    browser.
5.  Expand the **Mobile Installation** section.
6.  Select the region you want to use.
7.  Return to Among Us when the game opens again.
8.  Open the region dropdown using the arrow beside the current region
    name.
9.  Check whether your selected region appears in the list.

**Important:** Keep Among Us running in the background while selecting a
region. Closing the game may interrupt the process.

------------------------------------------------------------------------

## Windows Installation

Windows users can install the region configuration using either the
automatic batch installer or the manual method.

### Method 1: Automatic Installation

**Installer:**
[`Steve'sCustomServersForAU.bat`](https://github.com/iam-steveee/moddedau/blob/main/regions/Steve%27sCustomServersForAU.bat)

#### Instructions

1.  Open the [installer file on
    GitHub](https://github.com/iam-steveee/moddedau/blob/main/regions/Steve%27sCustomServersForAU.bat).
2.  Download the `.bat` file to your computer.
3.  Run the downloaded file.
4.  Follow the instructions displayed in Command Prompt.
5.  Select the option matching your Among Us installation:
    - `1` - Steam, Epic Games, or itch.io.
    - `2` - Microsoft Store.
6.  Allow the installer to complete its process.
7.  Restart Among Us.
8.  Open **Create Game → Region Dropdown** and check whether the custom
    regions appear.

Only run scripts you have inspected and trust. Review the installer
before approving any request for elevated permissions.

### Method 2: Manual Installation

**Configuration File:**
[regioninfo.json](https://iam-steveee.github.io/moddedau/regions/regioninfo.json)

#### Step 1: Download the configuration

Download `regioninfo.json` from the link above and save it somewhere
easy to find.

#### Step 2: Open the Among Us folder

**Quick Access**

1.  Copy the following path:

    ``` text
    %userprofile%\AppData\LocalLow\Innersloth\Among Us
    ```

2.  Press `Win + R` to open the Run dialog.

3.  Paste the path.

4.  Press `Enter`.

**Manual Navigation**

1.  Open File Explorer.
2.  Enter `%APPDATA%` in the address bar.
3.  Navigate to `LocalLow → Innersloth → Among Us`.

#### Step 3: Install the configuration

1.  Copy the downloaded `regioninfo.json` file.
2.  Paste it into the Among Us folder.
3.  If Windows asks whether to replace an existing file, confirm only if
    you intend to replace the current configuration.
4.  Restart Among Us.
5.  Open **Create Game → Region Dropdown** and check whether the custom
    regions appear.

**Note:** Microsoft Store installations may use a different
configuration location. If the standard folder does not work, follow the
platform-specific instructions on the [Regions
website](https://iam-steveee.github.io/moddedau/regions/).

------------------------------------------------------------------------

## How the Windows Installer Works

The project includes a Windows batch script named
`Steve'sCustomServersForAU.bat`.

It automates the process of downloading and installing the region
configuration.

### Installer Process

1.  Displays the available installation options.
2.  Checks whether `curl` is available.
3.  Asks the user to select their Among Us installation platform.
4.  Attempts to locate the appropriate configuration destination.
5.  Downloads the hosted `regioninfo.json` file.
6.  Places the configuration in the selected installation’s destination.
7.  Displays the result of the installation process.

### Supported Installation Types

| Platform        | Installer Option |
|-----------------|------------------|
| Steam           | Option 1         |
| Epic Games      | Option 1         |
| itch.io         | Option 1         |
| Microsoft Store | Option 2         |

The Microsoft Store installation path requires separate handling because
its game files and configuration storage can differ from other
installations.

If automatic installation fails, the manual installation method is
available as an alternative.

------------------------------------------------------------------------

## Region Configuration

The project hosts a JSON configuration file used for custom region
definitions.

- **Configuration URL:**
  https://iam-steveee.github.io/moddedau/regions/regioninfo.json
- **Repository File:**
  [`regions/regioninfo.json`](regions/regioninfo.json)

The configuration contains information such as:

- Region names.
- Server addresses.
- Server ports.
- DTLS settings.
- Region information.
- Translation identifiers.
- Custom region definitions.
- Standard region entries.

The configuration is used by the installation methods to make the listed
custom regions available in Among Us.

------------------------------------------------------------------------

## Steve’s Lobby Tag

**Website:** https://iam-steveee.github.io/moddedau/tag/

Steve’s Lobby Tag is a customized lobby tag generator for Among Us.

It provides tools for creating and editing lobby tags, configuring
formatting, selecting gradients, customizing fonts, previewing results,
and generating configuration files for supported mods.

The generator supports EHR, TONE/TOHE:E, TOHO, and Project Lotus, with
features and output options depending on the selected format.

### Main Features

| Feature                | Description                                                                            |
|------------------------|----------------------------------------------------------------------------------------|
| Multiple Mod Support   | Generate tags for EHR, TONE/TOHE:E, TOHO, and Project Lotus.                           |
| Tag Customization      | Edit tag text and formatting.                                                          |
| Gradient Collection    | Browse a collection of 1,000 unique gradient presets.                                  |
| Gradient Search        | Search presets by name or available search terms.                                      |
| Gradient Navigation    | Browse gradient presets using dedicated navigation controls.                           |
| Auto Adjust            | Automatically adjust gradient colour distribution.                                     |
| Reverse Gradient       | Reverse the order of gradient colours.                                                 |
| Custom Colour Picker   | Edit gradient stops using a saturation/brightness selector, hue slider, and HEX input. |
| Font Continuation      | Configure font continuation and original player-name font settings.                    |
| Color Name             | Configure the in-game player name colour.                                              |
| Lotus Customization    | Configure Project Lotus title text, gradients, prefix, suffix, and related settings.   |
| Preview                | Preview generated tags with selectable backgrounds.                                    |
| Undo & Redo            | Reverse or restore editing actions.                                                    |
| Autosave               | Save and restore the current configuration locally.                                    |
| Reset to Defaults      | Restore default settings with the reset action included in editing history.            |
| Output Controls        | Copy the generated tag or full configuration and download supported output files.      |
| Guided Tutorial        | Follow a step-by-step guide for creating a tag.                                        |
| Friend Code Guide      | View instructions and screenshots explaining how to find an Among Us Friend Code.      |
| Friend Code Validation | Validate friend codes using the required lowercase-name and four-digit format.         |

### Bulk Tag Converter

The generator includes a bulk conversion tool for supported tag
configuration formats.

| Feature               | Description                                                                        |
|-----------------------|------------------------------------------------------------------------------------|
| ZIP Import            | Import supported configuration files from a ZIP archive.                           |
| Batch Processing      | Process multiple files in one conversion session.                                  |
| Format Conversion     | Convert between supported EHR, TONE/TOHE:E, and Project Lotus formats.             |
| Permission Mapping    | Map supported permission information between formats.                              |
| Conversion Preview    | Review conversion results before using the output.                                 |
| Warnings              | Display warnings when information cannot be represented in the destination format. |
| File Error Handling   | Report files that cannot be processed.                                             |
| Filename Preservation | Preserve filenames where applicable.                                               |
| ZIP Export            | Download converted files together in a ZIP archive.                                |
| Local Processing      | Process imported files locally in the browser.                                     |

### Interface & Animation

Steve’s Lobby Tag uses a custom interface with a pure-black background,
white starfield, and responsive layout.

Its animations and visual behaviour include:

- Continuous upward-moving stars.
- Category sections that reveal as the user scrolls.
- Alternating left-to-right and right-to-left category entrance
  animations.
- Fade-in effects for images.
- Typewriter effects for category descriptions and help text.
- Reduced-motion support.
- Animation handling designed to avoid repeatedly triggering completed
  reveal animations.

### Detailed Feature Documentation

For the complete list of changes and feature descriptions, visit:

**[Steve’s Lobby Tag README](tag/README.md)**

------------------------------------------------------------------------

## Repository Structure

The repository is organized into separate folders for the main website,
region directory, individual region pages, and lobby tag generator.

``` text
moddedau/
│
├── README.md
│
├── index.html
├── style.css
├── app.js
│
├── assets/
│   └── steve-logo.png
│
├── regions/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── regioninfo.json
│   ├── Steve'sCustomServersForAU.bat
│   │
│   ├── assets/
│   │   ├── mobile.png
│   │   └── windows.png
│   │
│   ├── aou-eu/
│   │   └── index.html
│   ├── gg-hu/
│   │   └── index.html
│   ├── gg-us/
│   │   └── index.html
│   ├── jarne's-meu/
│   │   └── index.html
│   ├── maul-eu/
│   │   └── index.html
│   ├── maul-na/
│   │   └── index.html
│   ├── modded-as/
│   │   └── index.html
│   ├── modded-eu/
│   │   └── index.html
│   ├── modded-na/
│   │   └── index.html
│   ├── niko233-as/
│   │   └── index.html
│   └── niko233-na/
│       └── index.html
│
└── tag/
    ├── README.md
    ├── index.html
    ├── script.js
    ├── style.css
    ├── animations.css
    ├── animations.js
    └── assets/
```

### Main Repository Files

| File         | Purpose                                       |
|--------------|-----------------------------------------------|
| `index.html` | Main homepage structure and content.          |
| `style.css`  | Main homepage styling and responsive layout.  |
| `app.js`     | Main homepage interactions and functionality. |
| `assets/`    | Images and other homepage assets.             |
| `README.md`  | Main repository documentation.                |

### Regions Files

| File                                    | Purpose                                            |
|-----------------------------------------|----------------------------------------------------|
| `regions/index.html`                    | Region directory and installation guide interface. |
| `regions/style.css`                     | Region website styling.                            |
| `regions/app.js`                        | Region directory interactions and functionality.   |
| `regions/regioninfo.json`               | Custom region configuration data.                  |
| `regions/Steve'sCustomServersForAU.bat` | Windows batch installer.                           |
| `regions/assets/`                       | Images used by the installation guides.            |
| `regions/*/index.html`                  | Individual region pages.                           |

### Lobby Tag Files

| File                 | Purpose                                                      |
|----------------------|--------------------------------------------------------------|
| `tag/index.html`     | Lobby tag generator structure and controls.                  |
| `tag/style.css`      | Main generator styling.                                      |
| `tag/script.js`      | Generator functionality, editing state, and output handling. |
| `tag/animations.css` | Animation styles.                                            |
| `tag/animations.js`  | Animation behaviour and reveal handling.                     |
| `tag/README.md`      | Detailed documentation of generator features and changes.    |
| `tag/assets/`        | Images and other generator assets.                           |

------------------------------------------------------------------------

## Technology & Implementation

The project is built primarily with standard web technologies.

| Technology    | Usage                                                       |
|---------------|-------------------------------------------------------------|
| HTML          | Page structure and content.                                 |
| CSS           | Layout, responsive styling, visual effects, and animations. |
| JavaScript    | Interactive behaviour, controls, and application logic.     |
| JSON          | Region configuration data.                                  |
| Windows Batch | Automated region configuration installation.                |
| GitHub Pages  | Website hosting.                                            |
| GitHub        | Source control and project repository.                      |

### Code Organization

The repository separates page structure, styling, and functionality into
dedicated files.

The Lobby Tag generator also keeps animation styles and animation logic
separate from its main styling and functionality files. This makes the
codebase easier to maintain and allows different parts of the website to
be updated without placing everything into a single HTML file.

### Local Processing

The Lobby Tag bulk converter processes imported configuration files in
the browser. Its conversion workflow does not require uploading those
files to a project server.

------------------------------------------------------------------------

## Troubleshooting

| Problem                                    | Suggested Solution                                                                                            |
|--------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| A region does not appear on mobile         | Repeat the mobile installation steps and ensure Among Us remains open in the background.                      |
| A region does not appear on Windows        | Confirm that `regioninfo.json` is in the correct configuration folder, then restart the game.                 |
| `curl` is unavailable                      | Use the manual installation method.                                                                           |
| The installer cannot find Among Us         | Check the selected installation platform and follow the platform-specific instructions.                       |
| Configuration download fails               | Check your internet connection and try again.                                                                 |
| Microsoft Store installation does not work | Consult the Microsoft Store instructions on the Regions website.                                              |
| A listed region is unavailable             | Check the live Regions directory for its current status.                                                      |
| A generated tag looks different in-game    | The preview is approximate. Actual rendering can vary depending on the game, fonts, and formatting behaviour. |
| A conversion displays warnings             | Review the warnings because some source settings may not have an equivalent in the destination format.        |

------------------------------------------------------------------------

## FAQ

<details>
<summary>
<strong>What is Modded AU?</strong>
</summary>
Modded AU is an independent website project for discovering custom Among
Us regions, accessing installation guides, exploring modding
information, and using personal tools.
</details>
<details>
<summary>
<strong>Does this project own every listed region?</strong>
</summary>
No. The website lists regions and provides configuration and
installation resources. The servers are operated by their respective
community members or groups.
</details>
<details>
<summary>
<strong>Can I use the Regions website on mobile?</strong>
</summary>
Yes. The website provides a mobile installation guide. Follow the
instructions on the [Regions
website](https://iam-steveee.github.io/moddedau/regions/).
</details>
<details>
<summary>
<strong>Where can I find the region configuration?</strong>
</summary>
The hosted configuration is available at
[`regioninfo.json`](https://iam-steveee.github.io/moddedau/regions/regioninfo.json).
</details>
<details>
<summary>
<strong>What if the automatic installer fails?</strong>
</summary>
Try the manual installation method and check the Troubleshooting
section. Make sure you selected the correct platform and configuration
location.
</details>
<details>
<summary>
<strong>Are all listed regions available?</strong>
</summary>
Not necessarily. Availability can change. Check the live [Regions
directory](https://iam-steveee.github.io/moddedau/regions/) for the
latest status.
</details>
<details>
<summary>
<strong>Does Steve’s Lobby Tag support multiple mods?</strong>
</summary>
Yes. It includes support for EHR, TONE/TOHE:E, TOHO, and Project Lotus,
with options depending on the selected format.
</details>
<details>
<summary>
<strong>Does the Lobby Tag converter upload my files?</strong>
</summary>
The bulk conversion workflow processes imported files locally in the
browser.
</details>
<details>
<summary>
<strong>Is Modded AU officially affiliated with Innersloth?</strong>
</summary>
No. Modded AU is an independent community project and is not affiliated
with, endorsed by, or sponsored by Innersloth LLC or Among Us.
</details>

------------------------------------------------------------------------

## Official Resources

- [Among Us Modding
  Information](https://github.com/Innersloth-LLC/AmongUsModdingInformation)
- [Among Us Mod Policy](https://www.innersloth.com/among-us-mod-policy/)

Consult these resources for official modding documentation and policy
information.

------------------------------------------------------------------------

## Credits & Disclaimer

Modded AU is an independent community project.

Custom regions listed on the website belong to or are operated by their
respective community members and groups. Modded AU does not claim
ownership of those servers.

Steve’s Lobby Tag is a personal modification of MAUL’s Lobby Tag
Generator. The original concept, design, and foundational implementation
are credited to the original project.

- **Original Lobby Tag Project:** [MAUL’s Lobby Tag
  Generator](https://moddedamong.us/tags.html)
- **Original Repository:**
  [Sarhadactyl/MAULweb](https://github.com/Sarhadactyl/MAULweb)

This project is not affiliated with, endorsed by, or sponsored by
Innersloth LLC or Among Us.

> This mod is not affiliated with Among Us or Innersloth LLC, and the
> content contained therein is not endorsed or otherwise sponsored by
> Innersloth LLC. Portions of the materials contained herein are
> property of Innersloth LLC. © Innersloth LLC.

------------------------------------------------------------------------

## Others

- **GitHub:** [iam-steveee](https://github.com/iam-steveee)
- **Discord:** [iam.\_.steve](https://discord.com/)

------------------------------------------------------------------------

<p align="center">
<img src="assets/steve-logo.png" alt="Steve Logo" width="55">
</p>
<p align="center">
<strong>Made by Steve</strong><br> <sub>An independent community project
for Among Us resources, custom regions, and tools.</sub>
</p>
