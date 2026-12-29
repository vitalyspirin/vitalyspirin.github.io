// Author: Vitaly Spirin

"use strict";

import BaseObject from "./BaseObject.mjs";
import PageBuilderForStats from "./page-builders/PageBuilderForStats.mjs";


export default class Storage extends BaseObject {
    static CONFIG_KEY = 'CONFIG';
    static STATS_KEY = 'STATS';

    static isEventListenersEnabled = false;

    static enableEventListeners() {
        if (this.isEventListenersEnabled) return;

        this.isEventListenersEnabled = true;

        window.addEventListener("storage", () => {
            PageBuilderForStats.buildPage(); // inside it will call showWebPageIsBusy()
        });
    }

    // called from StatsPageBuilder.buildPage()
    static getStatsKeyList() {
        this.enableEventListeners();

        const data = JSON.parse(localStorage.getItem(this.STATS_KEY)) ?? [];

        const pagesKeys = Object.keys(data);

        return pagesKeys;
    }

    /**
     * @param {string} key
     * @returns {string?}
     */
    static getStatsDataForKey(key) {
        let result;

        let data = JSON.parse(localStorage.getItem(this.STATS_KEY));

        if (data == null) {
            result = null;
        } else if (!Object.hasOwn(data, key)) {
            result = null;
        } else {
            result = data[key];
        }

        return result;
    }

    /**
     * @param {string} key
     * @param {string} value
     */
    static saveStatsDataForKey(key, value) {
        let data = JSON.parse(localStorage.getItem(this.STATS_KEY));

        if (data == null) data = {};

        data[key] = value;

        localStorage.setItem(this.STATS_KEY, JSON.stringify(data));

    }

    /**
     * @param {string} value
     */
    static replaceStatsData(value) {
        localStorage.setItem(this.STATS_KEY, value);
    }

    /**
     * @param {string} key
     * @param {string} subkey
     * @param {string|boolean} value
     */
    static saveConfigForKey(key, subkey, value) {
        let config = JSON.parse(localStorage.getItem(this.CONFIG_KEY));

        if (config == null) config = {};

        if (!Object.hasOwn(config, key)) config[key] = {};

        config[key][subkey] = value;

        localStorage.setItem(this.CONFIG_KEY, JSON.stringify(config));
    }

    /**
     * @param {string} key
     * @param {string} subkey
     */
    static getConfigDataForKey(key, subkey) {
        let result;

        let config = JSON.parse(localStorage.getItem(this.CONFIG_KEY));

        if (config == null) {
            result = null;
        } else if (!Object.hasOwn(config, key)) {
            result = null;
        } else if (!Object.hasOwn(config[key], subkey)) {
            result = null;
        } else {
            result = config[key][subkey];
        }

        return result;
    }
}
