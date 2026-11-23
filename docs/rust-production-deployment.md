# Rust platform deployment

The format-5 platform archive contains the Host, fixed Goose, Hub/Eval, compiled WebUI,
four system Plugins (`network`, `graph-tasks`, `feishu`, `wecom`), ordinary Git
and Anchor Dev Plugins (`git`, `anchor-steward`), network relay and fixed
uv/Rustup/pixi bootstrap tools.
The source retirement removes the Dreaming factory Graph and dedicated `dreaming`
evaluation package. The checked inventory retains the `input-discovery` advisory
resource and its independent quality package; these resources do not configure
models, grant targets or enable automatic improvement.

The user requested removal of the complex Dreaming-specific system from source,
including its Host application/API, startup installation, coordination/observers,
special frozen experiment execution, local context-branch adapters, self-meta
mechanisms and Web page. Dreaming-specific Facts/Eval/Hub meta and experiment
protocols that depend on the `kernel-dreaming` lifecycle are also removed, not
retained as current capabilities or follow-up work. There is no replacement system.
`Kernel::submit`, ordinary Graph/Runner/Goose, Artifact, Hub global analysis,
windows, safe-view formats/read-side processing and standalone ordinary/input-discovery
quality tools remain. The former Host/Eval safe-view export chain is removed;
retaining its input formats does not provide an export API.
Ordinary Goose sessions, context and compaction, Run metadata, recovery and
permission boundaries are unchanged. Historical `dreaming`/`experiment` metadata
remains readable, but those Runs cannot start or resume as ordinary tasks.
Historical handover facts retain read-only fences for unfinished replacements and
existing reply waiters. Old Dreaming system schedules remain fenced by their
creation receipts and must never fall through to ordinary admission. Current-source
automatic retention preserves those Runs and their dedicated Artifacts; none of
these source changes migrates or clears installed history.
See the [retirement notice](dreaming.md).

