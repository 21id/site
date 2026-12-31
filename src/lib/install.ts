/**
 * Ways to install the `21id` command. The first one is shown; add a way only after its owner has confirmed it.
 *
 * Confirmed, but they work only once the first CLI release and the tap are published. Add them to `installs` then
 * (macOS and Linux with glibc, arm64 and x64):
 *   Homebrew  brew install 21id/tap/id21
 *   curl      curl -fsSL https://github.com/21id/serverless/releases/latest/download/install.sh | sh
 * These binaries need neither Bun nor Node; only the source install below needs Bun (1.4.5 or newer).
 * So when adding them, change the "CLI needs Bun" sentence of 'dev.text' in every language.
 */
export type Install = { name: string; commands: string }

export const installs: [Install, ...Install[]] = [
  {
    name: 'Bun',
    commands: `git clone https://github.com/21id/serverless
cd serverless && bun install
(cd packages/cli && bun link) && cd ..`,
  },
]
