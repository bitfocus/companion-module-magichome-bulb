# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The state is read after each action, so the feedback and variables work without an update interval.

### Fixed

- The module keeps trying after the bulb has been unreachable.
- Changing the brightness after choosing a color could bring back an older color.
- A changed address was only used after restarting the connection.

## [1.0.1]

- Last release for Companion 2.
