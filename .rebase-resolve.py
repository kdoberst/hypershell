#!/usr/bin/env python3
"""Resolve recurring rebase conflicts during operational-dashboard rebase."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HISTOGRAM_DS = (
    "Control plane exports `gateway.provision.duration` (histogram, seconds) via OTLP; "
    "Prometheus conversion is `gateway_provision_duration_seconds`. The BFF does not query it yet."
)
HISTOGRAM_SPEC = (
    "Control plane `gateway.provision.duration` histogram (seconds); BFF query not implemented"
)


def resolve_reconcile() -> bool:
    path = ROOT / "skills/RECONCILE.md"
    content = path.read_text()
    if "<<<<<<< HEAD" not in content:
        return False

    def merge_block(match: re.Match[str]) -> str:
        head, incoming = match.group(1), match.group(2)

        def field(block: str, name: str) -> str:
            found = re.search(rf"\*\*{re.escape(name)}\*\*: (.+)", block)
            return found.group(1).strip() if found else ""

        def paren_items(last_analyzed: str) -> list[str]:
            if "(" not in last_analyzed:
                return []
            return [item.strip() for item in last_analyzed.split("(", 1)[1].rstrip(")").split(";") if item.strip()]

        head_items = paren_items(field(head, "Last analyzed"))
        incoming_items = paren_items(field(incoming, "Last analyzed"))
        skip_prefixes = (
            "last full-corpus analysis",
            "rebased e2e performance harness",
            "keycloak event-storm kc-es-w1 complete",
            "operational-dashboard op-w1 complete",
        )
        merged: list[str] = []
        seen: set[str] = set()

        def add_item(item: str) -> None:
            key = item.lower()
            if key not in seen:
                seen.add(key)
                merged.append(item)

        for item in head_items:
            add_item(item)
        for item in incoming_items:
            if any(item.lower().startswith(prefix) for prefix in skip_prefixes):
                continue
            if any(item.lower() in existing.lower() or existing.lower() in item.lower() for existing in merged):
                continue
            add_item(item)
        if not any("last full-corpus analysis" in item.lower() for item in merged):
            merged.append("last full-corpus analysis 2026-08-31")

        spec_corpus = field(incoming, "Spec corpus") or field(head, "Spec corpus")
        incoming_commit = field(incoming, "Codebase commit").lower()
        commit_bits = ["`b97a99d`", "CP-OBS-GPD-W1"]
        for token in (
            "cluster memory",
            "cluster cpu",
            "cluster pods",
            "cluster nodes",
            "gateway provision",
            "registered users",
            "operational-dashboard op-w1",
        ):
            if token in incoming_commit or any(token in item.lower() for item in incoming_items):
                commit_bits.append(token)
        commit_bits.append("complete")
        return (
            f"**Last analyzed**: 2026-09-03 ({'; '.join(merged)})\n"
            f"**Spec corpus**: {spec_corpus}\n"
            f"**Codebase commit**: {' + '.join(dict.fromkeys(commit_bits))}\n"
        )

    pattern = re.compile(r"<<<<<<< HEAD\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]+\n", re.S)
    new_content, count = pattern.subn(merge_block, content)
    if count:
        path.write_text(new_content)
        print(f"resolved RECONCILE.md ({count})")
        return True
    return False


def resolve_data_sources() -> bool:
    path = ROOT / "packages/operational-dashboard-ui/DATA_SOURCES.md"
    if not path.exists():
        return False
    content = path.read_text()
    if "<<<<<<< HEAD" not in content:
        return False

    def merge_block(match: re.Match[str]) -> str:
        head, incoming = match.group(1), match.group(2)
        lines: list[str] = []
        for block in (incoming, head):
            for line in block.strip().splitlines():
                if line.startswith("| `pods`") and "No pod count" in line:
                    continue
                if line.startswith("| `provision-time`"):
                    line = f"| `provision-time`                 | {HISTOGRAM_DS} |"
                if line not in lines:
                    lines.append(line)
        return "\n".join(lines) + "\n"

    pattern = re.compile(r"<<<<<<< HEAD\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]+\n", re.S)
    new_content, count = pattern.subn(merge_block, content)
    if count:
        path.write_text(new_content)
        print(f"resolved DATA_SOURCES.md ({count})")
        return True
    return False


def dedupe_metric_table(content: str) -> str:
    lines = content.splitlines()
    seen_metrics: set[str] = set()
    out: list[str] = []
    for line in lines:
        match = re.match(r"\| `([^`]+)` \|", line)
        if match and line.startswith("| `"):
            key = match.group(1)
            if key in seen_metrics:
                continue
            seen_metrics.add(key)
        out.append(line)
    return "\n".join(out) + ("\n" if content.endswith("\n") else "")


def resolve_operational_dashboard_spec() -> bool:
    path = ROOT / "specs/web-console/operational-dashboard.spec.md"
    if not path.exists():
        return False
    content = path.read_text()
    changed = False

    if "<<<<<<< HEAD" in content:

        def merge_block(match: re.Match[str]) -> str:
            head, incoming = match.group(1), match.group(2)
            rows: dict[str, tuple[str, str]] = {}
            for block in (head, incoming):
                for line in block.strip().splitlines():
                    row = re.match(r"\| `([^`]+)` \| ([^|]+) \| ([^|]+) \|", line)
                    if not row:
                        continue
                    key, connected, source = row.group(1), row.group(2).strip(), row.group(3).strip()
                    if key == "provision-time":
                        rows[key] = (connected, HISTOGRAM_SPEC)
                    elif key not in rows or (
                        connected.strip().lower() == "yes" and rows[key][0].strip().lower() != "yes"
                    ):
                        rows[key] = (connected, source)
            return "\n".join(f"| `{key}` | {value[0]} | {value[1]} |" for key, value in rows.items()) + "\n"

        pattern = re.compile(r"<<<<<<< HEAD\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]+\n", re.S)
        content, count = pattern.subn(merge_block, content)
        changed = count > 0

    deduped = dedupe_metric_table(content)
    if deduped != content:
        content = deduped
        changed = True

    if changed:
        path.write_text(content)
        print("resolved operational-dashboard.spec.md")
    return changed


if __name__ == "__main__":
    resolve_reconcile()
    resolve_data_sources()
    resolve_operational_dashboard_spec()
