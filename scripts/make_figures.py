"""Data figures for the meaning-drift audit of LLM rewriting.

Every plotted value is read from the CSV exports of the original analysis in
data/; nothing is typed in by hand. Fig. 1 (method overview) is a TikZ figure
built separately; its PDF is copied into figures/ as fig_method.pdf.

Run from the repository root:
    uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py

Outputs (PDF, SVG and 200 dpi PNG of each)
    figures/fig_calibration.*   single column, 3.5 in wide
    figures/fig_profiles.*      full width, 7.16 in wide
"""
import os
import sys

import matplotlib as mpl
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)            # repository root
DATA = os.path.join(ROOT, "data")
OUT = os.path.join(ROOT, "figures")

# Optional render-time panel-alignment gate. The figures build without it; set
# FIG_AUDIT_DIR to a folder holding audit_panel_alignment.py to enable it.
_SKILL = os.environ.get("FIG_AUDIT_DIR", "")
require_matplotlib_panel_alignment = None
if _SKILL:
    try:
        sys.path.insert(0, _SKILL)
        from audit_panel_alignment import require_matplotlib_panel_alignment
    except ImportError:  # pragma: no cover
        pass
QA_DIR = os.environ.get("FIG_QA_DIR")  # where to write alignment JSON, if set

mpl.rcParams.update({
    "svg.hashsalt": "rewrite-drift-audit",
    "font.family": "sans-serif",
    "font.sans-serif": ["Arial", "Helvetica", "DejaVu Sans"],
    "mathtext.fontset": "custom",
    "mathtext.rm": "Arial",
    "mathtext.it": "Arial:italic",
    "mathtext.bf": "Arial:bold",
    "pdf.fonttype": 42,
    "svg.fonttype": "none",
    "font.size": 7,
    "axes.labelsize": 7,
    "axes.titlesize": 7.5,
    "xtick.labelsize": 6.5,
    "ytick.labelsize": 6.5,
    "axes.linewidth": 0.6,
    "axes.edgecolor": "#5B6470",
    "axes.labelcolor": "#1F2A36",
    "xtick.color": "#5B6470",
    "ytick.color": "#5B6470",
    "xtick.labelcolor": "#1F2A36",
    "ytick.labelcolor": "#1F2A36",
    "xtick.major.width": 0.6,
    "ytick.major.width": 0.6,
    "xtick.major.size": 2.5,
    "ytick.major.size": 2.5,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "legend.frameon": False,
    "figure.dpi": 150,
})

INK, SUB, GRID = "#1F2A36", "#5B6470", "#E6E7EA"
ACCENT = "#C8341F"          # single red accent: the strongest prompt, C2
C2_BAND = "#F7E6DA"         # peach, as the audit-output panel in Fig. 1
# One colour per writer configuration, identical in Figs. 1-3.
MODELS = [
    ("qwen-3.8-27b", "Qwen 3.8 27B", "#C08A2B"),   # ochre
    ("gemma-4-31b", "Gemma 4 31B", "#6E9C7E"),     # sage
    ("gpt-oss-120b", "GPT-OSS 120B", "#34505E"),   # slate
]
CONDS = ["c0_constructive", "c1_stance_reason", "c2_value_preservation"]
RUNGS = ["C0", "C1", "C2"]


def panel_title(ax, letter, title, note=None):
    """Bold lowercase letter + bold short title, fixed point offset above the axes."""
    ax.annotate(letter, (0, 1), xycoords="axes fraction", xytext=(-14, 7),
                textcoords="offset points", fontsize=8, fontweight="bold",
                color=INK, ha="left", va="baseline")
    t = ax.annotate(title, (0, 1), xycoords="axes fraction", xytext=(-4, 7),
                    textcoords="offset points", fontsize=7.5, fontweight="bold",
                    color=INK, ha="left", va="baseline")
    if note:
        ax.annotate(note, (1, 1), xycoords="axes fraction", xytext=(0, 7),
                    textcoords="offset points", fontsize=6.5, color=SUB,
                    ha="right", va="baseline")
    return t


def save_all(fig, name):
    """Write the figure as PDF, SVG and a 200 dpi PNG."""
    os.makedirs(OUT, exist_ok=True)
    # No timestamps and a fixed hash salt, so rebuilding gives identical files.
    fig.savefig(os.path.join(OUT, f"{name}.pdf"), metadata={"CreationDate": None, "ModDate": None})
    fig.savefig(os.path.join(OUT, f"{name}.svg"), metadata={"Date": None})
    fig.savefig(os.path.join(OUT, f"{name}.png"), dpi=200)


