# Managed hosting prices — 2 GB RAM / 2 vCPU / 20 GB persistent disk

**All pages accessed: 16 September 2026 (Asia/Jakarta).** Currency as printed (all USD).
Target workload: always-running Node.js process, in-memory login sessions, persistent 20 GB disk, must never run 2 instances, needs an idle period of ~5 months with data kept.

## Ringkasan tabel

| Provider | Plan | Specs (RAM / vCPU / disk) | Price as printed | Volume price /GB/month | Singapore / Jakarta? | Volume survives stop? |
|---|---|---|---|---|---|---|
| Fly.io | `shared-cpu-1x` (region `sin`) | 2 GB / 1 shared CPU / no bundled disk | US$10.70/month (US$0.0149/hr; US$0.00000413/s) | US$0.15/GB/month (min/default volume size 1 GB) | Singapore (`sin`) yes; no Jakarta | **Yes** — persists and **still billed** when the Machine is stopped |
| Fly.io | `shared-cpu-2x` (region `sin`) | 2 GB / 2 shared CPU / none | US$11.39/month (US$0.0158/hr) | US$0.15/GB/month | as above | as above |
| Fly.io | `shared-cpu-2x` (region `sin`), 4 GB — reference point from your 12 Sep notes | 4 GB / 2 shared CPU | US$21.40/month (US$0.0297/hr) | US$0.15/GB/month | as above | as above |
| Northflank | `nf-compute-100-2` | 2 048 MB / 1 dedicated vCPU / no bundled disk | US$24.00/month (US$0.0333/hr) | US$0.15/GB/month (SSD; printed "HDD storage available for $0.15 / GB / month"); **minimum volume size: tidak bisa dipastikan** | Managed cloud lists `asia-southeast` / `asia-east` but the page does **not name the city** → tidak bisa dipastikan. BYOC to AWS ap-southeast-1 (Singapore) and ap-southeast-3 (Jakarta) is documented | "persist data across restarts" is printed; billing while stopped/scaled-to-zero: **tidak bisa dipastikan** |
| Railway | Hobby (usage-based) | You set RAM/vCPU per service | Memory US$0.00000386/GB/sec; CPU US$0.00000772/vCPU/sec; Hobby subscription US$5/month incl. US$5 usage; Pro US$20/month incl. US$20 usage | Volumes US$0.00000006/GB/sec; default volume size: Free/Trial 0.5 GB, Hobby 5 GB, Pro 50 GB — resizable on Hobby and Pro, Pro up to 1 TB | **tidak bisa dipastikan** (regions shown as a picture only; page says "Americas, Europe, and Asia-Pacific") | **tidak bisa dipastikan** (not printed) |
| Render | `1c-2g` web service | 2 GB / 1 CPU | US$25/month | US$0.25/GB/month; **minimum disk size: tidak bisa dipastikan** | Singapore yes (Oregon/Ohio/Virginia/Frankfurt/Singapore) | **tidak bisa dipastikan** (no official statement found for suspended services) |
| Zeabur | Dev / Pro subscription + resource-based usage | You set CPU/memory limits per service | Dev US$5/month, Pro US$19/month, Team US$79/month; **per-unit CPU & memory rates: tidak bisa dipastikan** (rates are not printed in the pricing page HTML that was retrievable) | Volumes exist; **per-GB price: tidak bisa dipastikan** | **tidak bisa dipastikan** | **Yes** — "Data in volumes is retained" while suspended; no compute charges |
| Koyeb | `eco-medium` | 2 GB / 1 vCPU / 16 GB local SSD | US$10.71/month (US$0.0144/hr) | Volumes are limited to **1–10 GB** → a 20 GB volume is **not possible**; per-GB price: tidak bisa dipastikan | Eco instances available in Singapore yes (also Washington D.C., Frankfurt); **volumes only in `was` and `fra`** | Paused services are not charged; volume persistence while paused: tidak bisa dipastikan |
| Koyeb | `medium` | 2 GB / 2 vCPU / 20 GB local SSD | US$21.43/month (US$0.0288/hr) | as above (1–10 GB volumes, was/fra only) | as above | as above |

Railway / Northflank / Fly.io per-unit rates are printed as rates only, so any monthly figure is your own multiplication — no monthly number is printed for those.

## Per-provider notes (points 4–6)