The recorded 11/20 local rollout for Host port 8077 adds the AgentNode completion
fix to the 11/19 format-5 baseline with receipt-first task-result reconciliation.
It preserves the data root, Web proxy, Bridge, and existing history. Eleven
waiting assistants return to their original Runs and six channels reauthenticate.
Parked invocations keep their earlier binary binding; no task is replayed or
resent. This is not a deployment of the integrated `master` candidate. See the
[acceptance ledger](pilot-development-plan.md#当前验收结论) for evidence and limits.

The earlier authorized [11/16 rollout](../experiments/child-graph-management-20261116/rollout-20261116/README.md)
adds creator-owned Graph deletion and the upstream shared-watcher/Run-detail fixes
to the frozen retirement release, not other parallel source work. The matching
Graph-task Skill is upgraded; Graphs, grants, model, schedules, subscriptions,
history and six channel bindings are preserved. All 11 waiting assistants resume
their original Runs. The Host's inotify descriptors fall from 116 to 1 without
raising kernel quotas; Bridge and Web proxy stay running. No real-model business
Graph or production deletion test is run. The earlier
user-authorized 11/15 switch stops the old Host but preserves its release files and all
retained data. No Graph, Plugin, grant, model, channel, schedule or subscription
was changed by that switch. The Dreaming API is gone. The subsequent authorized
11/16 maintenance（本机原件，未入库：`experiments/local-maintenance-20261116/README.md`） removes
seven disabled historical plans, including Dreaming's, while preserving all 14
enabled plans, grants and subscriptions. It finishes only the approved local
publish node of an existing weekly report, clears unused build caches and stops
orphan fixture processes; the production Host, Bridge and proxy are not restarted.
Archive/source-free checks, exact-Host native fixtures and local preservation
checks are recorded in the rollout evidence（本机原件，未入库：`experiments/dreaming-removal-20261115/rollout-20261115/README.md`）.
Earlier real-provider results remain historical evidence, not proof of gains.
Native package transactions and new real-provider business execution were not
run for this rollout; see the [acceptance ledger](pilot-development-plan.md#当前验收结论).

Anchor Dev keeps the stable ID `anchor-steward` and provides six on-demand development
Skills without an MCP server. Enable it in Pilot separately from the Git tools;
preinstallation does not grant network access or Graph delegation, activate
channels or configure credentials. The installed
`anchor-platform start` command derives release and private data paths from its
own location and clears inherited deployment and credential settings. Neither
installation nor startup loads `.env`, `anchor.env` or `model.env`.

Model services, Plugin credentials, Graphs, channels, schedules and Python/Rust
initialization use the existing Host-managed WebUI flows. Once the required
sandbox baseline is available, missing model settings or an unprepared
Python/Rust environment do not prevent opening the WebUI for first configuration;
Pilot directs the user to Settings when needed.
The source no longer installs a default Dreaming Graph or managed daily plan,
starts a Dreaming Hub handshake/coordinator/observer, or exposes its dedicated
cycle/policy/recovery API. Ordinary startup and the standalone analysis/quality
tools do not imply an automatic improvement loop. A source change alone never
updates a running installation; the local switch above has separate evidence.

The installer supports fresh roots only. The legacy Python deployment was
removed; no legacy inventory or migration tool is provided. This guide does not
establish an in-place upgrade or migration contract. Removing the platform Graph
inventory changes the platform format: format 4 and earlier inventories are no
longer admitted; standalone Graph packages still use format 1. Installation,
operator preflight and Host startup share the platform inventory validator.
Placing a new Host in an old format-4 release fails validation before HTTP binds.
Any later rollout requires a complete, consistently validated format-5 release,
not replacement of a single binary or a manual manifest edit. This compatibility
requirement does not authorize deployment. The old release with its old binaries
does not stop merely because the source changes.
Source-free archive/native-payload validation and actual
target-distro transactions, real Provider quality and production rollout are
separate acceptance levels; their current evidence is recorded in the
[acceptance ledger](pilot-development-plan.md).

Every Host `serve` checks Bubblewrap's isolated namespaces and a fresh `/proc`
mount in its private PID namespace before the Host creates mutable directories,
cleans startup state, imports bundled Plugins, recovers Runs or binds HTTP.
Failure reports the cause and exits nonzero; it does not bind the host's proc,
share host namespaces or change Docker or host security policies as a fallback.
Passing this check establishes only the namespace/private-proc baseline, not the
network helper path or every Sandbox capability.
Every complete release must carry the reviewed `anchor-sandbox-network`
executable beside `anchor-runner-host` and bind its digest in the validated inventory.
Outside that admitted platform closure, HTTP readiness and channel authentication
alone do not prove network-enabled MCP launches work. Any separately authorized
rollout must verify isolated egress and installed network MCP initialization from
the deployed path; the helper is not a workaround for platform-format compatibility.
Do not work around a missing helper by sharing host networking.
Source-build regression and ordinary Ubuntu Docker failure-path evidence are in
the startup verification record（本机原件，未入库：`.local/sandbox-startup-20261104/verification.md`）.

## Native packages

The current binary preview is scoped to Ubuntu 22.04/24.04 LTS amd64. The existing
x86_64 RPM and amd64 DEB builders wrap the same admitted format-5 platform,
not separate Runtimes. Rocky Linux 8 remains a packaging target, outside this
preview's delivery scope. Build on Rocky 8 to retain the glibc 2.28 compatibility
baseline:

```sh
scripts/build-native-package.sh --goose PINNED_ELF --output NEW.x86_64.rpm
scripts/build-native-package.sh --goose PINNED_ELF --output NEW_amd64.deb
```

The build machine also needs `rpmbuild` or `dpkg-deb` for the selected format;
the wrapper never installs packages or starts a Host. Review the package and
its trusted SHA256 before installation. On a fresh target:

```sh
# Rocky Linux
sudo dnf install ./anchor-VERSION-RELEASE.x86_64.rpm
# Ubuntu: use apt rather than dpkg -i so dependencies are resolved
sudo apt install ./anchor_VERSION-REVISION_amd64.deb

anchor status
anchor open
```

DNF/APT resolve the sandbox, Git, certificate, compiler/linker and service dependencies.
No source checkout, Rust toolchain or Node installation is required on the
target. Both packages create the non-login `anchor` service account, install a
root-owned read-only release, and enable/start `anchor.service` on a running
systemd system. On an inactive image, enable/start it after boot. A desktop
application entry opens the local WebUI; headless `anchor open` prints its URL.
Configure the first model service in WebUI Settings before talking to Pilot.

`anchor start`, `stop` and `restart` delegate to normal systemd authorization;
`anchor logs --follow` delegates to the journal. They do not add a supervisor or
grant extra host permissions. The native unit preserves the standard service's
account, control-group shutdown and filesystem restrictions. Its single changed
entrypoint is `/usr/bin/anchor serve`, which executes the existing fixed platform
launcher. This uses Rocky's standard executable SELinux label without changing
policy, labels, booleans or sandbox settings. Ubuntu also retains the host's
AppArmor and user-namespace policies; installing a DEB does not establish that
the target kernel permits the required Sandbox operations.

Only fresh installation is supported: existing Anchor home, account/group,
entrypoints, service units or overrides are refused before unpack. Upgrade and
reinstallation are also refused. Uninstall stops the service before erasing
release files and preserves the account and all private data under
`/var/lib/anchor/platform/data`; preserved data deliberately blocks another fresh
installation. Debian purge also preserves these facts; it is not a data-reset
operation. A failed post-install service start does not roll back account/data
creation (RPM may report only a scriptlet warning). Inspect the journal and
existing facts rather than deleting them or reinstalling over them. Debian
configuration retries validate the existing account and exact directory
ownership/modes before continuing; they do not take over another installation.
Graphs and third-party Plugin projects remain separate assets, not native
package payload or deployment configuration.

The previously generated preview passed real offline package transactions on
Rocky 8.10 and Ubuntu 22.04/24.04 containers, including state preservation and
configuration failure/retry boundaries. Both Ubuntu versions also started the
packaged Host and WebUI without a configured model. Raw payload review confirms
identical runtime/native integration file bytes in RPM and DEB. Those RPM/DEB
artifacts predate the mandatory namespace/private-proc startup check described
here; a source update does not update them, and the fresh-install-only restriction
still applies. These results are not acceptance of that check on the target
Docker environment, live systemd, target SELinux/AppArmor, real providers or
Pilot blind installation;
see the verification record（本机原件，未入库：`.local/native-install-20261104/evidence/native-verification.md`）.

The rebuilt Ubuntu DEB `0.1.0-0.20261104.2` includes the mandatory sandbox startup
check. Its Rust/WebUI/native build, closed payload review, focused regression
tests and packaged-Host startup-failure probe passed locally. This is a local
small-group preview build, not a published GitHub Release. Target Ubuntu
systemd/AppArmor, reboot/crash recovery, real-provider and Pilot end-to-end
acceptance were not run for this build; they do not block this preview. The
fresh-install-only restriction is unchanged; see the
preview build record（本机原件，未入库：`.local/ubuntu-preview-20261104/evidence/verification.md`）.

## Install a reviewed platform

Build with `scripts/build-platform-release.sh --goose PINNED_ELF --output NEW.tar.gz`.
The target needs Linux x86_64, Bubblewrap, slirp4netns, Git, shell, CA certificates,
a system linker for Rust development, and the libraries in the executable inventory.
Rust and Node are build-machine requirements. Verify the archive against the
trusted build report; the manifest is an inventory, not a signature.

For a private local installation:

```sh
scripts/install-platform.sh --archive /reviewed/platform.tar.gz \
  --sha256 TRUSTED_BUILD_REPORT_SHA256 --install-root /existing/parent/anchor
/existing/parent/anchor/release/anchor-runtime/bin/anchor-platform start
```

Open `http://127.0.0.1:8077`. Configure the default model in **Settings → Model
services**, then talk to Pilot. Model settings are private under
`data/state/managed/model-config.json`; language installations and other mutable
facts also remain below `data/`. The platform supplies fixed bootstrap tools;
the user authorizes downloads through the WebUI when preparing a language.
The listener is loopback-only; `start --listen 127.0.0.1:PORT` selects another
local port. Old environment files are ignored and left untouched.

## Run under systemd

Rocky and Ubuntu installations should use the native packages above. The following manual
archive flow does not establish SELinux labeling for its direct launcher path;
do not disable SELinux to make that example run.

The standard unit uses the same installed launcher and requires no environment
file. Prepare a fresh installation and give the service user its mutable data:

```sh
sudo useradd --system --home-dir /var/lib/anchor --shell /usr/sbin/nologin anchor
sudo install -d -o root -g root -m 0755 /var/lib/anchor
sudo scripts/install-platform.sh --archive /reviewed/platform.tar.gz \
  --sha256 TRUSTED_BUILD_REPORT_SHA256 --install-root /var/lib/anchor/platform
sudo chown anchor:anchor /var/lib/anchor/platform
sudo chown -R anchor:anchor /var/lib/anchor/platform/data
sudo install -o root -g root -m 0644 deploy/systemd/anchor.service /etc/systemd/system/anchor.service
sudo systemctl daemon-reload
sudo systemctl enable --now anchor.service
sudo systemctl status anchor.service
```

The unit protects the root-owned release and allows writes under the private
`data/` directory. It uses control-group shutdown so Host-managed children stop
with the Host. A custom local port can be set in an operator-owned systemd
drop-in by replacing `ExecStart` with the same launcher plus `start --listen`.
This does not change model or Plugin configuration.

An optional operator preflight reuses the launcher's exact command configuration.
It checks the fixed format-5 runtime inventory, selected executables, private
mutable roots, available system tools and writer lease. It does not start the
service, call a model or inspect credential values. Run it while the Host is
stopped; an active writer is a failure:

```sh
cargo build --manifest-path rust/Cargo.toml --release -p anchor-devtools --locked
sudo install -d -o root -g root -m 0755 /opt/anchor/bin
sudo install -o root -g root -m 0755 rust/target/release/anchor-devtools /opt/anchor/bin/anchor-devtools
sudo -u anchor /opt/anchor/bin/anchor-devtools preflight \
  --launcher /var/lib/anchor/platform/release/anchor-runtime/bin/anchor-platform
```

Preflight is optional and is not an `ExecStartPre` hook. The Host performs its
own required startup and writer-lock checks. Do not configure two Hosts to write
one state root. The flagless preflight remains available for explicit operator
process settings used by standalone Graph deployments; it requires no env file.

## Operator process settings

These settings belong to explicitly configured source/standalone Host processes.
The installed platform launcher supplies its own reviewed paths and controls,
and does not inherit arbitrary deployment or credential settings. This table is
not an environment-file template for the native service. Source startup and its
Goose build/cache are documented in the [development guide](development.md).

| Setting | Ownership and behavior |
| --- | --- |
| `ANCHOR_RUNNER_BUNDLE_ROOT`, `ANCHOR_RUNNER_GRAPH_NAME` | Optional deployment-managed entry bundle and Graph identity; HTTP cannot rewrite that Graph. Do not set them for ordinary editable business Graphs. |
| `ANCHOR_RUNNER_CATALOG_ROOT` | Editable Graph catalog. |
| `ANCHOR_RUNNER_STATE_ROOT` | Kernel Run facts, Sessions/Turns, schedules, channels and writer lock. |
| `ANCHOR_RUNNER_WORKSPACE_ROOT` | Node workspaces, inputs, Artifacts and native sessions. |
| `ANCHOR_RUNNER_LIBRARY_ROOT` | Canonical installed Plugin/tool Library; falls back to the catalog root, never to a guessed directory beside the bundle. Without a configured Library or catalog root, Plugin operations fail explicitly. |
| `ANCHOR_RUNNER_WEB_ROOT` | Compiled WebUI, such as `apps/web/dist`. |
| `ANCHOR_RUNNER_LISTEN` | Loopback only, default `127.0.0.1:8077`; remote access is described below. |
| `ANCHOR_RUNNER_ALLOWED_COMMANDS` | Explicitly authorized commands, such as `sh,git`; a model-supplied path does not grant access. |
| `ANCHOR_CODEX_BRIDGE_MANAGER_GRAPHS` | Optional JSON array of explicitly granted resident Manager Graph IDs. Allows status/start only for the existing current-user `anchor-codex-bridge.service`, with frozen Codex/network authority and the fixed loopback endpoint; no arbitrary service control or task replay. Unset means no grant. See [Codex Manager](codex-project-manager.md#manager-的受限拉起授权). |
| `ANCHOR_PROJECT_WORKSPACES` | Optional JSON object keyed by resident Graph ID, with explicit `owner`, canonical absolute `path`, and relative directory `exclude` list. Grants `project_read/edit/run` independently of Codex, retaining the Manager notes workspace and existing sandbox/command/network limits. Host state/Library inside a project must be excluded. Pair with a Bridge build participating in the same project lease before enabling concurrent direct/delegated writes. Unset grants nothing; see [direct project contract](codex-project-manager.md#manager-的本地项目直连). |
| `ANCHOR_DEPENDENCIES_PYTHON`, `ANCHOR_PILOT_PYTHON_ENABLED` | Existing Python interpreter and optional Pilot authorization for a development deployment; full-platform users initialize through the WebUI. |
| `ANCHOR_DEPENDENCIES_UV`, `ANCHOR_DEPENDENCIES_UV_SHA256`, `ANCHOR_DEPENDENCIES_SOURCES` | Register a fixed dependency tool, digest and allowed sources together. The full platform supplies these through its release inventory. |
| `ANCHOR_MODEL_CONTEXT_WINDOW` | Optional positive context limit, passed to Goose as `GOOSE_CONTEXT_LIMIT` instead of model-name inference, which may be unreliable for aliases. |
| `ANCHOR_NODE_TOOL_DISCLOSURE`, `ANCHOR_NODE_ALWAYS_VISIBLE` | Force disclosure (`1`), disable it (`0`), or retain the automatic default; the second setting is a JSON array narrowing the always-visible set. See [Plugin disclosure](plugins.md#发现与读取). |
| `ANCHOR_PLUGIN_EXTERNAL_CONFIGURATION` | Explicitly deployment-managed Plugin fields; see [connection configuration](plugins.md#连接配置与凭据). |
| `ANCHOR_RETENTION_DAYS`, `ANCHOR_RETENTION_MAX_GB` | Defaults 30 days / 20 GB; `0` or `off` disables the respective limit. Startup and hourly reclamation use the existing protected deletion path. Retention skips historical `dreaming`/`experiment` Runs and protects their Artifacts plus dedicated `dreaming-*` node deliveries; the local rollout preserves these facts without cleanup or migration. See [retention](design-cards/003-data-retention.md#8-批准与实现2026-10-23). |

Keep mutable roots outside the release and separate by responsibility. Before
listening, the Host validates resources, writable roots and the deployment-writer
lease; only one Host may write a state root. External tool environments and local
inputs require explicit registration/authorization. Existing interpreters do not
imply that all dependency tools are available; the WebUI reports missing tools
and keeps deployment-managed versions read-only.

Goose uses its own network namespace by default when `anchor-net-relay` is beside
the configured Goose binary, or at the absolute `ANCHOR_GOOSE_RELAY_BINARY` path.
The reviewed platform supplies the relay in `bin/`. The relay connects through a
UNIX socket to the Host bridge/model proxy; provider credentials stay on the Host.
Setting `ANCHOR_GOOSE_LOCAL_NETWORK=0`, or omitting the relay, selects shared host
networking and requires explicit `ANCHOR_GOOSE_ALLOW_SHARED_NETWORK=1`. This is
not loopback-only isolation and does not authorize business tools or bypass the
mandatory namespace/private-proc startup check. Preflight checks that the relay
exists when isolated mode is selected; do not weaken isolation to fix Docker.

Model calls use the Host proxy by default; Goose receives a bridge address and
one-time token, not the provider endpoint/key. `ANCHOR_MODEL_DIRECT=1` is an
explicit temporary rollback for proxy diagnosis: it puts the endpoint and
credentials back in the Sandbox process. Model settings and credentials still
belong to Host-managed storage, never to a Graph/Plugin archive or repository.

## Channels and remote access

Install and configure the channel Plugin in the WebUI, then bind and enable its
message trigger for a saved Graph. The Host owns the gateway process, its private
control state and credential injection. Manage Sessions in the Run view. No
separate gateway systemd unit or environment template is required. Existing
separately managed gateways must be stopped before enabling the Host-owned path;
this guide does not switch a running legacy deployment automatically.

Anchor has no login: the Host refuses to start on a non-loopback listener, and a
leftover `ANCHOR_API_KEYS` is reported instead of being read. For remote access,
tunnel to the loopback listener or put an authenticated proxy in front of it and
apply the deployment's authentication and network boundary there. For Responses
streaming, disable proxy buffering and permit long-lived SSE connections.

## Health, failures and existing data

`GET /health` returns `{"status":"ok"}`. `GET /ready` must return HTTP 200 and
`{"status":"ready"}`; a missing or invalid selected Graph returns HTTP 503.
These checks do not call a model or establish external service availability.
Inspect `journalctl -u anchor.service` for Host and gateway failures.

Model endpoints, protocols, names and API keys come from Host-managed storage;
`ANCHOR_MODEL_URL/API_KEY/NAME/WIRE_API/ALIASES` are not configuration or fallback
sources. Existing managed configuration can prefill default address/protocol/Flash
before its first save, leaving Pro empty; saving at the original address can retain
the existing key. After saving, missing fields or keys fail explicitly instead of
falling back to the old service. Historical provider credentials for unfinished
tasks can be updated or cleared in the WebUI's collapsed credential section.
Old `.env` and `config/model.env` files are neither imported nor overwritten or
deleted; verify and save the current service in the WebUI. New installations do
not accept `--model-config`.

Keep existing installations, state and workspace roots intact. Do not replace an
existing installation with the fresh installer, copy an older release over live
state, bypass runtime pins, weaken sandbox controls or relax the writer lock.
Before an upgrade, stop the writer and make a consistent backup of the mutable
roots. Inspect saved Run status and external effects before
resuming; deployment rollback does not make external actions exactly-once.

Offline fixtures establish only their tested startup, inventory, configuration
and recovery behavior. They do not establish a production migration, public
WeCom delivery or real-provider business acceptance.