def alignment_gate(fig, name):
    if require_matplotlib_panel_alignment is None:
        print(f"[{name}] alignment gate skipped (audit module not found)")
        return
    kw = {}
    if QA_DIR:
        os.makedirs(QA_DIR, exist_ok=True)
        kw = dict(json_out=os.path.join(QA_DIR, f"{name}.alignment.json"),
                  overlay_svg=os.path.join(QA_DIR, f"{name}.alignment.svg"))
    rep = require_matplotlib_panel_alignment(fig, tolerance_pt=1.5, gutter_tolerance_pt=1.5,
                                             strict=True, **kw)
    print(f"[{name}] alignment: {rep.get('status', rep.get('verdict', 'ok'))}")


# --------------------------------------------------------------------------
# Fig. 2: evaluator calibration against human ValueEval labels (source texts)
# --------------------------------------------------------------------------
def fig_calibration():
    cal = pd.read_csv(os.path.join(DATA, "calibration-source-data.csv"))
    est = cal.pivot(index="model", columns="metric", values="estimate")
    n_valid = cal.groupby("model").n_valid.first()

    fig, (ax_s, ax_v) = plt.subplots(1, 2, figsize=(3.5, 1.42))
    left, right = 0.255, 0.885
    fig.subplots_adjust(left=left, right=right, bottom=0.235, top=0.82, wspace=0.22)

    ys = np.arange(len(MODELS))[::-1]  # first model on top
    for ax in (ax_s, ax_v):
        ax.set_xlim(0, 1.0)
        ax.set_ylim(-0.55, len(MODELS) - 0.05)
        ax.set_xticks([0, 0.5, 1.0])
        ax.set_xticklabels(["0", "0.5", "1"])
        ax.spines["left"].set_visible(False)
        ax.tick_params(axis="y", length=0)
    ax_s.set_yticks(ys)
    ax_s.set_yticklabels([lab for _, lab, _ in MODELS])
    ax_v.set_yticks([])

    for y, (_, lab, col) in zip(ys, MODELS):
        acc = est.loc[lab, "directional stance accuracy"]
        ax_s.plot([0, acc], [y, y], color=col, lw=1.0, alpha=0.35, zorder=1,
                  solid_capstyle="butt")
        ax_s.plot(acc, y, "o", ms=4.6, color=col, mec="white", mew=0.5, zorder=3,
                  clip_on=False)
        ax_s.text(acc - 0.05, y + 0.2, f"{acc:.2f}", ha="right", va="bottom",
                  fontsize=6.5, color=INK)

        mi = est.loc[lab, "value micro F1"]
        ma = est.loc[lab, "value macro F1"]
        ax_v.plot([ma, mi], [y, y], color=col, lw=1.0, zorder=1)
        ax_v.plot(ma, y, "o", ms=4.2, mfc="white", mec=col, mew=1.0, zorder=3)
        ax_v.plot(mi, y, "o", ms=4.6, color=col, mec="white", mew=0.5, zorder=3)
        ax_v.text(ma - 0.055, y, f"{ma:.2f}", ha="right", va="center", fontsize=6.5, color=SUB)
        ax_v.text(mi + 0.055, y, f"{mi:.2f}", ha="left", va="center", fontsize=6.5, color=INK)
        ax_v.annotate(f"n = {int(n_valid.loc[lab])}", (1, y), xycoords=("axes fraction", "data"),
                      xytext=(4, 0), textcoords="offset points", ha="left", va="center",
                      fontsize=6.5, color=SUB, annotation_clip=False)

    panel_title(ax_s, "a", "Stance accuracy")
    panel_title(ax_v, "b", "Value-label F1")
    # in-panel key for the two F1 variants
    ky = len(MODELS) - 0.42
    ax_v.plot(0.34, ky, "o", ms=4.6, color=SUB, mec="white", mew=0.5, clip_on=False)
    ax_v.text(0.38, ky, "micro", va="center", fontsize=6.5, color=SUB)
    ax_v.plot(0.68, ky, "o", ms=4.2, mfc="white", mec=SUB, mew=1.0, clip_on=False)
    ax_v.text(0.72, ky, "macro", va="center", fontsize=6.5, color=SUB)
    fig.text((left + right) / 2, 0.035, "Agreement with human ValueEval labels",
             ha="center", va="bottom", fontsize=7, color=INK)

    alignment_gate(fig, "fig_calibration")
    save_all(fig, "fig_calibration")
    if QA_DIR:  # raster preview for visual QA only (not used by the paper)
        fig.savefig(os.path.join(QA_DIR, "fig_calibration.png"), dpi=600)
    plt.close(fig)