**Fly.io**
- **Volume on stop/scale-down:** printed on the pricing page — "You'll be charged for volumes that you create, whether they are attached to a Machine or not, including when an attached Machine is stopped." A stopped Machine is charged only for rootfs ($0.15 per GB of rootfs per 30 days). This is the only one of the six with an explicit, printed answer for both persistence and billing during idle.
- **Container vs serverless:** container/VM based. The page prices "a running Fly Machine VM"; stopped Machines are a separate, cheaper line item, i.e. you decide whether it runs.
- **Pin to exactly one:** volumes are local NVMe slices on one server and appear in `fly volumes list` with a single `ATTACHED VM`; the docs manage Machine count explicitly with `fly scale count` / `fly machine clone`. No autoscaler has to be enabled.
- Also new and relevant: volume **snapshot** storage is charged from 1 Jan 2026 at US$0.08/GB/month (first 10 GB each month free); automatic daily snapshots with 5-day retention are **enabled by default** on new volumes (can be adjusted or disabled). This is a charge that did not exist when prices were gathered on 12 September 2026's earlier era of notes.

**Northflank**
- **Volume on stop:** "Volumes can be added to your deployment services to persist data across restarts" is printed; whether a volume keeps billing (and data) while a service is stopped / not running is **not stated** → tidak bisa dipastikan.
- **Container vs serverless:** container based (services, jobs, deployments run as long-running containers); the Sandbox tier advertises "Always-on-compute – no sleeping".
- **Pin to exactly one:** explicit — persistent volumes "limit your service to 1 instance" (production docs) and the default Single Read/Write volume mode means "Services are limited to 1 instance", cannot scale horizontally, cannot enable HA.
- **Smaller CPU tier with 2 GB:** the smallest predefined 2 GB plan is `nf-compute-100-2` (1 dedicated vCPU, 2 GB, US$24/month). There is **no** preset with fewer than 1 vCPU at 2 GB; custom plans exist and the printed unit rates are vCPU US$0.01667/vCPU/hour and memory US$0.00833/GB/hour. A smaller vCPU option (0.5 shared, 2 GB) is therefore **tidak bisa dipastikan** as a preset.

**Railway**
- **Volume on stop:** **tidak bisa dipastikan** — not printed on the pricing page or the volumes reference.
- **Container vs serverless:** container based (long-running services; RAM is billed per second while held, CPU per active use, per "Only pay for active CPU and memory").
- **Pin to exactly one:** effectively forced if a volume is used — printed caveat "Replicas cannot be used with volumes", and "we prevent multiple deployments from being active and mounted to the same service".
- **20 GB volume:** volumes default to 5 GB on Hobby and are resizable on Hobby; the marketing page separately prints "Up to 5 GB storage" for the tier that includes $5 of usage and "Up to 1 TB storage" for the tier with $20 of usage — check which applies before relying on 20 GB on Hobby.

**Render**
- **Volume on stop:** **tidak bisa dipastikan**. The disk docs (`render.com/docs/disks`) and the pricing FAQ do not state whether a disk on a suspended service keeps its data and keeps billing; the `/docs/suspend-a-service` and `/docs/billing` pages returned no readable text (client-rendered).
- **Container vs serverless:** container/process based — a paid `1c-2g` web service runs your process; the pricing FAQ says only Cron Jobs and Workflows are the types that "spin up and shut down automatically".
- **Pin to exactly one:** printed and forced — "You can't scale a service to multiple instances if it has a disk attached" and "Services with an attached persistent disk *cannot* scale to multiple instances."
- Adding a disk also removes zero-downtime deploys (each deploy stops the old instance first) and a disk can only be attached to one service.

**Zeabur**
- **Volume on stop:** printed and favourable — suspending a service means "The service container is shut down and no longer runs", "No compute charges are incurred for the service", "All configuration is preserved, including environment variables, domain bindings, and volume mounts", and "Data in volumes is retained". Deleting the volume is what stops volume billing.
- **Container vs serverless:** container/process based (services = containers; suspend stops the container). The Free plan auto-sleeps on inactivity; that limitation is listed for Free only.
- **Pin to exactly one:** **tidak bisa dipastikan** — not stated on the pages retrieved.
- **Gaps:** per-unit CPU/memory rates, per-GB volume price, minimum volume size, and the region list (Singapore/Jakarta) could not be read from an official page — the region and resource prices are rendered client-side and the docs defer to zeabur.com/pricing, which returned only the subscription-plan comparison.

**Koyeb**
- **Volume on stop:** paused services are not charged ("you will only be charged for unpaused Services"), but volume persistence/billing while paused is **tidak bisa dipastikan**.
- **Container vs serverless:** container based (microVM-backed Instances running your container). Scale-to-zero is optional; manual scaling exists to pin a count.
- **Pin to exactly one:** possible — "Manual scaling lets you explicitly control the number of Instances running for a Service", and volumes "currently only work with Services with a scale of one".
- **20 GB persistent disk is impossible on Koyeb:** "volumes must be between 1 and 10 Gigabytes in size", volumes are **only** in Washington D.C. (`was`) and Frankfurt (`fra`), they cannot attach to `eco-*` or `free` Instances, and volumes are in public preview ("only suitable for testing"). The 20 GB SSD shown for `medium` is the Instance's local disk, and local storage is documented as ephemeral (re-attachment across deployments is what volumes are for).

