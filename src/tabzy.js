function Tabzy(selector, options = {}) {
    this.container = document.querySelector(selector);
    if (!this.container) {
        console.error(`Tabzy: No container found for selector "${selector}"`);
        return;
    }

    this.tabs = Array.from(this.container.querySelectorAll("li a"));
    if (!this.tabs.length) {
        console.error(`Tabzy: No tabs found inside the container`);
        return;
    }

    this.panels = this._getPanels();
    if (this.panels.length !== this.tabs.length) return;

    this.opt = Object.assign(
        {
            className: "tabzy--active",
            remember: false,
            onChange: null,
        },
        options
    );

    this._cleanRegex = /[^a-zA-Z0-9]/g;
    this.paramKey = selector.replace(this._cleanRegex, "");
    this._originalHTML = this.container.innerHTML;

    this._init();
}

Tabzy.prototype._getPanels = function () {
    return this.tabs
        .map((tab) => {
            const panel = document.querySelector(tab.getAttribute("href"));
            if (!panel) {
                console.error(`Tabzy: No panel found for selector "${tab.getAttribute("href")}"`);
            }
            return panel;
        })
        .filter(Boolean);
};

Tabzy.prototype._init = function () {
    const params = new URLSearchParams(location.search);
    const tabSelector = params.get(this.paramKey);

    const tab =
        (this.opt.remember &&
            tabSelector &&
            this.tabs.find((tab) => tab.getAttribute("href").replace(this._cleanRegex, "") === tabSelector)) ||
        this.tabs[0];

    this.currentTab = tab;
    this._activateTab(tab, false, false);

    this.tabs.forEach((tab) => {
        tab.onclick = (event) => {
            event.preventDefault();
            this._tryActivateTab(tab);
        };
    });
};

Tabzy.prototype._activateTab = function (tab, triggerOnchange = true, updateURL = this.opt.remember) {
    this.tabs.forEach((_tab) => _tab.closest("li").classList.remove(this.opt.className));

    tab.closest("li").classList.add(this.opt.className);

    this.panels.forEach((panel) => (panel.hidden = true));

    const panelActivate = document.querySelector(tab.getAttribute("href"));
    panelActivate.hidden = false;

    if (updateURL) {
        const params = new URLSearchParams(location.search);
        params.set(this.paramKey, tab.getAttribute("href").replace(this._cleanRegex, ""));

        history.replaceState(null, null, `?${params}`);
    }

    if (triggerOnchange && typeof this.opt.onChange === "function") {
        this.opt.onChange({ tab, panel: panelActivate });
    }
};

Tabzy.prototype._tryActivateTab = function (tab) {
    if (this.currentTab !== tab) {
        this.currentTab = tab;
        this._activateTab(tab);
    }
};

Tabzy.prototype.switch = function (input) {
    const tab =
        typeof input === "string"
            ? this.tabs.find((tab) => tab.getAttribute("href") === input)
            : this.tabs.includes(input)
            ? input
            : null;
    if (!tab) {
        console.error(`Tabzy: Invalid input '${input}'`);
        return;
    }
    this._tryActivateTab(tab);
};

Tabzy.prototype.destroy = function () {
    this.container.innerHTML = this._originalHTML;
    this.panels.forEach((panel) => (panel.hidden = false));
    this.container = null;
    this.tabs = null;
    this.panels = null;
    this.currentTab = null;
};