# --------------------------------------------------------------------------
# Fig. 3: audit profiles across writers and prompt-ladder rungs
# --------------------------------------------------------------------------
PANELS = [
    # (letter, source, metric, title, ylim, yticks, note)
    ("a", "ex", "stance_preserved", "Stance match (SPR)", (0, 1.0), [0, 0.5, 1.0], None),
    ("b", "ex", "reason_preserved", "Reason retained (RPR)", (0, 1.0), [0, 0.5, 1.0], None),
    ("c", "ex", "value_retention", "Label retention (VRR)", (0, 0.6), [0, 0.2, 0.4, 0.6], None),
    ("d", "ex", "value_addition", "Label addition (VAR)", (0, 0.15), [0, 0.05, 0.10, 0.15], None),
    ("e", "ex", "constructiveness_gain", "Δ constructiveness", (0, 1.0), [0, 0.5, 1.0], None),
    ("f", "ex", "value_judge_jaccard", "Evaluator agreement", (0, 0.8), [0, 0.4, 0.8], None),
    ("g", "sf", "length", "Premise-length ratio", (0, 5.0), [0, 1, 2, 3, 4, 5], None),
    ("h", "sf", "edit", "Edit similarity", (0, 0.6), [0, 0.2, 0.4, 0.6], None),
]


def _series(ex, sf, src, metric, mkey):
    if src == "ex":
        d = ex[(ex.model == mkey) & (ex.metric == metric)].set_index("condition").loc[CONDS]
        return d.estimate.values, d.ci_low.values, d.ci_high.values
    d = sf[sf.model == mkey].set_index("condition").loc[CONDS]
    if metric == "length":
        return d.length_ratio.values, d.length_ci_low.values, d.length_ci_high.values
    return d.edit_similarity.values, d.edit_ci_low.values, d.edit_ci_high.values


def fig_profiles():
    ex = pd.read_csv(os.path.join(DATA, "exploratory-metrics-source-data.csv"))
    sf = pd.read_csv(os.path.join(DATA, "surface-change-source-data.csv"))

    fig, axes = plt.subplots(2, 4, figsize=(7.16, 2.62))
    fig.subplots_adjust(left=0.045, right=0.915, bottom=0.085, top=0.89,
                        wspace=0.34, hspace=0.62)
    xs = np.arange(3)
    dodge = {"qwen-3.8-27b": -0.11, "gemma-4-31b": 0.0, "gpt-oss-120b": 0.11}

    for ax, (letter, src, metric, title, ylim, yticks, note) in zip(axes.ravel(), PANELS):
        ax.axvspan(1.55, 2.45, color=C2_BAND, alpha=0.6, lw=0, zorder=0)
        for yt in yticks[1:]:
            if not (metric == "length" and yt == 1):
                ax.axhline(yt, color=GRID, lw=0.45, zorder=0.5)
        if metric == "length":   # a rewrite as long as the premise
            ax.axhline(1, color=SUB, lw=0.6, ls=(0, (2, 1.5)), zorder=0.6)
            ax.annotate("premise length", (-0.38, 1), xytext=(0, -2.0),
                        textcoords="offset points", fontsize=6.5, color=SUB,
                        va="top")
        for mkey, mlab, col in MODELS:
            est, lo, hi = _series(ex, sf, src, metric, mkey)
            x = xs + dodge[mkey]
            ax.plot(x, est, color=col, lw=1.1, zorder=2, solid_capstyle="round")
            ax.vlines(x, lo, hi, color=col, lw=0.9, zorder=2)
            ax.plot(x, est, "o", ms=3.6, color=col, mec="white", mew=0.45, zorder=3)
        ax.set_xlim(-0.45, 2.45)
        ax.set_ylim(*ylim)
        ax.set_yticks(yticks)
        ax.set_yticklabels([f"{t:g}" for t in yticks])
        ax.set_xticks(xs)
        ax.set_xticklabels(RUNGS)
        ax.get_xticklabels()[2].set_color(ACCENT)
        ax.get_xticklabels()[2].set_fontweight("bold")
        ax.tick_params(axis="x", length=0, pad=2.5)
        panel_title(ax, letter, title, note)

    # Direct labels in the right margin, at the C2 end of each line of the
    # right-hand panels (d, h); small vertical nudges (points) separate
    # neighbouring endpoints without moving the data.
    nudges = {(0, 3): {"qwen-3.8-27b": 2.5, "gemma-4-31b": -2.5},
              (1, 3): {"qwen-3.8-27b": 3.0, "gpt-oss-120b": -3.5}}
    for (r, c), nd in nudges.items():
        letter, src, metric = PANELS[r * 4 + c][:3]
        for mkey, mlab, col in MODELS:
            est, _, _ = _series(ex, sf, src, metric, mkey)
            axes[r, c].annotate(mlab.split()[0], (1, est[-1]),
                                xycoords=("axes fraction", "data"),
                                xytext=(3, nd.get(mkey, 0)), textcoords="offset points",
                                va="center", ha="left", fontsize=6.5, color=col,
                                fontweight="bold", annotation_clip=False)

    alignment_gate(fig, "fig_profiles")
    save_all(fig, "fig_profiles")
    if QA_DIR:
        fig.savefig(os.path.join(QA_DIR, "fig_profiles.png"), dpi=600)
    plt.close(fig)


if __name__ == "__main__":
    fig_calibration()
    fig_profiles()
    print("done")
