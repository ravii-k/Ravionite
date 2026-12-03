(function () {
  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function setHTML(id, value) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = value;
  }

  function renderHeroTitle(lines) {
    return lines
      .map(function (line) {
        var content = line.gradient
          ? '<span class="gradient-text">' + line.text + "</span>"
          : line.text;
        return '<span class="hero-line"><span class="hero-line-inner">' + content + "</span></span>";
      })
      .join("");
  }

  function renderChips(chips) {
    return (chips || [])
      .map(function (chip) {
        return '<span class="chip">' + chip + "</span>";
      })
      .join("");
  }

  function renderSteps(steps) {
    var grid = document.getElementById("stepsGrid");
    if (!grid) return;

    grid.innerHTML = "";
    (steps || []).forEach(function (step, index) {
      var card = document.createElement("div");
      card.className = "sequence-card";
      card.setAttribute("data-reveal", "");
      card.innerHTML =
        '<div class="sequence-num">' + String(index + 1) + "</div>" +
        '<div class="sequence-title">' + step.title + "</div>" +
        '<div class="sequence-text">' + step.text + "</div>";
      grid.appendChild(card);
    });
  }

  function setStats(stats) {
    stats.forEach(function (stat, index) {
      setText("collectionStatLabel" + (index + 1), stat.label);
    });
  }

  function animateStats(stats) {
    window.setTimeout(function () {
      stats.forEach(function (stat, index) {
        NexusTheme.animateNumber(
          "collectionStat" + (index + 1),
          0,
          stat.value,
          stat.duration || 1400 + index * 200,
          stat.formatter || function (value) {
            return String(value).padStart(2, "0");
          }
        );
      });
    }, 1300);
  }

  function setWorkflow(workflow) {
    setText("workflowLabel", workflow.label);
    setText("workflowTitle", workflow.title);
    setText("workflowCopy", workflow.copy);
    setText("workflowBadge", workflow.badge);
    setText("workflowMainLine", workflow.mainLine);

    workflow.metrics.forEach(function (metric, index) {
      setText("workflowMetricValue" + (index + 1), metric.value);
      setText("workflowMetricLabel" + (index + 1), metric.label);
    });

    setText("workflowCopyBtn", workflow.copyButtonLabel);
  }

  function initCollectionPage() {
    var config = window.collectionConfig;
    if (!config) return;

    document.body.classList.add("collection-page");
    if (config.pageClass) {
      document.body.classList.add(config.pageClass);
    }

    document.title = config.metaTitle;
    setText("collectionMeta", config.navMeta);
    setText("collectionBadgeText", config.hero.badge);
    setHTML("collectionHeroTitle", renderHeroTitle(config.hero.lines));
    setText("collectionSubtitle", config.hero.subtitle);
    setText("collectionPrimaryCta", config.hero.primaryCtaLabel);
    setText("collectionQuickCopy", config.hero.quickCopyLabel);

    setStats(config.stats);
    setText("introLabel", config.intro.label);
    setText("introTitle", config.intro.title);
    setText("introCopy", config.intro.copy);
    setText("warningTitle", config.warning.title);
    setText("warningText", config.warning.text);
    setHTML("warningChips", renderChips(config.warning.chips));

    setText("promptLabel", config.promptSection.label);
    setText("promptTitle", config.promptSection.title);
    setText("promptCopy", config.promptSection.copy);

    renderSteps(config.steps);
    NexusTheme.renderPromptCards(config.prompts);
    setWorkflow(config.workflow);

    NexusTheme.bindPromptCopy("collectionQuickCopy", config.prompts[config.hero.quickCopyIndex].prompt);
    NexusTheme.bindPromptCopy("workflowCopyBtn", config.prompts[config.workflow.copyIndex].prompt);

    document.getElementById("ctaTitle").innerHTML = config.cta.title;
    setText("ctaSub", config.cta.subtitle);
    setText("ctaPrimary", config.cta.primaryLabel);

    NexusTheme.setupNav("navbar", true);
    NexusTheme.setupScrollProgress("scrollProgress");
    NexusTheme.setupHeroIntro();
    NexusTheme.createHeroScene({
      canvasId: "collection-hero-canvas",
      heroSelector: "#hero",
      widthRatio: config.heroWidthRatio || 0.56,
      sceneScale: config.sceneScale || 0.66,
      sceneX: typeof config.sceneX === "number" ? config.sceneX : 0.08,
      sceneY: typeof config.sceneY === "number" ? config.sceneY : 0,
      variant: config.sceneVariant || "workflow"
    });
    NexusTheme.setupReveal();
    animateStats(config.stats);

    NexusTheme.animateWorkflowProgress();
  }

  document.addEventListener("DOMContentLoaded", initCollectionPage);
})();