## Smaller CPU tier with 2 GB RAM (explicitly checked)

| Provider | Cheapest 2 GB option found on an official page |
|---|---|
| Fly.io | `shared-cpu-1x` + 2 GB = US$10.70/month (Singapore). This is the 1-vCPU-with-2GB fit you suspected. |
| Koyeb | `eco-medium` = 1 vCPU / 2 GB = US$10.71/month (Singapore available; but cannot attach volumes and 20 GB volume impossible) |
| Northflank | `nf-compute-100-2` = 1 dedicated vCPU / 2 GB = US$24.00/month (no sub-1-vCPU 2 GB preset printed) |
| Railway | No fixed tiers: 2 GB at an arbitrary vCPU count is priced per second (memory US$0.00000386/GB/sec) |
| Render | No tier below 1 CPU at 2 GB: `1c-2g` US$25/month; 0.5c plan (`0.5c-512mb`) is only 512 MB |
| Zeabur | Resource limits are user-set; per-unit rates tidak bisa dipastikan |
| Fly.io 2 vCPU alternative | `shared-cpu-2x` + 2 GB = US$11.39/month (cheaper than any other provider's 2 vCPU + 2 GB) |

## Changed vs. the 12 September 2026 figures in your project docs

- Fly.io `shared-cpu-2x`, 4 GB, region `sin` = **US$21.40/month** — identical to your note. **Not changed.**
- Fly.io volume = **US$0.15/GB/month** — identical to your note. **Not changed.**
- **New**: Fly.io volume snapshot storage is billed at US$0.08/GB/month (first 10 GB/month free), pro-rated hourly, in effect since 1 January 2026, with automatic daily snapshots (5-day retention) ON by default for new volumes — a recurring charge that would apply on top of the US$0.15/GB/month for a 20 GB volume unless snapshots are disabled.
- No other provider's price could be compared against your notes, because your notes only contain Fly.io figures.

## Sumber (all accessed 16 September 2026)

| # | URL | Figures taken from it |
|---|---|---|
| 1 | https://fly.io/docs/about/pricing/?region=sin | Singapore compute table (shared-cpu-1x 2 GB US$10.70; shared-cpu-2x 2 GB US$11.39; shared-cpu-2x 4 GB US$21.40), stopped-Machine rootfs US$0.15/GB/30 days, volumes US$0.15/GB/month + "still billed when attached Machine is stopped", snapshots US$0.08/GB/month, egress rates |
| 2 | https://fly.io/docs/about/pricing/ | Region list (incl. `sin`), same volume/stopped-machine statements |
| 3 | https://fly.io/docs/volumes/ | Volume = local NVMe slice on one server; volume references |
| 4 | https://fly.io/docs/volumes/volume-manage/ | One attached VM per volume in `fly volumes list`; extend-only; `fly scale count`; volumes cannot be destroyed while attached |
| 5 | https://fly.io/docs/flyctl/volumes-create/ | `-s, --size int … (default 1)` → 1 GB default/minimum volume size, size is settable |
| 6 | https://northflank.com/pricing | CPU US$0.01667/vCPU/hour; memory US$0.00833/GB/hour; disk US$0.15/GB/month; plans incl. `nf-compute-100-2` 1 vCPU/2048 MB US$24.00/month; egress US$0.06/GB; region tabs "US West … Asia East" |
| 7 | https://northflank.com/docs/v1/application/databases-and-persistence/add-a-volume | "persist data across restarts"; Single Read/Write mode → "Services are limited to 1 instance", cannot scale horizontally; volume storage cannot be scaled down |
| 8 | https://northflank.com/docs/v1/application/production-workloads/persistent-storage-in-production | "Persistent volumes … limit your service to 1 instance" |
| 9 | https://northflank.com/docs/v1/application/billing/pricing-on-northflank | "running services and volumes will be prorated to the second of usage" |
| 10 | https://northflank.com/cloud/northflank/regions | Managed-cloud region codes: asia-east, asia-southeast, asia-south-delhi (no city names) |
| 11 | https://northflank.com/cloud/northflank/regions/asia-southeast | "Asia - Southeast (asia-southeast)" region page; plans available there |
| 12 | https://northflank.com/cloud/aws/regions/ap-southeast-1 and https://northflank.com/cloud/aws/regions/ap-southeast-3 | AWS Singapore / Jakarta regions usable via BYOC |
| 13 | https://railway.com/pricing | Memory US$0.00000386/GB/sec; CPU US$0.00000772/vCPU/sec; volumes US$0.00000006/GB/sec; egress US$0.05/GB; $5 / $20 included usage; tier storage limits 0.5 GB / 5 GB / 1 TB |
| 14 | https://docs.railway.com/pricing/plans | Hobby US$5/month incl. $5 usage; Pro includes $20 usage; sandbox/VM rates US$50 per GB-month and US$50 per vCPU-month |
| 15 | https://docs.railway.com/volumes/reference | Default volume sizes Free/Trial 0.5 GB, Hobby 5 GB, Pro 50 GB, Pro up to 1 TB; "Replicas cannot be used with volumes"; volume pricing per GB/minute; metadata ~2–3% |
| 16 | https://docs.railway.com/deployments/regions | Regions exist in Asia-Pacific; the actual region list is only an image → tidak bisa dipastikan |
| 17 | https://render.com/pricing | Compute `1c-2g` US$25/month (2 GB / 1 CPU) and full compute table; "SSDs for $0.25/GB per month"; billing prorated per second; only Cron Jobs/Workflows "spin up and shut down automatically" |
| 18 | https://render.com/docs/disks | Persistent disk only on paid web/private services/workers; "You can't scale a service to multiple instances if it has a disk attached"; 24-hour snapshots; ephemeral filesystem by default |
| 19 | https://render.com/docs/scaling | "Services with an attached persistent disk *cannot* scale to multiple instances" |
| 20 | https://render.com/docs/regions | Deploy regions: Oregon, Ohio, Virginia, Frankfurt, **Singapore** |
| 21 | https://zeabur.com/pricing | Dev US$5/month, Pro US$19/month (~"Recommended"), Team US$79/month + $24/seat; resource/region prices are client-rendered and were not readable |
| 22 | https://zeabur.com/docs/en-US/pricing | Plan list (Free $0, Dev $5, Pro $19, Team $79, Enterprise) |
| 23 | https://zeabur.com/docs/en-US/operations/deployment/suspend-service | Suspend → container stops, "No compute charges", config preserved, "Data in volumes is retained" |
| 24 | https://zeabur.com/docs/en-US/operations/data/volumes | Volumes persist data across restarts; volumes disable zero-downtime restarts; deleting the volume stops its billing; per-GB price → refers to the pricing page, which did not print it |
| 25 | https://zeabur.com/docs/en-US/operations/resources/scaling | Resources are user-set per service and "directly affect billing"; suspend recommended for inactivity |
| 26 | https://zeabur.com/docs/en-US/operations/resources/service-usage | Usage charts; "Disk Usage: coming soon" |
| 27 | https://www.koyeb.com/pricing | Pro US$29/month (+$10 compute), Scale US$299/month (+$100 compute); GPU instance rates |
| 28 | https://www.koyeb.com/docs/reference/instances | `eco-medium` 1 vCPU/2 GB/16 GB SSD = US$10.71/month (Eco available in Washington D.C., Frankfurt, **Singapore**); `medium` 2 vCPU/2 GB/20 GB SSD = US$21.43/month; free instance 512 MB/0.1 vCPU |
| 29 | https://www.koyeb.com/docs/reference/volumes | Volumes 1–10 GB only; only in `was` and `fra`; only with scale of one; cannot attach to `eco-*`/`free`; public preview, "only suitable for testing" |
| 30 | https://www.koyeb.com/docs/reference/scaling | Manual scaling = explicit control of Instance count |
| 31 | https://www.koyeb.com/docs/faqs/pricing | "you will only be charged for unpaused Services"; pay-per-use formula; instance price table terms |
| 32 | https://www.koyeb.com/docs/reference/snapshots | Volume snapshots are point-in-time copies (public preview) |

## Not verifiable from official pages (flagged)

- Northflank: minimum volume size; city of the `asia-southeast` managed-cloud region; whether a volume keeps billing/data while its service is stopped.
- Railway: whether a volume keeps billing/data while the service is stopped; Singapore/Jakarta presence; the Hobby-vs-Pro mapping of the printed 5 GB / 1 TB storage caps.
- Render: minimum disk size; behaviour of a disk on a suspended service (both docs pages tested rendered no text).
- Zeabur: per-unit CPU and memory rates, per-GB volume price, minimum volume size, region list, and whether instance count can be pinned to one.
- Koyeb: volume price per GB per month; volume state while a service is paused.
